#import "RNSConvert.h"
#import <React/RCTLog.h>

@implementation RNSConvert
+ (UISemanticContentAttribute)UISemanticContentAttributeFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigDirection)direction
{
  switch (direction) {
    using enum react::RNSScreenStackHeaderConfigDirection;

    case Rtl:
      return UISemanticContentAttributeForceRightToLeft;
    case Ltr:
      return UISemanticContentAttributeForceLeftToRight;
  }
}

+ (UINavigationItemBackButtonDisplayMode)UINavigationItemBackButtonDisplayModeFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigBackButtonDisplayMode)backButtonDisplayMode
{
  switch (backButtonDisplayMode) {
    using enum react::RNSScreenStackHeaderConfigBackButtonDisplayMode;

    case Default:
      return UINavigationItemBackButtonDisplayModeDefault;
    case Generic:
      return UINavigationItemBackButtonDisplayModeGeneric;
    case Minimal:
      return UINavigationItemBackButtonDisplayModeMinimal;
  }
}

+ (RNSOptionalBoolean)RNSOptionalBooleanFromRNSFullScreenSwipeEnabledCppEquivalent:
    (react::RNSScreenFullScreenSwipeEnabled)fullScreenSwipeEnabled
{
  switch (fullScreenSwipeEnabled) {
    using enum react::RNSScreenFullScreenSwipeEnabled;
    case Undefined:
      return RNSOptionalBooleanUndefined;
    case True:
      return RNSOptionalBooleanTrue;
    case False:
      return RNSOptionalBooleanFalse;
  }
}

+ (RNSScreenStackPresentation)RNSScreenStackPresentationFromCppEquivalent:
    (react::RNSScreenStackPresentation)stackPresentation
{
  switch (stackPresentation) {
    using enum react::RNSScreenStackPresentation;

    case Push:
      return RNSScreenStackPresentationPush;
    case Modal:
      return RNSScreenStackPresentationModal;
    case FullScreenModal:
      return RNSScreenStackPresentationFullScreenModal;
    case FormSheet:
      return RNSScreenStackPresentationFormSheet;
    case PageSheet:
      return RNSScreenStackPresentationPageSheet;
    case ContainedModal:
      return RNSScreenStackPresentationContainedModal;
    case TransparentModal:
      return RNSScreenStackPresentationTransparentModal;
    case ContainedTransparentModal:
      return RNSScreenStackPresentationContainedTransparentModal;
  }
}

+ (RNSScreenStackAnimation)RNSScreenStackAnimationFromCppEquivalent:(react::RNSScreenStackAnimation)stackAnimation
{
  switch (stackAnimation) {
    using enum react::RNSScreenStackAnimation;
    // these three are intentionally grouped
    case Slide_from_right:
    case Ios_from_right:
    case Default:
      return RNSScreenStackAnimationDefault;
    // these two are intentionally grouped
    case Slide_from_left:
    case Ios_from_left:
      return RNSScreenStackAnimationSlideFromLeft;
    case Flip:
      return RNSScreenStackAnimationFlip;
    case Simple_push:
      return RNSScreenStackAnimationSimplePush;
    case None:
      return RNSScreenStackAnimationNone;
    case Fade:
      return RNSScreenStackAnimationFade;
    case Slide_from_bottom:
      return RNSScreenStackAnimationSlideFromBottom;
    case Fade_from_bottom:
      return RNSScreenStackAnimationFadeFromBottom;
  }
}

