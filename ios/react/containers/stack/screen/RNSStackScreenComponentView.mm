#import "RNSStackScreenComponentView.h"
#import <React/RCTConversions.h>
#import <React/RCTLog.h>
#import <React/RCTMountingTransactionObserving.h>
#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/EventEmitters.h>
#import <react/renderer/components/rnscreens/Props.h>
#import <react/renderer/components/rnscreens/RCTComponentViewHelpers.h>
#import <react/renderer/components/rnscreens/RNSStackScreenComponentDescriptor.h>

#import "RNSConversions-Stack.h"
#import "RNSDefines.h"
#import "RNSSafeAreaViewNotifications.h"
#import "RNSScrollViewBehaviorOverriding.h"
#import "RNSScrollViewHelper.h"
#import "RNSScrollViewSeeking.h"
#import "RNSStackHeaderConfigComponentView.h"
#import "RNSStackHostComponentView.h"
#import "RNSStackNavigationController.h"
#import "RNSStackScreenComponentEventEmitter.h"
#import "RNSStackScreenController.h"
#import "RNSStackScreenHeaderCoordinator.h"
#import "RNSStackScreenShadowStateProxy.h"

namespace react = facebook::react;

@interface RNSStackScreenComponentView () <RCTMountingTransactionObserving,
                                           RNSScrollViewBehaviorOverriding,
                                           RNSScrollViewSeeking,
                                           RNSStackScreenControllerDelegate,
                                           RNSStackContainerItemConfigProviding>
@end

#pragma mark - View implementation

@implementation RNSStackScreenComponentView {
  RNSStackScreenController *_Nonnull _controller;
  RNSStackScreenComponentEventEmitter *_Nonnull _reactEventEmitter;
  RNSStackScreenShadowStateProxy *_Nonnull _shadowStateProxy;

  // Content scroll view registered by a descendant `RNSScrollViewMarkerComponentView`. Queried by
  // the owning `RNSStackScreenController` through `RNSStackContainerItemConfigProviding` when
  // resolving the content scroll view for special effects.
  __weak UIScrollView *_Nullable _contentScrollView;

  // Flags
  BOOL _hasUpdatedActivityMode;
  BOOL _reportsFrameToShadowTree;

  // We need this information to warn users about dynamic changes to behavior being currently unsupported.
  BOOL _isOverrideScrollViewContentInsetAdjustmentBehaviorSet;
  // Tracks that the first child was mounted before props were set.
  // The pending override will be applied once updateProps runs.
  BOOL _needsScrollViewBehaviorOverride;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    [self initState];
  }

  return self;
}

- (void)initState
{
  [self resetProps];
  [self setupController];

  _reactEventEmitter = [RNSStackScreenComponentEventEmitter new];
  _shadowStateProxy = [RNSStackScreenShadowStateProxy new];

  _hasUpdatedActivityMode = NO;
  _reportsFrameToShadowTree = NO;
  _isNativelyDismissed = NO;
}

#pragma mark - Shadow state

/**
 * UIKit calls this when the screen has to lay out its subviews, which happens whenever its size changes.
 */
- (void)layoutSubviews
{
  [super layoutSubviews];
  [self updateShadowStateIfNeeded];
}

/**
 * Integration with Split. `reportsFrameToShadowTree` is set when the stack is nested in a Split column. The column
 * and the stack host are out of layout then and the screen's shadow node spans the split host, so the screen sends
 * the frame UIKit gave it through the shadow state. Without the prop nothing is sent; Yoga sizes the screen through
 * the host, as in a regular stack.
 */
- (void)updateShadowStateIfNeeded
{
  if (!_reportsFrameToShadowTree || CGRectIsEmpty(self.bounds)) {
    return;
  }

  // The frame of the screen in its column, which the screen fills. The column carries its position in the Split.
  [_shadowStateProxy updateShadowStateWithFrame:self.bounds];
}

- (void)resetProps
{
  static const auto defaultProps = std::make_shared<const react::RNSStackScreenProps>();
  _props = defaultProps;

  // container state
  _screenKey = nil;
  _activityMode = RNSStackScreenActivityModeDetached;

  _overrideScrollViewContentInsetAdjustmentBehavior = YES;
  _isOverrideScrollViewContentInsetAdjustmentBehaviorSet = NO;
}

- (void)setupController
{
  _controller = [RNSStackScreenController new];
  _controller.view = self;
  _controller.delegate = self;
  _controller.configProvider = self;
}

- (void)invalidateImpl
{
  // We want to run after container updates are performed (transitions etc.)
  __weak auto weakSelf = self;
  dispatch_async(dispatch_get_main_queue(), ^{
    auto strongSelf = weakSelf;
    if (strongSelf) {
      strongSelf->_controller = nil;
    }
  });
}

