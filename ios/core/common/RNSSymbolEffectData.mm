#import "RNSSymbolEffectData.h"

// tvOS and visionOS SDKs report iOS 17.0 in `__IPHONE_OS_VERSION_MAX_ALLOWED`, so check their own versions.
#define RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE                                                            \
  (RNS_IPHONE_OS_VERSION_AVAILABLE(18_0) || (TARGET_OS_TV && __TV_OS_VERSION_MAX_ALLOWED >= 180000) || \
   (TARGET_OS_VISION && __VISION_OS_VERSION_MAX_ALLOWED >= 20000))

@implementation RNSSymbolEffectData

- (instancetype)initWithEffectType:(RNSSymbolEffectType)effectType speed:(nullable NSNumber *)speed
{
  if (self = [super init]) {
    _effectType = effectType;
    _speed = speed;
  }
  return self;
}

- (BOOL)isEqualToSymbolEffectData:(nullable RNSSymbolEffectData *)other
{
  return other != nil && _effectType == other.effectType &&
      (_speed == other.speed || [_speed isEqualToNumber:other.speed]);
}

- (BOOL)isAvailable
{
#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (@available(iOS 17.0, tvOS 17.0, *)) {
    return [self symbolEffect] != nil;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  return NO;
}

#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)

- (nullable NSSymbolEffect *)symbolEffect
{
  switch (_effectType) {
    case RNSSymbolEffectTypeBounce:
      return [NSSymbolBounceEffect effect];
    case RNSSymbolEffectTypePulse:
      return [NSSymbolPulseEffect effect];
    case RNSSymbolEffectTypeVariableColor:
      return [NSSymbolVariableColorEffect effect];
    case RNSSymbolEffectTypeScale:
      return [NSSymbolScaleEffect scaleUpEffect];
    case RNSSymbolEffectTypeBreathe:
#if RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
      if (@available(iOS 18.0, tvOS 18.0, visionOS 2.0, *)) {
        return [NSSymbolBreatheEffect effect];
      }
#endif // RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
      return nil;
    case RNSSymbolEffectTypeWiggle:
#if RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
      if (@available(iOS 18.0, tvOS 18.0, visionOS 2.0, *)) {
        return [NSSymbolWiggleEffect effect];
      }
#endif // RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
      return nil;
    case RNSSymbolEffectTypeRotate:
#if RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
      if (@available(iOS 18.0, tvOS 18.0, visionOS 2.0, *)) {
        return [NSSymbolRotateEffect effect];
      }
#endif // RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
      return nil;
  }
}

- (NSSymbolEffectOptions *)indefiniteSymbolEffectOptions
{
  NSSymbolEffectOptions *options = [NSSymbolEffectOptions optionsWithRepeating];
  if (_effectType == RNSSymbolEffectTypeScale) {
    // Scale changes the size of the symbol until the effect is removed - there is nothing to repeat.
    options = [NSSymbolEffectOptions options];
  } else {
#if RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
    if (@available(iOS 18.0, tvOS 18.0, visionOS 2.0, *)) {
      // Continuous repeats have an intro, a body that runs for as long as the effect is applied, and an outro.
      // UIKit falls back to periodic repeats for the effects & symbols that do not support them.
      options =
          [NSSymbolEffectOptions optionsWithRepeatBehavior:[NSSymbolEffectOptionsRepeatBehavior behaviorContinuous]];
    }
#endif // RNS_SYMBOL_EFFECTS_18_SDK_AVAILABLE
  }
  return _speed != nil ? [options optionsWithSpeed:_speed.doubleValue] : options;
}

- (NSSymbolEffectOptions *)discreteSymbolEffectOptions
{
  NSSymbolEffectOptions *options = [NSSymbolEffectOptions optionsWithNonRepeating];
  return _speed != nil ? [options optionsWithSpeed:_speed.doubleValue] : options;
}

#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)

@end