+ (RNSScreenStackHeaderSubviewType)RNSScreenStackHeaderSubviewTypeFromCppEquivalent:
    (react::RNSScreenStackHeaderSubviewType)subviewType
{
  switch (subviewType) {
    using enum react::RNSScreenStackHeaderSubviewType;

    case Left:
      return RNSScreenStackHeaderSubviewTypeLeft;
    case Right:
      return RNSScreenStackHeaderSubviewTypeRight;
    case Title:
      return RNSScreenStackHeaderSubviewTypeTitle;
    case Center:
      return RNSScreenStackHeaderSubviewTypeCenter;
    case SearchBar:
      return RNSScreenStackHeaderSubviewTypeSearchBar;
    case Back:
      return RNSScreenStackHeaderSubviewTypeBackButton;
  }
}

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
+ (UIBarButtonItemVisibilityPriority)UIBarButtonItemVisibilityPriorityFromCppEquivalent:
    (react::RNSScreenStackHeaderSubviewVisibilityPriority)visibilityPriority
{
  switch (visibilityPriority) {
    using enum react::RNSScreenStackHeaderSubviewVisibilityPriority;

    case Low:
      return UIBarButtonItemVisibilityPriorityLow;
    case High:
      return UIBarButtonItemVisibilityPriorityHigh;
    case Standard:
      return UIBarButtonItemVisibilityPriorityStandard;
  }
}
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_1) && !TARGET_OS_TV && !TARGET_OS_VISION
+ (UIBarButtonItemAxisBehavior)UIBarButtonItemAxisBehaviorFromCppEquivalent:
    (react::RNSScreenStackHeaderSubviewAxisBehavior)axisBehavior
{
  switch (axisBehavior) {
    using enum react::RNSScreenStackHeaderSubviewAxisBehavior;

    case Automatic:
      return UIBarButtonItemAxisBehaviorAutomatic;
    case HorizontalOnly:
      return UIBarButtonItemAxisBehaviorHorizontalOnly;
    case VerticalPreferred:
      return UIBarButtonItemAxisBehaviorVerticalPreferred;
  }
}
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_1) && !TARGET_OS_TV && !TARGET_OS_VISION

+ (RNSScreenReplaceAnimation)RNSScreenReplaceAnimationFromCppEquivalent:
    (react::RNSScreenReplaceAnimation)replaceAnimation
{
  switch (replaceAnimation) {
    using enum react::RNSScreenReplaceAnimation;
    case Pop:
      return RNSScreenReplaceAnimationPop;
    case Push:
      return RNSScreenReplaceAnimationPush;
  }
}

+ (RNSScreenSwipeDirection)RNSScreenSwipeDirectionFromCppEquivalent:(react::RNSScreenSwipeDirection)swipeDirection
{
  switch (swipeDirection) {
    using enum react::RNSScreenSwipeDirection;
    case Horizontal:
      return RNSScreenSwipeDirectionHorizontal;
    case Vertical:
      return RNSScreenSwipeDirectionVertical;
  }
}

+ (RNSScreenSheetBackgroundEffect)RNSScreenSheetBackgroundEffectFromCppEquivalent:
    (react::RNSScreenSheetBackgroundEffect)sheetBackgroundEffect
{
  switch (sheetBackgroundEffect) {
    using enum react::RNSScreenSheetBackgroundEffect;
    case Automatic:
      return RNSScreenSheetBackgroundEffectAutomatic;
    case Color:
      return RNSScreenSheetBackgroundEffectColor;
  }
}

#define SWITCH_EDGE_EFFECT(X)                              \
  switch (edgeEffect) {                                    \
    using enum react::X;                                   \
    case Automatic:                                        \
      return RNSScrollEdgeEffectAutomatic;                 \
    case Hard:                                             \
      return RNSScrollEdgeEffectHard;                      \
    case Soft:                                             \
      return RNSScrollEdgeEffectSoft;                      \
    case Hidden:                                           \
      return RNSScrollEdgeEffectHidden;                    \
    default:                                               \
      RCTLogError(@"[RNScreens] unsupported edge effect"); \
      return RNSScrollEdgeEffectAutomatic;                 \
  }

+ (RNSScrollEdgeEffect)RNSScrollEdgeEffectFromScreenBottomScrollEdgeEffectCppEquivalent:
    (react::RNSScreenBottomScrollEdgeEffect)edgeEffect
{
  SWITCH_EDGE_EFFECT(RNSScreenBottomScrollEdgeEffect);
}

+ (RNSScrollEdgeEffect)RNSScrollEdgeEffectFromScreenLeftScrollEdgeEffectCppEquivalent:
    (react::RNSScreenLeftScrollEdgeEffect)edgeEffect
{
  SWITCH_EDGE_EFFECT(RNSScreenLeftScrollEdgeEffect);
}

