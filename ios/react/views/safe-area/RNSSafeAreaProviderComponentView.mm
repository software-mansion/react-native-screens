#import "RNSSafeAreaProviderComponentView.h"
#import <React/RCTConversions.h>
#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/Props.h>
#import "RNSContainerHelpers.h"
#import "RNSSafeAreaProviderController.h"
#import "RNSSafeAreaViewNotifications.h"

namespace react = facebook::react;

static CGFloat RNSAdditionalInset(CGFloat customSafeAreaInset, CGFloat safeAreaInsetFromParent, BOOL isMaximum)
{
  return isMaximum ? MAX(0, customSafeAreaInset - safeAreaInsetFromParent) : customSafeAreaInset;
}

@interface RNSSafeAreaProviderComponentView () <RNSSafeAreaProviderControllerDelegate>
@end

@implementation RNSSafeAreaProviderComponentView {
  RNSSafeAreaProviderController *_controller;
  NSDirectionalEdgeInsets _customSafeAreaInsets;
  react::RNSSafeAreaProviderAdditionalSafeAreaInsetsModeStruct _customSafeAreaInsetsMode;
}

@synthesize safeAreaProviderId = _safeAreaProviderId;

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const react::RNSSafeAreaProviderProps>();
    _props = defaultProps;

    _controller = [[RNSSafeAreaProviderController alloc] init];
    _controller.delegate = self;
    _controller.view.frame = self.bounds;
  }
  return self;
}

// The controller stays attached when this view leaves the window, as in the Stack and Tabs hosts.
// It is detached in `invalidate`.
- (void)didMoveToWindow
{
  [super didMoveToWindow];
  if (self.window == nil) {
    return;
  }

  UIViewController *parentViewController = [RNSContainerHelpers findParentViewControllerCandidateFromView:self];
  if (parentViewController == nil || _controller.parentViewController == parentViewController) {
    return;
  }

  [self detachControllerFromParentViewController];
  [parentViewController addChildViewController:_controller];
  [self addSubview:_controller.view];
  [_controller didMoveToParentViewController:parentViewController];
}

- (void)detachControllerFromParentViewController
{
  if (_controller.parentViewController == nil) {
    return;
  }

  [_controller willMoveToParentViewController:nil];
  [_controller.view removeFromSuperview];
  [_controller removeFromParentViewController];
}

- (void)updateControllerAdditionalSafeAreaInsets
{
  const BOOL isRTL = _layoutMetrics.layoutDirection == react::LayoutDirection::RightToLeft;
  const CGFloat customLeftInset = isRTL ? _customSafeAreaInsets.trailing : _customSafeAreaInsets.leading;
  const CGFloat customRightInset = isRTL ? _customSafeAreaInsets.leading : _customSafeAreaInsets.trailing;

  const BOOL isTopMaximum = _customSafeAreaInsetsMode.top == react::RNSSafeAreaProviderTop::Maximum;
  const BOOL isBottomMaximum = _customSafeAreaInsetsMode.bottom == react::RNSSafeAreaProviderBottom::Maximum;
  const BOOL isStartMaximum = _customSafeAreaInsetsMode.start == react::RNSSafeAreaProviderStart::Maximum;
  const BOOL isEndMaximum = _customSafeAreaInsetsMode.end == react::RNSSafeAreaProviderEnd::Maximum;

  // The insets of the controller's view already include the ones that the controller adds.
  const UIEdgeInsets viewInsets = _controller.view.safeAreaInsets;
  const UIEdgeInsets currentAdditionalInsets = _controller.additionalSafeAreaInsets;
  const UIEdgeInsets safeAreaInsetsFromParent =
      UIEdgeInsetsMake(MAX(0, viewInsets.top - currentAdditionalInsets.top),
                       MAX(0, viewInsets.left - currentAdditionalInsets.left),
                       MAX(0, viewInsets.bottom - currentAdditionalInsets.bottom),
                       MAX(0, viewInsets.right - currentAdditionalInsets.right));

  const UIEdgeInsets newAdditionalInsets = UIEdgeInsetsMake(
      RNSAdditionalInset(_customSafeAreaInsets.top, safeAreaInsetsFromParent.top, isTopMaximum),
      RNSAdditionalInset(customLeftInset, safeAreaInsetsFromParent.left, isRTL ? isEndMaximum : isStartMaximum),
      RNSAdditionalInset(_customSafeAreaInsets.bottom, safeAreaInsetsFromParent.bottom, isBottomMaximum),
      RNSAdditionalInset(customRightInset, safeAreaInsetsFromParent.right, isRTL ? isStartMaximum : isEndMaximum));

  if (!UIEdgeInsetsEqualToEdgeInsets(newAdditionalInsets, currentAdditionalInsets)) {
    _controller.additionalSafeAreaInsets = newAdditionalInsets;
  }
}

