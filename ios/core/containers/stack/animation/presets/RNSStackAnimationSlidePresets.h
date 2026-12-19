#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationEdge.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationTrack;

@interface RNSStackAnimationSlidePresets : NSObject

+ (NSArray<RNSStackAnimationTrack *> *)tracksFromEdge:(RNSStackAnimationEdge)edge appearing:(BOOL)isAppearing;

@end

NS_ASSUME_NONNULL_END
