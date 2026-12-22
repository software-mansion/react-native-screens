#import "RNSStackAnimationTrackConfigMapper.h"
#import "RNSLog.h"
#import "RNSStackAnimationCornerRadius.h"
#import "RNSStackAnimationCustomMotionConfig.h"
#import "RNSStackAnimationLength.h"
#import "RNSStackAnimationMapper.h"
#import "RNSStackAnimationTrackConfig.h"

#import <React/RCTConvert.h>

static NSString *const kTypeKey = @"type";
static NSString *const kTranslateXKey = @"translateX";
static NSString *const kTranslateYKey = @"translateY";
static NSString *const kOpacityKey = @"opacity";
static NSString *const kScaleKey = @"scale";
static NSString *const kScaleXKey = @"scaleX";
static NSString *const kScaleYKey = @"scaleY";
static NSString *const kRotateKey = @"rotate";
static NSString *const kDimKey = @"dim";
static NSString *const kCornerRadiusKey = @"cornerRadius";
static NSString *const kFromKey = @"from";
static NSString *const kToKey = @"to";
static NSString *const kDurationKey = @"duration";
static NSString *const kDelayKey = @"delay";
static NSString *const kEasingKey = @"easing";
static NSString *const kColorKey = @"color";
static NSString *const kCornerRadiusSystem = @"system";

// Every reader below returns nil both for an omitted value and after a warning, so each caller tells the two apart by
// the raw value.
@implementation RNSStackAnimationTrackConfigMapper

+ (nullable RNSStackAnimationCustomMotionConfig *)customMotionConfigFromDictionary:(NSDictionary *)map
{
  if (![RNSStackAnimationMapper dictionary:map
                               hasOnlyKeys:@[
                                 kTypeKey,
                                 kTranslateXKey,
                                 kTranslateYKey,
                                 kOpacityKey,
                                 kScaleKey,
                                 kScaleXKey,
                                 kScaleYKey,
                                 kRotateKey,
                                 kDimKey,
                                 kCornerRadiusKey
                               ]]) {
    return nil;
  }
  RNSStackAnimationTranslateTrackConfig *translateX = [self translateTrackForKey:kTranslateXKey in:map];
  if (translateX == nil && map[kTranslateXKey] != nil) {
    return nil;
  }
  RNSStackAnimationTranslateTrackConfig *translateY = [self translateTrackForKey:kTranslateYKey in:map];
  if (translateY == nil && map[kTranslateYKey] != nil) {
    return nil;
  }
  RNSStackAnimationScalarTrackConfig *opacity = [self scalarTrackForKey:kOpacityKey in:map isUnitRange:YES];
  if (opacity == nil && map[kOpacityKey] != nil) {
    return nil;
  }
  RNSStackAnimationScalarTrackConfig *scale = [self scalarTrackForKey:kScaleKey in:map isUnitRange:NO];
  if (scale == nil && map[kScaleKey] != nil) {
    return nil;
  }
  RNSStackAnimationScalarTrackConfig *scaleX = [self scalarTrackForKey:kScaleXKey in:map isUnitRange:NO];
  if (scaleX == nil && map[kScaleXKey] != nil) {
    return nil;
  }
  RNSStackAnimationScalarTrackConfig *scaleY = [self scalarTrackForKey:kScaleYKey in:map isUnitRange:NO];
  if (scaleY == nil && map[kScaleYKey] != nil) {
    return nil;
  }
  RNSStackAnimationScalarTrackConfig *rotate = [self scalarTrackForKey:kRotateKey in:map isUnitRange:NO];
  if (rotate == nil && map[kRotateKey] != nil) {
    return nil;
  }
  RNSStackAnimationDimTrackConfig *dim = [self dimTrackForKey:kDimKey in:map];
  if (dim == nil && map[kDimKey] != nil) {
    return nil;
  }
  id cornerRadiusValue = map[kCornerRadiusKey];
  RNSStackAnimationCornerRadius *cornerRadius =
      cornerRadiusValue == nil ? nil : [self cornerRadiusFromValue:cornerRadiusValue];
  if (cornerRadius == nil && cornerRadiusValue != nil) {
    return nil;
  }
  return [[RNSStackAnimationCustomMotionConfig alloc] initWithTranslateX:translateX
                                                              translateY:translateY
                                                                 opacity:opacity
                                                                   scale:scale
                                                                  scaleX:scaleX
                                                                  scaleY:scaleY
                                                                  rotate:rotate
                                                                     dim:dim
                                                            cornerRadius:cornerRadius];
}

