#import "RNSSymbolEffectMapper.h"

#import <React/RCTLog.h>

@implementation RNSSymbolEffectMapper

+ (nullable RNSSymbolEffectData *)symbolEffectFromDictionary:(nullable id)dictionary
{
  if (![dictionary isKindOfClass:[NSDictionary class]]) {
    return nil;
  }
  NSDictionary *dict = (NSDictionary *)dictionary;

  NSString *effect = dict[@"type"];
  if (![effect isKindOfClass:[NSString class]]) {
    return nil;
  }

  static NSDictionary<NSString *, NSNumber *> *effectTypeByName;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    effectTypeByName = @{
      @"bounce" : @(RNSSymbolEffectTypeBounce),
      @"pulse" : @(RNSSymbolEffectTypePulse),
      @"variableColor" : @(RNSSymbolEffectTypeVariableColor),
      @"scale" : @(RNSSymbolEffectTypeScale),
      @"breathe" : @(RNSSymbolEffectTypeBreathe),
      @"wiggle" : @(RNSSymbolEffectTypeWiggle),
      @"rotate" : @(RNSSymbolEffectTypeRotate),
    };
  });

  NSNumber *effectType = effectTypeByName[effect];
  if (effectType == nil) {
    return nil;
  }

  NSNumber *speed = dict[@"speed"];
  if (![speed isKindOfClass:[NSNumber class]] || speed.doubleValue <= 0) {
    speed = nil;
  }

  RNSSymbolEffectData *data =
      [[RNSSymbolEffectData alloc] initWithEffectType:(RNSSymbolEffectType)effectType.integerValue speed:speed];
  static BOOL didWarnAboutUnavailableEffect = NO;
  if (!didWarnAboutUnavailableEffect && ![data isAvailable]) {
    // An effect that does not play is easy to miss, so warn one time.
    RCTLogWarn(@"[RNScreens] symbol effect \"%@\" is ignored: it needs a newer OS", effect);
    didWarnAboutUnavailableEffect = YES;
  }
  return data;
}

@end
