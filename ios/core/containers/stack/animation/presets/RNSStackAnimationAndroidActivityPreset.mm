#import "RNSStackAnimationAndroidActivityPreset.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationLength.h"
#import "RNSStackAnimationPresetTracks.h"
#import "RNSStackAnimationTrack.h"
#import "RNSStackAnimationTransitionTimeline.h"

// Every value below is taken from AOSP's `core/res/res/anim/activity_{open,close}_{enter,exit}.xml` as of Android 16.
static const NSInteger kRNSActivitySlideDurationMs = 450;
static const NSInteger kRNSActivityFadeDurationMs = 83;
static const NSInteger kRNSActivityOpenFadeStartMs = 50;
static const NSInteger kRNSActivityCloseFadeStartMs = 35;
static const CGFloat kRNSActivitySlideDistance = 96;

@implementation RNSStackAnimationAndroidActivityPreset

+ (RNSStackAnimationTransitionTimeline *)transitionForKind:(RNSStackAnimationTransitionKind)kind
{
  BOOL isPush = kind == RNSStackAnimationTransitionKindPush;
  RNSStackAnimationEdge edge = isPush ? RNSStackAnimationEdgeTrailing : RNSStackAnimationEdgeLeading;
  NSArray<RNSStackAnimationTrack *> *fadingScreenTracks = @[
    [RNSStackAnimationPresetTracks opacityTrackFrom:isPush ? 0 : 1
                                                 to:isPush ? 1 : 0
                                            startMs:isPush ? kRNSActivityOpenFadeStartMs : kRNSActivityCloseFadeStartMs
                                         durationMs:kRNSActivityFadeDurationMs
                                             easing:[RNSStackAnimationEasing named:RNSStackAnimationEasingNameLinear]],
    [self slideFromEdge:edge appearing:isPush],
  ];
  NSArray<RNSStackAnimationTrack *> *otherScreenTracks = @[ [self slideFromEdge:edge appearing:!isPush] ];
  return [RNSStackAnimationTransitionTimeline timelineForKind:kind
                                                  enterTracks:isPush ? fadingScreenTracks : otherScreenTracks
                                                   exitTracks:isPush ? otherScreenTracks : fadingScreenTracks];
}

+ (RNSStackAnimationTrack *)slideFromEdge:(RNSStackAnimationEdge)edge appearing:(BOOL)isAppearing
{
  // AOSP's `fast_out_extra_slow_in` is the `emphasized` easing.
  return [RNSStackAnimationPresetTracks
      translationTrackFromEdge:edge
                      distance:[RNSStackAnimationLength points:kRNSActivitySlideDistance]
                     appearing:isAppearing
                    durationMs:kRNSActivitySlideDurationMs
                        easing:[RNSStackAnimationEasing named:RNSStackAnimationEasingNameEmphasized]];
}

@end
