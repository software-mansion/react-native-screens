#import "RNSStackAnimationPresets.h"
#import "RNSStackAnimationAndroidActivityPreset.h"
#import "RNSStackAnimationAndroidFullScreenSurfacePreset.h"
#import "RNSStackAnimationCustomConfig.h"
#import "RNSStackAnimationCustomMotion.h"
#import "RNSStackAnimationCustomMotionConfig.h"
#import "RNSStackAnimationCustomTransitionConfig.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationFadePresets.h"
#import "RNSStackAnimationIosPresets.h"
#import "RNSStackAnimationPresetConfig.h"
#import "RNSStackAnimationSlidePresets.h"
#import "RNSStackAnimationTimeline.h"
#import "RNSStackAnimationTrack.h"
#import "RNSStackAnimationTransitionTimeline.h"

@implementation RNSStackAnimationPresets

+ (nullable RNSStackAnimationTransitionTimeline *)transitionTimelineForConfig:(id<RNSStackAnimationConfig>)config
                                                                         kind:(RNSStackAnimationTransitionKind)kind
{
  if ([config isKindOfClass:RNSStackAnimationCustomConfig.class]) {
    RNSStackAnimationCustomConfig *custom = static_cast<RNSStackAnimationCustomConfig *>(config);
    return [self
        transitionTimelineForTransitionConfig:kind == RNSStackAnimationTransitionKindPush ? custom.push : custom.pop
                                         kind:kind];
  }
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
  // Except for the `android*` names, a preset's pop transition is the push transition of the name whose vector points
  // the other way.
  RNSStackAnimationPresetOptions *options = preset.options;
  RNSStackAnimationTransitionTimeline *push = [self transitionForName:preset.name
                                                             distance:options.distance
                                                                 kind:RNSStackAnimationTransitionKindPush];
  RNSStackAnimationTransitionTimeline *pop = [self transitionForName:[self oppositeNameOf:preset.name]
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

+ (RNSStackAnimationEasing *)defaultBackGestureEasingForConfig:(id<RNSStackAnimationConfig>)config
{
  if ([config isKindOfClass:RNSStackAnimationPresetConfig.class] &&
      static_cast<RNSStackAnimationPresetConfig *>(config).name ==
          RNSStackAnimationPresetNameAndroidFullScreenSurface) {
    return RNSStackAnimationAndroidFullScreenSurfacePreset.backGestureEasing;
  }
  return [RNSStackAnimationEasing named:RNSStackAnimationEasingNameLinear];
}

// At a push or pop position the name plays as written, not its opposite.
+ (RNSStackAnimationTransitionTimeline *)transitionTimelineForTransitionConfig:
                                             (id<RNSStackAnimationTransitionConfig>)config
                                                                          kind:(RNSStackAnimationTransitionKind)kind
{
  if ([config isKindOfClass:RNSStackAnimationCustomTransitionConfig.class]) {
    RNSStackAnimationCustomTransitionConfig *custom = static_cast<RNSStackAnimationCustomTransitionConfig *>(config);
    return [RNSStackAnimationTransitionTimeline
        timelineForKind:kind
            enterTracks:[self motionTracksForMotionConfig:custom.enter appearing:YES]
             exitTracks:[self motionTracksForMotionConfig:custom.exit appearing:NO]];
  }
  RNSStackAnimationPresetConfig *preset = static_cast<RNSStackAnimationPresetConfig *>(config);
  RNSStackAnimationPresetOptions *options = preset.options;
  RNSStackAnimationTransitionTimeline *transition = [self transitionForName:preset.name
                                                                   distance:options.distance
                                                                       kind:kind];
  if (options.durationMs != nil) {
    transition = [transition retimedTo:options.durationMs.integerValue];
  }
  if (options.easing != nil) {
    transition = [transition withEasing:options.easing];
  }
  return transition;
}

+ (NSArray<RNSStackAnimationTrack *> *)motionTracksForMotionConfig:(id<RNSStackAnimationMotionConfig>)config
                                                         appearing:(BOOL)isAppearing
{
  if ([config isKindOfClass:RNSStackAnimationCustomMotionConfig.class]) {
    return [RNSStackAnimationCustomMotion tracksForConfig:static_cast<RNSStackAnimationCustomMotionConfig *>(config)];
  }
  RNSStackAnimationPresetConfig *preset = static_cast<RNSStackAnimationPresetConfig *>(config);
  RNSStackAnimationPresetOptions *options = preset.options;
  NSArray<RNSStackAnimationTrack *> *tracks = [self motionTracksForName:preset.name
                                                               distance:options.distance
                                                              appearing:isAppearing];
  if (options.durationMs != nil) {
    tracks = [RNSStackAnimationTrack tracks:tracks retimedTo:options.durationMs.integerValue];
  }
  if (options.easing != nil) {
    tracks = [RNSStackAnimationTrack tracks:tracks withEasing:options.easing];
  }
  return tracks;
}

+ (NSArray<RNSStackAnimationTrack *> *)motionTracksForName:(RNSStackAnimationPresetName)name
                                                  distance:(nullable RNSStackAnimationLength *)distance
                                                 appearing:(BOOL)isAppearing
{
  switch (name) {
    case RNSStackAnimationPresetNameFade:
      return [RNSStackAnimationFadePresets tracksAppearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromRight:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeRight
                                                  distance:distance
                                                 appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromLeft:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeLeft
                                                  distance:distance
                                                 appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromTrailing:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeTrailing
                                                  distance:distance
                                                 appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromLeading:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeLeading
                                                  distance:distance
                                                 appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromBottom:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeBottom
                                                  distance:distance
                                                 appearing:isAppearing];
    case RNSStackAnimationPresetNameSlideFromTop:
      return [RNSStackAnimationSlidePresets tracksFromEdge:RNSStackAnimationEdgeTop
                                                  distance:distance
                                                 appearing:isAppearing];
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
  switch (name) {
    case RNSStackAnimationPresetNameIosFromRight:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeRight kind:kind];
    case RNSStackAnimationPresetNameIosFromLeft:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeLeft kind:kind];
    case RNSStackAnimationPresetNameIosFromTrailing:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeTrailing kind:kind];
    case RNSStackAnimationPresetNameIosFromLeading:
      return [RNSStackAnimationIosPresets transitionFromEdge:RNSStackAnimationEdgeLeading kind:kind];
    case RNSStackAnimationPresetNameAndroidActivity:
      return [RNSStackAnimationAndroidActivityPreset transitionForKind:kind];
    case RNSStackAnimationPresetNameAndroidFullScreenSurface:
      return [RNSStackAnimationAndroidFullScreenSurfacePreset transitionForKind:kind];
    default:
      break;
  }
  NSArray<RNSStackAnimationTrack *> *movingScreenTracks = [self motionTracksForName:name
                                                                           distance:distance
                                                                          appearing:isPush];
  NSArray<RNSStackAnimationTrack *> *otherScreenTracks =
      [self animatesBothScreens:name] ? [self motionTracksForName:name distance:distance appearing:!isPush] : @[];
  return [RNSStackAnimationTransitionTimeline timelineForKind:kind
                                                  enterTracks:isPush ? movingScreenTracks : otherScreenTracks
                                                   exitTracks:isPush ? otherScreenTracks : movingScreenTracks];
}

@end
