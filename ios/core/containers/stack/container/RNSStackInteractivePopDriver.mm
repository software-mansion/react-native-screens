#import "RNSStackInteractivePopDriver.h"
#import "RNSStackNavigationController.h"

#if !TARGET_OS_TV

// UIKit's own pop transition lasts 0.35 s (read on 18.6 and 27.2).
static const NSTimeInterval RNSStackInteractivePopTransitionDuration = 0.35;
// UIKit's back swipe comes to rest about 0.25 s after a slow release, from any position (measured on 18.6 and 27.2).
static const NSTimeInterval RNSStackInteractivePopSettleDuration = 0.25;

@implementation RNSStackInteractivePopDriver {
  __weak RNSStackNavigationController *_navigationController;
  UIPercentDrivenInteractiveTransition *_Nullable _transition;
}

- (instancetype)initWithNavigationController:(RNSStackNavigationController *)navigationController
{
  if (self = [super init]) {
    _navigationController = navigationController;
  }
  return self;
}

- (void)handlePopGesture:(UIScreenEdgePanGestureRecognizer *)recognizer
{
  switch (recognizer.state) {
    case UIGestureRecognizerStateBegan: {
      _transition = [UIPercentDrivenInteractiveTransition new];
      [_navigationController popWithInteractiveTransition:_transition];
      // A pop UIKit refused or played on its own leaves nothing to drive.
      if (!_navigationController.transitionCoordinator.isInteractive) {
        _transition = nil;
      }
      break;
    }
    case UIGestureRecognizerStateChanged:
      [_transition updateInteractiveTransition:[self fractionOfRecognizer:recognizer]];
      break;
    case UIGestureRecognizerStateEnded: {
      CGFloat fraction = [self fractionOfRecognizer:recognizer];
      CGFloat velocity = [self velocityOfRecognizer:recognizer];
      [self settleFinishing:[self shouldFinishAtFraction:fraction velocity:velocity] velocity:velocity];
      break;
    }
    case UIGestureRecognizerStateCancelled:
    case UIGestureRecognizerStateFailed:
      [self settleFinishing:NO velocity:0];
      break;
    default:
      break;
  }
}

// The part of the width the finger has moved towards the pop, from the edge the recognizer listens on.
- (CGFloat)fractionOfRecognizer:(UIScreenEdgePanGestureRecognizer *)recognizer
{
  UIView *view = _navigationController.view;
  CGFloat translation = [self directionOfRecognizer:recognizer] * [recognizer translationInView:view].x;
  return MIN(MAX(translation / [self width], 0), 1);
}

// Points per second towards the pop.
- (CGFloat)velocityOfRecognizer:(UIScreenEdgePanGestureRecognizer *)recognizer
{
  return [self directionOfRecognizer:recognizer] * [recognizer velocityInView:_navigationController.view].x;
}

- (CGFloat)directionOfRecognizer:(UIScreenEdgePanGestureRecognizer *)recognizer
{
  return recognizer.edges == UIRectEdgeRight ? -1 : 1;
}

- (CGFloat)width
{
  return MAX(_navigationController.view.bounds.size.width, 1);
}

// Approximates UIKit's back swipe: a flick above 0.4 in velocity * 0.35 / width finishes towards the pop and cancels
// back towards the edge, otherwise the swipe finishes past half the width. No public value; measured on 18.6 and 27.2.
- (BOOL)shouldFinishAtFraction:(CGFloat)fraction velocity:(CGFloat)velocity
{
  CGFloat flick = velocity * RNSStackInteractivePopTransitionDuration / [self width];
  if (ABS(flick) > 0.4) {
    return flick > 0;
  }
  return fraction > 0.5;
}

- (void)settleFinishing:(BOOL)finish velocity:(CGFloat)velocity
{
  UIPercentDrivenInteractiveTransition *transition = _transition;
  _transition = nil;
  if (transition == nil) {
    return;
  }
  // A spring timing curve makes UIKit replace the transition's keyframes with springs straight to their final values
  // (undocumented, observed on 18 and 27): the authored path is lost, and a cancel ends on what the screens showed
  // before the transition instead of its start. A cubic curve keeps the keyframes and paces the whole timeline,
  // resuming at the time where the curve reaches the current progress.
  // The control points come from Core Animation's easeInEaseOut, the curve UIKit's ease-in-out animations use.
  float points[2][2];
  CAMediaTimingFunction *easeInOut = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut];
  [easeInOut getControlPointAtIndex:1 values:points[0]];
  [easeInOut getControlPointAtIndex:2 values:points[1]];
  CGPoint control1 = CGPointMake(points[0][0], points[0][1]);
  CGPoint control2 = CGPointMake(points[1][0], points[1][1]);
  UICubicTimingParameters *curve = [[UICubicTimingParameters alloc] initWithControlPoint1:control1
                                                                            controlPoint2:control2];
  CGFloat parameter = [self parameterOfCurve:curve atProgress:transition.percentComplete];
  CGFloat curveTime = [self cubicAt:parameter control1:control1.x control2:control2.x];
  CGFloat remainingCurveTime = finish ? 1 - curveTime : curveTime;
  NSTimeInterval settleDuration = RNSStackInteractivePopSettleDuration;
  CGFloat progressVelocity = (finish ? velocity : -velocity) / [self width];
  if (progressVelocity > 0) {
    // A flick shortens the settle so that it starts no slower than the finger moved.
    CGFloat slope = [self cubicSlopeAt:parameter control1:control1.y control2:control2.y] /
        [self cubicSlopeAt:parameter control1:control1.x control2:control2.x];
    settleDuration = MIN(settleDuration, slope * remainingCurveTime / progressVelocity);
  }
  // The 0.1 floor has no reference: `completionSpeed` must stay above 0.
  transition.completionSpeed = MAX(remainingCurveTime * transition.duration / settleDuration, 0.1);
  transition.timingCurve = curve;
  if (finish) {
    [transition finishInteractiveTransition];
  } else {
    [transition cancelInteractiveTransition];
  }
}

// Bezier parameter at which the curve reaches `progress`, found by bisection.
- (CGFloat)parameterOfCurve:(UICubicTimingParameters *)curve atProgress:(CGFloat)progress
{
  CGFloat low = 0;
  CGFloat high = 1;
  for (int i = 0; i < 20; i++) {
    CGFloat parameter = (low + high) / 2;
    if ([self cubicAt:parameter control1:curve.controlPoint1.y control2:curve.controlPoint2.y] < progress) {
      low = parameter;
    } else {
      high = parameter;
    }
  }
  return (low + high) / 2;
}

// One coordinate of a cubic Bezier from 0 to 1.
- (CGFloat)cubicAt:(CGFloat)parameter control1:(CGFloat)control1 control2:(CGFloat)control2
{
  CGFloat rest = 1 - parameter;
  return 3 * rest * rest * parameter * control1 + 3 * rest * parameter * parameter * control2 +
      parameter * parameter * parameter;
}

- (CGFloat)cubicSlopeAt:(CGFloat)parameter control1:(CGFloat)control1 control2:(CGFloat)control2
{
  CGFloat rest = 1 - parameter;
  return 3 * rest * rest * control1 + 6 * rest * parameter * (control2 - control1) +
      3 * parameter * parameter * (1 - control2);
}

@end

#endif // !TARGET_OS_TV
