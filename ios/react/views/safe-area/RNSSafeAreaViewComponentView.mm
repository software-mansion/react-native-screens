// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1

#import "RNSSafeAreaViewComponentView.h"
#import "RNSSafeAreaProviderIdentifying.h"
#import "RNSSafeAreaProviding.h"
#import "RNSSafeAreaViewEventEmitter.h"
#import "RNSSafeAreaViewNotifications.h"

#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/Props.h>
#import <react/renderer/components/rnscreens/RNSSafeAreaViewComponentDescriptor.h>
#import <react/renderer/components/rnscreens/RNSSafeAreaViewState.h>

#import <React/RCTConversions.h>
#import <React/RCTLog.h>

#import <optional>

namespace react = facebook::react;

// The part of an inset of an ancestor that overlaps a view. `distance` is the distance from that edge of
// the ancestor to the same edge of the view.
static CGFloat RNSOverlappingInset(CGFloat inset, CGFloat distance)
{
  return MAX(0, MIN(inset, inset - distance));
}

#pragma mark - View implementation

@implementation RNSSafeAreaViewComponentView {
  facebook::react::RNSSafeAreaViewShadowNode::ConcreteState::Shared _state;
  UIEdgeInsets _currentSafeAreaInsets;
  UIEdgeInsets _lastDispatchedSafeAreaInsets;
  NSString *_Nullable _providerId;
  // A provider found by id can be a view that does not conform to RNSSafeAreaProviding.
  __weak UIView *_Nullable _providerView;
  // Whether _providerView is the ancestor that _providerId names.
  BOOL _isProviderFoundById;
  RNSSafeAreaViewEventEmitter *_Nonnull _reactEventEmitter;
  BOOL _respondsToOnInsetsChange;
  std::optional<NSDirectionalEdgeInsets> _lastEmittedInsets;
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
  static const auto defaultProps = std::make_shared<const react::RNSSafeAreaViewProps>();
  _props = defaultProps;
  _reactEventEmitter = [RNSSafeAreaViewEventEmitter new];
}

- (void)didMoveToWindow
{
  [self updateProviderView];

  if (self.window != nil) {
    [self setNeedsLayout];
  }
}

- (void)updateProviderView
{
  UIView *previousProviderView = _providerView;

  _providerView = nil;
  _isProviderFoundById = NO;

  if (self.window != nil) {
    if (_providerId != nil) {
      _providerView = [self findAncestorProviderWithId:_providerId];
      _isProviderFoundById = _providerView != nil;

      if (!_isProviderFoundById) {
        RCTLogError(
            @"[RNScreens] SafeAreaView found no ancestor with the safeAreaProviderId \"%@\". It gets its default insets.",
            _providerId);
      }
    }
    if (_providerView == nil) {
      _providerView = [self findNearestAncestorProvider];
    }
  }

  if (previousProviderView != _providerView) {
    if (previousProviderView != nil) {
      [NSNotificationCenter.defaultCenter removeObserver:self name:RNSSafeAreaDidChange object:previousProviderView];
    }
    if (_providerView != nil) {
      [NSNotificationCenter.defaultCenter addObserver:self
                                             selector:@selector(safeAreaProviderInsetsDidChange:)
                                                 name:RNSSafeAreaDidChange
                                               object:_providerView];
    }
  }
}

- (UIView<RNSSafeAreaProviding> *_Nullable)findNearestAncestorProvider
{
  UIView *current = self.superview;
  while (current != nil) {
    if ([current respondsToSelector:@selector(providerSafeAreaInsets)]) {
      return static_cast<UIView<RNSSafeAreaProviding> *>(current);
    }
    current = current.superview;
  }
  return nil;
}

- (UIView *_Nullable)findAncestorProviderWithId:(NSString *)providerId
{
  UIView *current = self.superview;
  while (current != nil) {
    if ([current respondsToSelector:@selector(providerSafeAreaInsets)] &&
        [current respondsToSelector:@selector(safeAreaProviderId)]) {
      auto provider = static_cast<UIView<RNSSafeAreaProviding> *>(current);
      if ([providerId isEqualToString:provider.safeAreaProviderId]) {
        return provider;
      }
    }
    if ([current respondsToSelector:@selector(safeAreaProviderWithId:forView:)]) {
      UIView *provider = [static_cast<id<RNSSafeAreaProviderIdentifying>>(current) safeAreaProviderWithId:providerId
                                                                                                  forView:self];
      if (provider != nil) {
        return provider;
      }
    }
    current = current.superview;
  }
  return nil;
}

- (void)safeAreaProviderInsetsDidChange:(NSNotification *)notification
{
  [self setNeedsLayout];
}

// UIKit can call this while React Native sets `center` and then `bounds`, when this view has the
// new center and the old size. Thus the insets are read in the layout pass.
- (void)safeAreaInsetsDidChange
{
  [super safeAreaInsetsDidChange];
  [self setNeedsLayout];
}

- (void)layoutSubviews
{
  [super layoutSubviews];
  [self updateStateIfNeeded];
  [self emitOnInsetsChangeIfNeeded];
}

