#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationMotionTimeline;

/**
 * Writes only the properties a track animates, through the view's transform and alpha; the view's frame never
 * changes.
 */
@interface RNSStackAnimationMotionBinding : NSObject

- (instancetype)initWithMotion:(RNSStackAnimationMotionTimeline *)motion
                          view:(UIView *)view
                 containerSize:(CGSize)containerSize;

/**
 * Adds the motion as keyframes, starting at its time 0; call inside `+[UIView animateKeyframesWithDuration:...]`
 * lasting `durationMs`, which the motion must not outlast.
 */
- (void)addKeyframesForDurationMs:(NSInteger)durationMs;

/**
 * Returns the animated properties to their rest values.
 */
- (void)restore;

@end

NS_ASSUME_NONNULL_END
