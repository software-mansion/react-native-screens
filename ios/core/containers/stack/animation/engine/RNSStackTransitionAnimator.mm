#import "RNSStackTransitionAnimatorSubclass.h"

@implementation RNSStackTransitionAnimator {
  UIViewPropertyAnimator *_Nullable _animator;
  UIView *_Nullable _disabledContainerView;
}

- (NSTimeInterval)transitionDuration:(nullable id<UIViewControllerContextTransitioning>)transitionContext
{
  [self doesNotRecognizeSelector:_cmd];
  return 0;
}

- (UIViewPropertyAnimator *)propertyAnimatorForTransition:(id<UIViewControllerContextTransitioning>)transitionContext
{
  [self doesNotRecognizeSelector:_cmd];
  return [UIViewPropertyAnimator new];
}

- (UIViewPropertyAnimator *)linearAnimatorForTransition:(id<UIViewControllerContextTransitioning>)transitionContext
                                             animations:(nullable void (^)(void))animations
                                             completion:(nullable void (^)(void))completion
{
  // UIKit adds no Core Animation animation for a property set to the value it already has, and a property animator
  // without animations completes at once, ending the transition early. Animating a hidden view keeps the transition
  // open for its whole duration without changing anything on screen.
  UIView *hiddenView = [UIView new];
  hiddenView.hidden = YES;
  [transitionContext.containerView addSubview:hiddenView];
  UIViewPropertyAnimator *animator =
      [[UIViewPropertyAnimator alloc] initWithDuration:[self transitionDuration:transitionContext]
                                                 curve:UIViewAnimationCurveLinear
                                            animations:^{
                                              hiddenView.alpha = 0;
                                              if (animations != nil) {
                                                animations();
                                              }
                                            }];
  [animator addCompletion:^(UIViewAnimatingPosition finalPosition) {
    [hiddenView removeFromSuperview];
    if (completion != nil) {
      completion();
    }
    [transitionContext completeTransition:!transitionContext.transitionWasCancelled];
  }];
  return animator;
}

- (void)animateTransition:(id<UIViewControllerContextTransitioning>)transitionContext
{
  [[self interruptibleAnimatorForTransition:transitionContext] startAnimation];
}

// UIKit asks for the animator more than once per transition and expects the same object every time, see the
// `interruptibleAnimatorForTransition:` documentation.
- (id<UIViewImplicitlyAnimating>)interruptibleAnimatorForTransition:
    (id<UIViewControllerContextTransitioning>)transitionContext
{
  if (_animator == nil) {
    _animator = [self propertyAnimatorForTransition:transitionContext];
    // Below iOS 26 UIKit drops taps during its own push and pop, while a custom transition lets them reach the
    // screens. From iOS 26 UIKit delivers them too. `animationEnded:` turns interaction back on.
    UIView *containerView = transitionContext.containerView;
    if (@available(iOS 26.0, *)) {
    } else if (containerView.userInteractionEnabled) {
      containerView.userInteractionEnabled = NO;
      _disabledContainerView = containerView;
    }
  }
  return _animator;
}

- (BOOL)isRunning
{
  return _animator.isRunning;
}

- (void)finish
{
  if (!self.isRunning) {
    return;
  }
  // `finishAnimationAtPosition:` needs a stopped animator. It writes the end values and runs the completion, which
  // completes the transition and clears `_animator` inside this call.
  UIViewPropertyAnimator *animator = _animator;
  [animator stopAnimation:NO];
  // A cancelled swipe runs the animator in reverse, towards its start.
  [animator finishAnimationAtPosition:animator.isReversed ? UIViewAnimatingPositionStart : UIViewAnimatingPositionEnd];
}

- (void)animationEnded:(BOOL)transitionCompleted
{
  _disabledContainerView.userInteractionEnabled = YES;
  _disabledContainerView = nil;
  // The animator's completion holds the transition context, which holds this object.
  _animator = nil;
  [_delegate transitionAnimatorDidEnd:self];
}

@end
