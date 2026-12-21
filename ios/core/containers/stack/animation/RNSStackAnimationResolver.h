#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;
@class RNSStackAnimationEasing;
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

/**
 * The pop a back swipe plays for `outgoing`: the pop of its back gesture animation, or of its animation when it has
 * none.
 */
+ (nullable RNSStackAnimationTransitionTimeline *)backGesturePopTransitionTimelineForOutgoing:
    (nullable RNSStackScreenController *)outgoing;

/**
 * The curve from the progress of a back swipe that pops `outgoing` to the progress of the transition it plays.
 */
+ (RNSStackAnimationEasing *)backGestureEasingForOutgoing:(nullable RNSStackScreenController *)outgoing;

@end

NS_ASSUME_NONNULL_END
