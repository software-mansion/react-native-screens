#import "RNSStackAnimationTrack.h"
#import "RNSStackAnimationKeyframes.h"

@implementation RNSStackAnimationTrack

- (NSInteger)endMs
{
  return 0;
}

- (instancetype)scaledBy:(double)factor
{
  return self;
}

- (instancetype)withEasing:(RNSStackAnimationEasing *)easing
{
  return self;
}

+ (NSArray<RNSStackAnimationTrack *> *)tracks:(NSArray<RNSStackAnimationTrack *> *)tracks scaledBy:(double)factor
{
  NSMutableArray<RNSStackAnimationTrack *> *scaled = [NSMutableArray arrayWithCapacity:tracks.count];
  for (RNSStackAnimationTrack *track in tracks) {
    [scaled addObject:[track scaledBy:factor]];
  }
  return scaled;
}

+ (NSArray<RNSStackAnimationTrack *> *)tracks:(NSArray<RNSStackAnimationTrack *> *)tracks
                                    retimedTo:(NSInteger)durationMs
{
  NSInteger endMs = 0;
  for (RNSStackAnimationTrack *track in tracks) {
    endMs = MAX(endMs, track.endMs);
  }
  return endMs == 0 ? tracks : [self tracks:tracks scaledBy:durationMs / static_cast<double>(endMs)];
}

+ (NSArray<RNSStackAnimationTrack *> *)tracks:(NSArray<RNSStackAnimationTrack *> *)tracks
                                   withEasing:(RNSStackAnimationEasing *)easing
{
  NSMutableArray<RNSStackAnimationTrack *> *eased = [NSMutableArray arrayWithCapacity:tracks.count];
  for (RNSStackAnimationTrack *track in tracks) {
    [eased addObject:[track withEasing:easing]];
  }
  return eased;
}

@end

@interface RNSStackAnimationInterpolatedTrack ()

- (instancetype)initWithKeyframes:(RNSStackAnimationKeyframes *)keyframes;

- (instancetype)withKeyframes:(RNSStackAnimationKeyframes *)keyframes;

@end

@implementation RNSStackAnimationInterpolatedTrack

- (instancetype)initWithKeyframes:(RNSStackAnimationKeyframes *)keyframes
{
  if (self = [super init]) {
    _keyframes = keyframes;
  }
  return self;
}

- (instancetype)withKeyframes:(RNSStackAnimationKeyframes *)keyframes
{
  [self doesNotRecognizeSelector:_cmd];
  return self;
}

- (NSInteger)endMs
{
  return _keyframes.endMs;
}

- (instancetype)scaledBy:(double)factor
{
  return [self withKeyframes:[_keyframes scaledBy:factor]];
}

- (instancetype)withEasing:(RNSStackAnimationEasing *)easing
{
  return [self withKeyframes:[_keyframes withEasing:easing]];
}

@end

@implementation RNSStackAnimationTranslateTrack

- (instancetype)initWithAxis:(RNSStackAnimationAxis)axis
                   keyframes:(RNSStackAnimationKeyframes<RNSStackAnimationLength *> *)keyframes
{
  if (self = [super initWithKeyframes:keyframes]) {
    _axis = axis;
  }
  return self;
}

- (instancetype)withKeyframes:(RNSStackAnimationKeyframes *)keyframes
{
  return [[[self class] alloc] initWithAxis:_axis keyframes:keyframes];
}

@end

@implementation RNSStackAnimationPropertyTrack

- (instancetype)initWithViewProperty:(RNSStackAnimationViewProperty)viewProperty
                           keyframes:(RNSStackAnimationKeyframes<NSNumber *> *)keyframes
{
  if (self = [super initWithKeyframes:keyframes]) {
    _viewProperty = viewProperty;
  }
  return self;
}

- (instancetype)withKeyframes:(RNSStackAnimationKeyframes *)keyframes
{
  return [[[self class] alloc] initWithViewProperty:_viewProperty keyframes:keyframes];
}

+ (CGFloat)restValueOfViewProperty:(RNSStackAnimationViewProperty)property
{
  switch (property) {
    case RNSStackAnimationViewPropertyOpacity:
    case RNSStackAnimationViewPropertyScale:
    case RNSStackAnimationViewPropertyScaleX:
    case RNSStackAnimationViewPropertyScaleY:
      return 1;
    case RNSStackAnimationViewPropertyRotate:
      return 0;
  }
}

@end

@implementation RNSStackAnimationDimTrack

- (instancetype)initWithColor:(UIColor *)color keyframes:(RNSStackAnimationKeyframes<NSNumber *> *)keyframes
{
  if (self = [super initWithKeyframes:keyframes]) {
    _color = color;
  }
  return self;
}

- (instancetype)withKeyframes:(RNSStackAnimationKeyframes *)keyframes
{
  return [[[self class] alloc] initWithColor:_color keyframes:keyframes];
}

@end

@implementation RNSStackAnimationCornerRadiusTrack

- (instancetype)initWithFrom:(RNSStackAnimationCornerRadius *)from to:(RNSStackAnimationCornerRadius *)to
{
  if (self = [super init]) {
    _from = from;
    _to = to;
  }
  return self;
}

@end
