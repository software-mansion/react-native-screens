#pragma once

#import "RNSStackTransitionAnimator.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackAnimationTransitionTimeline;

/**
 * Plays a transition timeline as keyframes of one linear `UIViewPropertyAnimator`.
 */
@interface RNSStackTimelineAnimator : RNSStackTransitionAnimator

- (instancetype)initWithTimeline:(RNSStackAnimationTransitionTimeline *)timeline
                  progressEasing:(RNSStackAnimationEasing *)progressEasing;

@end

NS_ASSUME_NONNULL_END
