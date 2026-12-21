#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackAnimationTransitionTimeline;

@interface RNSStackAnimationAndroidFullScreenSurfacePreset : NSObject

@property (class, nonatomic, readonly) RNSStackAnimationEasing *backGestureEasing;

+ (RNSStackAnimationTransitionTimeline *)transitionForKind:(RNSStackAnimationTransitionKind)kind;

@end

NS_ASSUME_NONNULL_END
