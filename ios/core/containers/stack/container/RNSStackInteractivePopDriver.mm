#import "RNSStackInteractivePopDriver.h"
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
  // The top screen when a swipe on a pop without animation began. A change during the swipe applies at once, as no
  // transition holds it back, so the release pops only this screen, unless the swipe began during the stack's own
  // transition, such as a cancelled swipe's slide-back: the pop finishes it first and pops the screen it leaves on top.
  __weak UIViewController *_Nullable _screenPoppedOnRelease;
}

- (instancetype)initWithNavigationController:(RNSStackNavigationController *)navigationController
{
  if (self = [super init]) {
    _navigationController = navigationController;
  }
  return self;
}

- (void)handlePopGesture:(UIGestureRecognizer<RNSStackPopGestureTravelProviding> *)recognizer
{
  switch (recognizer.state) {
    case UIGestureRecognizerStateBegan: {
      _screenPoppedOnRelease = nil;
      if ([_navigationController isSwipePopStatic]) {
        _screenPoppedOnRelease = _navigationController.topViewController;
        break;
      }
      _transition = [UIPercentDrivenInteractiveTransition new];
      [_navigationController popWithInteractiveTransition:_transition];
      // A pop UIKit refused or played on its own leaves nothing to drive.
      if (!_navigationController.transitionCoordinator.isInteractive) {
        _transition = nil;
      }
      break;
    }
    case UIGestureRecognizerStateChanged:
      [_transition updateInteractiveTransition:[self fractionOfWidth:recognizer.translationTowardsPop]];
      break;
    case UIGestureRecognizerStateEnded: {
      // The release rule counts the recognizer's travel, not the translation the screen follows.
      CGFloat fraction = [self fractionOfWidth:recognizer.travelTowardsPop];
      CGFloat velocity = recognizer.velocityTowardsPop;
      BOOL finish = [self shouldFinishAtFraction:fraction velocity:velocity];
      [self popScreenHeldUntilReleaseIfFinishing:finish];
      [self settleFinishing:finish velocity:velocity];
      break;
    }
    case UIGestureRecognizerStateCancelled:
      _screenPoppedOnRelease = nil;
      [self settleFinishing:NO velocity:0];
      break;
    default:
      break;
  }
}

- (void)popScreenHeldUntilReleaseIfFinishing:(BOOL)finish
{
  UIViewController *screen = _screenPoppedOnRelease;
  _screenPoppedOnRelease = nil;
  if (!finish || screen == nil) {
    return;
  }
  if (_navigationController.topViewController == screen) {
    // `animated:YES` would play `RNSStackNoneAnimator`: on 26 and later it blurs the bar items, and on 27 it can show
    // the old bar for one frame. Without animation the screens and the bar swap in one frame, as for a JS pop with
    // `none` (undocumented, 18 and 27). The recognizer has left `Began`, so the pop takes the programmatic path in
    // `popViewControllerAnimated:` and the screen leaves the stack model at once.
    [_navigationController popViewControllerAnimated:NO];
  }
}

- (CGFloat)fractionOfWidth:(CGFloat)distance
{
  return MIN(MAX(distance / [self width], 0), 1);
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
