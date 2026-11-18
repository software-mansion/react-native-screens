#pragma once

#import <UIKit/UIKit.h>
#import "RNSImageLoading.h"
#import "RNSStackHeaderConfigDataProviding.h"
#import "RNSStackHeaderEventsDelegate.h"
#import "RNSStackHeaderItemSpacerDataProviding.h"
#import "RNSStackHeaderMenuData.h"
#import "RNSViewFrameChangeDelegate.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;

@interface RNSStackScreenHeaderCoordinator : NSObject

- (instancetype)initWithScreenController:(RNSStackScreenController *)controller;

@property (nonatomic, weak, nullable) id<RNSStackHeaderConfigDataProviding> configDataProvider;
@property (nonatomic, weak, nullable) id<RNSViewFrameChangeDelegate> frameChangeDelegate;
@property (nonatomic, weak, nullable) id<RNSStackHeaderEventsDelegate> eventsDelegate;
@property (nonatomic, weak, nullable) id<RNSImageLoading> imageLoader;

/**
 * Whether the navigation bar is shown while the screen has no header configuration. Defaults to NO: a screen without
 * a header configuration hides the navigation bar.
 */
@property (nonatomic) BOOL showsNavigationBarWithoutHeaderConfig;

/**
 * Applies the whole header configuration. A child of the header config keeps its bar button item across rebuilds;
 * bar button items are built only for new children and for the ones dropped by `updateItemWithId:` or
 * `invalidateSpacer:`. Drops the toggle state of the items that are no longer in the header, so it is to be called
 * once the whole mounting transaction is applied: React moves an item by removing its view and inserting it again.
 */
- (void)rebuild;

- (void)applyConfigProperties;

/**
 * Applies the properties of the item to its bar button item in place. Returns NO when that is not possible: the bar
 * button item is then dropped and the item needs a `rebuild`.
 */
- (BOOL)updateItemWithId:(nullable NSString *)itemId;

/**
 * Drops the bar button item of the spacer, so that the next `rebuild` builds a new one.
 */
- (void)invalidateSpacer:(id<RNSStackHeaderItemSpacerDataProviding>)spacer;

/**
 * Reports the frames of the custom items if the items changed since the last report. Call it once per mounting
 * transaction.
 */
- (void)reportItemFramesIfNeeded;

- (void)reapplyMenuForItemWithId:(nullable NSString *)itemId;

- (void)resetTrackerForItemWithId:(nullable NSString *)itemId;

- (void)reapplyTitleMenu;

- (void)resetTitleMenuTracker;

- (void)setToggleState:(BOOL)state
      forMenuElementId:(NSString *)elementId
         trackerItemId:(NSString *)trackerItemId
              rootMenu:(RNSStackHeaderMenuData *)rootMenu
            parentMenu:(nullable RNSStackHeaderMenuData *)parentMenu;

- (void)clearHeaderConfiguration;

- (void)updateNavigationBarVisibilityAnimated:(BOOL)animated;

#if !TARGET_OS_TV
- (void)updateBackButtonMenuEnabled;

/**
 * Writes the back-button config of this screen onto `item`, the navigation item of the screen below it: UIKit
 * builds this screen's back button from that item. Without a header config the defaults are written.
 */
- (void)applyBackButtonConfigToNavigationItem:(UINavigationItem *)item;
#endif // !TARGET_OS_TV

@end

NS_ASSUME_NONNULL_END
