#import "RNSSafeAreaProviderController.h"

@implementation RNSSafeAreaProviderController

- (void)viewSafeAreaInsetsDidChange
{
  [super viewSafeAreaInsetsDidChange];
  [self.delegate safeAreaProviderControllerViewSafeAreaInsetsDidChange:self];
}

#pragma mark - RNSOrientationProviding

- (RNSOrientation)evaluateOrientation
{
  UIViewController *lastChild = self.childViewControllers.lastObject;
  if ([lastChild respondsToSelector:@selector(evaluateOrientation)]) {
    id<RNSOrientationProviding> child = static_cast<id<RNSOrientationProviding>>(lastChild);
    return [child evaluateOrientation];
  }

  return RNSOrientationInherit;
}

@end
