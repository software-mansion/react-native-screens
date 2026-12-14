#import "RNSSafeAreaProviderComponentView.h"
#import <React/RCTConversions.h>
#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/Props.h>
#import "RNSContainerHelpers.h"
#import "RNSSafeAreaProviderController.h"
#import "RNSSafeAreaViewNotifications.h"

namespace react = facebook::react;

@interface RNSSafeAreaProviderComponentView () <RNSSafeAreaProviderControllerDelegate>
@end

@implementation RNSSafeAreaProviderComponentView {
  RNSSafeAreaProviderController *_controller;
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
    [self addSubview:_controller.view];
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
  [_controller didMoveToParentViewController:parentViewController];
}

- (void)detachControllerFromParentViewController
{
  if (_controller.parentViewController == nil) {
    return;
  }

  [_controller willMoveToParentViewController:nil];
  [_controller removeFromParentViewController];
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
