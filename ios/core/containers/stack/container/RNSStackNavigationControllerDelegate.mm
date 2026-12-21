#import "RNSStackNavigationControllerDelegate.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationResolver.h"
#import "RNSStackAnimationTransitionTimeline.h"
#import "RNSStackNoneAnimator.h"
#import "RNSStackScreenController.h"
#import "RNSStackTimelineAnimator.h"

static RNSStackScreenController *_Nullable RNSStackScreenControllerOrNil(UIViewController *controller)
{
  return [controller isKindOfClass:RNSStackScreenController.class] ? static_cast<RNSStackScreenController *>(controller)
                                                                   : nil;
}

@implementation RNSStackNavigationControllerDelegate

- (BOOL)isInteractivePop:(UINavigationControllerOperation)operation
{
#if TARGET_OS_TV
  return NO;
#else
  return _interactivePopTransition != nil && operation == UINavigationControllerOperationPop;
#endif // TARGET_OS_TV
}

- (nullable RNSStackAnimationTransitionTimeline *)transitionTimelineForOperation:
                                                      (UINavigationControllerOperation)operation
                                                              fromViewController:(UIViewController *)fromVC
                                                                toViewController:(UIViewController *)toVC
{
  if ([self isInteractivePop:operation]) {
    // The tracks' curves would move the screens off the finger and ease again after the release. `backGestureEasing` is
    // the gesture's only curve.
    return
        [[RNSStackAnimationResolver backGesturePopTransitionTimelineForOutgoing:RNSStackScreenControllerOrNil(fromVC)]
            withEasing:[RNSStackAnimationEasing named:RNSStackAnimationEasingNameLinear]];
  }
  RNSStackAnimationTransitionKind kind = operation == UINavigationControllerOperationPop
      ? RNSStackAnimationTransitionKindPop
      : RNSStackAnimationTransitionKindPush;
  return [RNSStackAnimationResolver transitionTimelineForKind:kind
                                                     outgoing:RNSStackScreenControllerOrNil(fromVC)
                                                     incoming:RNSStackScreenControllerOrNil(toVC)];
}

- (RNSStackAnimationEasing *)progressEasingForOperation:(UINavigationControllerOperation)operation
                                     fromViewController:(UIViewController *)fromVC
{
  return [self isInteractivePop:operation]
      ? [RNSStackAnimationResolver backGestureEasingForOutgoing:RNSStackScreenControllerOrNil(fromVC)]
      : [RNSStackAnimationEasing named:RNSStackAnimationEasingNameLinear];
}

- (nullable id<UIViewControllerAnimatedTransitioning>)navigationController:
                                                          (UINavigationController *)navigationController
                                           animationControllerForOperation:(UINavigationControllerOperation)operation
                                                        fromViewController:(UIViewController *)fromVC
                                                          toViewController:(UIViewController *)toVC
{
  RNSStackAnimationTransitionTimeline *timeline = [self transitionTimelineForOperation:operation
                                                                    fromViewController:fromVC
                                                                      toViewController:toVC];
  if (timeline == nil) {
    _transitionAnimator = nil;
    return nil;
  }
  // A static timeline gets here with pops UIKit starts itself (back button, back menu, tvOS Menu). The container
  // applies its own static changes without animation, see `applyStackModel:`.
  _transitionAnimator = timeline.isStatic
      ? [RNSStackNoneAnimator new]
      : [[RNSStackTimelineAnimator alloc] initWithTimeline:timeline
                                            progressEasing:[self progressEasingForOperation:operation
                                                                         fromViewController:fromVC]];
  _transitionAnimator.delegate = self;
  return _transitionAnimator;
}

#if !TARGET_OS_TV
- (nullable id<UIViewControllerInteractiveTransitioning>)
                           navigationController:(UINavigationController *)navigationController
    interactionControllerForAnimationController:(id<UIViewControllerAnimatedTransitioning>)animationController
{
  return _interactivePopTransition;
}
#endif // !TARGET_OS_TV

- (void)transitionAnimatorDidEnd:(RNSStackTransitionAnimator *)animator
{
  if (_transitionAnimator == animator) {
    _transitionAnimator = nil;
  }
}

@end
