#import "RNSStackScreenHeaderCoordinator.h"
#import "RNSAssert.h"
#import "RNSDefines.h"
#import "RNSLog.h"
#import "RNSStackHeaderContentFactory.h"
#import "RNSStackHeaderItemDataProviding.h"
#import "RNSStackHeaderItemSpacerDataProviding.h"
#import "RNSStackHeaderMenuCoordinator.h"
#import "RNSStackHeaderMenuFinder.h"
#import "RNSStackHeaderMenuTrackerRegistry.h"
#import "RNSStackNavigationBarCoordinator.h"
#import "RNSStackNavigationController.h"
#import "RNSStackScreenController.h"

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
API_AVAILABLE(ios(27.0))
static UIBarButtonItemVisibilityPriority RNSBarButtonItemVisibilityPriorityFromVisibilityPriority(
    RNSHeaderItemVisibilityPriority visibilityPriority);
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION

@implementation RNSStackScreenHeaderCoordinator {
  __weak RNSStackScreenController *_Nullable _screenController;

#if !TARGET_OS_TV
  // Navigation item of the screen below, onto which the back button
  // configuration has been applied. Kept so that the configuration can be
  // cleared when the owning screen is popped from the stack.
  __weak UINavigationItem *_Nullable _backButtonConfigTargetItem;
#endif // !TARGET_OS_TV

  RNSStackHeaderMenuTrackerRegistry *_Nonnull _trackerRegistry;

  NSMutableArray<UIBarButtonItem *> *_Nonnull _leadingBarButtonItems;
  NSMutableArray<UIBarButtonItem *> *_Nonnull _trailingBarButtonItems;
  // Keyed by the child view of the header config, so that a child keeps its bar button item across rebuilds and an
  // unchanged item is not replaced (on iOS 26+ a replaced item fades out and in).
  NSMapTable<id, UIBarButtonItem *> *_Nonnull _barButtonItemsByChild;
  // Indefinite symbol effects added to the bar button items. Keyed weakly, so that a newly built bar button item starts
  // without an entry and the map does not keep a dropped one alive.
  NSMapTable<UIBarButtonItem *, RNSSymbolEffectData *> *_Nonnull _appliedSymbolEffects;
  BOOL _isScreenShown;
}

- (instancetype)initWithScreenController:(RNSStackScreenController *)controller
{
  if (self = [super init]) {
    _screenController = controller;
    _trackerRegistry = [RNSStackHeaderMenuTrackerRegistry new];
    _leadingBarButtonItems = [NSMutableArray new];
    _trailingBarButtonItems = [NSMutableArray new];
    _barButtonItemsByChild = [NSMapTable strongToStrongObjectsMapTable];
    _appliedSymbolEffects = [NSMapTable weakToStrongObjectsMapTable];
  }
  return self;
}

#pragma mark - Public

- (void)updateNavigationBarVisibilityAnimated:(BOOL)animated
{
  RNSStackNavigationController *navController = [self getNavigationController];
  if (navController == nil || navController.topViewController != _screenController) {
    return;
  }

  BOOL hidden = _configDataProvider == nil ? !_showsNavigationBarWithoutHeaderConfig : _configDataProvider.hidden;
  [navController.navigationBarCoordinator setHidden:hidden forNavigationController:navController animated:animated];
}