+ (nullable RNSStackAnimationTranslateTrackConfig *)translateTrackForKey:(NSString *)key in:(NSDictionary *)map
{
  NSArray<NSDictionary *> *stepDictionaries = [self stepDictionariesForKey:key in:map firstStepKeys:@[]];
  if (stepDictionaries == nil) {
    return nil;
  }
  id (^parseLength)(id) = ^id(id value) {
    return [self lengthEndpointFromValue:value];
  };
  id fromValue = stepDictionaries.firstObject[kFromKey];
  RNSStackAnimationLength *from = fromValue == nil ? nil : parseLength(fromValue);
  if (from == nil && fromValue != nil) {
    return nil;
  }
  NSArray<RNSStackAnimationTrackStepConfig *> *steps = [self stepConfigsFromDictionaries:stepDictionaries
                                                                         parsingEndpoint:parseLength];
  return steps == nil ? nil : [[RNSStackAnimationTranslateTrackConfig alloc] initWithFrom:from steps:steps];
}

+ (nullable RNSStackAnimationScalarTrackConfig *)scalarTrackForKey:(NSString *)key
                                                                in:(NSDictionary *)map
                                                       isUnitRange:(BOOL)isUnitRange
{
  NSArray<NSDictionary *> *stepDictionaries = [self stepDictionariesForKey:key in:map firstStepKeys:@[]];
  if (stepDictionaries == nil) {
    return nil;
  }
  id (^parseScalar)(id) = ^id(id value) {
    return [self scalarEndpointFromValue:value isUnitRange:isUnitRange];
  };
  id fromValue = stepDictionaries.firstObject[kFromKey];
  NSNumber *from = fromValue == nil ? nil : parseScalar(fromValue);
  if (from == nil && fromValue != nil) {
    return nil;
  }
  NSArray<RNSStackAnimationTrackStepConfig *> *steps = [self stepConfigsFromDictionaries:stepDictionaries
                                                                         parsingEndpoint:parseScalar];
  return steps == nil ? nil : [[RNSStackAnimationScalarTrackConfig alloc] initWithFrom:from steps:steps];
}

+ (nullable RNSStackAnimationDimTrackConfig *)dimTrackForKey:(NSString *)key in:(NSDictionary *)map
{
  NSArray<NSDictionary *> *stepDictionaries = [self stepDictionariesForKey:key in:map firstStepKeys:@[ kColorKey ]];
  if (stepDictionaries == nil) {
    return nil;
  }
  id (^parseScalar)(id) = ^id(id value) {
    return [self scalarEndpointFromValue:value isUnitRange:YES];
  };
  id fromValue = stepDictionaries.firstObject[kFromKey];
  NSNumber *from = fromValue == nil ? nil : parseScalar(fromValue);
  if (from == nil && fromValue != nil) {
    return nil;
  }
  NSArray<RNSStackAnimationTrackStepConfig *> *steps = [self stepConfigsFromDictionaries:stepDictionaries
                                                                         parsingEndpoint:parseScalar];
  return steps == nil ? nil
                      : [[RNSStackAnimationDimTrackConfig alloc]
                            initWithColor:[self colorFromValue:stepDictionaries.firstObject[kColorKey]]
                                     from:from
                                    steps:steps];
}

+ (nullable NSArray<NSDictionary *> *)stepDictionariesForKey:(NSString *)key
                                                          in:(NSDictionary *)map
                                               firstStepKeys:(NSArray<NSString *> *)firstStepKeys
{
  id value = map[key];
  if (value == nil) {
    return nil;
  }
  NSArray *steps;
  if ([value isKindOfClass:NSDictionary.class]) {
    steps = @[ value ];
  } else if ([value isKindOfClass:NSArray.class]) {
    steps = value;
  } else {
    return [RNSStackAnimationMapper
        rejectWithReason:[NSString
                             stringWithFormat:@"[RNScreens] %@ must be a track object or a list of track objects.",
                                              key]];
  }
  if (steps.count == 0) {
    return [RNSStackAnimationMapper
        rejectWithReason:[NSString stringWithFormat:@"[RNScreens] %@ needs at least one step.", key]];
  }
  NSArray<NSString *> *stepKeys = @[ kToKey, kDurationKey, kDelayKey, kEasingKey ];
  NSArray<NSString *> *onlyFirstStepKeys = [@[ kFromKey ] arrayByAddingObjectsFromArray:firstStepKeys];
  for (NSUInteger index = 0; index < steps.count; index++) {
    id step = steps[index];
    if (![step isKindOfClass:NSDictionary.class]) {
      return [RNSStackAnimationMapper
          rejectWithReason:[NSString stringWithFormat:@"[RNScreens] Every step of %@ must be a track object.", key]];
    }
    if (index == 0) {
      if (![RNSStackAnimationMapper dictionary:step
                                   hasOnlyKeys:[onlyFirstStepKeys arrayByAddingObjectsFromArray:stepKeys]]) {
        return nil;
      }
      continue;
    }
    for (NSString *firstStepKey in onlyFirstStepKeys) {
      if (step[firstStepKey] != nil) {
        return [RNSStackAnimationMapper
            rejectWithReason:[NSString stringWithFormat:@"[RNScreens] Only the first step of %@ can have %@.",
                                                        key,
                                                        firstStepKey]];
      }
    }
    if (![RNSStackAnimationMapper dictionary:step hasOnlyKeys:stepKeys]) {
      return nil;
    }
  }
  return steps;
}

