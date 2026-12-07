#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackAnimationLength;

/**
 * A nil `easing` is the default curve, see `RNSStackAnimationCustomMotion`. Until `delayMs` elapses the property sits
 * at the track's `from` value, not at rest. `durationMs` is at least 1, `delayMs` not negative.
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
 * An omitted endpoint is the property's rest value; with both omitted the track only lengthens the transition.
 */
@interface RNSStackAnimationTrackConfig : NSObject

@property (nonatomic, readonly) RNSStackAnimationTrackTimingConfig *timing;

- (instancetype)initWithTiming:(RNSStackAnimationTrackTimingConfig *)timing;

@end

/**
 * Opacity and dim values are in [0, 1].
 */
@interface RNSStackAnimationScalarTrackConfig : RNSStackAnimationTrackConfig

@property (nonatomic, readonly, nullable) NSNumber *from;
@property (nonatomic, readonly, nullable) NSNumber *to;

- (instancetype)initWithFrom:(nullable NSNumber *)from
                          to:(nullable NSNumber *)to
                      timing:(RNSStackAnimationTrackTimingConfig *)timing;

@end

/**
 * An omitted endpoint is zero.
 */
@interface RNSStackAnimationTranslateTrackConfig : RNSStackAnimationTrackConfig

@property (nonatomic, readonly, nullable) RNSStackAnimationLength *from;
@property (nonatomic, readonly, nullable) RNSStackAnimationLength *to;

- (instancetype)initWithFrom:(nullable RNSStackAnimationLength *)from
                          to:(nullable RNSStackAnimationLength *)to
                      timing:(RNSStackAnimationTrackTimingConfig *)timing;

@end

/**
 * An omitted endpoint is alpha 0; a nil `color` is `defaultDimColor`.
 */
@interface RNSStackAnimationDimTrackConfig : RNSStackAnimationScalarTrackConfig

@property (nonatomic, readonly, nullable) UIColor *color;

- (instancetype)initWithColor:(nullable UIColor *)color
                         from:(nullable NSNumber *)from
                           to:(nullable NSNumber *)to
                       timing:(RNSStackAnimationTrackTimingConfig *)timing;

@end

NS_ASSUME_NONNULL_END