- (void)rebuild
{
  if (_configDataProvider == nil) {
    return;
  }

  RNSStackScreenController *controller = [self requireScreenController];

  UINavigationItem *navItem = controller.navigationItem;
  NSMapTable<id, UIBarButtonItem *> *previousBarButtonItems = _barButtonItemsByChild;
  _barButtonItemsByChild = [NSMapTable strongToStrongObjectsMapTable];
  [_leadingBarButtonItems removeAllObjects];
  [_trailingBarButtonItems removeAllObjects];
  NSMutableArray<NSString *> *presentItemIds = [NSMutableArray arrayWithObject:RNSTitleMenuTrackerItemId];

  UIView *titleView = nil;
  UIView *subtitleView = nil;
  UIView *largeSubtitleView = nil;

  NSMutableArray<id<RNSStackHeaderItemDataProviding>> *inlineItems = [NSMutableArray new];

  for (UIView *child in _configDataProvider.children) {
    if ([child conformsToProtocol:@protocol(RNSStackHeaderItemDataProviding)]) {
      id<RNSStackHeaderItemDataProviding> item = (id<RNSStackHeaderItemDataProviding>)child;

      if (item.itemId != nil) {
        [presentItemIds addObject:item.itemId];
      }

      switch (item.placement) {
        case RNSHeaderItemPlacementLeading:
          [_leadingBarButtonItems addObject:[self barButtonItemForItem:item reusingFrom:previousBarButtonItems]];
          [inlineItems addObject:item];
          break;
        case RNSHeaderItemPlacementTrailing:
          [_trailingBarButtonItems addObject:[self barButtonItemForItem:item reusingFrom:previousBarButtonItems]];
          [inlineItems addObject:item];
          break;
        case RNSHeaderItemPlacementTitle:
          if (item.customView != nil) {
            titleView = [self wrappedViewForItem:item reusingView:navItem.titleView];
          }
          break;
        case RNSHeaderItemPlacementSubtitle:
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
          if (@available(iOS 26.0, *)) {
            if (item.customView != nil) {
              subtitleView = [self wrappedViewForItem:item reusingView:navItem.subtitleView];
            }
          }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
          break;
        case RNSHeaderItemPlacementLargeSubtitle:
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
          if (@available(iOS 26.0, *)) {
            if (item.customView != nil) {
              largeSubtitleView = [self wrappedViewForItem:item reusingView:navItem.largeSubtitleView];
            }
          }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
          break;
      }
    } else if ([child conformsToProtocol:@protocol(RNSStackHeaderItemSpacerDataProviding)]) {
      id<RNSStackHeaderItemSpacerDataProviding> spacer = (id<RNSStackHeaderItemSpacerDataProviding>)child;
      UIBarButtonItem *barButtonItem = [previousBarButtonItems objectForKey:child]
          ?: [RNSStackHeaderContentFactory spacerForHeaderSpacerItem:spacer];
      [_barButtonItemsByChild setObject:barButtonItem forKey:child];
      switch (spacer.placement) {
        case RNSHeaderItemSpacerPlacementLeading:
          [_leadingBarButtonItems addObject:barButtonItem];
          break;
        case RNSHeaderItemSpacerPlacementTrailing:
          [_trailingBarButtonItems addObject:barButtonItem];
          break;
      }
    }
  }

  // Dropped here, not on unmount: rebuilds run once the mounting transaction is applied, and an item that is only moved
  // is unmounted and mounted again in one transaction.
  _trackerRegistry = [_trackerRegistry filterTrackersForItemIds:presentItemIds];

  [self applyConfigPropertiesForController:controller];
  [self applyItemsWithTitleView:titleView
                   subtitleView:subtitleView
              largeSubtitleView:largeSubtitleView
                  forController:controller];

  [self applyTitleMenuForController:controller];
  [self updateNavigationBarVisibilityAnimated:YES];
#if !TARGET_OS_TV
  [self updateBackButtonMenuEnabled];
#endif // !TARGET_OS_TV

  [self applySymbolEffectsToInstalledItems:inlineItems];
}

- (void)applyConfigProperties
{
  if (_configDataProvider == nil) {
    return;
  }

  [self applyConfigPropertiesForController:[self requireScreenController]];
  [self updateNavigationBarVisibilityAnimated:YES];
#if !TARGET_OS_TV
  [self updateBackButtonMenuEnabled];
#endif // !TARGET_OS_TV
}

#if !TARGET_OS_TV
- (void)updateBackButtonMenuEnabled
{
  RNSStackNavigationController *navController = [self getNavigationController];
  if (navController == nil || navController.topViewController != _screenController) {
    return;
  }

  BOOL enabled = _configDataProvider == nil || _configDataProvider.backButtonMenuEnabled;
  [navController.navigationBarCoordinator setBackButtonMenuEnabled:enabled forNavigationController:navController];
}
#endif // !TARGET_OS_TV

- (BOOL)updateItemWithId:(NSString *)itemId
{
  if (_configDataProvider == nil || itemId == nil) {
    return YES;
  }

  id<RNSStackHeaderItemDataProviding> item = [self findItemWithId:itemId];
  UIBarButtonItem *barButtonItem = item != nil ? [_barButtonItemsByChild objectForKey:item] : nil;
  if (barButtonItem == nil) {
    // Not in the bar yet, or a title, subtitle or large subtitle view: the next rebuild picks the change up.
    return NO;
  }

  if (![self canUpdateBarButtonItem:barButtonItem inPlaceForItem:item]) {
    [_barButtonItemsByChild removeObjectForKey:item];
    return NO;
  }

  if (barButtonItem.customView == nil) {
    [RNSStackHeaderContentFactory updateLabelBarButtonItem:barButtonItem
                                             forHeaderItem:item
                                  withHeaderEventsDelegate:_eventsDelegate
                                           withImageLoader:_imageLoader];
  }
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    barButtonItem.hidesSharedBackground = item.hidesSharedBackground;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
  if (@available(iOS 27.0, *)) {
    barButtonItem.paddingRemoved = item.paddingRemoved;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)

  // A label that changed its width moves the other items.
  [self reportItemFrames];
  [self applySymbolEffectOfItem:item toBarButtonItem:barButtonItem];
  return YES;
}