#pragma mark - RNSSafeAreaProviding

- (UIEdgeInsets)providerSafeAreaInsets
{
  return _controller.view.safeAreaInsets;
}

- (void)dispatchSafeAreaDidChangeNotification
{
  [NSNotificationCenter.defaultCenter postNotificationName:RNSSafeAreaDidChange object:self userInfo:nil];
}

#pragma mark - RNSSafeAreaProviderControllerDelegate

- (void)safeAreaProviderControllerViewSafeAreaInsetsDidChange:(RNSSafeAreaProviderController *)controller
{
  // An inset in the 'maximum' mode depends on the inset from the parent. On rotation the controller's view
  // gets the new insets before this view gets its own, so the inset is calculated again here.
  [self updateControllerAdditionalSafeAreaInsets];
  [self dispatchSafeAreaDidChangeNotification];
}

#pragma mark - RCTComponentViewProtocol

- (void)updateProps:(const react::Props::Shared &)props oldProps:(const react::Props::Shared &)oldProps
{
  const auto &oldComponentProps = *std::static_pointer_cast<const react::RNSSafeAreaProviderProps>(_props);
  const auto &newComponentProps = *std::static_pointer_cast<const react::RNSSafeAreaProviderProps>(props);

  if (oldComponentProps.safeAreaProviderId != newComponentProps.safeAreaProviderId) {
    _safeAreaProviderId = RCTNSStringFromStringNilIfEmpty(newComponentProps.safeAreaProviderId);
  }

  BOOL needsAdditionalInsetsUpdate = NO;

  const auto &oldInsets = oldComponentProps.additionalSafeAreaInsets;
  const auto &newInsets = newComponentProps.additionalSafeAreaInsets;
  if (oldInsets.top != newInsets.top || oldInsets.bottom != newInsets.bottom || oldInsets.start != newInsets.start ||
      oldInsets.end != newInsets.end) {
    _customSafeAreaInsets = NSDirectionalEdgeInsetsMake(
        MAX(0, newInsets.top), MAX(0, newInsets.start), MAX(0, newInsets.bottom), MAX(0, newInsets.end));
    needsAdditionalInsetsUpdate = YES;
  }

  const auto &oldMode = oldComponentProps.additionalSafeAreaInsetsMode;
  const auto &newMode = newComponentProps.additionalSafeAreaInsetsMode;
  if (oldMode.top != newMode.top || oldMode.bottom != newMode.bottom || oldMode.start != newMode.start ||
      oldMode.end != newMode.end) {
    _customSafeAreaInsetsMode = newMode;
    needsAdditionalInsetsUpdate = YES;
  }

  if (needsAdditionalInsetsUpdate) {
    [self updateControllerAdditionalSafeAreaInsets];
  }

  [super updateProps:props oldProps:oldProps];
}

- (void)updateLayoutMetrics:(const react::LayoutMetrics &)layoutMetrics
           oldLayoutMetrics:(const react::LayoutMetrics &)oldLayoutMetrics
{
  [super updateLayoutMetrics:layoutMetrics oldLayoutMetrics:oldLayoutMetrics];
  // Set here so that the controller's view changes its frame together with this view. With constraints
  // it changes in a later UIKit layout pass, and until then the views inside read the safe area insets
  // of the old frame (seen on rotation).
  _controller.view.frame = self.bounds;

  if (layoutMetrics.layoutDirection != oldLayoutMetrics.layoutDirection) {
    [self updateControllerAdditionalSafeAreaInsets];
  }
}

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [_controller.view insertSubview:childComponentView atIndex:index];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [childComponentView removeFromSuperview];
}

+ (BOOL)shouldBeRecycled
{
  return NO;
}

- (void)invalidate
{
  [self detachControllerFromParentViewController];
}

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSSafeAreaProviderComponentDescriptor>();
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

Class<RCTComponentViewProtocol> RNSSafeAreaProviderCls(void)
{
  return RNSSafeAreaProviderComponentView.class;
}