+ (RNSScrollEdgeEffect)RNSScrollEdgeEffectFromScreenRightScrollEdgeEffectCppEquivalent:
    (react::RNSScreenRightScrollEdgeEffect)edgeEffect
{
  SWITCH_EDGE_EFFECT(RNSScreenRightScrollEdgeEffect);
}

+ (RNSScrollEdgeEffect)RNSScrollEdgeEffectFromScreenTopScrollEdgeEffectCppEquivalent:
    (react::RNSScreenTopScrollEdgeEffect)edgeEffect
{
  SWITCH_EDGE_EFFECT(RNSScreenTopScrollEdgeEffect);
}

#undef SWITCH_EDGE_EFFECT

+ (NSArray<NSNumber *> *)detentFractionsArrayFromVector:(const std::vector<react::Float> &)detents
{
  auto array = [NSMutableArray<NSNumber *> arrayWithCapacity:detents.size()];
  for (const react::Float value : detents) {
    [array addObject:[NSNumber numberWithFloat:value]];
  }
  return array;
}

+ (NSDictionary *)gestureResponseDistanceDictFromCppStruct:
    (const react::RNSScreenGestureResponseDistanceStruct &)gestureResponseDistance
{
  return @{
    @"start" : @(gestureResponseDistance.start),
    @"end" : @(gestureResponseDistance.end),
    @"top" : @(gestureResponseDistance.top),
    @"bottom" : @(gestureResponseDistance.bottom),
  };
}

#if !TARGET_OS_VISION
+ (UITextAutocapitalizationType)UITextAutocapitalizationTypeFromCppEquivalent:
    (react::RNSSearchBarAutoCapitalize)autoCapitalize
{
  switch (autoCapitalize) {
    using enum react::RNSSearchBarAutoCapitalize;
    case Words:
      return UITextAutocapitalizationTypeWords;
    case SystemDefault:
    case Sentences:
      return UITextAutocapitalizationTypeSentences;
    case Characters:
      return UITextAutocapitalizationTypeAllCharacters;
    case None:
      return UITextAutocapitalizationTypeNone;
  }
}
#endif

+ (RNSSearchBarPlacement)RNSScreenSearchBarPlacementFromCppEquivalent:(react::RNSSearchBarPlacement)placement
{
  switch (placement) {
    using enum react::RNSSearchBarPlacement;
    case Stacked:
      return RNSSearchBarPlacementStacked;
    case Automatic:
      return RNSSearchBarPlacementAutomatic;
    case Inline:
      return RNSSearchBarPlacementInline;
    case Integrated:
      return RNSSearchBarPlacementIntegrated;
    case IntegratedButton:
      return RNSSearchBarPlacementIntegratedButton;
    case IntegratedCentered:
      return RNSSearchBarPlacementIntegratedCentered;
  }
}

+ (RNSOptionalBoolean)RNSOptionalBooleanFromRNSSearchBarObscureBackground:
    (react::RNSSearchBarObscureBackground)obscureBackground
{
  switch (obscureBackground) {
    using enum react::RNSSearchBarObscureBackground;
    case Undefined:
      return RNSOptionalBooleanUndefined;
    case True:
      return RNSOptionalBooleanTrue;
    case False:
      return RNSOptionalBooleanFalse;
  }
}

+ (RNSOptionalBoolean)RNSOptionalBooleanFromRNSSearchBarHideNavigationBar:
    (react::RNSSearchBarHideNavigationBar)hideNavigationBar
{
  switch (hideNavigationBar) {
    using enum react::RNSSearchBarHideNavigationBar;
    case Undefined:
      return RNSOptionalBooleanUndefined;
    case True:
      return RNSOptionalBooleanTrue;
    case False:
      return RNSOptionalBooleanFalse;
  }
}

+ (UIUserInterfaceStyle)UIUserInterfaceStyleFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigUserInterfaceStyle)userInterfaceStyle
{
  switch (userInterfaceStyle) {
    using enum react::RNSScreenStackHeaderConfigUserInterfaceStyle;

    case Unspecified:
      return UIUserInterfaceStyleUnspecified;
    case Light:
      return UIUserInterfaceStyleLight;
    case Dark:
      return UIUserInterfaceStyleDark;
    default:
      RCTLogError(@"[RNScreens] unsupported user interface style");
  }
}

