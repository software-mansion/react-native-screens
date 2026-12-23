#import "RNSStackAnimationMotionBinding.h"
#import "RNSAssert.h"
#import "RNSDefines.h"
#import "RNSStackAnimationCornerRadius.h"
#import "RNSStackAnimationEasing.h"
#import "RNSStackAnimationKeyframes.h"
#import "RNSStackAnimationLength.h"
#import "RNSStackAnimationMotionTimeline.h"
#import "RNSStackAnimationSystemCornerRadiusResolver.h"
#import "RNSStackAnimationTrack.h"

#import <algorithm>
#import <vector>

// UIKit joins keyframes with straight lines, so the curve is exact only at the samples: one per frame at 120 Hz, the
// fastest an iPhone refreshes.
// https://developer.apple.com/documentation/quartzcore/optimizing-promotion-refresh-rates-for-iphone-13-pro-and-ipad-pro
static const double kRNSStackSampleIntervalMs = 8;
// A curve over the whole transition can squeeze most of the motion into a few samples. The count has no reference; it
// keeps `[0.1, 0.1, 0, 1]` within half a point on a one-way slide across an iPhone.
static const double kRNSStackMinEasedSampleCount = 128;

@implementation RNSStackAnimationMotionBinding {
  RNSStackAnimationMotionTimeline *_motion;
  UIView *_view;
  CGSize _containerSize;
  BOOL _isRightToLeft;
  BOOL _animatesTransform;
  BOOL _animatesAlpha;
  // The last subview of the screen for the transition only, so the screen's transform and opacity apply to the scrim
  // and its content together, same as on Android.
  UIView *_Nullable _scrim;
  BOOL _clipsToCorners;
  BOOL _writesCornerConfiguration;
  BOOL _animatesLayerCornerRadius;
  CGFloat _layerCornerRadius;
}

- (instancetype)initWithMotion:(RNSStackAnimationMotionTimeline *)motion
                          view:(UIView *)view
                 containerView:(UIView *)containerView
{
  if (self = [super init]) {
    _motion = motion;
    _view = view;
    _containerSize = containerView.bounds.size;
    _isRightToLeft = containerView.effectiveUserInterfaceLayoutDirection == UIUserInterfaceLayoutDirectionRightToLeft;
    for (RNSStackAnimationTrack *track in motion.tracks) {
      if ([track isKindOfClass:RNSStackAnimationTranslateTrack.class]) {
        _animatesTransform = YES;
      } else if ([track isKindOfClass:RNSStackAnimationPropertyTrack.class]) {
        switch (static_cast<RNSStackAnimationPropertyTrack *>(track).viewProperty) {
          case RNSStackAnimationViewPropertyOpacity:
            _animatesAlpha = YES;
            break;
          case RNSStackAnimationViewPropertyScale:
          case RNSStackAnimationViewPropertyScaleX:
          case RNSStackAnimationViewPropertyScaleY:
          case RNSStackAnimationViewPropertyRotate:
            _animatesTransform = YES;
            break;
        }
      } else if ([track isKindOfClass:RNSStackAnimationDimTrack.class]) {
        RNSAssert(_scrim == nil, @"[RNScreens] A motion can dim its screen with one track only.");
        auto dim = static_cast<RNSStackAnimationDimTrack *>(track);
        _scrim = [UIView new];
        _scrim.frame = view.bounds;
        _scrim.backgroundColor = dim.color;
        RNSStackAnimationKeyframe<NSNumber *> *firstKeyframe = dim.keyframes.list.firstObject;
        _scrim.alpha = firstKeyframe.value.doubleValue;
        _scrim.userInteractionEnabled = NO;
        // Relies on the screen's children being inserted by index: as the last subview, the scrim keeps their
        // indices, and a child inserted during the transition goes below it.
        [view addSubview:_scrim];
      } else if ([track isKindOfClass:RNSStackAnimationCornerRadiusTrack.class]) {
        [self clipToCornerRadius:static_cast<RNSStackAnimationCornerRadiusTrack *>(track).to
                   containerView:containerView];
      }
    }
  }
  return self;
}

