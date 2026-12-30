#import "RNSSheetConfigurationApplicator.h"

#import "RNSAssert.h"
#import "RNSDefines.h"

#import "RNSSheetContentController.h"
#import "RNSSheetDetentResolver.h"
#import "RNSSheetUpdateCoordinator.h"
#import "RNSSheetUpdateFlags.h"

@implementation RNSSheetConfigurationApplicator

+ (void)applyConfigurationIfNeededWithAppearanceProvider:(id<RNSSheetAppearanceProvider>)appearanceProvider
                                        behaviorProvider:(id<RNSSheetBehaviorProvider>)behaviorProvider
                                              controller:(RNSSheetContentController *)controller
                                             coordinator:(RNSSheetUpdateCoordinator *)coordinator
{
  RNSSheetUpdateFlags configFlags = RNSSheetUpdateFlagsAppearance | RNSSheetUpdateFlagsBehavior |
      RNSSheetUpdateFlagsInitialDetent | RNSSheetUpdateFlagsContentsHeight;

  BOOL shouldSelectInitialDetent = [coordinator needsAny:RNSSheetUpdateFlagsInitialDetent];

  BOOL shouldAnimateDetents =
      behaviorProvider.defaultResizeAnimationEnabled || ![coordinator needsAny:RNSSheetUpdateFlagsContentsHeight];

  [coordinator updateIfAnyNeeded:configFlags
               performOperations:^{
                 [self applyConfigurationWithAppearanceProvider:appearanceProvider
                                               behaviorProvider:behaviorProvider
                                                     controller:controller
                                            selectInitialDetent:shouldSelectInitialDetent
                                                 animateDetents:shouldAnimateDetents];
               }];
}

#pragma mark - Updaters

+ (void)applyConfigurationWithAppearanceProvider:(id<RNSSheetAppearanceProvider>)appearanceProvider
                                behaviorProvider:(id<RNSSheetBehaviorProvider>)behaviorProvider
                                      controller:(RNSSheetContentController *)controller
                             selectInitialDetent:(BOOL)selectInitialDetent
                                  animateDetents:(BOOL)animateDetents
{
#if !TARGET_OS_TV
  UISheetPresentationController *sheet = controller.sheetPresentationController;
  RNSAssert(
      sheet != nil,
      @"[RNScreens] sheetPresentationController is nil. Ensure modalPresentationStyle is a sheet style (UIModalPresentationFormSheet, UIModalPresentationPageSheet or UIModalPresentationAutomatic).");

  // Behavior data

  NSArray<UISheetPresentationControllerDetent *> *nativeDetents =
      [RNSSheetDetentResolver buildSheetDetentsWithBehaviorProvider:behaviorProvider];

  UISheetPresentationControllerDetentIdentifier initialDetentIdentifier = nil;
  if (selectInitialDetent) {
    initialDetentIdentifier =
        [RNSSheetDetentResolver initialDetentIdentifierForDetents:nativeDetents
                                                 atRequestedIndex:behaviorProvider.initialDetentIndex];
  }

  BOOL prefersScrollingExpands = behaviorProvider.prefersScrollingExpandsWhenScrolledToEdge;
  BOOL prefersEdgeAttachedInCompactHeight = behaviorProvider.prefersEdgeAttachedInCompactHeight;
  BOOL widthFollowsPreferredContentSize = behaviorProvider.widthFollowsPreferredContentSizeWhenEdgeAttached;
  CGSize preferredContentSize = behaviorProvider.preferredContentSize;

  // Appearance data

  BOOL prefersGrabberVisible = appearanceProvider.prefersGrabberVisible;
  CGFloat preferredCornerRadius = appearanceProvider.preferredCornerRadius;

  UISheetPresentationControllerDetentIdentifier largestUndimmedDetentIdentifier =
      [RNSSheetDetentResolver largestUndimmedDetentIdentifierForDetents:nativeDetents
                                                       atRequestedIndex:appearanceProvider.largestUndimmedDetentIndex];
  UIView *sourceView = appearanceProvider.sourceView;

  // Sheet updates
  void (^updateSheet)(void) = ^{
    // Behavior updates
    sheet.prefersScrollingExpandsWhenScrolledToEdge = prefersScrollingExpands;
    sheet.prefersEdgeAttachedInCompactHeight = prefersEdgeAttachedInCompactHeight;
    sheet.widthFollowsPreferredContentSizeWhenEdgeAttached = widthFollowsPreferredContentSize;
    controller.preferredContentSize = preferredContentSize;
#if !TARGET_OS_VISION && RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
    if (@available(iOS 27.0, *)) {
      sheet.preferredPlacement = behaviorProvider.preferredPlacement;
    }
#endif // !TARGET_OS_VISION && RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
    if (initialDetentIdentifier != nil) {
      sheet.selectedDetentIdentifier = initialDetentIdentifier;
    }
    // Appearance updates
    sheet.prefersGrabberVisible = prefersGrabberVisible;
    sheet.preferredCornerRadius =
        preferredCornerRadius < 0 ? UISheetPresentationControllerAutomaticDimension : preferredCornerRadius;
    sheet.largestUndimmedDetentIdentifier = largestUndimmedDetentIdentifier;
    sheet.sourceView = sourceView;
#if !TARGET_OS_TV && !TARGET_OS_VISION && RNS_IPHONE_OS_VERSION_AVAILABLE(26_1)
    if (@available(iOS 26.1, *)) {
      sheet.backgroundEffect = appearanceProvider.backgroundEffect;
    }
#endif // !TARGET_OS_TV && !TARGET_OS_VISION && RNS_IPHONE_OS_VERSION_AVAILABLE(26_1)
  };

  if (animateDetents) {
    [sheet animateChanges:^{
      sheet.detents = nativeDetents;
      updateSheet();
    }];
  } else {
    [UIView performWithoutAnimation:^{
      sheet.detents = nativeDetents;
      // Without this layout pass the new detents stay pending and `animateChanges:` below animates them as well.
      [sheet.containerView layoutIfNeeded];
    }];
    [sheet animateChanges:updateSheet];
  }
#endif // !TARGET_OS_TV

  controller.view.backgroundColor = appearanceProvider.nativeContainerBackgroundColor ?: UIColor.clearColor;
}

@end