+ (UINavigationItemLargeTitleDisplayMode)UINavigationItemLargeTitleDisplayModeFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigLargeTitleDisplayMode)largeTitleDisplayMode
{
  switch (largeTitleDisplayMode) {
    using enum react::RNSScreenStackHeaderConfigLargeTitleDisplayMode;
    case Always:
      return UINavigationItemLargeTitleDisplayModeAlways;
    case Inline:
#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0) && !TARGET_OS_TV
      if (@available(iOS 17.0, *)) {
        return UINavigationItemLargeTitleDisplayModeInline;
      }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0) && !TARGET_OS_TV
      return UINavigationItemLargeTitleDisplayModeAlways;
  }
}

+ (RNSHeaderMinimizationBehavior)RNSHeaderMinimizationBehaviorFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigMinimizationBehavior)minimizationBehavior
{
  switch (minimizationBehavior) {
    using enum react::RNSScreenStackHeaderConfigMinimizationBehavior;
    case Undefined:
      return RNSHeaderMinimizationBehaviorUndefined;
    case Automatic:
      return RNSHeaderMinimizationBehaviorAutomatic;
    case Never:
      return RNSHeaderMinimizationBehaviorNever;
    case OnScrollDown:
      return RNSHeaderMinimizationBehaviorOnScrollDown;
    case OnScrollUp:
      return RNSHeaderMinimizationBehaviorOnScrollUp;
  }
}

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_VISION && !TARGET_OS_TV
+ (UIBarMinimizationBehavior)UIBarMinimizationBehaviorFromRNSHeaderMinimizationBehavior:
    (RNSHeaderMinimizationBehavior)minimizationBehavior
{
  switch (minimizationBehavior) {
    case RNSHeaderMinimizationBehaviorUndefined:
      RCTLogError(
          @"[RNScreens] RNSHeaderMinimizationBehaviorUndefined must be resolved before conversion to UIKit value");
      return UIBarMinimizationBehaviorAutomatic;
    case RNSHeaderMinimizationBehaviorAutomatic:
      return UIBarMinimizationBehaviorAutomatic;
    case RNSHeaderMinimizationBehaviorNever:
      return UIBarMinimizationBehaviorNever;
    case RNSHeaderMinimizationBehaviorOnScrollDown:
      return UIBarMinimizationBehaviorOnScrollDown;
    case RNSHeaderMinimizationBehaviorOnScrollUp:
      return UIBarMinimizationBehaviorOnScrollUp;
  }
}

+ (UIBarMinimizationRestorationBehavior)UIBarMinimizationRestorationBehaviorFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigRestorationBehavior)restorationBehavior
{
  switch (restorationBehavior) {
    using enum react::RNSScreenStackHeaderConfigRestorationBehavior;
    case Automatic:
      return UIBarMinimizationRestorationBehaviorAutomatic;
    case AtScrollEdge:
      return UIBarMinimizationRestorationBehaviorAtScrollEdge;
  }
}

+ (UIBarMinimizationSafeAreaAdjustment)UIBarMinimizationSafeAreaAdjustmentFromCppEquivalent:
    (react::RNSScreenStackHeaderConfigSafeAreaAdjustment)safeAreaAdjustment
{
  switch (safeAreaAdjustment) {
    using enum react::RNSScreenStackHeaderConfigSafeAreaAdjustment;
    case Automatic:
      return UIBarMinimizationSafeAreaAdjustmentAutomatic;
    case Enabled:
      return UIBarMinimizationSafeAreaAdjustmentEnabled;
    case Disabled:
      return UIBarMinimizationSafeAreaAdjustmentDisabled;
  }
}
#endif // Check for iOS >= 27 && !TARGET_OS_VISION && !TARGET_OS_TV

+ (NSMutableArray<NSNumber *> *)arrayFromVector:(const std::vector<CGFloat> &)vector
{
  NSMutableArray *array = [NSMutableArray arrayWithCapacity:vector.size()];
  for (CGFloat val : vector) {
    [array addObject:[NSNumber numberWithFloat:val]];
  }
  return array;
}

