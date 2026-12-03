#import "RNSStackContentPopGestureRecognizer.h"
#import <UIKit/UIGestureRecognizerSubclass.h>

#if !TARGET_OS_TV

// What the comments below say about UIKit is undocumented and measured on iOS 26.5 and 27.2, unless they say otherwise.

// UIKit's content swipe begins once the finger has travelled 30 pt towards the pop and fails at 30 pt the other way.
static const CGFloat RNSStackContentPopBeginDistance = 30;
// Our own limit for "mostly horizontal": it gave the same result as UIKit's content swipe for drags at 30, 40, 45 and
// 60 degrees.
static const CGFloat RNSStackContentPopVerticalSlop = 10;

@implementation RNSStackContentPopGestureRecognizer {
  CGPoint _touchDownLocation;
}

- (instancetype)initWithTarget:(nullable id)target action:(nullable SEL)action
{
  if (self = [super initWithTarget:target action:action]) {
    // One finger, like UIKit's content swipe. A pan fails when another finger lands before it begins and ignores it
    // afterwards, so the touch methods below see a single touch. Pointer drags are refused, which UIKit's content swipe
    // likely does too (not measured). Allowing Pencil is our choice.
    self.maximumNumberOfTouches = 1;
    self.allowedTouchTypes = @[ @(UITouchTypeDirect), @(UITouchTypePencil) ];
  }
  return self;
}

- (void)touchesBegan:(NSSet<UITouch *> *)touches withEvent:(UIEvent *)event
{
  if (self.state == UIGestureRecognizerStatePossible) {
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
  CGFloat travel = [self popDirection] * (location.x - _touchDownLocation.x);
  CGFloat verticalTravel = ABS(location.y - _touchDownLocation.y);
  if (travel <= -RNSStackContentPopBeginDistance ||
      (verticalTravel > RNSStackContentPopVerticalSlop && verticalTravel > ABS(travel))) {
    self.state = UIGestureRecognizerStateFailed;
    return;
  }
  // `super` would begin after its own, shorter distance. On the first forwarded move it begins in this call, and its
  // velocity matches the finger's although the earlier moves were held back.
  if (travel < RNSStackContentPopBeginDistance) {
    return;
  }
  [super touchesMoved:touches withEvent:event];
  if (self.state == UIGestureRecognizerStateBegan) {
    // UIKit's content swipe begins with the last step of the finger as its translation, so the screen trails the
    // finger by the begin distance minus that step.
    CGPoint previousLocation = [touch previousLocationInView:self.view];
    [self setTranslation:CGPointMake(location.x - previousLocation.x, location.y - previousLocation.y)
                  inView:self.view];
  }
}

- (CGFloat)translationTowardsPop
{
  return [self popDirection] * [self translationInView:self.view].x;
}

// Counts from the touch-down, so the release includes the held-back begin distance: a slow swipe from the middle then
// finishes closer to where UIKit's content swipe does. At `Ended` the location is where the last touch lifted.
- (CGFloat)travelTowardsPop
{
  return [self popDirection] * ([self locationInView:self.view].x - _touchDownLocation.x);
}

- (CGFloat)velocityTowardsPop
{
  return [self popDirection] * [self velocityInView:self.view].x;
}

// As for UIKit's content swipe on the same view; see `updateViewSemanticContentAttribute` in
// `RNSStackNavigationController`.
- (CGFloat)popDirection
{
  UISemanticContentAttribute attribute = self.view.semanticContentAttribute;
  return [UIView userInterfaceLayoutDirectionForSemanticContentAttribute:attribute] ==
          UIUserInterfaceLayoutDirectionRightToLeft
      ? -1
      : 1;
}

@end

#endif // !TARGET_OS_TV
