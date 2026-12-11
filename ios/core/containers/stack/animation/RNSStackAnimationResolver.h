#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;
@class RNSStackAnimationTransitionTimeline;

@interface RNSStackAnimationResolver : NSObject

/**
 * A push plays the incoming screen's push transition, a pop the outgoing screen's pop transition, from the config at
 * the call; nil as in `+[RNSStackAnimationPresets transitionTimelineForConfig:kind:]`.
 */
+ (nullable RNSStackAnimationTransitionTimeline *)
    transitionTimelineForKind:(RNSStackAnimationTransitionKind)kind
                     outgoing:(nullable RNSStackScreenController *)outgoing
                     incoming:(nullable RNSStackScreenController *)incoming;

@end

NS_ASSUME_NONNULL_END
