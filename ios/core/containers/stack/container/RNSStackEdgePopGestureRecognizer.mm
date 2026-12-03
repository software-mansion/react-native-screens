#import "RNSStackEdgePopGestureRecognizer.h"

#if !TARGET_OS_TV

@implementation RNSStackEdgePopGestureRecognizer

- (CGFloat)translationTowardsPop
{
  return [self popDirection] * [self translationInView:self.view].x;
}

- (CGFloat)travelTowardsPop
{
  return self.translationTowardsPop;
}

- (CGFloat)velocityTowardsPop
{
  return [self popDirection] * [self velocityInView:self.view].x;
}

- (CGFloat)popDirection
{
  return self.edges == UIRectEdgeRight ? -1 : 1;
}

@end

#endif // !TARGET_OS_TV
