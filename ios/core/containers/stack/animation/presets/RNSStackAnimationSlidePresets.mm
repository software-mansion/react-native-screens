#import "RNSStackAnimationSlidePresets.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationLength.h"
#import "RNSStackAnimationPresetTracks.h"
#import "RNSStackAnimationTrack.h"

// Taken from the legacy Android implementation's `res/base/anim/rns_slide_{in_from,out_to}_{right,left,bottom}.xml`:
// `config_mediumAnimTime`, the default `accelerate_decelerate`, a 100% travel.
static const NSInteger kRNSSlideDurationMs = 400;
static const CGFloat kRNSSlideDistanceFraction = 1;

@implementation RNSStackAnimationSlidePresets

+ (NSArray<RNSStackAnimationTrack *> *)tracksFromEdge:(RNSStackAnimationEdge)edge
                                             distance:(nullable RNSStackAnimationLength *)distance
                                            appearing:(BOOL)isAppearing
{
  return @[ [RNSStackAnimationPresetTracks
      translationTrackFromEdge:edge
                      distance:distance ?: [RNSStackAnimationLength fraction:kRNSSlideDistanceFraction]
                     appearing:isAppearing
                    durationMs:kRNSSlideDurationMs
                        easing:[RNSStackAnimationEasing named:RNSStackAnimationEasingNameAccelerateDecelerate]] ];
}

@end
