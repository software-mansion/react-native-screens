#import "RNSStackContentPopGestureRecognizer.h"
#import <UIKit/UIGestureRecognizerSubclass.h>

#if !TARGET_OS_TV

// UIKit's content swipe begins once the finger has travelled 30 pt towards the pop and fails at 30 pt the other way
// (measured on iOS 26.5 and 27.2).
static const CGFloat RNSStackContentPopBeginDistance = 30;
// Our own limit for "mostly horizontal": it gave the same result as UIKit's content swipe for drags at 30, 40, 45 and
// 60 degrees (measured on iOS 26.5 and 27.2).
static const CGFloat RNSStackContentPopVerticalSlop = 10;

@implementation RNSStackContentPopGestureRecognizer {
  CGPoint _touchDownLocation;
}

- (instancetype)initWithTarget:(nullable id)target action:(nullable SEL)action
{
  if (self = [super initWithTarget:target action:action]) {
    // Our own limits: one finger, and no pointer drags.
    self.maximumNumberOfTouches = 1;
    self.allowedTouchTypes = @[ @(UITouchTypeDirect), @(UITouchTypePencil) ];
    // Two-finger trackpad scrolling. A scroll has no touches, so the begin rule in `touchesMoved:` does not apply to
    // it; see `isScrollTowardsPop:` in the pop gesture delegate.
    self.allowedScrollTypesMask = UIScrollTypeMaskContinuous;
  }
  return self;
}

- (void)touchesBegan:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event
{
  if (self.state == UIGestureRecognizerStatePossible) {
    // UIKit's content swipe does nothing once a second finger lands before it begins (measured on iOS 27.2).
    if (self.numberOfTouches + touches.count > 1) {
      self.state = UIGestureRecognizerStateFailed;
      return;
    }
    _touchDownLocation = [touches.anyObject locationInView:self.view];
  }
  [super touchesBegan:touches withEvent:event];
}

- (void)touchesMoved:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event
{
  if (self.state != UIGestureRecognizerStatePossible) {
    [super touchesMoved:touches withEvent:event];
    return;
  }
  UITouch *touch = touches.anyObject;
  CGPoint location = [touch locationInView:self.view];
  CGFloat travel = [self popSign] * (location.x - _touchDownLocation.x);
  CGFloat verticalTravel = ABS(location.y - _touchDownLocation.y);
  if (travel <= -RNSStackContentPopBeginDistance ||
      (verticalTravel > RNSStackContentPopVerticalSlop && verticalTravel > ABS(travel))) {
    self.state = UIGestureRecognizerStateFailed;
    return;
  }
  // `super` would begin after its own, shorter distance. Held-back moves still count: on the first forwarded move it
  // begins in this call, with a velocity that matches the finger (measured on iOS 26.5 and 27.2).
  if (travel < RNSStackContentPopBeginDistance) {
    return;
  }
  [super touchesMoved:touches withEvent:event];
  if (self.state == UIGestureRecognizerStateBegan) {
    // UIKit's content swipe begins with the last step of the finger as its translation, so the screen trails the
    // finger by the begin distance minus that step (measured on iOS 26.5 and 27.2).
    CGPoint previousLocation = [touch previousLocationInView:self.view];
    [self setTranslation:CGPointMake(location.x - previousLocation.x, location.y - previousLocation.y)
                  inView:self.view];
    _heldBackTravel = [self popSign] * (previousLocation.x - _touchDownLocation.x);
  }
}

- (void)reset
{
  [super reset];
  _heldBackTravel = 0;
}

- (CGFloat)popSign
{
  return _layoutDirection == UIUserInterfaceLayoutDirectionRightToLeft ? -1 : 1;
}

@end

#endif // !TARGET_OS_TV
