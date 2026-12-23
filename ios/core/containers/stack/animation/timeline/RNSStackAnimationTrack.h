#pragma once

#import <UIKit/UIKit.h>
#import "RNSStackAnimationAxis.h"
#import "RNSStackAnimationViewProperty.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationCornerRadius;
@class RNSStackAnimationEasing;
@class RNSStackAnimationLength;
@class RNSStackAnimationKeyframes<ValueType>;

/**
 * A track without keyframes, such as a corner radius, ends at 0 ms and stays the same when scaled or eased.
 */
@interface RNSStackAnimationTrack : NSObject

@property (nonatomic, readonly) NSInteger endMs;

- (instancetype)scaledBy:(double)factor;

- (instancetype)withEasing:(RNSStackAnimationEasing *)easing;

+ (NSArray<RNSStackAnimationTrack *> *)tracks:(NSArray<RNSStackAnimationTrack *> *)tracks scaledBy:(double)factor;

/**
 * Every track scaled so the last one ends at `durationMs`; a list ending at 0 ms has nothing to scale.
 */
+ (NSArray<RNSStackAnimationTrack *> *)tracks:(NSArray<RNSStackAnimationTrack *> *)tracks
                                    retimedTo:(NSInteger)durationMs;

+ (NSArray<RNSStackAnimationTrack *> *)tracks:(NSArray<RNSStackAnimationTrack *> *)tracks
                                   withEasing:(RNSStackAnimationEasing *)easing;

@end

@interface RNSStackAnimationInterpolatedTrack : RNSStackAnimationTrack

@property (nonatomic, readonly) RNSStackAnimationKeyframes *keyframes;

@end

@interface RNSStackAnimationTranslateTrack : RNSStackAnimationInterpolatedTrack

@property (nonatomic, readonly) RNSStackAnimationAxis axis;

- (instancetype)initWithAxis:(RNSStackAnimationAxis)axis
                   keyframes:(RNSStackAnimationKeyframes<RNSStackAnimationLength *> *)keyframes;

@end

@interface RNSStackAnimationPropertyTrack : RNSStackAnimationInterpolatedTrack

@property (nonatomic, readonly) RNSStackAnimationViewProperty viewProperty;

- (instancetype)initWithViewProperty:(RNSStackAnimationViewProperty)viewProperty
                           keyframes:(RNSStackAnimationKeyframes<NSNumber *> *)keyframes;

/**
 * The `UIView` default of `property`: what an omitted endpoint of a custom track stands for.
 */
+ (CGFloat)restValueOfViewProperty:(RNSStackAnimationViewProperty)property;

@end

@interface RNSStackAnimationDimTrack : RNSStackAnimationInterpolatedTrack

@property (nonatomic, readonly) UIColor *color;

- (instancetype)initWithColor:(UIColor *)color keyframes:(RNSStackAnimationKeyframes<NSNumber *> *)keyframes;

@end

/**
 * The radius of the screen's corners, which clips the screen while the track's transition runs.
 */
@interface RNSStackAnimationCornerRadiusTrack : RNSStackAnimationTrack

@property (nonatomic, readonly) RNSStackAnimationCornerRadius *from;
@property (nonatomic, readonly) RNSStackAnimationCornerRadius *to;

- (instancetype)initWithFrom:(RNSStackAnimationCornerRadius *)from to:(RNSStackAnimationCornerRadius *)to;

@end

NS_ASSUME_NONNULL_END
