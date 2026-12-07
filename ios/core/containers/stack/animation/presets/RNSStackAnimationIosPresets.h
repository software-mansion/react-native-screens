#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationEdge.h"
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationTransitionTimeline;

@interface RNSStackAnimationIosPresets : NSObject

+ (RNSStackAnimationTransitionTimeline *)transitionFromEdge:(RNSStackAnimationEdge)edge
                                                       kind:(RNSStackAnimationTransitionKind)kind;

@end

NS_ASSUME_NONNULL_END
