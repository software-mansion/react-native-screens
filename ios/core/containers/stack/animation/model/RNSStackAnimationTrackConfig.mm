#import "RNSStackAnimationTrackConfig.h"
#import "RNSAssert.h"

@implementation RNSStackAnimationTrackTimingConfig

- (instancetype)initWithDurationMs:(NSInteger)durationMs
                           delayMs:(NSInteger)delayMs
                            easing:(nullable RNSStackAnimationEasing *)easing
{
  if (self = [super init]) {
    _durationMs = durationMs;
    _delayMs = delayMs;
    _easing = easing;
  }
  return self;
}

@end

@implementation RNSStackAnimationTrackStepConfig

- (instancetype)initWithTo:(nullable id)to timing:(RNSStackAnimationTrackTimingConfig *)timing
{
  if (self = [super init]) {
    _to = to;
    _timing = timing;
  }
  return self;
}

@end

@implementation RNSStackAnimationScalarTrackConfig

- (instancetype)initWithFrom:(nullable NSNumber *)from
                       steps:(NSArray<RNSStackAnimationTrackStepConfig<NSNumber *> *> *)steps
{
  RNSAssert(steps.count > 0, @"[RNScreens] A track needs at least one step.");
  if (self = [super init]) {
    _from = from;
    _steps = [steps copy];
  }
  return self;
}

@end

@implementation RNSStackAnimationTranslateTrackConfig

- (instancetype)initWithFrom:(nullable RNSStackAnimationLength *)from
                       steps:(NSArray<RNSStackAnimationTrackStepConfig<RNSStackAnimationLength *> *> *)steps
{
  RNSAssert(steps.count > 0, @"[RNScreens] A track needs at least one step.");
  if (self = [super init]) {
    _from = from;
    _steps = [steps copy];
  }
  return self;
}

@end

@implementation RNSStackAnimationDimTrackConfig

- (instancetype)initWithColor:(nullable UIColor *)color
                         from:(nullable NSNumber *)from
                        steps:(NSArray<RNSStackAnimationTrackStepConfig<NSNumber *> *> *)steps
{
  if (self = [super initWithFrom:from steps:steps]) {
    _color = color;
  }
  return self;
}

@end
