#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationEdge.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationLength;
@class RNSStackAnimationTrack;

@interface RNSStackAnimationSlidePresets : NSObject

/**
 * A nil `distance` is the full width or height.
 */
+ (NSArray<RNSStackAnimationTrack *> *)tracksFromEdge:(RNSStackAnimationEdge)edge
                                             distance:(nullable RNSStackAnimationLength *)distance
                                            appearing:(BOOL)isAppearing;

@end

NS_ASSUME_NONNULL_END
