#pragma once

#import <UIKit/UIKit.h>
#import "RNSStackPopGestureTravelProviding.h"

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

/**
 * Edge pan whose pop direction follows `edges`: rightwards from the left edge, leftwards from the right edge.
 */
@interface RNSStackEdgePopGestureRecognizer : UIScreenEdgePanGestureRecognizer <RNSStackPopGestureTravelProviding>

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