- (void)invalidateSpacer:(id<RNSStackHeaderItemSpacerDataProviding>)spacer
{
  [_barButtonItemsByChild removeObjectForKey:spacer];
}

- (void)resetTrackerForItemWithId:(NSString *)itemId
{
  if (itemId != nil) {
    [_trackerRegistry resetTrackerForItemId:itemId];
  }
}

- (void)reapplyTitleMenu
{
  if (_configDataProvider == nil) {
    return;
  }
  [self applyTitleMenuForController:[self requireScreenController]];
}

- (void)resetTitleMenuTracker
{
  [_trackerRegistry resetTrackerForItemId:RNSTitleMenuTrackerItemId];
}

- (void)setToggleState:(BOOL)state
      forMenuElementId:(NSString *)elementId
         trackerItemId:(NSString *)trackerItemId
              rootMenu:(RNSStackHeaderMenuData *)rootMenu
            parentMenu:(nullable RNSStackHeaderMenuData *)parentMenu
{
  if (_configDataProvider == nil || elementId == nil || trackerItemId == nil || rootMenu == nil) {
    return;
  }

  RNSStackHeaderMenuToggleStateTracker *tracker = [_trackerRegistry trackerForItemId:trackerItemId];

  if ([tracker toggleStateEquals:state forItemWithId:elementId]) {
    return;
  }

  RNSStackHeaderMenuData *singleSelectionRoot = [RNSStackHeaderMenuFinder singleSelectionRootForElementWithId:elementId
                                                                                                       inMenu:rootMenu];

  NSString *eventMenuId = nil;
  NSArray<NSString *> *toggleIds = nil;

  if (singleSelectionRoot != nil) {
    if (!state) {
      // Setting false in singleSelection is ignored — one item must always be selected.
      return;
    }
    toggleIds = [RNSStackHeaderMenuCoordinator getAllToggleItemsIdsInSingleSelectionHierarchy:singleSelectionRoot];
    [tracker selectItemWithId:elementId fromIds:toggleIds];
    eventMenuId = singleSelectionRoot.menuElementId;
  } else {
    [tracker setToggleState:state forItemWithId:elementId];
    toggleIds = parentMenu != nil ? [RNSStackHeaderMenuCoordinator getToggleItemsIdsInMenu:parentMenu] : @[ elementId ];
    eventMenuId = parentMenu != nil ? parentMenu.menuElementId : nil;
  }

  if (eventMenuId != nil) {
    NSMutableArray<NSString *> *selectedIds = [NSMutableArray new];
    for (NSString *toggleId in toggleIds) {
      if ([tracker getToggleStateForItemWithId:toggleId initialState:NO]) {
        [selectedIds addObject:toggleId];
      }
    }
    [_eventsDelegate didChangeSelectionForMenu:eventMenuId selectedMenuItemIds:selectedIds];
  }
}

