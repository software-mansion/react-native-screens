#import "RNSStackNavigationControllerDelegate.h"
#import "RNSStackNavigationController.h"

@implementation RNSStackNavigationControllerDelegate

- (nullable id<UIViewControllerAnimatedTransitioning>)navigationController:
                                                          (UINavigationController *)navigationController
                                           animationControllerForOperation:(UINavigationControllerOperation)operation
                                                        fromViewController:(UIViewController *)fromVC
                                                          toViewController:(UIViewController *)toVC
{
  // UIKit's default animation.
  return nil;
}

- (void)navigationController:(UINavigationController *)navigationController
       didShowViewController:(UIViewController *)viewController
                    animated:(BOOL)animated
{
  if ([navigationController isKindOfClass:RNSStackNavigationController.class]) {
    [static_cast<RNSStackNavigationController *>(navigationController) didShowViewController];
  }
}

@end
