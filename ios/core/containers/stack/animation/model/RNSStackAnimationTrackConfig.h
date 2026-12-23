#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackAnimationLength;

/**
 * A nil `easing` is the default curve, see `RNSStackAnimationCustomMotion`. Until `delayMs` elapses the property sits
 * at the value the step starts from, not at rest. `durationMs` is at least 1, `delayMs` not negative.
 */
@interface RNSStackAnimationTrackTimingConfig : NSObject

@property (nonatomic, readonly) NSInteger durationMs;
@property (nonatomic, readonly) NSInteger delayMs;
@property (nonatomic, readonly, nullable) RNSStackAnimationEasing *easing;

- (instancetype)initWithDurationMs:(NSInteger)durationMs
                           delayMs:(NSInteger)delayMs
                            easing:(nullable RNSStackAnimationEasing *)easing;

@end

/**
 * One step of a track. Its delay counts from the end of the previous step.
 */
@interface RNSStackAnimationTrackStepConfig<ValueType> : NSObject

@property (nonatomic, readonly, nullable) ValueType to;
@property (nonatomic, readonly) RNSStackAnimationTrackTimingConfig *timing;

- (instancetype)initWithTo:(nullable ValueType)to timing:(RNSStackAnimationTrackTimingConfig *)timing;

@end

/**
 * A track plays its `steps`, at least one, one after another. An omitted endpoint is the property's rest value; with
 * every endpoint omitted the track only lengthens the transition. Opacity and dim values are in [0, 1].
 */
@interface RNSStackAnimationScalarTrackConfig : NSObject

@property (nonatomic, readonly, nullable) NSNumber *from;
@property (nonatomic, readonly) NSArray<RNSStackAnimationTrackStepConfig<NSNumber *> *> *steps;

- (instancetype)initWithFrom:(nullable NSNumber *)from
                       steps:(NSArray<RNSStackAnimationTrackStepConfig<NSNumber *> *> *)steps;

@end

/**
 * An omitted endpoint is zero.
 */
@interface RNSStackAnimationTranslateTrackConfig : NSObject

@property (nonatomic, readonly, nullable) RNSStackAnimationLength *from;
@property (nonatomic, readonly) NSArray<RNSStackAnimationTrackStepConfig<RNSStackAnimationLength *> *> *steps;

- (instancetype)initWithFrom:(nullable RNSStackAnimationLength *)from
                       steps:(NSArray<RNSStackAnimationTrackStepConfig<RNSStackAnimationLength *> *> *)steps;

@end

/**
 * An omitted endpoint is alpha 0; a nil `color` is `defaultDimColor`.
 */
@interface RNSStackAnimationDimTrackConfig : RNSStackAnimationScalarTrackConfig

@property (nonatomic, readonly, nullable) UIColor *color;

- (instancetype)initWithColor:(nullable UIColor *)color
                         from:(nullable NSNumber *)from
                        steps:(NSArray<RNSStackAnimationTrackStepConfig<NSNumber *> *> *)steps;

@end

NS_ASSUME_NONNULL_END