- (void)updateStateIfNeeded
{
  if (self.window == nil) {
    return;
  }

  UIView *providerWithId = _isProviderFoundById ? _providerView : nil;
  const UIEdgeInsets safeAreaInsets =
      providerWithId != nil ? [self safeAreaInsetsOfProviderOverlappingSelf:providerWithId] : self.safeAreaInsets;

  if (UIEdgeInsetsEqualToEdgeInsets(safeAreaInsets, _currentSafeAreaInsets)) {
    return;
  }

  _currentSafeAreaInsets = safeAreaInsets;
  [self updateState];
  [self dispatchSafeAreaDidChangeNotificationIfNeeded];
}

// The part of the insets of `provider` that overlaps this view.
- (UIEdgeInsets)safeAreaInsetsOfProviderOverlappingSelf:(UIView *)provider
{
  CGRect frameInProvider = [self convertRect:self.bounds toView:provider];

  // As in `safeAreaInsets`, a scroll view counts with its content at the start, not at the current offset.
  for (UIView *ancestor = self.superview; ancestor != nil && ancestor != provider; ancestor = ancestor.superview) {
    if (![ancestor isKindOfClass:UIScrollView.class]) {
      continue;
    }
    auto scrollView = static_cast<UIScrollView *>(ancestor);
    const UIEdgeInsets contentInset = scrollView.adjustedContentInset;
    const CGPoint startOffset = CGPointMake(-contentInset.left, -contentInset.top);
    const CGPoint currentOffsetInProvider = [scrollView convertPoint:scrollView.contentOffset toView:provider];
    const CGPoint startOffsetInProvider = [scrollView convertPoint:startOffset toView:provider];
    frameInProvider = CGRectOffset(frameInProvider,
                                   currentOffsetInProvider.x - startOffsetInProvider.x,
                                   currentOffsetInProvider.y - startOffsetInProvider.y);
  }

  const UIEdgeInsets providerInsets = [provider respondsToSelector:@selector(providerSafeAreaInsets)]
      ? [static_cast<UIView<RNSSafeAreaProviding> *>(provider) providerSafeAreaInsets]
      : provider.safeAreaInsets;
  const CGRect providerBounds = provider.bounds;

  return UIEdgeInsetsMake(
      RNSOverlappingInset(providerInsets.top, CGRectGetMinY(frameInProvider) - CGRectGetMinY(providerBounds)),
      RNSOverlappingInset(providerInsets.left, CGRectGetMinX(frameInProvider) - CGRectGetMinX(providerBounds)),
      RNSOverlappingInset(providerInsets.bottom, CGRectGetMaxY(providerBounds) - CGRectGetMaxY(frameInProvider)),
      RNSOverlappingInset(providerInsets.right, CGRectGetMaxX(providerBounds) - CGRectGetMaxX(frameInProvider)));
}

- (void)updateState
{
  using facebook::react::RNSSafeAreaViewShadowNode;

  if (!_state) {
    return;
  }

  const BOOL isRTL = _layoutMetrics.layoutDirection == react::LayoutDirection::RightToLeft;
  const CGFloat startInset = isRTL ? _currentSafeAreaInsets.right : _currentSafeAreaInsets.left;
  const CGFloat endInset = isRTL ? _currentSafeAreaInsets.left : _currentSafeAreaInsets.right;

  auto newData = react::RNSSafeAreaViewState{react::RNSSafeAreaViewInsets{
                                                 .top = static_cast<float>(_currentSafeAreaInsets.top),
                                                 .bottom = static_cast<float>(_currentSafeAreaInsets.bottom),
                                                 .start = static_cast<float>(startInset),
                                                 .end = static_cast<float>(endInset),
                                             },
                                             static_cast<bool>(isRTL)};
  _state->updateState(std::move(newData), facebook::react::EventQueue::UpdateMode::unstable_Immediate);
}

- (void)emitOnInsetsChangeIfNeeded
{
  if (self.window == nil || !_respondsToOnInsetsChange) {
    return;
  }

  const BOOL isRTL = _layoutMetrics.layoutDirection == react::LayoutDirection::RightToLeft;
  const NSDirectionalEdgeInsets insets =
      NSDirectionalEdgeInsetsMake(_currentSafeAreaInsets.top,
                                  isRTL ? _currentSafeAreaInsets.right : _currentSafeAreaInsets.left,
                                  _currentSafeAreaInsets.bottom,
                                  isRTL ? _currentSafeAreaInsets.left : _currentSafeAreaInsets.right);

  if (_lastEmittedInsets.has_value() &&
      NSDirectionalEdgeInsetsEqualToDirectionalEdgeInsets(insets, _lastEmittedInsets.value())) {
    return;
  }

  if ([_reactEventEmitter emitOnInsetsChange:insets]) {
    _lastEmittedInsets = insets;
  }
}

#pragma mark - RNSSafeAreaProviding