- (void)clearHeaderConfiguration
{
  _configDataProvider = nil;
  _frameChangeDelegate = nil;
  _eventsDelegate = nil;
  _imageLoader = nil;

  [_leadingBarButtonItems removeAllObjects];
  [_trailingBarButtonItems removeAllObjects];
  [_barButtonItemsByChild removeAllObjects];
  [_trackerRegistry clear];

  RNSStackScreenController *controller = [self requireScreenController];
  UINavigationItem *navItem = controller.navigationItem;

  navItem.title = nil;
  navItem.titleView = nil;
  navItem.standardAppearance = nil;
  navItem.scrollEdgeAppearance = nil;
  [navItem setLeftBarButtonItems:@[] animated:YES];
  [navItem setRightBarButtonItems:@[] animated:YES];

#if !TARGET_OS_TV
  if (@available(iOS 16.0, *)) {
    navItem.titleMenuProvider = nil;
  }
#endif // !TARGET_OS_TV

#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    navItem.subtitle = nil;
    navItem.largeTitle = nil;
    navItem.largeSubtitle = nil;
    navItem.subtitleView = nil;
    navItem.largeSubtitleView = nil;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_VISION && !TARGET_OS_TV
  if (@available(iOS 27.0, *)) {
    navItem.navigationBarMinimization = [UIBarMinimization new];
  }
#endif // Check for iOS >= 27 && !TARGET_OS_VISION && !TARGET_OS_TV

#if !TARGET_OS_TV
  navItem.prompt = nil;
  navItem.largeTitleDisplayMode = UINavigationItemLargeTitleDisplayModeNever;

  [self clearAppliedBackButtonConfig];
#endif // !TARGET_OS_TV

  [self updateNavigationBarVisibilityAnimated:YES];
#if !TARGET_OS_TV
  [self updateBackButtonMenuEnabled];
#endif // !TARGET_OS_TV
}

/**
 Finds an existing barButtonItem and its corresponding config, then applies it again.
 If the config is missing, it clears the menu.
 */
- (void)reapplyMenuForItemWithId:(NSString *)itemId
{
  if (_configDataProvider == nil || itemId == nil) {
    return;
  }

  id<RNSStackHeaderItemDataProviding> item = [self findItemWithId:itemId];
  UIBarButtonItem *barButtonItem = item != nil ? [_barButtonItemsByChild objectForKey:item] : nil;
  if (barButtonItem == nil) {
    return;
  }

  if (item.menu == nil) {
    barButtonItem.menu = nil;
  } else {
    RNSStackHeaderMenuToggleStateTracker *tracker = [_trackerRegistry trackerForItemId:itemId];
    __weak auto weakSelf = self;
    [RNSStackHeaderMenuCoordinator applyMenu:item.menu
                             toBarButtonItem:barButtonItem
                    withHeaderEventsDelegate:_eventsDelegate
                                stateTracker:tracker
                             withImageLoader:_imageLoader
                     menuInvalidatedCallback:^{
                       [weakSelf reapplyMenuForItemWithId:itemId];
                     }];
  }

  [self reapplyMenuRepresentationForItemWithId:itemId];
}

/**
 Finds an existing barButtonItem and its corresponding config, then applies the menu
 representation again. If the config is missing, it clears the representation.
 */
- (void)reapplyMenuRepresentationForItemWithId:(NSString *)itemId
{
  if (_configDataProvider == nil || itemId == nil) {
    return;
  }

  id<RNSStackHeaderItemDataProviding> item = [self findItemWithId:itemId];
  UIBarButtonItem *barButtonItem = item != nil ? [_barButtonItemsByChild objectForKey:item] : nil;
  if (barButtonItem == nil) {
    return;
  }

  RNSStackHeaderMenuToggleStateTracker *tracker = [_trackerRegistry trackerForItemId:itemId];
  __weak auto weakSelf = self;
  [RNSStackHeaderMenuCoordinator applyMenuRepresentation:item.menuRepresentation
                                         toBarButtonItem:barButtonItem
                                withHeaderEventsDelegate:_eventsDelegate
                                            stateTracker:tracker
                                         withImageLoader:_imageLoader
                                 menuInvalidatedCallback:^{
                                   [weakSelf reapplyMenuRepresentationForItemWithId:itemId];
                                 }];
}

