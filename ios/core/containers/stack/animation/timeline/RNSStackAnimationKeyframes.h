#pragma once

#import <CoreGraphics/CoreGraphics.h>
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;

/**
 * A value on the screen's timeline, in absolute milliseconds. `easing` is the curve of the segment that ends at this
 * keyframe.
 */
@interface RNSStackAnimationKeyframe<ValueType> : NSObject

@property (nonatomic, readonly) NSInteger timeMs;
@property (nonatomic, readonly) ValueType value;
@property (nonatomic, readonly) RNSStackAnimationEasing *easing;

- (instancetype)initWithTimeMs:(NSInteger)timeMs value:(ValueType)value easing:(RNSStackAnimationEasing *)easing;

@end

/**
 * The values around a time and the eased progress from `from` to `to`.
 */
@interface RNSStackAnimationKeyframeSegment<ValueType> : NSObject

@property (nonatomic, readonly) ValueType from;
@property (nonatomic, readonly) ValueType to;
@property (nonatomic, readonly) CGFloat progress;

@end

/**
 * At least two keyframes, at times that are not negative and do not decrease.
 */
@interface RNSStackAnimationKeyframes<ValueType> : NSObject

@property (nonatomic, readonly) NSArray<RNSStackAnimationKeyframe<ValueType> *> *list;
@property (nonatomic, readonly) NSInteger endMs;

- (instancetype)initWithList:(NSArray<RNSStackAnimationKeyframe<ValueType> *> *)list;

+ (instancetype)between:(ValueType)from
                    and:(ValueType)to
                startMs:(NSInteger)startMs
             durationMs:(NSInteger)durationMs
                 easing:(RNSStackAnimationEasing *)easing;

/**
 * The first keyframe's time and every segment's length multiplied by `factor`, each rounded to whole milliseconds on
 * its own, so a segment keeps its length wherever it starts.
 */
- (instancetype)scaledBy:(double)factor;

- (instancetype)withEasing:(RNSStackAnimationEasing *)easing;

/**
 * Before the first keyframe the first segment at progress 0, after the last the last segment at progress 1; a segment
 * of 0 ms is a jump.
 */
- (RNSStackAnimationKeyframeSegment<ValueType> *)segmentAtMs:(double)timeMs;

@end

NS_ASSUME_NONNULL_END
