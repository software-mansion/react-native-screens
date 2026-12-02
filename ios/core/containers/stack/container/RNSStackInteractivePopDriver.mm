#import "RNSStackInteractivePopDriver.h"
#import "RNSStackContentPopGestureRecognizer.h"
#import "RNSStackNavigationController.h"

#if !TARGET_OS_TV

// UIKit's back swipe comes to rest about 0.25 s after a slow release, from any position (measured on 18.6 and 27.2).
static const NSTimeInterval RNSStackInteractivePopSettleDuration = 0.25;
// Release speed above which UIKit's back swipe follows the flick instead of the position. Fitted to UIKit releases
// measured on 18.6 and 27.2; there is no public value.
static const CGFloat RNSStackInteractivePopFlickWidthsPerSecond = 1.14;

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

- (void)handlePopGesture:(UIPanGestureRecognizer *)recognizer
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
      CGFloat fraction = [self releaseFractionOfRecognizer:recognizer];
      CGFloat velocity = [self velocityOfRecognizer:recognizer];
      [self settleFinishing:[self shouldFinishAtFraction:fraction velocity:velocity] velocity:velocity];
      break;
    }
    case UIGestureRecognizerStateCancelled:
      [self settleFinishing:NO velocity:0];
      break;
    default:
      break;
  }
}

// The part of the width the translation covers towards the pop.
- (CGFloat)fractionOfRecognizer:(UIPanGestureRecognizer *)recognizer
{
  UIView *view = _navigationController.view;
  CGFloat translation = [self popSign] * [recognizer translationInView:view].x;
  return MIN(MAX(translation / [self width], 0), 1);
}

// The release counts the finger's whole travel, held-back part included, which brings a slow content swipe from the
// middle closer to where UIKit's finishes (measured, no documented value). The screen keeps trailing the finger.
- (CGFloat)releaseFractionOfRecognizer:(UIPanGestureRecognizer *)recognizer
{
  CGFloat travel = [self popSign] * [recognizer translationInView:_navigationController.view].x;
  if ([recognizer isKindOfClass:RNSStackContentPopGestureRecognizer.class]) {
    travel += ((RNSStackContentPopGestureRecognizer *)recognizer).heldBackTravel;
  }
  return MIN(MAX(travel / [self width], 0), 1);
}

// Points per second towards the pop.
- (CGFloat)velocityOfRecognizer:(UIPanGestureRecognizer *)recognizer
{
  return [self popSign] * [recognizer velocityInView:_navigationController.view].x;
}

// 1 when the swipe pops rightwards, -1 when leftwards.
- (CGFloat)popSign
{
  return [_navigationController popGestureLayoutDirection] == UIUserInterfaceLayoutDirectionRightToLeft ? -1 : 1;
}

- (CGFloat)width
{
  return MAX(_navigationController.view.bounds.size.width, 1);
}

// Approximates UIKit's back swipe: a flick finishes towards the pop and cancels back towards the edge, a slower release
// finishes past half the width.
- (BOOL)shouldFinishAtFraction:(CGFloat)fraction velocity:(CGFloat)velocity
{
  CGFloat widthsPerSecond = velocity / [self width];
  if (ABS(widthsPerSecond) > RNSStackInteractivePopFlickWidthsPerSecond) {
    return widthsPerSecond > 0;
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
  // (undocumented, observed on 18 and 27), so a cancel ends on what the screens showed before the transition instead
  // of its start. A cubic curve keeps the keyframes.
  // The control points come from Core Animation's easeInEaseOut, the curve UIKit's ease-in-out animations use.
  float points[2][2];
  CAMediaTimingFunction *easeInOut = [CAMediaTimingFunction functionWithName:kCAMediaTimingFunctionEaseInEaseOut];
  [easeInOut getControlPointAtIndex:1 values:points[0]];
  [easeInOut getControlPointAtIndex:2 values:points[1]];
  CGPoint control1 = CGPointMake(points[0][0], points[0][1]);
  CGPoint control2 = CGPointMake(points[1][0], points[1][1]);
  UICubicTimingParameters *curve = [[UICubicTimingParameters alloc] initWithControlPoint1:control1
                                                                            controlPoint2:control2];
  // On release UIKit does not restart the curve: it resumes it at the curve time where the curve reaches the current
  // progress and paces the whole timeline with it (measured, not documented). The remaining curve time is therefore
  // counted from there, and `completionSpeed` below makes it last the settle duration.
  CGFloat parameter = [self parameterOfCurve:curve atProgress:transition.percentComplete];
  CGFloat curveTime = [self cubicAt:parameter control1:control1.x control2:control2.x];
  CGFloat remainingCurveTime = finish ? 1 - curveTime : curveTime;
  NSTimeInterval settleDuration = RNSStackInteractivePopSettleDuration;
  CGFloat progressVelocity = (finish ? velocity : -velocity) / [self width];
  if (progressVelocity > 0) {
    // After a flick the settle must start no slower than the finger, or the screen brakes on release. Its starting
    // speed is the curve's slope at the resume time scaled by the timeline's pace, so a faster finger shortens it.
    CGFloat slope = [self cubicSlopeAt:parameter control1:control1.y control2:control2.y] /
        [self cubicSlopeAt:parameter control1:control1.x control2:control2.x];
    // The slope is 0 at the curve's ends, where a flick would settle in one frame. The 0.1 s floor has no reference.
    settleDuration = MAX(MIN(settleDuration, slope * remainingCurveTime / progressVelocity), 0.1);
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