- (void)triggerSymbolEffect:(RNSSymbolEffectData *)effectData forItemWithId:(NSString *)itemId
{
  if (effectData == nil || itemId == nil) {
    return;
  }

  id<RNSStackHeaderItemDataProviding> item = [self findItemWithId:itemId];
  UIBarButtonItem *barButtonItem = item != nil ? [_barButtonItemsByChild objectForKey:item] : nil;
  if (barButtonItem == nil) {
    RNSLogW(@"[RNScreens] triggerItemSymbolEffect: item with id \"%@\" not found", itemId);
    return;
  }

  if (barButtonItem.customView != nil) {
    RNSLogW(@"[RNScreens] triggerItemSymbolEffect: item \"%@\" is a custom item", itemId);
    return;
  }

  if (!barButtonItem.image.isSymbolImage) {
    RNSLogW(@"[RNScreens] triggerItemSymbolEffect: the icon of item \"%@\" is not a symbol", itemId);
    return;
  }

  if (effectData.effectType == RNSSymbolEffectTypeScale) {
    RNSLogW(@"[RNScreens] triggerItemSymbolEffect: \"scale\" has no one-shot variant, use the symbolEffect prop");
    return;
  }

  if (!_isScreenShown) {
    // The bar button items of a covered screen are not in the navigation bar, see `applySymbolEffectOfItem:`.
    RNSLogW(@"[RNScreens] triggerItemSymbolEffect: the screen of item \"%@\" is not shown", itemId);
    return;
  }

  RNSSymbolEffectData *appliedEffect = [_appliedSymbolEffects objectForKey:barButtonItem];
  if (appliedEffect != nil && appliedEffect.effectType == effectData.effectType) {
    // UIKit keeps one effect per type: a one-shot effect would replace the indefinite one and end it for good.
    RNSLogW(@"[RNScreens] triggerItemSymbolEffect: item \"%@\" already runs a symbolEffect of this kind", itemId);
    return;
  }

#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (@available(iOS 17.0, tvOS 17.0, *)) {
    NSSymbolEffect *effect = [effectData symbolEffect];
    if (effect != nil) {
      [barButtonItem addSymbolEffect:effect options:[effectData discreteSymbolEffectOptions] animated:YES];
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
}

- (nullable id<RNSStackHeaderItemDataProviding>)findItemWithId:(NSString *)itemId
{
  for (UIView *child in _configDataProvider.children) {
    if ([child conformsToProtocol:@protocol(RNSStackHeaderItemDataProviding)]) {
      id<RNSStackHeaderItemDataProviding> item = (id<RNSStackHeaderItemDataProviding>)child;
      if ([item.itemId isEqualToString:itemId]) {
        return item;
      }
    }
  }
  return nil;
}

#pragma mark - Private

- (RNSStackScreenController *)requireScreenController
{
  RNSAssert(_screenController != nil, @"[RNScreens] Screen Controller cannot be nil");
  return _screenController;
}

- (nullable RNSStackNavigationController *)getNavigationController
{
  RNSStackScreenController *screenController = [self requireScreenController];
  UINavigationController *navController = screenController.navigationController;
  if (navController == nil) {
    return nil;
  }

  RNSAssert([navController isKindOfClass:RNSStackNavigationController.class],
            @"[RNScreens] NavigationController should be instance of RNSStackNavigationController");
  return (RNSStackNavigationController *)navController;
}

- (void)applyConfigPropertiesForController:(RNSStackScreenController *)controller
{
  UINavigationItem *navItem = controller.navigationItem;

  navItem.title = _configDataProvider.title;
  navItem.standardAppearance = _configDataProvider.standardAppearance;
  navItem.scrollEdgeAppearance = _configDataProvider.scrollEdgeAppearance;

#if !TARGET_OS_TV
  NSString *prompt = _configDataProvider.prompt;
  if (navItem.prompt != prompt && ![navItem.prompt isEqualToString:prompt]) {
    navItem.prompt = prompt;
    // UIKit does not resize an already visible navigation bar when the prompt
    // of its navigation item changes - request layout explicitly.
    [controller.navigationController.view setNeedsLayout];
  }

  [self applyBackButtonConfigForController:controller];
#endif // !TARGET_OS_TV

#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    navItem.largeTitle = _configDataProvider.largeTitle;
    navItem.subtitle = _configDataProvider.subtitle;
    navItem.largeSubtitle = _configDataProvider.largeSubtitle;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_VISION && !TARGET_OS_TV
  if (@available(iOS 27.0, *)) {
    UIBarMinimization *minimization = [UIBarMinimization new];
    minimization.minimizationBehavior = _configDataProvider.minimizationBehavior;
    minimization.restorationBehavior = _configDataProvider.restorationBehavior;
    minimization.safeAreaAdjustment = _configDataProvider.safeAreaAdjustment;
    navItem.navigationBarMinimization = minimization;
  }
#endif // Check for iOS >= 27 && !TARGET_OS_VISION && !TARGET_OS_TV

#if !TARGET_OS_TV
  navItem.largeTitleDisplayMode = _configDataProvider.largeTitleEnabled ? UINavigationItemLargeTitleDisplayModeAlways
                                                                        : UINavigationItemLargeTitleDisplayModeNever;
#endif // !TARGET_OS_TV
}

#if !TARGET_OS_TV
- (void)applyBackButtonConfigForController:(RNSStackScreenController *)controller
{
  NSArray<UIViewController *> *viewControllers = controller.navigationController.viewControllers;
  NSUInteger index = [viewControllers indexOfObject:controller];
  if (index == NSNotFound || index == 0) {
    return;
  }

  UINavigationItem *prevItem = viewControllers[index - 1].navigationItem;
  _backButtonConfigTargetItem = prevItem;
  prevItem.backButtonTitle = _configDataProvider.backButtonTitle;
  prevItem.backButtonDisplayMode = _configDataProvider.backButtonDisplayMode;
}
#endif // !TARGET_OS_TV

#if !TARGET_OS_TV
- (void)clearAppliedBackButtonConfig
{
  UINavigationItem *targetItem = _backButtonConfigTargetItem;
  _backButtonConfigTargetItem = nil;
  targetItem.backButtonTitle = nil;
  targetItem.backButtonDisplayMode = UINavigationItemBackButtonDisplayModeDefault;
}
#endif // !TARGET_OS_TV

- (void)applyItemsWithTitleView:(nullable UIView *)titleView
                   subtitleView:(nullable UIView *)subtitleView
              largeSubtitleView:(nullable UIView *)largeSubtitleView
                  forController:(RNSStackScreenController *)controller
{
  UINavigationItem *navItem = controller.navigationItem;

#if !TARGET_OS_TV
  navItem.leftItemsSupplementBackButton = YES;
#endif // !TARGET_OS_TV

  // Setting the same items again would animate them for nothing.
  BOOL didChangeItems = NO;
  if (![navItem.leftBarButtonItems ?: @[] isEqualToArray:_leadingBarButtonItems]) {
    [navItem setLeftBarButtonItems:[_leadingBarButtonItems copy] animated:YES];
    didChangeItems = YES;
  }
  if (![navItem.rightBarButtonItems ?: @[] isEqualToArray:_trailingBarButtonItems]) {
    [navItem setRightBarButtonItems:[_trailingBarButtonItems copy] animated:YES];
    didChangeItems = YES;
  }

  if (navItem.titleView != titleView) {
    navItem.titleView = titleView;
  }

#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    if (navItem.subtitleView != subtitleView) {
      navItem.subtitleView = subtitleView;
    }
    if (navItem.largeSubtitleView != largeSubtitleView) {
      navItem.largeSubtitleView = largeSubtitleView;
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)

  if (didChangeItems) {
    [self reportItemFrames];
  }
}

