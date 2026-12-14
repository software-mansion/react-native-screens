#import "RNSStackAnimationSystemCornerRadiusResolver.h"

#if RNS_STACK_CORNER_CONFIGURATION_AVAILABLE

@implementation RNSStackAnimationSystemCornerRadiusResolver

+ (nullable UICornerConfiguration *)fixedCornerConfigurationFillingView:(UIView *)hostView
{
  if (hostView.window == nil) {
    return nil;
  }
  // Read through a temporary view. Reading a window's corner configuration makes UIKit draw its own cards square.
  UIView *helperView = [[UIView alloc] initWithFrame:hostView.bounds];
  helperView.hidden = YES;
  [hostView insertSubview:helperView atIndex:0];
  // The form that resolves each corner on its own; the uniform form gives all four the same radius.
  helperView.cornerConfiguration =
      [UICornerConfiguration configurationWithRadius:[UICornerRadius containerConcentricRadius]];
  UICornerConfiguration *configuration = [UICornerConfiguration
      configurationWithTopLeftRadius:[self fixedRadiusOfView:helperView corner:UIRectCornerTopLeft]
                      topRightRadius:[self fixedRadiusOfView:helperView corner:UIRectCornerTopRight]
                    bottomLeftRadius:[self fixedRadiusOfView:helperView corner:UIRectCornerBottomLeft]
                   bottomRightRadius:[self fixedRadiusOfView:helperView corner:UIRectCornerBottomRight]];
  [helperView removeFromSuperview];
  return configuration;
}

// With several corners `effectiveRadiusForCorner:` returns the largest radius, so each corner is read on its own.
+ (UICornerRadius *)fixedRadiusOfView:(UIView *)view
                               corner:(UIRectCorner)corner API_AVAILABLE(ios(26.0), tvos(26.0), visionos(26.0))
{
  return [UICornerRadius fixedRadius:[view effectiveRadiusForCorner:corner]];
}

@end

#endif // RNS_STACK_CORNER_CONFIGURATION_AVAILABLE
