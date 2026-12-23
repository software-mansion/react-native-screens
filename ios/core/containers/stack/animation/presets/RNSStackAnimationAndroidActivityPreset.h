#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationTransitionTimeline;

@interface RNSStackAnimationAndroidActivityPreset : NSObject

+ (RNSStackAnimationTransitionTimeline *)transitionForKind:(RNSStackAnimationTransitionKind)kind;

@end

NS_ASSUME_NONNULL_END
