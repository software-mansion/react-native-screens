#pragma once

#import "RNSStackTransitionAnimator.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationTransitionTimeline;

/**
 * Plays a transition timeline as keyframes of one linear `UIViewPropertyAnimator`.
 */
@interface RNSStackTimelineAnimator : RNSStackTransitionAnimator

- (instancetype)initWithTimeline:(RNSStackAnimationTransitionTimeline *)timeline;

@end

NS_ASSUME_NONNULL_END