#pragma mark - RNSScrollViewSeeking

- (void)registerDescendantScrollView:(UIScrollView *)scrollView
{
  // Native scroll-edge behavior (UINavigationBar scroll edge appearance, top-screen-tap scroll-to-top on iPad).
  [_controller setContentScrollView:scrollView forEdge:NSDirectionalRectEdgeAll];
  // Cache used by the container-nesting content-scroll-view resolution.
  _contentScrollView = scrollView;
}

- (nullable UIScrollView *)cachedContentScrollView
{
  return _contentScrollView;
}

#pragma mark - RNSScrollViewBehaviorOverriding

- (BOOL)shouldOverrideScrollViewContentInsetAdjustmentBehavior
{
  return self.overrideScrollViewContentInsetAdjustmentBehavior;
}

- (void)overrideScrollViewBehaviorInFirstDescendantChainIfNeeded
{
  if ([self shouldOverrideScrollViewContentInsetAdjustmentBehavior]) {
    [RNSScrollViewHelper overrideScrollViewBehaviorInFirstDescendantChainFrom:self];
  }
}

#pragma mark - Events

- (nonnull RNSStackScreenComponentEventEmitter *)reactEventEmitter
{
  RCTAssert(_reactEventEmitter != nil, @"[RNScreens] Attempt to access uninitialized _reactEventEmitter");
  return _reactEventEmitter;
}

#pragma mark - RNSStackScreenControllerDelegate

- (void)viewControllerViewWillAppear:(RNSStackScreenController *)controller
{
  [self.reactEventEmitter emitOnWillAppear];
}

- (void)viewControllerViewDidAppear:(RNSStackScreenController *)controller
{
  [self.reactEventEmitter emitOnDidAppear];
}

- (void)viewControllerViewWillDisappear:(RNSStackScreenController *)controller
{
  [self.reactEventEmitter emitOnWillDisappear];
}

- (void)viewControllerViewDidDisappear:(RNSStackScreenController *)controller
{
  [self.reactEventEmitter emitOnDidDisappear];
}

- (void)stackScreenControllerDidLeaveStack:(RNSStackScreenController *)controller
{
  // A detached screen was popped on request; otherwise UIKit removed it (e.g. the back gesture).
  if (_activityMode == RNSStackScreenActivityModeDetached) {
    [self.reactEventEmitter emitOnDismiss];
  } else {
    _isNativelyDismissed = YES;
    [self.reactEventEmitter emitOnNativeDismiss];
  }
}

#pragma mark - RNSSafeAreaProviding

- (UIEdgeInsets)providerSafeAreaInsets
{
  return self.safeAreaInsets;
}

- (void)dispatchSafeAreaDidChangeNotification
{
  [NSNotificationCenter.defaultCenter postNotificationName:RNSSafeAreaDidChange object:self userInfo:nil];
}

#pragma mark - RNSSafeAreaProviding related methods

// TODO: register for UIKeyboard notifications

- (void)safeAreaInsetsDidChange
{
  [super safeAreaInsetsDidChange];
  [self dispatchSafeAreaDidChangeNotification];
}

#pragma mark - RCTComponentViewProtocol

// In a Split column UIKit lays the screen out and the ShadowTree gets the frame from the screen
// (`updateShadowStateIfNeeded`), so the frame is not written back to the view. Elsewhere Yoga lays the screen out.
RNS_IGNORE_SUPER_CALL_BEGIN
- (void)updateLayoutMetrics:(const facebook::react::LayoutMetrics &)layoutMetrics
           oldLayoutMetrics:(const facebook::react::LayoutMetrics &)oldLayoutMetrics
{
  if (_reportsFrameToShadowTree) {
    _layoutMetrics = layoutMetrics;
    return;
  }

  [super updateLayoutMetrics:layoutMetrics oldLayoutMetrics:oldLayoutMetrics];
}
RNS_IGNORE_SUPER_CALL_END