- (void)clipToCornerRadius:(RNSStackAnimationCornerRadius *)cornerRadius containerView:(UIView *)containerView
{
  RNSAssert(!_clipsToCorners, @"[RNScreens] A motion can round its screen with one track only.");
  _clipsToCorners = YES;
  _view.clipsToBounds = YES;
#if RNS_STACK_CORNER_CONFIGURATION_AVAILABLE
  if (@available(iOS 26.0, tvOS 26.0, visionOS 26.0, *)) {
    // 'system' needs a corner configuration, and UIKit no longer draws a view's layer corner radius once it had one,
    // so a number uses a configuration too.
    UICornerConfiguration *configuration = cornerRadius.isSystem
        ? [RNSStackAnimationSystemCornerRadiusResolver fixedCornerConfigurationFillingView:containerView]
        : [UICornerConfiguration configurationWithUniformRadius:[UICornerRadius fixedRadius:cornerRadius.points]];
    if (configuration != nil) {
      _view.cornerConfiguration = configuration;
      _writesCornerConfiguration = YES;
    }
    return;
  }
#endif // RNS_STACK_CORNER_CONFIGURATION_AVAILABLE
  if (!cornerRadius.isSystem) {
    _animatesLayerCornerRadius = YES;
    _layerCornerRadius = cornerRadius.points;
  }
}

- (void)writePresentedValues
{
  // UIKit adds no keyframe for a value the property already has (undocumented). Right after a finished transition the
  // model is at rest while the screen still shows the last frame, so the time-0 keyframe would be lost.
  CALayer *presentationLayer = _view.layer.presentationLayer;
  if (presentationLayer == nil) {
    return;
  }
  if (_animatesTransform && CATransform3DIsAffine(presentationLayer.transform)) {
    _view.transform = CATransform3DGetAffineTransform(presentationLayer.transform);
  }
  if (_animatesAlpha) {
    _view.alpha = presentationLayer.opacity;
  }
}

- (void)addKeyframesForDurationMs:(NSInteger)durationMs progressEasing:(RNSStackAnimationEasing *)progressEasing
{
  RNSAssert(_motion.durationMs <= durationMs, @"[RNScreens] A motion cannot outlast its transition.");
  if (_motion.tracks.count == 0 || durationMs == 0) {
    return;
  }
  // The property animator starts a keyframe animation of a view shown before, such as a pop's incoming screen, from
  // its presentation value, so time 0 gets its own keyframe.
  [UIView addKeyframeWithRelativeStartTime:0
                          relativeDuration:0
                                animations:^{
                                  [self applyAtMs:0];
                                }];

  BOOL isEased = !progressEasing.isLinear;
  double sampleIntervalMs = isEased ? std::min(kRNSStackSampleIntervalMs, durationMs / kRNSStackMinEasedSampleCount)
                                    : kRNSStackSampleIntervalMs;
  std::vector<double> times;
  for (double timeMs = 0; timeMs < durationMs; timeMs += sampleIntervalMs) {
    times.push_back(timeMs);
  }
  times.push_back(durationMs);
  // Every keyframe is a sample too, so without a curve no track turns, starts or ends between two samples.
  for (RNSStackAnimationTrack *track in _motion.tracks) {
    if ([track isKindOfClass:RNSStackAnimationInterpolatedTrack.class]) {
      auto interpolated = static_cast<RNSStackAnimationInterpolatedTrack *>(track);
      for (RNSStackAnimationKeyframe *keyframe in interpolated.keyframes.list) {
        times.push_back(keyframe.timeMs);
      }
    }
  }
  std::sort(times.begin(), times.end());
  times.erase(std::unique(times.begin(), times.end()), times.end());

  for (size_t i = 1; i < times.size(); i++) {
    double endMs = times[i];
    double relativeStart = times[i - 1] / durationMs;
    // Derived from the clamped end, so that rounding never puts the end of a keyframe past the animation's.
    double relativeEnd = std::min(endMs / durationMs, 1.0);
    double timelineMs = isEased ? [progressEasing valueAt:relativeEnd] * durationMs : endMs;
    [UIView addKeyframeWithRelativeStartTime:relativeStart
                            relativeDuration:relativeEnd - relativeStart
                                  animations:^{
                                    [self applyAtMs:timelineMs];
                                  }];
  }
}

