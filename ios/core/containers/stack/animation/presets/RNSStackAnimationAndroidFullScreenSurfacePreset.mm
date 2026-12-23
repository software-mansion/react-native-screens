#import "RNSStackAnimationAndroidFullScreenSurfacePreset.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationPresetTracks.h"
#import "RNSStackAnimationTrack.h"
#import "RNSStackAnimationTransitionTimeline.h"

// The scales, the fade threshold and the back gesture's easing are the "Full screen surfaces" values of
// https://developer.android.com/design/ui/mobile/guides/patterns/predictive-back.
static const CGFloat kRNSFullScreenSurfaceScaleSmall = 0.9;
static const CGFloat kRNSFullScreenSurfaceScaleLarge = 1.1;
static const CGFloat kRNSFullScreenSurfaceFadeThreshold = 0.35;

// The guide has no duration. This one and the `emphasized` easing are the defaults of Material's `MaterialSharedAxis`.
static const NSInteger kRNSFullScreenSurfaceDurationMs = 450;

@implementation RNSStackAnimationAndroidFullScreenSurfacePreset

+ (RNSStackAnimationEasing *)backGestureEasing
{
  return [RNSStackAnimationEasing bezierWithX1:0.1 y1:0.1 x2:0 y2:1];
}

// The guide describes only the pop; the push mirrors it, like the Z axis of Material's shared axis.
+ (RNSStackAnimationTransitionTimeline *)transitionForKind:(RNSStackAnimationTransitionKind)kind
{
  BOOL isPush = kind == RNSStackAnimationTransitionKindPush;
  return [RNSStackAnimationTransitionTimeline
      timelineForKind:kind
          enterTracks:@[
            [self fadeIn],
            [self scaleFrom:isPush ? kRNSFullScreenSurfaceScaleSmall : kRNSFullScreenSurfaceScaleLarge to:1],
          ]
           exitTracks:@[
             [self fadeOut],
             [self scaleFrom:1 to:isPush ? kRNSFullScreenSurfaceScaleLarge : kRNSFullScreenSurfaceScaleSmall],
           ]];
}

// Both fades cross 0 at the threshold of the eased progress, and `RNSStackAnimationMotionBinding` clamps the opacity
// below 0.
+ (RNSStackAnimationTrack *)fadeOut
{
  return [self opacityFrom:1 to:1 - 1 / kRNSFullScreenSurfaceFadeThreshold];
}

+ (RNSStackAnimationTrack *)fadeIn
{
  return [self opacityFrom:-kRNSFullScreenSurfaceFadeThreshold / (1 - kRNSFullScreenSurfaceFadeThreshold) to:1];
}

+ (RNSStackAnimationTrack *)opacityFrom:(CGFloat)from to:(CGFloat)to
{
  return [RNSStackAnimationPresetTracks opacityTrackFrom:from
                                                      to:to
                                                 startMs:0
                                              durationMs:kRNSFullScreenSurfaceDurationMs
                                                  easing:self.easing];
}

+ (RNSStackAnimationTrack *)scaleFrom:(CGFloat)from to:(CGFloat)to
{
  return [RNSStackAnimationPresetTracks scaleTrackFrom:from
                                                    to:to
                                            durationMs:kRNSFullScreenSurfaceDurationMs
                                                easing:self.easing];
}

+ (RNSStackAnimationEasing *)easing
{
  return [RNSStackAnimationEasing named:RNSStackAnimationEasingNameEmphasized];
}

@end
