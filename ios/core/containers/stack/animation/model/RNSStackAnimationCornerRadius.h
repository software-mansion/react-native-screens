#pragma once

#import <CoreGraphics/CoreGraphics.h>
#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * The radius of a screen's corners during a transition, resolved to points by the engine.
 */
@interface RNSStackAnimationCornerRadius : NSObject

/**
 * Whether the radius is the one the system gives a screen in that place; `points` is 0 then.
 */
@property (nonatomic, readonly) BOOL isSystem;
@property (nonatomic, readonly) CGFloat points;

@property (class, nonatomic, readonly) RNSStackAnimationCornerRadius *system;

+ (instancetype)points:(CGFloat)points;

@end

NS_ASSUME_NONNULL_END
