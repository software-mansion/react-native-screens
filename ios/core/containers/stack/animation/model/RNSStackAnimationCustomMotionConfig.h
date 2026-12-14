#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationConfig.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationCornerRadius;
@class RNSStackAnimationDimTrackConfig;
@class RNSStackAnimationScalarTrackConfig;
@class RNSStackAnimationTranslateTrackConfig;

/**
 * A property without a track stays at rest; `scaleX` and `scaleY` take their axis over `scale`.
 */
@interface RNSStackAnimationCustomMotionConfig : NSObject <RNSStackAnimationMotionConfig>

@property (nonatomic, readonly, nullable) RNSStackAnimationTranslateTrackConfig *translateX;
@property (nonatomic, readonly, nullable) RNSStackAnimationTranslateTrackConfig *translateY;
@property (nonatomic, readonly, nullable) RNSStackAnimationScalarTrackConfig *opacity;
@property (nonatomic, readonly, nullable) RNSStackAnimationScalarTrackConfig *scale;
@property (nonatomic, readonly, nullable) RNSStackAnimationScalarTrackConfig *scaleX;
@property (nonatomic, readonly, nullable) RNSStackAnimationScalarTrackConfig *scaleY;
@property (nonatomic, readonly, nullable) RNSStackAnimationScalarTrackConfig *rotate;
@property (nonatomic, readonly, nullable) RNSStackAnimationDimTrackConfig *dim;
@property (nonatomic, readonly, nullable) RNSStackAnimationCornerRadius *cornerRadius;

- (instancetype)initWithTranslateX:(nullable RNSStackAnimationTranslateTrackConfig *)translateX
                        translateY:(nullable RNSStackAnimationTranslateTrackConfig *)translateY
                           opacity:(nullable RNSStackAnimationScalarTrackConfig *)opacity
                             scale:(nullable RNSStackAnimationScalarTrackConfig *)scale
                            scaleX:(nullable RNSStackAnimationScalarTrackConfig *)scaleX
                            scaleY:(nullable RNSStackAnimationScalarTrackConfig *)scaleY
                            rotate:(nullable RNSStackAnimationScalarTrackConfig *)rotate
                               dim:(nullable RNSStackAnimationDimTrackConfig *)dim
                      cornerRadius:(nullable RNSStackAnimationCornerRadius *)cornerRadius;

@end

NS_ASSUME_NONNULL_END