+ (RNSBlurEffectStyle)RNSBlurEffectStyleFromCppEquivalent:(react::RNSScreenStackHeaderConfigBlurEffect)blurEffect
{
  using enum react::RNSScreenStackHeaderConfigBlurEffect;
  switch (blurEffect) {
    case None:
      return RNSBlurEffectStyleNone;
    case ExtraLight:
      return RNSBlurEffectStyleExtraLight;
    case Light:
      return RNSBlurEffectStyleLight;
    case Dark:
      return RNSBlurEffectStyleDark;
    case Regular:
      return RNSBlurEffectStyleRegular;
    case Prominent:
      return RNSBlurEffectStyleProminent;
#if !TARGET_OS_TV
    case SystemUltraThinMaterial:
      return RNSBlurEffectStyleSystemUltraThinMaterial;
    case SystemThinMaterial:
      return RNSBlurEffectStyleSystemThinMaterial;
    case SystemMaterial:
      return RNSBlurEffectStyleSystemMaterial;
    case SystemThickMaterial:
      return RNSBlurEffectStyleSystemThickMaterial;
    case SystemChromeMaterial:
      return RNSBlurEffectStyleSystemChromeMaterial;
    case SystemUltraThinMaterialLight:
      return RNSBlurEffectStyleSystemUltraThinMaterialLight;
    case SystemThinMaterialLight:
      return RNSBlurEffectStyleSystemThinMaterialLight;
    case SystemMaterialLight:
      return RNSBlurEffectStyleSystemMaterialLight;
    case SystemThickMaterialLight:
      return RNSBlurEffectStyleSystemThickMaterialLight;
    case SystemChromeMaterialLight:
      return RNSBlurEffectStyleSystemChromeMaterialLight;
    case SystemUltraThinMaterialDark:
      return RNSBlurEffectStyleSystemUltraThinMaterialDark;
    case SystemThinMaterialDark:
      return RNSBlurEffectStyleSystemThinMaterialDark;
    case SystemMaterialDark:
      return RNSBlurEffectStyleSystemMaterialDark;
    case SystemThickMaterialDark:
      return RNSBlurEffectStyleSystemThickMaterialDark;
    case SystemChromeMaterialDark:
      return RNSBlurEffectStyleSystemChromeMaterialDark;
    default:
      RCTLogError(@"[RNScreens] unsupported blur effect style");
      return RNSBlurEffectStyleNone;
#else // !TARGET_OS_TV
    default:
      return RNSBlurEffectStyleNone;
#endif // !TARGET_OS_TV
  }
}

+ (id)idFromFollyDynamic:(const folly::dynamic &)dyn
{
  if (dyn.isNull()) {
    return nil;
  } else if (dyn.isBool()) {
    return [NSNumber numberWithBool:dyn.getBool()];
  } else if (dyn.isInt()) {
    return [NSNumber numberWithLongLong:dyn.getInt()];
  } else if (dyn.isDouble()) {
    return [NSNumber numberWithDouble:dyn.getDouble()];
  } else if (dyn.isString()) {
    return [NSString stringWithUTF8String:dyn.getString().c_str()];
  } else if (dyn.isArray()) {
    NSMutableArray *array = [NSMutableArray arrayWithCapacity:dyn.size()];
    for (const auto &item : dyn) {
      [array addObject:[self idFromFollyDynamic:item]];
    }
    return array;
  } else if (dyn.isObject()) {
    NSMutableDictionary *dict = [NSMutableDictionary dictionaryWithCapacity:dyn.size()];
    for (const auto &pair : dyn.items()) {
      dict[@(pair.first.c_str())] = [self idFromFollyDynamic:pair.second];
    }
    return dict;
  }
  return nil;
}

+ (UIBlurEffectStyle)tryConvertRNSBlurEffectStyleToUIBlurEffectStyle:(RNSBlurEffectStyle)blurEffect
{
  react_native_assert(blurEffect != RNSBlurEffectStyleNone && blurEffect != RNSBlurEffectStyleSystemDefault);

  // Cast safety: RNSBlurEffectStyle is defined in such way that its values map 1:1 with
  // UIBlurEffectStyle, except RNSBlurEffectStyleNone and RNSBlurEffectStyleSystemDefault which are excluded above.
  return (UIBlurEffectStyle)blurEffect;
}

@end