- (void)updateProps:(const facebook::react::Props::Shared &)props
           oldProps:(const facebook::react::Props::Shared &)oldProps
{
  const auto &oldComponentProps = *std::static_pointer_cast<const react::RNSStackScreenProps>(_props);
  const auto &newComponentProps = *std::static_pointer_cast<const react::RNSStackScreenProps>(props);

  if (oldComponentProps.activityMode != newComponentProps.activityMode) {
    _activityMode = rnscreens::conversion::RNSStackScreenActivityModeFromReactRNSStackScreenActivityMode(
        newComponentProps.activityMode);
    _hasUpdatedActivityMode = YES;
  }

  if (oldComponentProps.screenKey != newComponentProps.screenKey) {
    RCTAssert(_screenKey == nil, @"[RNScreens] ScreenController cannot change its screenKey");
    _screenKey = RCTNSStringFromStringNilIfEmpty(newComponentProps.screenKey);
  }

  if (oldComponentProps.reportsFrameToShadowTree != newComponentProps.reportsFrameToShadowTree) {
    _reportsFrameToShadowTree = newComponentProps.reportsFrameToShadowTree;
    // A screen that reports its frame takes the size UIKit gives it. UINavigationController gives this mask to the
    // view it wraps the screen in. Without it that wrapper does not follow the navigation controller when it is
    // resized off screen, as in a collapsed split view, and the screen is shown with its old size.
    self.autoresizingMask = _reportsFrameToShadowTree
        ? UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight
        : UIViewAutoresizingNone;
  }

  if (oldComponentProps.overrideScrollViewContentInsetAdjustmentBehavior !=
      newComponentProps.overrideScrollViewContentInsetAdjustmentBehavior) {
    _overrideScrollViewContentInsetAdjustmentBehavior =
        newComponentProps.overrideScrollViewContentInsetAdjustmentBehavior;

    if (_isOverrideScrollViewContentInsetAdjustmentBehaviorSet) {
      RCTLogWarn(
          @"[RNScreens] changing overrideScrollViewContentInsetAdjustmentBehavior dynamically is currently unsupported");
    }
  }

  // This flag is set to YES when overrideScrollViewContentInsetAdjustmentBehavior prop
  // is assigned for the first time. This allows us to identify any subsequent changes to this prop,
  // enabling us to warn users that dynamic changes are not supported.
  _isOverrideScrollViewContentInsetAdjustmentBehaviorSet = YES;

  // Apply deferred scroll view override if a child was mounted before props arrived
  if (_needsScrollViewBehaviorOverride) {
    [self overrideScrollViewBehaviorInFirstDescendantChainIfNeeded];
    _needsScrollViewBehaviorOverride = NO;
  }

  [super updateProps:props oldProps:oldProps];
}

- (void)updateState:(const react::State::Shared &)state oldState:(const react::State::Shared &)oldState
{
  [super updateState:state oldState:oldState];
  [_shadowStateProxy updateState:state oldState:oldState];
}

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  if ([childComponentView isKindOfClass:RNSStackHeaderConfigComponentView.class]) {
    _headerConfig = (RNSStackHeaderConfigComponentView *)childComponentView;
    _headerConfig.headerCoordinator = _controller.headerCoordinator;
    _controller.headerCoordinator.configDataProvider = _headerConfig;
    _controller.headerCoordinator.frameChangeDelegate = _headerConfig;
    _controller.headerCoordinator.eventsDelegate = _headerConfig;
    _controller.headerCoordinator.imageLoader = _headerConfig.imageLoader;
  }
  [super mountChildComponentView:childComponentView index:index];

  // overrideScrollViewBehavior uses first descendant chain from screen to find ScrollView,
  // that's why we're only interested in child mounted at index 0.
  if (index == 0) {
    // Before the props are set (first render) defer acting to after
    // we receive props, as user might have decided to disable this feature.
    if (_isOverrideScrollViewContentInsetAdjustmentBehaviorSet) {
      [self overrideScrollViewBehaviorInFirstDescendantChainIfNeeded];
    } else {
      _needsScrollViewBehaviorOverride = YES;
    }
  }
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  if ([childComponentView isKindOfClass:RNSStackHeaderConfigComponentView.class]) {
    [_controller.headerCoordinator clearHeaderConfiguration];
    _headerConfig.headerCoordinator = nil;
    _headerConfig = nil;
  }
  [super unmountChildComponentView:childComponentView index:index];
}

- (void)finalizeUpdates:(RNComponentViewUpdateMask)updateMask
{
  if (_hasUpdatedActivityMode) {
    _hasUpdatedActivityMode = NO;
    [self.stackHost stackScreenChangedActivityMode:self];
  }

  [super finalizeUpdates:updateMask];
}

- (void)updateEventEmitter:(const facebook::react::EventEmitter::Shared &)eventEmitter
{
  [super updateEventEmitter:eventEmitter];
  [_reactEventEmitter
      updateEventEmitter:std::static_pointer_cast<const react::RNSStackScreenEventEmitter>(eventEmitter)];
}

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSStackScreenComponentDescriptor>();
}

+ (BOOL)shouldBeRecycled
{
  return NO;
}

- (void)invalidate
{
  [self invalidateImpl];
}

#pragma mark - Dynamic frameworks support

// Needed because of this: https://github.com/facebook/react-native/pull/37274
#ifdef RCT_DYNAMIC_FRAMEWORKS
+ (void)load
{
  [super load];
}
#endif // RCT_DYNAMIC_FRAMEWORKS

@end

Class<RCTComponentViewProtocol> RNSStackScreenCls(void)
{
  return RNSStackScreenComponentView.class;
}
