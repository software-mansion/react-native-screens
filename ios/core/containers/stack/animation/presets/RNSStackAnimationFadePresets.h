#pragma once

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationTrack;

@interface RNSStackAnimationFadePresets : NSObject

+ (NSArray<RNSStackAnimationTrack *> *)tracksAppearing:(BOOL)isAppearing;

@end

NS_ASSUME_NONNULL_END
