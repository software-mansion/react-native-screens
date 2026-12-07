#import "RNSStackNoneAnimator.h"

@implementation RNSStackNoneAnimator {
  UIViewPropertyAnimator *_Nullable _animator;
}

- (NSTimeInterval)transitionDuration:(nullable id<UIViewControllerContextTransitioning>)transitionContext
{
  // On iOS 18 UIKit crossfades the navigation bar items for this long while the transition is open. 1 ms is shorter
  // than any frame.
  return 0.001;
}

- (void)animateTransition:(id<UIViewControllerContextTransitioning>)transitionContext
{
  [[self interruptibleAnimatorForTransition:transitionContext] startAnimation];
}

- (id<UIViewImplicitlyAnimating>)interruptibleAnimatorForTransition:
    (id<UIViewControllerContextTransitioning>)transitionContext
{
  if (_animator != nil) {
    return _animator;
  }

  UIViewController *toController = [transitionContext viewControllerForKey:UITransitionContextToViewControllerKey];
  UIView *toView = [transitionContext viewForKey:UITransitionContextToViewKey];
  toView.frame = [transitionContext finalFrameForViewController:toController];
  [transitionContext.containerView addSubview:toView];

  // On iOS 18 UIKit slides the navigation bar items for 0.35 s if the transition completes inside
  // `animateTransition:`, so it must stay open for its duration.
  UIView *hiddenView = [UIView new];
  hiddenView.hidden = YES;
  [transitionContext.containerView addSubview:hiddenView];
  _animator = [[UIViewPropertyAnimator alloc] initWithDuration:[self transitionDuration:transitionContext]
                                                         curve:UIViewAnimationCurveLinear
                                                    animations:^{
                                                      hiddenView.alpha = 0;
                                                    }];
  [_animator addCompletion:^(UIViewAnimatingPosition finalPosition) {
    [hiddenView removeFromSuperview];
    [transitionContext completeTransition:!transitionContext.transitionWasCancelled];
  }];
  return _animator;
}

- (void)animationEnded:(BOOL)transitionCompleted
{
  _animator = nil;
}

@end