/**
 Returns the bar button item built for `item` in the previous rebuild, or a new one, and keeps it for the next rebuild.
 */
- (UIBarButtonItem *)barButtonItemForItem:(id<RNSStackHeaderItemDataProviding>)item
                              reusingFrom:(NSMapTable<id, UIBarButtonItem *> *)previousBarButtonItems
{
  UIBarButtonItem *barButtonItem = [previousBarButtonItems objectForKey:item] ?: [self buildBarButtonItemForItem:item];
  [_barButtonItemsByChild setObject:barButtonItem forKey:item];
  return barButtonItem;
}

/**
 Returns the view wrapping the custom view of `item`: `currentView` when it already wraps it, a new one otherwise.
 */
- (UIView *)wrappedViewForItem:(id<RNSStackHeaderItemDataProviding>)item reusingView:(nullable UIView *)currentView
{
  if (currentView != nil && [RNSStackHeaderContentFactory wrapperViewForHeaderItem:item] == currentView) {
    return currentView;
  }
  return [RNSStackHeaderContentFactory wrappedViewForHeaderItem:item frameChangeDelegate:_frameChangeDelegate];
}

/**
 A custom view reports its frame when its wrapper is laid out. UIKit moves a kept item without laying the wrapper
 out, so the frames are reported here once the navigation bar is laid out with the new items.
 */
- (void)reportItemFrames
{
  RNSStackNavigationController *navController = [self getNavigationController];
  if (navController == nil || navController.topViewController != _screenController) {
    return;
  }
  [navController.navigationBar layoutIfNeeded];
  [_frameChangeDelegate viewFrameDidChange:navController.navigationBar];
}

/**
 Whether the properties of `item` can be applied to `barButtonItem` without building a new bar button item.
 */
