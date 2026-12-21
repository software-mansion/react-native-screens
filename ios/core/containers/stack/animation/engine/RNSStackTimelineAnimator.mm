#import "RNSStackTimelineAnimator.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationMotionBinding.h"
#import "RNSStackAnimationTransitionTimeline.h"
#import "RNSStackTransitionAnimatorSubclass.h"

@implementation RNSStackTimelineAnimator {
  RNSStackAnimationTransitionTimeline *_timeline;
  RNSStackAnimationEasing *_progressEasing;
}

- (instancetype)initWithTimeline:(RNSStackAnimationTransitionTimeline *)timeline
                  progressEasing:(RNSStackAnimationEasing *)progressEasing
{
  if (self = [super init]) {
    _timeline = timeline;
    _progressEasing = progressEasing;
  }
  return self;
}

- (NSTimeInterval)transitionDuration:(nullable id<UIViewControllerContextTransitioning>)transitionContext
{
  return _timeline.durationMs / 1000.0;
}

- (UIViewPropertyAnimator *)propertyAnimatorForTransition:(id<UIViewControllerContextTransitioning>)transitionContext
{
  UIView *containerView = transitionContext.containerView;
  UIViewController *toController = [transitionContext viewControllerForKey:UITransitionContextToViewControllerKey];
  UIView *toView = [transitionContext viewForKey:UITransitionContextToViewKey];
  UIView *fromView = [transitionContext viewForKey:UITransitionContextFromViewKey];
  toView.frame = [transitionContext finalFrameForViewController:toController];
  if (_timeline.exitZOrder == RNSStackAnimationZOrderOver) {
    [containerView insertSubview:toView belowSubview:fromView];
  } else {
    [containerView addSubview:toView];
  }

  RNSStackAnimationMotionBinding *enterBinding = [[RNSStackAnimationMotionBinding alloc] initWithMotion:_timeline.enter
                                                                                                   view:toView
                                                                                          containerView:containerView];
  RNSStackAnimationMotionBinding *exitBinding = [[RNSStackAnimationMotionBinding alloc] initWithMotion:_timeline.exit
                                                                                                  view:fromView
                                                                                         containerView:containerView];

  [UIView performWithoutAnimation:^{
    [enterBinding writePresentedValues];
    [exitBinding writePresentedValues];
  }];

  // Keyframes inside a property animator take its duration and its timing curve, so the linear animator leaves every
  // track's curve to the keyframes.
  NSInteger durationMs = _timeline.durationMs;
  RNSStackAnimationEasing *progressEasing = _progressEasing;
  NSTimeInterval duration = [self transitionDuration:transitionContext];
  return [self linearAnimatorForTransition:transitionContext
      animations:^{
        [UIView animateKeyframesWithDuration:duration
                                       delay:0
                                     options:UIViewKeyframeAnimationOptionCalculationModeLinear
                                  animations:^{
                                    [enterBinding addKeyframesForDurationMs:durationMs progressEasing:progressEasing];
                                    [exitBinding addKeyframesForDurationMs:durationMs progressEasing:progressEasing];
                                  }
                                  completion:nil];
      }
      completion:^{
        [enterBinding restore];
        [exitBinding restore];
      }];
}

@end
