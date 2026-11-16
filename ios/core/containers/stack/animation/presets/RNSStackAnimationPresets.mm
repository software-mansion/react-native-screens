#import "RNSStackAnimationPresets.h"
#import "RNSStackAnimationFadePresets.h"
#import "RNSStackAnimationIosPresets.h"
#import "RNSStackAnimationPresetConfig.h"
#import "RNSStackAnimationSlidePresets.h"
#import "RNSStackAnimationTimeline.h"
#import "RNSStackAnimationTransitionTimeline.h"

@implementation RNSStackAnimationPresets

+ (nullable RNSStackAnimationTransitionTimeline *)transitionTimelineForConfig:(id<RNSStackAnimationConfig>)config
                                                                         kind:(RNSStackAnimationTransitionKind)kind
{
  if (![config isKindOfClass:RNSStackAnimationPresetConfig.class]) {
    return nil;
  }
  RNSStackAnimationPresetConfig *preset = static_cast<RNSStackAnimationPresetConfig *>(config);
  switch (preset.name) {
    case RNSStackAnimationPresetNameDefault:
      return nil;
    case RNSStackAnimationPresetNameNone:
      return RNSStackAnimationTransitionTimeline.staticTimeline;
    default:
      break;
  }
  // Both transitions, so that `duration` scales them against the longer one.
  RNSStackAnimationPresetOptions *options = preset.options;
  RNSStackAnimationTransitionTimeline *push = [self transitionForName:preset.name
                                                             distance:options.distance
                                                                 kind:RNSStackAnimationTransitionKindPush];
  RNSStackAnimationTransitionTimeline *pop = [self transitionForName:preset.name
                                                            distance:options.distance
                                                                kind:RNSStackAnimationTransitionKindPop];
  RNSStackAnimationTimeline *animation = [[RNSStackAnimationTimeline alloc] initWithPush:push pop:pop];
  if (options.durationMs != nil) {
    animation = [animation retimedTo:options.durationMs.integerValue];
  }
  if (options.easing != nil) {
    animation = [animation withEasing:options.easing];
  }
  return [animation transitionForKind:kind];
}

+ (NSArray<RNSStackAnimationTrack *> *)motionTracksForName:(RNSStackAnimationPresetName)name
                                                  distance:(nullable RNSStackAnimationLength *)distance
                                                 appearing:(BOOL)isAppearing
{
  switch (name) {
    case RNSStackAnimationPresetNameFade:
      return [RNSStackAnimationFadePresets tracksAppearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromRight:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeRight appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromLeft:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeLeft appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromTrailing:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeTrailing appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromLeading:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeLeading appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromBottom:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeBottom appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromTop:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeTop appearing:isAppearing];
    case RNSStackAnimationPresetNameFadeFromBottom:
      return [RNSStackAnimationFadePresets fadeFromTracksFromEdge:RNSStackAnimationEdgeBottom
                                                         distance:distance
                                                        appearing:isAppearing];
    case RNSStackAnimationPresetNameFadeFromTop:
      return [RNSStackAnimationFadePresets fadeFromTracksFromEdge:RNSStackAnimationEdgeTop
                                                         distance:distance
                                                        appearing:isAppearing];
    default:
      return @[];
  }
}

// A preset's pop transition is the push transition of the name whose vector points the other way.
+ (RNSStackAnimationPresetName)oppositeNameOf:(RNSStackAnimationPresetName)name
{
  switch (name) {
    case RNSStackAnimationPresetNameSlideFromRight:
      return RNSStackAnimationPresetNameSlideFromLeft;
    case RNSStackAnimationPresetNameSlideFromLeft:
      return RNSStackAnimationPresetNameSlideFromRight;
    case RNSStackAnimationPresetNameSlideFromTrailing:
      return RNSStackAnimationPresetNameSlideFromLeading;
    case RNSStackAnimationPresetNameSlideFromLeading:
      return RNSStackAnimationPresetNameSlideFromTrailing;
    case RNSStackAnimationPresetNameSlideFromBottom:
      return RNSStackAnimationPresetNameSlideFromTop;
    case RNSStackAnimationPresetNameSlideFromTop:
      return RNSStackAnimationPresetNameSlideFromBottom;
    case RNSStackAnimationPresetNameFadeFromBottom:
      return RNSStackAnimationPresetNameFadeFromTop;
    case RNSStackAnimationPresetNameFadeFromTop:
      return RNSStackAnimationPresetNameFadeFromBottom;
    case RNSStackAnimationPresetNameIosFromRight:
      return RNSStackAnimationPresetNameIosFromLeft;
    case RNSStackAnimationPresetNameIosFromLeft:
      return RNSStackAnimationPresetNameIosFromRight;
    case RNSStackAnimationPresetNameIosFromTrailing:
      return RNSStackAnimationPresetNameIosFromLeading;
    case RNSStackAnimationPresetNameIosFromLeading:
      return RNSStackAnimationPresetNameIosFromTrailing;
    default:
      return name;
  }
}

// The vertical slides and the `fadeFrom*` names keep the other screen static, as the legacy `RNSScreenStackAnimator`
// and Android `rns_no_animation_*.xml` do.
+ (BOOL)animatesBothScreens:(RNSStackAnimationPresetName)name
{
  switch (name) {
    case RNSStackAnimationPresetNameFade:
    case RNSStackAnimationPresetNameSlideFromRight:
    case RNSStackAnimationPresetNameSlideFromLeft:
    case RNSStackAnimationPresetNameSlideFromTrailing:
    case RNSStackAnimationPresetNameSlideFromLeading:
      return YES;
    default:
      return NO;
  }
}

+ (RNSStackAnimationTransitionTimeline *)transitionForName:(RNSStackAnimationPresetName)name
                                                  distance:(nullable RNSStackAnimationLength *)distance
                                                      kind:(RNSStackAnimationTransitionKind)kind
{
  BOOL isPush = kind == RNSStackAnimationTransitionKindPush;
  RNSStackAnimationPresetName movingName = isPush ? name : [self oppositeNameOf:name];
  switch (movingName) {
    case RNSStackAnimationPresetNameIosFromRight:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeRight kind:kind];
    case RNSStackAnimationPresetNameIosFromLeft:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeLeft kind:kind];
    case RNSStackAnimationPresetNameIosFromTrailing:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeTrailing kind:kind];
    case RNSStackAnimationPresetNameIosFromLeading:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeLeading kind:kind];
    default:
      break;
  }
  NSArray<RNSStackAnimationTrack *> *movingScreenTracks = [self motionTracksForName:movingName
                                                                           distance:distance
                                                                          appearing:isPush];
  NSArray<RNSStackAnimationTrack *> *otherScreenTracks = [self animatesBothScreens:movingName]
      ? [self motionTracksForName:movingName distance:distance appearing:!isPush]
      : @[];
  return [RNSStackAnimationTransitionTimeline timelineForKind:kind
                                                  enterTracks:isPush ? movingScreenTracks : otherScreenTracks
                                                   exitTracks:isPush ? otherScreenTracks : movingScreenTracks];
}

@end
