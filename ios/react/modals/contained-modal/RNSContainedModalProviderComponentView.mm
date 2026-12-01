#import "RNSContainedModalProviderComponentView.h"
#import "RNSContainedModalPresentationContextController.h"
#import "RNSContainedModalPresentationContextWrapperView.h"

#import <React/RCTConversions.h>
#import <React/UIView+React.h>
#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/Props.h>

namespace react = facebook::react;

@implementation RNSContainedModalProviderComponentView {
  // Holds the view the React children are mounted into and the modals are
  // presented in (see RNSContainedModalPresentationContextWrapperView.h). It is added once
  // and never removed. RCTViewComponentView may move its subviews into a
  // private container (`overflow: hidden` with `boxShadow` or `outline`); the
  // wrapper then moves as a whole, with the children and the modal inside.
  RNSContainedModalPresentationContextWrapperView *_Nonnull _contextWrapperView;
  NSString *_Nullable _containerId;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const react::RNSContainedModalProviderProps>();
    _props = defaultProps;

    _contextWrapperView = [[RNSContainedModalPresentationContextWrapperView alloc] initWithFrame:self.bounds];
    [self addSubview:_contextWrapperView];
  }
  return self;
}

// Attach (or re-parent) on window entry and never detach on window exit, as
// the Stack and Tabs hosts do: a window exit is usually the parent going off
// screen (a covering push, a tab switch, a dismissed sheet), and only a child
// that stays attached gets UIKit's appearance forwarding - and with it the
// modal it presents. The context wrapper view detaches when it is deallocated.
- (void)didMoveToWindow
{
  [super didMoveToWindow];

  if (self.window == nil) {
    return;
  }
  UIViewController *parentViewController = [self closestParentViewController];
  if (parentViewController != nil) {
    [_contextWrapperView attachContextControllerToParentViewController:parentViewController];
  }
}

- (nullable UIViewController *)closestParentViewController
{
  UIView *parentView = (UIView *)self.reactSuperview;
  while (parentView != nil) {
    if (parentView.reactViewController != nil) {
      return parentView.reactViewController;
    }
    parentView = (UIView *)parentView.reactSuperview;
  }
  return nil;
}

#pragma mark - RNSContainedModalPresentationContextProviding

- (nullable NSString *)containerId
{
  return _containerId;
}

- (nonnull UIViewController *)contextViewController
{
  return _contextWrapperView.contextViewController;
}

#if DEBUG
- (void)validateContainmentOfPresentedView:(nullable UIView *)presentedView
{
  [_contextWrapperView validateContainmentOfPresentedView:presentedView];
}
#endif

#pragma mark - RCTComponentViewProtocol

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSContainedModalProviderComponentDescriptor>();
}

+ (BOOL)shouldBeRecycled
{
  return NO;
}

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [_contextWrapperView.contextView insertSubview:childComponentView atIndex:index];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [childComponentView removeFromSuperview];
}

- (void)updateProps:(const react::Props::Shared &)props oldProps:(const react::Props::Shared &)oldProps
{
  const auto &oldComponentProps = *std::static_pointer_cast<const react::RNSContainedModalProviderProps>(_props);
  const auto &newComponentProps = *std::static_pointer_cast<const react::RNSContainedModalProviderProps>(props);

  if (oldComponentProps.containerId != newComponentProps.containerId) {
    _containerId = RCTNSStringFromStringNilIfEmpty(newComponentProps.containerId);
  }

  [super updateProps:props oldProps:oldProps];
}

- (void)updateLayoutMetrics:(const react::LayoutMetrics &)layoutMetrics
           oldLayoutMetrics:(const react::LayoutMetrics &)oldLayoutMetrics
{
  [super updateLayoutMetrics:layoutMetrics oldLayoutMetrics:oldLayoutMetrics];
  // Also right inside RCTViewComponentView's private container, which fills
  // this view.
  _contextWrapperView.frame = self.bounds;
}

#pragma mark - Dynamic frameworks support

#ifdef RCT_DYNAMIC_FRAMEWORKS
+ (void)load
{
  [super load];
}
#endif // RCT_DYNAMIC_FRAMEWORKS

@end

Class<RCTComponentViewProtocol> RNSContainedModalProviderCls(void)
{
  return RNSContainedModalProviderComponentView.class;
}
