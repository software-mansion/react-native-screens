#import "UIGestureRecognizer+RNSUtility.h"

@implementation UIGestureRecognizer (RNSUtility)

- (void)rnscreens_cancelRecognition
{
  if (!self.enabled) {
    return;
  }
  self.enabled = NO;
  self.enabled = YES;
}

@end