- (void)applyAtMs:(double)timeMs
{
  CGFloat translationX = 0;
  CGFloat translationY = 0;
  CGFloat scaleX = 1;
  CGFloat scaleY = 1;
  CGFloat rotationDegrees = 0;
  CGFloat alpha = 1;
  CGFloat scrimAlpha = 0;
  for (RNSStackAnimationTrack *track in _motion.tracks) {
    if ([track isKindOfClass:RNSStackAnimationTranslateTrack.class]) {
      auto translate = static_cast<RNSStackAnimationTranslateTrack *>(track);
      RNSStackAnimationKeyframeSegment<RNSStackAnimationLength *> *segment = [translate.keyframes segmentAtMs:timeMs];
      CGFloat from = [self pointsForLength:segment.from axis:translate.axis];
      CGFloat to = [self pointsForLength:segment.to axis:translate.axis];
      CGFloat value = from + (to - from) * segment.progress;
      if (translate.axis == RNSStackAnimationAxisY) {
        translationY += value;
      } else {
        translationX += value;
      }
    } else if ([track isKindOfClass:RNSStackAnimationPropertyTrack.class]) {
      auto propertyTrack = static_cast<RNSStackAnimationPropertyTrack *>(track);
      CGFloat value = [self valueOfSegment:[propertyTrack.keyframes segmentAtMs:timeMs]];
      switch (propertyTrack.viewProperty) {
        case RNSStackAnimationViewPropertyOpacity:
          // An easing can leave 0..1 and a preset can fade over a part of its track; `alpha` takes only 0..1.
          alpha = std::clamp<CGFloat>(value, 0, 1);
          break;
        case RNSStackAnimationViewPropertyScale:
          scaleX = value;
          scaleY = value;
          break;
        case RNSStackAnimationViewPropertyScaleX:
          scaleX = value;
          break;
        case RNSStackAnimationViewPropertyScaleY:
          scaleY = value;
          break;
        case RNSStackAnimationViewPropertyRotate:
          rotationDegrees = value;
          break;
      }
    } else if ([track isKindOfClass:RNSStackAnimationDimTrack.class]) {
      auto dim = static_cast<RNSStackAnimationDimTrack *>(track);
      scrimAlpha = [self valueOfSegment:[dim.keyframes segmentAtMs:timeMs]];
    }
  }
  if (_animatesTransform) {
    // Scale, then rotation, both about the view's center, then translation: the same order as on Android.
    // `CGAffineTransformConcat(a, b)` applies `a` first.
    CGAffineTransform transform = CGAffineTransformMakeScale(scaleX, scaleY);
    transform = CGAffineTransformConcat(transform, CGAffineTransformMakeRotation(rotationDegrees * M_PI / 180));
    transform = CGAffineTransformConcat(transform, CGAffineTransformMakeTranslation(translationX, translationY));
    _view.transform = transform;
  }
  if (_animatesAlpha) {
    _view.alpha = alpha;
  }
  _scrim.alpha = scrimAlpha;
  if (_animatesLayerCornerRadius) {
    // The layer's owner may reset the radius when it lays the screen out, so the animation carries it.
    _view.layer.cornerRadius = _layerCornerRadius;
  }
}

- (void)restore
{
  if (_animatesTransform) {
    _view.transform = CGAffineTransformIdentity;
  }
  if (_animatesAlpha) {
    _view.alpha = 1;
  }
  [_scrim removeFromSuperview];
  if (_animatesLayerCornerRadius) {
    _view.layer.cornerRadius = 0;
  }
#if RNS_STACK_CORNER_CONFIGURATION_AVAILABLE
  if (@available(iOS 26.0, tvOS 26.0, visionOS 26.0, *)) {
    if (_writesCornerConfiguration) {
      // UIKit does not document that four nil radii are a view's default corners.
      _view.cornerConfiguration = [UICornerConfiguration configurationWithTopLeftRadius:nil
                                                                         topRightRadius:nil
                                                                       bottomLeftRadius:nil
                                                                      bottomRightRadius:nil];
    }
  }
#endif // RNS_STACK_CORNER_CONFIGURATION_AVAILABLE
  if (_clipsToCorners) {
    _view.clipsToBounds = NO;
  }
}

- (CGFloat)valueOfSegment:(RNSStackAnimationKeyframeSegment<NSNumber *> *)segment
{
  CGFloat from = segment.from.doubleValue;
  CGFloat to = segment.to.doubleValue;
  return from + (to - from) * segment.progress;
}

- (CGFloat)pointsForLength:(RNSStackAnimationLength *)length axis:(RNSStackAnimationAxis)axis
{
  CGFloat points = length.unit == RNSStackAnimationLengthUnitPoints
      ? length.value
      : length.value * (axis == RNSStackAnimationAxisY ? _containerSize.height : _containerSize.width);
  return axis == RNSStackAnimationAxisLogicalX && _isRightToLeft ? -points : points;
}

@end
