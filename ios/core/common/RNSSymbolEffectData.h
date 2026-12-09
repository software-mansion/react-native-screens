#pragma once

#import <Foundation/Foundation.h>
#import <UIKit/UIKit.h>
#import "RNSDefines.h"

NS_ASSUME_NONNULL_BEGIN

typedef NS_ENUM(NSInteger, RNSSymbolEffectType) {
  RNSSymbolEffectTypeBounce,
  RNSSymbolEffectTypePulse,
  RNSSymbolEffectTypeVariableColor,
  RNSSymbolEffectTypeScale,
  RNSSymbolEffectTypeBreathe,
  RNSSymbolEffectTypeWiggle,
  RNSSymbolEffectTypeRotate,
};

@interface RNSSymbolEffectData : NSObject

@property (nonatomic, readonly) RNSSymbolEffectType effectType;
/// Playback speed multiplier, greater than 0. nil means the default speed.
@property (nonatomic, copy, readonly, nullable) NSNumber *speed;

- (instancetype)initWithEffectType:(RNSSymbolEffectType)effectType speed:(nullable NSNumber *)speed;

- (BOOL)isEqualToSymbolEffectData:(nullable RNSSymbolEffectData *)other;

/// NO when the current OS cannot play the effect.
- (BOOL)isAvailable;

#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
/// Returns nil when the effect requires a newer OS than the current one
/// (`breathe`, `wiggle` and `rotate` need iOS 18).
- (nullable NSSymbolEffect *)symbolEffect API_AVAILABLE(ios(17.0), tvos(17.0));

/// Options for the effect that runs for as long as it stays applied to the item.
/// Prefers continuous repeats on iOS 18+, falls back to periodic ones.
- (NSSymbolEffectOptions *)indefiniteSymbolEffectOptions API_AVAILABLE(ios(17.0), tvos(17.0));

/// Options for the effect that is played once.
- (NSSymbolEffectOptions *)discreteSymbolEffectOptions API_AVAILABLE(ios(17.0), tvos(17.0));
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)

@end

NS_ASSUME_NONNULL_END