- (UIEdgeInsets)providerSafeAreaInsets
{
  const auto &edges = static_cast<const react::RNSSafeAreaViewProps &>(*_props).edges;
  const BOOL isTopApplied = edges.top != react::RNSSafeAreaViewTop::Off;
  const BOOL isBottomApplied = edges.bottom != react::RNSSafeAreaViewBottom::Off;
  const BOOL isStartApplied = edges.start != react::RNSSafeAreaViewStart::Off;
  const BOOL isEndApplied = edges.end != react::RNSSafeAreaViewEnd::Off;

  const BOOL isRTL = _layoutMetrics.layoutDirection == react::LayoutDirection::RightToLeft;
  const BOOL isLeftApplied = isRTL ? isEndApplied : isStartApplied;
  const BOOL isRightApplied = isRTL ? isStartApplied : isEndApplied;

  return UIEdgeInsetsMake(isTopApplied ? 0 : _currentSafeAreaInsets.top,
                          isLeftApplied ? 0 : _currentSafeAreaInsets.left,
                          isBottomApplied ? 0 : _currentSafeAreaInsets.bottom,
                          isRightApplied ? 0 : _currentSafeAreaInsets.right);
}

- (void)dispatchSafeAreaDidChangeNotification
{
  [NSNotificationCenter.defaultCenter postNotificationName:RNSSafeAreaDidChange object:self userInfo:nil];
}

- (void)dispatchSafeAreaDidChangeNotificationIfNeeded
{
  UIEdgeInsets providerSafeAreaInsets = [self providerSafeAreaInsets];

  if (UIEdgeInsetsEqualToEdgeInsets(providerSafeAreaInsets, _lastDispatchedSafeAreaInsets)) {
    return;
  }

  _lastDispatchedSafeAreaInsets = providerSafeAreaInsets;
  [self dispatchSafeAreaDidChangeNotification];
}

#pragma mark - RCTComponentViewProtocol

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSSafeAreaViewComponentDescriptor>();
}

- (void)updateState:(facebook::react::State::Shared const &)state
           oldState:(facebook::react::State::Shared const &)oldState
{
  using facebook::react::RNSSafeAreaViewShadowNode;
  _state = std::static_pointer_cast<RNSSafeAreaViewShadowNode::ConcreteState const>(state);
}

- (void)updateEventEmitter:(const react::EventEmitter::Shared &)eventEmitter
{
  [super updateEventEmitter:eventEmitter];
  [_reactEventEmitter
      updateEventEmitter:std::static_pointer_cast<const react::RNSSafeAreaViewEventEmitter>(eventEmitter)];
}

- (void)updateProps:(const react::Props::Shared &)props oldProps:(const react::Props::Shared &)oldProps
{
  const auto &oldComponentProps = *std::static_pointer_cast<const react::RNSSafeAreaViewProps>(_props);
  const auto &newComponentProps = *std::static_pointer_cast<const react::RNSSafeAreaViewProps>(props);

  if (oldComponentProps.providerId != newComponentProps.providerId) {
    _providerId = RCTNSStringFromStringNilIfEmpty(newComponentProps.providerId);
    [self updateProviderView];
    [self setNeedsLayout];
  }

  if (oldComponentProps.respondsToOnInsetsChange != newComponentProps.respondsToOnInsetsChange) {
    _respondsToOnInsetsChange = static_cast<BOOL>(newComponentProps.respondsToOnInsetsChange);
    if (_respondsToOnInsetsChange) {
      _lastEmittedInsets.reset();
    }
  }

  [super updateProps:props oldProps:oldProps];
}

- (void)updateLayoutMetrics:(const react::LayoutMetrics &)layoutMetrics
           oldLayoutMetrics:(const react::LayoutMetrics &)oldLayoutMetrics
{
  [super updateLayoutMetrics:layoutMetrics oldLayoutMetrics:oldLayoutMetrics];

  if (layoutMetrics.layoutDirection != oldLayoutMetrics.layoutDirection &&
      (_currentSafeAreaInsets.left != 0 || _currentSafeAreaInsets.right != 0)) {
    [self updateState];
    [self emitOnInsetsChangeIfNeeded];
  }
}

- (void)finalizeUpdates:(RNComponentViewUpdateMask)updateMask
{
  [super finalizeUpdates:updateMask];

  if (updateMask & RNComponentViewUpdateMaskProps) {
    [self setNeedsLayout];
  }

  // The edges or the layout direction may have changed.
  [self dispatchSafeAreaDidChangeNotificationIfNeeded];
}

- (void)prepareForRecycle
{
  [super prepareForRecycle];

  [NSNotificationCenter.defaultCenter removeObserver:self];
  _state.reset();
  _providerView = nil;
  _isProviderFoundById = NO;
  _currentSafeAreaInsets = UIEdgeInsetsZero;
  _lastDispatchedSafeAreaInsets = UIEdgeInsetsZero;
  _lastEmittedInsets.reset();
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

#pragma mark - View class exposure

Class<RCTComponentViewProtocol> RNSSafeAreaView(void)
{
  return RNSSafeAreaViewComponentView.class;
}
