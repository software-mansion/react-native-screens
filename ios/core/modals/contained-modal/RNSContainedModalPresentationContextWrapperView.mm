#import "RNSContainedModalPresentationContextWrapperView.h"
#import "RNSContainedModalPresentationContextView.h"
#import "RNSLog.h"

@implementation RNSContainedModalPresentationContextWrapperView

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    self.backgroundColor = [UIColor clearColor];

    _presentationContextViewController = [[RNSContainedModalPresentationContextController alloc] init];
    self.contextView.frame = self.bounds;
    // Added once and never removed or re-added here: UIKit takes the view out
    // for the time of a replacing presentation and puts it back itself.
    [self addSubview:self.contextView];
    static_cast<RNSContainedModalPresentationContextView *>(self.contextView).wrapperView = self;
  }
  return self;
}

- (void)dealloc
{
  // Fallback for owners that do not detach explicitly: the parent keeps its
  // children alive, so an unmounted provider's context controller (and any
  // modal it presents) would stay in the parent until the parent goes away.
  [self detachContextControllerFromParentViewController];
}

- (void)layoutSubviews
{
  [super layoutSubviews];
  self.contextView.frame = self.bounds;
}

- (UIView *)contextView
{
  return _presentationContextViewController.view;
}

#pragma mark - Context controller containment

- (void)attachContextControllerToParentViewController:(UIViewController *)parentViewController
{
  if (_presentationContextViewController.parentViewController == parentViewController) {
    return;
  }
  [self detachContextControllerFromParentViewController];

  [parentViewController addChildViewController:_presentationContextViewController];
  [_presentationContextViewController didMoveToParentViewController:parentViewController];
}

- (void)detachContextControllerFromParentViewController
{
  if (_presentationContextViewController.parentViewController == nil) {
    return;
  }

  [_presentationContextViewController willMoveToParentViewController:nil];
  [_presentationContextViewController removeFromParentViewController];
}

#if DEBUG
// The owner's bounds come from Fabric's float layout metrics while UIKit
// autoresizes the container in double precision, so after a rotation the two
// can differ by a sub-pixel fraction. Compare on the pixel grid. (Core stays
// React-free, hence no `react::floatEquality` here.)
static BOOL RNSRectsEqualWithinPixel(CGRect lhs, CGRect rhs, CGFloat screenScale)
{
  const CGFloat tolerance = 1.0 / MAX(screenScale, 1.0);
  return fabs(lhs.origin.x - rhs.origin.x) < tolerance && fabs(lhs.origin.y - rhs.origin.y) < tolerance &&
      fabs(lhs.size.width - rhs.size.width) < tolerance && fabs(lhs.size.height - rhs.size.height) < tolerance;
}

- (void)validateContainmentOfPresentedView:(UIView *)presentedView
{
  if (presentedView == nil || presentedView.window == nil || self.window == nil) {
    return;
  }

  UIView *containerView = presentedView.superview;
  if (containerView == nil) {
    return;
  }

  if (containerView.superview != self ||
      !RNSRectsEqualWithinPixel(containerView.frame, self.bounds, self.window.screen.scale)) {
    RNSLogE(
        @"ContainedModal presentation container escaped its provider (container: %@ in %@, provider bounds: %@). UIKit's context attach-point contract may have changed on this OS version.",
        NSStringFromCGRect(containerView.frame),
        NSStringFromClass([containerView.superview class]),
        NSStringFromCGRect(self.bounds));
  }
}
#endif

@end
