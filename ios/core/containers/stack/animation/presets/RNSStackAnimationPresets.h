#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationConfig.h"
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackAnimationTransitionTimeline;

@interface RNSStackAnimationPresets : NSObject

/**
 * The transition of `kind` that `config` plays, or nil for UIKit's own transition.
 */
+ (nullable RNSStackAnimationTransitionTimeline *)transitionTimelineForConfig:(id<RNSStackAnimationConfig>)config
                                                                         kind:(RNSStackAnimationTransitionKind)kind;

+ (RNSStackAnimationEasing *)defaultBackGestureEasingForConfig:(id<RNSStackAnimationConfig>)config;

@end

NS_ASSUME_NONNULL_END
