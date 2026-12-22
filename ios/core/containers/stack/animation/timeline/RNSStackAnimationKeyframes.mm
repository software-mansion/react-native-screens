#import "RNSStackAnimationKeyframes.h"
#import "RNSAssert.h"
#import "RNSStackAnimationEasing.h"

@implementation RNSStackAnimationKeyframe

- (instancetype)initWithTimeMs:(NSInteger)timeMs value:(id)value easing:(RNSStackAnimationEasing *)easing
{
  if (self = [super init]) {
    _timeMs = timeMs;
    _value = value;
    _easing = easing;
  }
  return self;
}

@end

@interface RNSStackAnimationKeyframeSegment ()

- (instancetype)initWithFrom:(id)from to:(id)to progress:(CGFloat)progress;

@end

@implementation RNSStackAnimationKeyframeSegment

- (instancetype)initWithFrom:(id)from to:(id)to progress:(CGFloat)progress
{
  if (self = [super init]) {
    _from = from;
    _to = to;
    _progress = progress;
  }
  return self;
}

@end

@implementation RNSStackAnimationKeyframes

- (instancetype)initWithList:(NSArray<RNSStackAnimationKeyframe *> *)list
{
  RNSAssert(list.count >= 2, @"[RNScreens] A track needs at least two keyframes.");
  RNSAssert(list.firstObject.timeMs >= 0, @"[RNScreens] A keyframe cannot be at a negative time.");
  for (NSUInteger i = 1; i < list.count; i++) {
    RNSAssert(list[i - 1].timeMs <= list[i].timeMs, @"[RNScreens] Keyframes cannot be out of order.");
  }
  if (self = [super init]) {
    _list = [list copy];
  }
  return self;
}

+ (instancetype)between:(id)from
                    and:(id)to
                startMs:(NSInteger)startMs
             durationMs:(NSInteger)durationMs
                 easing:(RNSStackAnimationEasing *)easing
{
  return [[self alloc] initWithList:@[
    [[RNSStackAnimationKeyframe alloc] initWithTimeMs:startMs value:from easing:easing],
    [[RNSStackAnimationKeyframe alloc] initWithTimeMs:startMs + durationMs value:to easing:easing],
  ]];
}

- (NSInteger)endMs
{
  return _list.lastObject.timeMs;
}

- (instancetype)scaledBy:(double)factor
{
  NSMutableArray<RNSStackAnimationKeyframe *> *scaled = [NSMutableArray arrayWithCapacity:_list.count];
  NSInteger previousMs = 0;
  NSInteger scaledMs = 0;
  for (RNSStackAnimationKeyframe *keyframe in _list) {
    scaledMs += lround((keyframe.timeMs - previousMs) * factor);
    previousMs = keyframe.timeMs;
    [scaled addObject:[[RNSStackAnimationKeyframe alloc] initWithTimeMs:scaledMs
                                                                  value:keyframe.value
                                                                 easing:keyframe.easing]];
  }
  return [[[self class] alloc] initWithList:scaled];
}

- (instancetype)withEasing:(RNSStackAnimationEasing *)easing
{
  NSMutableArray<RNSStackAnimationKeyframe *> *eased = [NSMutableArray arrayWithCapacity:_list.count];
  for (RNSStackAnimationKeyframe *keyframe in _list) {
    [eased addObject:[[RNSStackAnimationKeyframe alloc] initWithTimeMs:keyframe.timeMs
                                                                 value:keyframe.value
                                                                easing:easing]];
  }
  return [[[self class] alloc] initWithList:eased];
}

- (RNSStackAnimationKeyframeSegment *)segmentAtMs:(double)timeMs
{
  NSUInteger index = 0;
  while (index + 2 < _list.count && timeMs >= _list[index + 1].timeMs) {
    index++;
  }
  RNSStackAnimationKeyframe *start = _list[index];
  RNSStackAnimationKeyframe *end = _list[index + 1];
  NSInteger durationMs = end.timeMs - start.timeMs;
  CGFloat linearProgress;
  if (durationMs == 0) {
    linearProgress = timeMs < start.timeMs ? 0 : 1;
  } else {
    linearProgress = MIN(MAX((timeMs - start.timeMs) / durationMs, 0.0), 1.0);
  }
  return [[RNSStackAnimationKeyframeSegment alloc] initWithFrom:start.value
                                                             to:end.value
                                                       progress:[end.easing valueAt:linearProgress]];
}

@end