+ (nullable NSArray<RNSStackAnimationTrackStepConfig *> *)
    stepConfigsFromDictionaries:(NSArray<NSDictionary *> *)stepDictionaries
                parsingEndpoint:(id _Nullable (^)(id value))parseEndpoint
{
  NSMutableArray<RNSStackAnimationTrackStepConfig *> *configs =
      [NSMutableArray arrayWithCapacity:stepDictionaries.count];
  for (NSDictionary *step in stepDictionaries) {
    RNSStackAnimationTrackTimingConfig *timing = [self timingFromTrack:step];
    if (timing == nil) {
      return nil;
    }
    id toValue = step[kToKey];
    id to = toValue == nil ? nil : parseEndpoint(toValue);
    if (to == nil && toValue != nil) {
      return nil;
    }
    [configs addObject:[[RNSStackAnimationTrackStepConfig alloc] initWithTo:to timing:timing]];
  }
  return configs;
}

+ (nullable RNSStackAnimationTrackTimingConfig *)timingFromTrack:(NSDictionary *)track
{
  id durationValue = track[kDurationKey];
  if (durationValue == nil) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] A track needs a duration."];
  }
  NSNumber *durationMs = [RNSStackAnimationMapper durationFromValue:durationValue];
  if (durationMs == nil) {
    return nil;
  }
  id delayValue = track[kDelayKey];
  NSNumber *delayMs = delayValue == nil ? @0 : [self delayFromValue:delayValue];
  if (delayMs == nil) {
    return nil;
  }
  id easingValue = track[kEasingKey];
  RNSStackAnimationEasing *easing = easingValue == nil ? nil : [RNSStackAnimationMapper easingFromValue:easingValue];
  if (easing == nil && easingValue != nil) {
    return nil;
  }
  return [[RNSStackAnimationTrackTimingConfig alloc] initWithDurationMs:durationMs.integerValue
                                                                delayMs:delayMs.integerValue
                                                                 easing:easing];
}

+ (nullable NSNumber *)delayFromValue:(id)value
{
  double ms = [value isKindOfClass:NSNumber.class] ? [value doubleValue] : NAN;
  if (!isfinite(ms)) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] delay must be a finite number of milliseconds."];
  }
  // `lround` is undefined past `NSIntegerMax`.
  NSInteger rounded = ms >= NSIntegerMax ? NSIntegerMax : lround(ms);
  if (rounded < 0) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] delay cannot be negative."];
  }
  return @(rounded);
}

+ (nullable NSNumber *)scalarEndpointFromValue:(id)value isUnitRange:(BOOL)isUnitRange
{
  if (![value isKindOfClass:NSNumber.class]) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] A track endpoint must be a number."];
  }
  double number = [value doubleValue];
  if (!isfinite(number)) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] A track needs finite endpoints."];
  }
  if (isUnitRange && !(number >= 0 && number <= 1)) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] opacity and dim values must be in [0, 1]."];
  }
  return value;
}

+ (nullable RNSStackAnimationLength *)lengthEndpointFromValue:(id)value
{
  RNSStackAnimationLength *length = [RNSStackAnimationMapper lengthFromValue:value];
  if (length == nil) {
    return [RNSStackAnimationMapper
        rejectWithReason:@"[RNScreens] A length must be a number of points or a percentage string like '30%'."];
  }
  if (!isfinite(length.value)) {
    return [RNSStackAnimationMapper rejectWithReason:@"[RNScreens] A length must be finite."];
  }
  return length;
}

+ (nullable RNSStackAnimationCornerRadius *)cornerRadiusFromValue:(id)value
{
  if ([value isKindOfClass:NSString.class] && [value isEqualToString:kCornerRadiusSystem]) {
    return RNSStackAnimationCornerRadius.system;
  }
  double points = [value isKindOfClass:NSNumber.class] ? [value doubleValue] : NAN;
  if (!isfinite(points) || points < 0) {
    return [RNSStackAnimationMapper
        rejectWithReason:@"[RNScreens] cornerRadius must be a number of points, 0 or larger, or 'system'."];
  }
  return [RNSStackAnimationCornerRadius points:points];
}

// A color that cannot be read is the default one, as on Android. A processed color is an `NSNumber`, or an
// `NSDictionary` for `PlatformColor` and `DynamicColorIOS`; `RCTConvert` warns on its own for an unreadable dictionary.
+ (nullable UIColor *)colorFromValue:(nullable id)value
{
  if (value == nil) {
    return nil;
  }
  if ([value isKindOfClass:NSNumber.class] || [value isKindOfClass:NSDictionary.class]) {
    return [RCTConvert UIColor:value];
  }
  RNSLogW(@"[RNScreens] Could not parse color for key 'color'.");
  return nil;
}

@end
