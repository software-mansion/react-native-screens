#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackAnimationMotionTimeline;

/**
 * Writes only the properties a track animates, through the view's transform and alpha and the scrim; the view's
 * frame never changes.
 */
@interface RNSStackAnimationMotionBinding : NSObject

/**
 * Call once `view` is in the transition's `containerView`, while `containerView` is untransformed; a dim track adds
 * its scrim as the last subview of `view` and a corner radius track clips `view` until `restore`.
 */
- (instancetype)initWithMotion:(RNSStackAnimationMotionTimeline *)motion
                          view:(UIView *)view
                 containerView:(UIView *)containerView;

/**
 * Writes the values the view shows on screen to the properties the motion animates. Call outside any animation,
 * before `addKeyframesForDurationMs:progressEasing:`.
 */
- (void)writePresentedValues;

/**
 * Adds the motion as keyframes, starting at its time 0; call inside `+[UIView animateKeyframesWithDuration:...]`
 * lasting `durationMs`, which the motion must not outlast. `progressEasing` maps the progress of that animation to
 * the progress of the transition.
 */
- (void)addKeyframesForDurationMs:(NSInteger)durationMs progressEasing:(RNSStackAnimationEasing *)progressEasing;

/**
 * Returns the animated properties to their rest values.
 */
- (void)restore;

@end

NS_ASSUME_NONNULL_END
