#pragma once

#import <UIKit/UIKit.h>
#import "RNSDefines.h"

NS_ASSUME_NONNULL_BEGIN

#if RNS_STACK_CORNER_CONFIGURATION_AVAILABLE

/**
 * Resolves the `'system'` corner radius of a stack screen.
 */
@interface RNSStackAnimationSystemCornerRadiusResolver : NSObject

/**
 * The corners UIKit gives a view that fills `hostView`, as fixed radii. `hostView` must be untransformed. nil outside
 * a window. Adds a hidden subview to `hostView` for the read and removes it before returning.
 */
+ (nullable UICornerConfiguration *)fixedCornerConfigurationFillingView:(UIView *)hostView
    API_AVAILABLE(ios(26.0), tvos(26.0), visionos(26.0));

@end

#endif // RNS_STACK_CORNER_CONFIGURATION_AVAILABLE

NS_ASSUME_NONNULL_END
