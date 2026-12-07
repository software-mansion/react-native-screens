#pragma once

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationCustomMotionConfig;
@class RNSStackAnimationTrack;

@interface RNSStackAnimationCustomMotion : NSObject

/**
 * `translateX` is physical: it never mirrors in a right-to-left container.
 */
+ (NSArray<RNSStackAnimationTrack *> *)tracksForConfig:(RNSStackAnimationCustomMotionConfig *)config;

@end

NS_ASSUME_NONNULL_END