- (BOOL)canUpdateBarButtonItem:(UIBarButtonItem *)barButtonItem inPlaceForItem:(id<RNSStackHeaderItemDataProviding>)item
{
  // An item switching between a label and a custom view is built again.
  if ((barButtonItem.customView != nil) != (item.customView != nil)) {
    return NO;
  }

  // The properties below are set only when the bar button item is built.
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    if (barButtonItem.identifier != item.identifier && ![barButtonItem.identifier isEqualToString:item.identifier]) {
      return NO;
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)

  // A running symbol effect keeps the colors of the old style, e.g. a black symbol on a prominent item (iOS 27.3).
  if (barButtonItem.style != item.style && [_appliedSymbolEffects objectForKey:barButtonItem] != nil) {
    return NO;
  }

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
  if (@available(iOS 27.0, *)) {
    // UIKit ignores a new priority on an item that is already in the bar.
    if (barButtonItem.visibilityPriority !=
        RNSBarButtonItemVisibilityPriorityFromVisibilityPriority(item.visibilityPriority)) {
      return NO;
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION

  return YES;
}

- (void)applyTitleMenuForController:(RNSStackScreenController *)controller
{
#if !TARGET_OS_TV
  if (@available(iOS 16.0, *)) {
    RNSStackHeaderMenuData *titleMenuData = _configDataProvider.titleMenu;
    UINavigationItem *navItem = controller.navigationItem;

    if (titleMenuData == nil) {
      navItem.titleMenuProvider = nil;
      return;
    }

    RNSStackHeaderMenuToggleStateTracker *tracker = [_trackerRegistry trackerForItemId:RNSTitleMenuTrackerItemId];
    __weak auto weakSelf = self;
    __weak auto weakEventsDelegate = _eventsDelegate;
    __weak auto weakImageLoader = _imageLoader;

    navItem.titleMenuProvider = ^UIMenu *(NSArray<UIMenuElement *> *suggestedActions) {
      if (weakEventsDelegate == nil || weakImageLoader == nil) {
        return nil;
      }
      return [RNSStackHeaderMenuCoordinator buildUIMenuFromData:titleMenuData
                                       withHeaderEventsDelegate:weakEventsDelegate
                                                   stateTracker:tracker
                                                withImageLoader:weakImageLoader
                                        menuInvalidatedCallback:^{
                                          [weakSelf reapplyTitleMenu];
                                        }];
    };
  }
#endif // !TARGET_OS_TV
}

- (UIBarButtonItem *)buildBarButtonItemForItem:(id<RNSStackHeaderItemDataProviding>)item
{
  UIBarButtonItem *barButtonItem = [RNSStackHeaderContentFactory barButtonItemForHeaderItem:item
                                                                    withFrameChangeDelegate:_frameChangeDelegate
                                                                   withHeaderEventsDelegate:_eventsDelegate
                                                                            withImageLoader:_imageLoader];

#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    if (item.identifier != nil) {
      barButtonItem.identifier = item.identifier;
    }
    barButtonItem.hidesSharedBackground = item.hidesSharedBackground;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)

// tvOS and visionOS are excluded on purpose: `visibilityPriority` exists there, but the only
// supported value is `standard`, which is already the default.
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
  if (@available(iOS 27.0, *)) {
    barButtonItem.visibilityPriority =
        RNSBarButtonItemVisibilityPriorityFromVisibilityPriority(item.visibilityPriority);
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
  if (@available(iOS 27.0, *)) {
    barButtonItem.paddingRemoved = item.paddingRemoved;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)

  if (item.menu != nil && item.itemId != nil) {
    RNSStackHeaderMenuToggleStateTracker *tracker = [_trackerRegistry trackerForItemId:item.itemId];
    __weak auto weakSelf = self;
    NSString *capturedItemId = item.itemId;
    [RNSStackHeaderMenuCoordinator applyMenu:item.menu
                             toBarButtonItem:barButtonItem
                    withHeaderEventsDelegate:_eventsDelegate
                                stateTracker:tracker
                             withImageLoader:_imageLoader
                     menuInvalidatedCallback:^{
                       [weakSelf reapplyMenuForItemWithId:capturedItemId];
                     }];
  }

  if (item.menuRepresentation != nil && item.itemId != nil) {
    RNSStackHeaderMenuToggleStateTracker *tracker = [_trackerRegistry trackerForItemId:item.itemId];
    __weak auto weakSelf = self;
    NSString *capturedItemId = item.itemId;
    [RNSStackHeaderMenuCoordinator applyMenuRepresentation:item.menuRepresentation
                                           toBarButtonItem:barButtonItem
                                  withHeaderEventsDelegate:_eventsDelegate
                                              stateTracker:tracker
                                           withImageLoader:_imageLoader
                                   menuInvalidatedCallback:^{
                                     [weakSelf reapplyMenuRepresentationForItemWithId:capturedItemId];
                                   }];
  }

  return barButtonItem;
}

- (void)screenDidAppear
{
  _isScreenShown = YES;
  // UIKit drops the symbol effects of items that leave the navigation bar (iOS 27.3), so they are all added again.
  // Adding an effect of a type the item still runs replaces it.
  [_appliedSymbolEffects removeAllObjects];

  NSMutableArray<id<RNSStackHeaderItemDataProviding>> *items = [NSMutableArray new];
  for (UIView *child in _configDataProvider.children) {
    if ([child conformsToProtocol:@protocol(RNSStackHeaderItemDataProviding)]) {
      [items addObject:(id<RNSStackHeaderItemDataProviding>)child];
    }
  }
  [self applySymbolEffectsToInstalledItems:items];
}

- (void)screenWillDisappear
{
  _isScreenShown = NO;
}

/**
 Applies the indefinite symbol effects of the given items to their barButtonItems.
 Meant for barButtonItems that have just been set on the navigation item. A kept barButtonItem that already runs
 the requested effect is left as it is.
 */
- (void)applySymbolEffectsToInstalledItems:(NSArray<id<RNSStackHeaderItemDataProviding>> *)items
{
  // Items of a screen that is being pushed are not in the navigation bar yet. `screenDidAppear` applies the effects.
  if (!_isScreenShown) {
    return;
  }

  for (id<RNSStackHeaderItemDataProviding> item in items) {
    UIBarButtonItem *barButtonItem = [_barButtonItemsByChild objectForKey:item];
    if (item.symbolEffect != nil && barButtonItem != nil) {
      [self applySymbolEffectOfItem:item toBarButtonItem:barButtonItem];
    }
  }
}

/**
 Syncs the indefinite symbol effect of the barButtonItem with the item's config. Effects are only removed while the
 screen is not shown: an effect added before UIKit creates the view of the barButtonItem renders the symbol in the
 tint color instead of the default color of bar items (iOS 27.2, 27.3). `screenDidAppear` adds them.
 */
- (void)applySymbolEffectOfItem:(id<RNSStackHeaderItemDataProviding>)item
                toBarButtonItem:(UIBarButtonItem *)barButtonItem
{
#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (@available(iOS 17.0, tvOS 17.0, *)) {
    RNSSymbolEffectData *appliedEffect = [_appliedSymbolEffects objectForKey:barButtonItem];
    RNSSymbolEffectData *requestedEffect = item.symbolEffect;
    if (!barButtonItem.image.isSymbolImage || ![requestedEffect isAvailable]) {
      // Not a symbol (the item warns about it), or the effect needs a newer OS (the mapper warns about it).
      requestedEffect = nil;
    }

    if (appliedEffect == requestedEffect || [appliedEffect isEqualToSymbolEffectData:requestedEffect]) {
      return;
    }

    if (appliedEffect != nil) {
      // When only the options of the effect change, the effect is restarted without the outro animation.
      BOOL animated = requestedEffect == nil || requestedEffect.effectType != appliedEffect.effectType;
      [barButtonItem removeSymbolEffectOfType:[appliedEffect symbolEffect]
                                      options:[NSSymbolEffectOptions options]
                                     animated:animated];
      [_appliedSymbolEffects removeObjectForKey:barButtonItem];
    }

    if (requestedEffect != nil && _isScreenShown) {
      [barButtonItem addSymbolEffect:[requestedEffect symbolEffect]
                             options:[requestedEffect indefiniteSymbolEffectOptions]
                            animated:YES];
      [_appliedSymbolEffects setObject:requestedEffect forKey:barButtonItem];
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
}

@end

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
API_AVAILABLE(ios(27.0))
static UIBarButtonItemVisibilityPriority RNSBarButtonItemVisibilityPriorityFromVisibilityPriority(
    RNSHeaderItemVisibilityPriority visibilityPriority)
{
  switch (visibilityPriority) {
    case RNSHeaderItemVisibilityPriorityLow:
      return UIBarButtonItemVisibilityPriorityLow;
    case RNSHeaderItemVisibilityPriorityStandard:
      return UIBarButtonItemVisibilityPriorityStandard;
    case RNSHeaderItemVisibilityPriorityHigh:
      return UIBarButtonItemVisibilityPriorityHigh;
    default:
      RNSLogE(@"[RNScreens] Unsupported visibility priority");
      return UIBarButtonItemVisibilityPriorityStandard;
  }
}
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
