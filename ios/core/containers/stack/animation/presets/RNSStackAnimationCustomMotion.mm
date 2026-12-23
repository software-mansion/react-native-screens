#import "RNSStackAnimationCustomMotion.h"
#import "RNSStackAnimationCornerRadius.h"
#import "RNSStackAnimationCustomMotionConfig.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationKeyframes.h"
#import "RNSStackAnimationLength.h"
#import "RNSStackAnimationPresetTracks.h"
#import "RNSStackAnimationTrack.h"
#import "RNSStackAnimationTrackConfig.h"

@implementation RNSStackAnimationCustomMotion

+ (NSArray<RNSStackAnimationTrack *> *)tracksForConfig:(RNSStackAnimationCustomMotionConfig *)config
{
  NSMutableArray<RNSStackAnimationTrack *> *tracks = [NSMutableArray new];
  if (config.translateX != nil) {
    [tracks addObject:[self translateTrack:config.translateX axis:RNSStackAnimationAxisX]];
  }
  if (config.translateY != nil) {
    [tracks addObject:[self translateTrack:config.translateY axis:RNSStackAnimationAxisY]];
  }
  if (config.opacity != nil) {
    [tracks addObject:[self propertyTrack:config.opacity property:RNSStackAnimationViewPropertyOpacity]];
  }
  [tracks addObjectsFromArray:[self scaleTracksForScale:config.scale scaleX:config.scaleX scaleY:config.scaleY]];
  if (config.rotate != nil) {
    [tracks addObject:[self propertyTrack:config.rotate property:RNSStackAnimationViewPropertyRotate]];
  }
  if (config.dim != nil) {
    [tracks addObject:[self dimTrack:config.dim]];
  }
  if (config.cornerRadius != nil) {
    [tracks addObject:[self cornerRadiusTrack:config.cornerRadius]];
  }
  return tracks;
}

+ (NSArray<RNSStackAnimationTrack *> *)scaleTracksForScale:(nullable RNSStackAnimationScalarTrackConfig *)scale
                                                    scaleX:(nullable RNSStackAnimationScalarTrackConfig *)scaleX
                                                    scaleY:(nullable RNSStackAnimationScalarTrackConfig *)scaleY
{
  if (scale == nil) {
    NSMutableArray<RNSStackAnimationTrack *> *tracks = [NSMutableArray new];
    if (scaleX != nil) {
      [tracks addObject:[self propertyTrack:scaleX property:RNSStackAnimationViewPropertyScaleX]];
    }
    if (scaleY != nil) {
      [tracks addObject:[self propertyTrack:scaleY property:RNSStackAnimationViewPropertyScaleY]];
    }
    return tracks;
  }
  if (scaleX == nil && scaleY == nil) {
    return @[ [self propertyTrack:scale property:RNSStackAnimationViewPropertyScale] ];
  }
  return @[
    [self propertyTrack:scaleX ?: scale property:RNSStackAnimationViewPropertyScaleX],
    [self propertyTrack:scaleY ?: scale property:RNSStackAnimationViewPropertyScaleY],
  ];
}

+ (RNSStackAnimationTranslateTrack *)translateTrack:(RNSStackAnimationTranslateTrackConfig *)config
                                               axis:(RNSStackAnimationAxis)axis
{
  return [[RNSStackAnimationTranslateTrack alloc] initWithAxis:axis
                                                     keyframes:[self keyframesFrom:config.from
                                                                             steps:config.steps
                                                                         restValue:RNSStackAnimationLength.zero]];
}

+ (RNSStackAnimationPropertyTrack *)propertyTrack:(RNSStackAnimationScalarTrackConfig *)config
                                         property:(RNSStackAnimationViewProperty)property
{
  CGFloat rest = [RNSStackAnimationPropertyTrack restValueOfViewProperty:property];
  return [[RNSStackAnimationPropertyTrack alloc] initWithViewProperty:property
                                                            keyframes:[self keyframesFrom:config.from
                                                                                    steps:config.steps
                                                                                restValue:@(rest)]];
}

// A scrim at rest is absent.
+ (RNSStackAnimationDimTrack *)dimTrack:(RNSStackAnimationDimTrackConfig *)config
{
  return [[RNSStackAnimationDimTrack alloc] initWithColor:config.color ?: RNSStackAnimationPresetTracks.defaultDimColor
                                                keyframes:[self keyframesFrom:config.from
                                                                        steps:config.steps
                                                                    restValue:@0]];
}

+ (RNSStackAnimationCornerRadiusTrack *)cornerRadiusTrack:(RNSStackAnimationCornerRadius *)radius
{
  return [[RNSStackAnimationCornerRadiusTrack alloc] initWithFrom:radius to:radius];
}

// A track without an `easing` plays linearly: the one curve that means the same on every platform.
+ (RNSStackAnimationKeyframes *)keyframesFrom:(nullable id)from
                                        steps:(NSArray<RNSStackAnimationTrackStepConfig *> *)steps
                                    restValue:(id)restValue
{
  RNSStackAnimationEasing *linear = [RNSStackAnimationEasing named:RNSStackAnimationEasingNameLinear];
  NSMutableArray<RNSStackAnimationKeyframe *> *keyframes = [NSMutableArray new];
  NSInteger timeMs = 0;
  id value = from ?: restValue;
  for (RNSStackAnimationTrackStepConfig *step in steps) {
    RNSStackAnimationEasing *easing = step.timing.easing ?: linear;
    timeMs += step.timing.delayMs;
    if (keyframes.count == 0) {
      [keyframes addObject:[[RNSStackAnimationKeyframe alloc] initWithTimeMs:timeMs value:value easing:easing]];
    } else if (step.timing.delayMs > 0) {
      // A later step without a delay starts on the keyframe the previous step ended on.
      [keyframes addObject:[[RNSStackAnimationKeyframe alloc] initWithTimeMs:timeMs value:value easing:linear]];
    }
    timeMs += step.timing.durationMs;
    value = step.to ?: restValue;
    [keyframes addObject:[[RNSStackAnimationKeyframe alloc] initWithTimeMs:timeMs value:value easing:easing]];
  }
  return [[RNSStackAnimationKeyframes alloc] initWithList:keyframes];
}

@end
