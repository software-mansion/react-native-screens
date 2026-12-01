#import "RNSStackHeaderConfigComponentView.h"
#import "RNSConversions-Stack.h"
#import "RNSConversions.h"
#import "RNSStackHeaderAppearanceMapper.h"
#import "RNSStackHeaderConfigEventEmitter.h"
#import "RNSStackHeaderConfigShadowStateProxy.h"
#import "RNSStackHeaderItemComponentView.h"
#import "RNSStackHeaderItemSpacerComponentView.h"
#import "RNSStackHeaderMenuCoordinator.h"
#import "RNSStackHeaderMenuFinder.h"
#import "RNSStackHeaderMenuMapper.h"
#import "RNSStackHeaderMenuUpdateOptions.h"
#import "RNSStackHeaderMenuUpdateOptionsMapper.h"
#import "RNSStackNavigationController.h"
#import "RNSStackScreenComponentView.h"
#import "RNSStackScreenController.h"

#import <React/RCTConversions.h>
#import <React/RCTLog.h>
#import <React/RCTMountingTransactionObserving.h>
#import <react/renderer/components/rnscreens/Props.h>
#import <react/renderer/components/rnscreens/RCTComponentViewHelpers.h>
#import <react/renderer/components/rnscreens/RNSStackHeaderConfigComponentDescriptor.h>
#import <react/utils/ManagedObjectWrapper.h>

namespace react = facebook::react;

static void RNSAssertIsValidHeaderChild(UIView *child)
{
  RCTAssert([child isKindOfClass:RNSStackHeaderItemComponentView.class] ||
                [child isKindOfClass:RNSStackHeaderItemSpacerComponentView.class],
            @"[RNScreens] Unexpected child of type: %@, expected %@ or %@",
            child.class,
            RNSStackHeaderItemComponentView.class,
            RNSStackHeaderItemSpacerComponentView.class);
}

@interface RNSStackHeaderConfigComponentView () <RCTRNSStackHeaderConfigIOSViewProtocol,
                                                 RCTMountingTransactionObserving>
@end

@implementation RNSStackHeaderConfigComponentView {
  std::shared_ptr<const react::RNSStackHeaderConfigShadowNode::ConcreteState> _state;
  RNSStackHeaderConfigShadowStateProxy *_Nonnull _shadowStateProxy;
  RNSStackHeaderConfigEventEmitter *_Nonnull _reactEventEmitter;
  NSMutableArray<id> *_children;
  // Children unmounted in the current mounting transaction. React moves a child by unmounting and mounting it again.
  NSMutableSet<UIView *> *_childrenUnmountedInTransaction;

  // Whether a child was added, removed, moved or changed in the current mounting transaction. The header items are
  // updated once, when the transaction ends, so that the navigation bar never shows a state from the middle of it.
  BOOL _needsHeaderItemsUpdate;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const react::RNSStackHeaderConfigIOSProps>();
    _props = defaultProps;
    _children = [NSMutableArray new];
    _childrenUnmountedInTransaction = [NSMutableSet new];
    _shadowStateProxy = [[RNSStackHeaderConfigShadowStateProxy alloc] initWithHeaderConfigView:self];
    _reactEventEmitter = [RNSStackHeaderConfigEventEmitter new];
    _imageLoader = [RNSImageLoader new];
    [self resetProps];
  }
  return self;
}

- (void)resetProps
{
  _title = nil;
  _subtitle = nil;
  _hidden = NO;
  _largeTitle = nil;
  _largeSubtitle = nil;
  _largeTitleEnabled = NO;
  _prompt = nil;
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_VISION && !TARGET_OS_TV
  if (@available(iOS 27.0, *)) {
    _minimizationBehavior = UIBarMinimizationBehaviorAutomatic;
    _restorationBehavior = UIBarMinimizationRestorationBehaviorAutomatic;
    _safeAreaAdjustment = UIBarMinimizationSafeAreaAdjustmentAutomatic;
  }
#endif // Check for iOS >= 27 && !TARGET_OS_VISION && !TARGET_OS_TV
  _backButtonTitle = nil;
  _backButtonDisplayMode = UINavigationItemBackButtonDisplayModeDefault;
  _backButtonMenuEnabled = YES;
  _titleMenu = nil;
  _standardAppearance = nil;
  _scrollEdgeAppearance = nil;
}

- (NSArray<id> *)children
{
  return [_children copy];
}

#pragma mark - UIView

- (UIView *)hitTest:(CGPoint)point withEvent:(UIEvent *)event
{
  for (UIView *child in [_children reverseObjectEnumerator]) {
    if ([child isKindOfClass:RNSStackHeaderItemComponentView.class] && child.window != nil) {
      for (UIView *hitableView in [child.subviews reverseObjectEnumerator]) {
        CGPoint convertedPoint = [self convertPoint:point toView:hitableView];
        UIView *hitTestResult = [hitableView hitTest:convertedPoint withEvent:event];

        if (hitTestResult != nil) {
          return hitTestResult;
        }
      }
    }
  }
  return nil;
}

- (void)didMoveToWindow
{
  if (self.window != nil) {
    [[self requireNavigationController] setNavigationBarFrameChangeDelegate:self];
    // The config properties are applied here, because this is the first moment the header coordinator is available
    // after the first mount, and because the back button configuration depends on the position in the stack. The
    // items go through the same update as after a mounting transaction: when the view comes back to the window
    // (pop to this screen, tab switch) and nothing changed in the meantime, the bar button items stay as they are.
    _needsHeaderItemsUpdate = NO;
    [self.headerCoordinator applyHeaderConfiguration];
  }
  [super didMoveToWindow];
}

#pragma mark - Child mounting

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  RNSAssertIsValidHeaderChild(childComponentView);

  // Do NOT call super — children are not added to the view hierarchy.
  // They are tracked here and read by the coordinator when it updates the header items.
  [_children insertObject:childComponentView atIndex:index];

  if ([childComponentView isKindOfClass:RNSStackHeaderItemComponentView.class]) {
    RNSStackHeaderItemComponentView *item = (RNSStackHeaderItemComponentView *)childComponentView;
    item.invalidationDelegate = self;
    // A new view starts from the initial toggle state, also when it takes the id of an item removed in this transaction
    // (e.g. an item moved between leading and trailing items). A view that is only moved keeps its state.
    if (![_childrenUnmountedInTransaction containsObject:item]) {
      [self.headerCoordinator resetTrackerForItemWithId:item.itemId];
    }
  } else if ([childComponentView isKindOfClass:RNSStackHeaderItemSpacerComponentView.class]) {
    ((RNSStackHeaderItemSpacerComponentView *)childComponentView).invalidationDelegate = self;
  }

  [self setNeedsHeaderItemsUpdate];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  RNSAssertIsValidHeaderChild(childComponentView);

  if ([childComponentView isKindOfClass:RNSStackHeaderItemComponentView.class]) {
    ((RNSStackHeaderItemComponentView *)childComponentView).invalidationDelegate = nil;
  } else if ([childComponentView isKindOfClass:RNSStackHeaderItemSpacerComponentView.class]) {
    ((RNSStackHeaderItemSpacerComponentView *)childComponentView).invalidationDelegate = nil;
  }

  [_children removeObjectAtIndex:index];
  [_childrenUnmountedInTransaction addObject:childComponentView];
  [self setNeedsHeaderItemsUpdate];
}

#pragma mark - RCTMountingTransactionObserving

- (void)mountingTransactionDidMount:(const facebook::react::MountingTransaction &)transaction
               withSurfaceTelemetry:(const facebook::react::SurfaceTelemetry &)surfaceTelemetry
{
  [_childrenUnmountedInTransaction removeAllObjects];
  [self updateHeaderItemsIfNeeded];
}

#pragma mark - Header items update

/**
 * Header items are only updated through mounting transactions (`setNativeProps` commits to the shadow tree as well),
 * so the end of the transaction is the only place where the items are brought up to date.
 */
- (void)setNeedsHeaderItemsUpdate
{
  _needsHeaderItemsUpdate = YES;
}

- (void)updateHeaderItemsIfNeeded
{
  if (_needsHeaderItemsUpdate) {
    _needsHeaderItemsUpdate = NO;
    [self.headerCoordinator updateItems];
  }
}

#pragma mark - RNSStackHeaderItemInvalidationDelegate

- (void)headerItemDidInvalidate:(UIView *)headerItem
{
  [self.headerCoordinator setNeedsUpdateForChild:headerItem];
  [self setNeedsHeaderItemsUpdate];
}

- (void)headerItemMenuDidChange:(UIView *)headerItem
{
  RNSStackHeaderItemComponentView *item = (RNSStackHeaderItemComponentView *)headerItem;
  [self.headerCoordinator resetTrackerForItemWithId:item.itemId];
  [self.headerCoordinator setNeedsMenuUpdateForItem:item];
  [self setNeedsHeaderItemsUpdate];
}

/**
 * A view command is not a part of a mounting transaction, so the menu is applied right away. The toggle state of the
 * item is kept.
 */
- (void)headerItemMenuDidUpdateFromCommand:(UIView *)headerItem
{
  [self.headerCoordinator reapplyMenuForItem:(RNSStackHeaderItemComponentView *)headerItem];
}

- (void)headerItemSpacerDidInvalidate:(UIView *)headerItemSpacer
{
  [self.headerCoordinator setNeedsUpdateForChild:headerItemSpacer];
  [self setNeedsHeaderItemsUpdate];
}

#pragma mark - RNSStackHeaderEventsDelegate

- (void)didPressMenuItem:(NSString *)menuItemId
{
  [_reactEventEmitter emitOnMenuItemPress:menuItemId];
}

- (void)didChangeSelectionForMenu:(NSString *)menuId selectedMenuItemIds:(NSArray<NSString *> *)selectedIds
{
  [_reactEventEmitter emitOnMenuSelectionChange:menuId selectedMenuItemIds:selectedIds];
}

- (void)didPressHeaderItem:(id<RNSStackHeaderItemDataProviding>)headerItem
{
  RCTAssert([headerItem isKindOfClass:RNSStackHeaderItemComponentView.class],
            @"[RNScreens] headerItem is expected to be of type RNSStackHeaderItemComponentView");
  [static_cast<RNSStackHeaderItemComponentView *>(headerItem) emitOnPress];
}

#pragma mark - RNSViewFrameChangeDelegate

- (void)viewFrameDidChange:(nonnull UIView *)view
{
  if (_state == nullptr || self.superview == nil) {
    return;
  }

  for (UIView *child in _children) {
    if ([child isKindOfClass:RNSStackHeaderItemComponentView.class]) {
      [(id<RNSViewFrameChangeDelegate>)(child) viewFrameDidChange:view];
    }
  }

  UIView *screenView = self.superview;
  CGRect navBarFrame = [view convertRect:view.bounds toView:screenView];
  [_shadowStateProxy updateShadowStateWithFrame:navBarFrame];
}

#pragma mark - Commands

- (void)handleCommand:(const NSString *)commandName args:(const NSArray *)args
{
  RCTRNSStackHeaderConfigIOSHandleCommand(self, commandName, args);
}

- (void)setMenuItemOptions:(NSString *)menuItemId options:(const NSArray *)options
{
  NSDictionary *dict = [self extractOptionsDict:options];
  if (menuItemId == nil || dict == nil) {
    return;
  }

  RNSMenuElementLocator *locator = [RNSStackHeaderMenuFinder findMenuElementWithId:menuItemId
                                                                     inHeaderItems:[self headerItems]
                                                                         titleMenu:_titleMenu];
  if (locator == nil) {
    RCTLogWarn(@"[RNScreens] setMenuItemOptions: element with id \"%@\" not found", menuItemId);
    return;
  }
  if (![locator.searchResult.element isKindOfClass:[RNSStackHeaderMenuItemData class]]) {
    RCTLogWarn(@"[RNScreens] setMenuItemOptions: element \"%@\" is a menu, expected menuItem", menuItemId);
    return;
  }

  RNSMenuItemUpdateOptions *updateOptions =
      [RNSStackHeaderMenuUpdateOptionsMapper menuItemUpdateOptionsFromDictionary:dict];
  RNSStackHeaderMenuItemData *oldItemData = (RNSStackHeaderMenuItemData *)locator.searchResult.element;
  RNSStackHeaderMenuItemData *newItemData = [RNSMenuItemUpdateOptions applyOptions:updateOptions
                                                                        toMenuItem:oldItemData];

  if (updateOptions.hasToggleState && locator.rootMenu != nil && locator.trackerItemId != nil) {
    BOOL isToggle = oldItemData.itemType == RNSMenuItemTypeToggle ||
        (oldItemData.itemType == RNSMenuItemTypeAutomatic &&
         [RNSStackHeaderMenuFinder singleSelectionRootForElementWithId:menuItemId inMenu:locator.rootMenu] != nil);
    if (isToggle) {
      [self.headerCoordinator setToggleState:updateOptions.toggleState
                            forMenuElementId:menuItemId
                               trackerItemId:locator.trackerItemId
                                    rootMenu:locator.rootMenu
                                  parentMenu:locator.searchResult.parentMenu];
    }
  }

  switch (locator.position) {
    case RNSMenuElementPositionItem:
      RCTAssert([locator.headerItem isKindOfClass:RNSStackHeaderItemComponentView.class],
                @"[RNScreens] headerItem is expected to be of type RNSStackHeaderItemComponentView");
      [static_cast<RNSStackHeaderItemComponentView *>(locator.headerItem)
          updateMenuElementWithId:menuItemId
                      withElement:newItemData
                       parentMenu:locator.searchResult.parentMenu
             inMenuRepresentation:locator.inMenuRepresentation];
      break;
    case RNSMenuElementPositionTitle:
      if (locator.searchResult.parentMenu != nil) {
        _titleMenu = [RNSStackHeaderMenuCoordinator menu:_titleMenu
                                    replacingChildWithId:menuItemId
                                             withElement:newItemData];
      }
      [self.headerCoordinator reapplyTitleMenu];
      break;
    case RNSMenuElementPositionOverflow:
      // TODO: handle overflow menu
      break;
  }
}

- (void)setMenuOptions:(NSString *)menuElementId options:(const NSArray *)options
{
  NSDictionary *dict = [self extractOptionsDict:options];
  if (menuElementId == nil || dict == nil) {
    return;
  }

  RNSMenuElementLocator *locator = [RNSStackHeaderMenuFinder findMenuElementWithId:menuElementId
                                                                     inHeaderItems:[self headerItems]
                                                                         titleMenu:_titleMenu];
  if (locator == nil) {
    RCTLogWarn(@"[RNScreens] setMenuOptions: element with id \"%@\" not found", menuElementId);
    return;
  }
  if (![locator.searchResult.element isKindOfClass:[RNSStackHeaderMenuData class]]) {
    RCTLogWarn(@"[RNScreens] setMenuOptions: element \"%@\" is a menuItem, expected menu", menuElementId);
    return;
  }

  RNSMenuUpdateOptions *updateOptions = [RNSStackHeaderMenuUpdateOptionsMapper menuUpdateOptionsFromDictionary:dict];
  RNSStackHeaderMenuData *oldMenuItem = (RNSStackHeaderMenuData *)locator.searchResult.element;
  RNSStackHeaderMenuData *newMenuItem = [RNSMenuUpdateOptions applyOptions:updateOptions toMenu:oldMenuItem];

  switch (locator.position) {
    case RNSMenuElementPositionItem:
      RCTAssert([locator.headerItem isKindOfClass:RNSStackHeaderItemComponentView.class],
                @"[RNScreens] headerItem is expected to be of type RNSStackHeaderItemComponentView");
      [static_cast<RNSStackHeaderItemComponentView *>(locator.headerItem)
          updateMenuElementWithId:menuElementId
                      withElement:newMenuItem
                       parentMenu:locator.searchResult.parentMenu
             inMenuRepresentation:locator.inMenuRepresentation];
      break;
    case RNSMenuElementPositionTitle:
      if (locator.searchResult.parentMenu == nil) {
        _titleMenu = (RNSStackHeaderMenuData *)newMenuItem;
      } else {
        _titleMenu = [RNSStackHeaderMenuCoordinator menu:_titleMenu
                                    replacingChildWithId:menuElementId
                                             withElement:newMenuItem];
      }
      [self.headerCoordinator reapplyTitleMenu];
      break;
    case RNSMenuElementPositionOverflow:
      // TODO: handle overflow menu
      break;
  }
}

- (nullable NSDictionary *)extractOptionsDict:(const NSArray *)options
{
  if (options.count == 0) {
    return nil;
  }
  id first = options[0];
  if (![first isKindOfClass:[NSDictionary class]]) {
    return nil;
  }
  NSDictionary *dict = (NSDictionary *)first;
  return dict.count > 0 ? dict : nil;
}

- (NSArray<RNSStackHeaderItemComponentView *> *)headerItems
{
  NSMutableArray<RNSStackHeaderItemComponentView *> *items = [NSMutableArray new];
  for (UIView *child in _children) {
    if ([child isKindOfClass:RNSStackHeaderItemComponentView.class]) {
      [items addObject:(RNSStackHeaderItemComponentView *)child];
    }
  }
  return items;
}

#pragma mark - RCTComponentViewProtocol

- (void)updateState:(const react::State::Shared &)state oldState:(const react::State::Shared &)oldState
{
  _state = std::static_pointer_cast<const react::RNSStackHeaderConfigShadowNode::ConcreteState>(state);
  if (auto imgLoaderPtr = _state.get()->getData().getImageLoader().lock()) {
    _imageLoader.reactImageLoader = react::unwrapManagedObject(imgLoaderPtr);
  }
}

- (react::RNSStackHeaderConfigShadowNode::ConcreteState::Shared)state
{
  return _state;
}

- (void)updateProps:(const react::Props::Shared &)props oldProps:(const react::Props::Shared &)oldProps
{
  const auto &newHeaderProps = *std::static_pointer_cast<const react::RNSStackHeaderConfigIOSProps>(props);
  const auto &oldHeaderProps = *std::static_pointer_cast<const react::RNSStackHeaderConfigIOSProps>(_props);

  BOOL titleMenuDidChange = NO;

  if (oldHeaderProps.title != newHeaderProps.title) {
    _title = RCTNSStringFromStringNilIfEmpty(newHeaderProps.title);
  }

  if (oldHeaderProps.subtitle != newHeaderProps.subtitle) {
    _subtitle = RCTNSStringFromStringNilIfEmpty(newHeaderProps.subtitle);
  }

  if (oldHeaderProps.hidden != newHeaderProps.hidden) {
    _hidden = newHeaderProps.hidden;
  }

  if (oldHeaderProps.largeTitle != newHeaderProps.largeTitle) {
    _largeTitle = RCTNSStringFromStringNilIfEmpty(newHeaderProps.largeTitle);
  }

  if (oldHeaderProps.largeSubtitle != newHeaderProps.largeSubtitle) {
    _largeSubtitle = RCTNSStringFromStringNilIfEmpty(newHeaderProps.largeSubtitle);
  }

  if (oldHeaderProps.largeTitleEnabled != newHeaderProps.largeTitleEnabled) {
    _largeTitleEnabled = newHeaderProps.largeTitleEnabled;
  }

  if (oldHeaderProps.prompt != newHeaderProps.prompt) {
    _prompt = RCTNSStringFromStringNilIfEmpty(newHeaderProps.prompt);
  }

  if (oldHeaderProps.minimizationBehavior != newHeaderProps.minimizationBehavior) {
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_VISION && !TARGET_OS_TV
    if (@available(iOS 27.0, *)) {
      _minimizationBehavior =
          rnscreens::conversion::UIBarMinimizationBehaviorFromReactRNSStackHeaderConfigIOSMinimizationBehavior(
              newHeaderProps.minimizationBehavior);
    } else
#endif // Check for iOS >= 27 && !TARGET_OS_VISION && !TARGET_OS_TV
      if (newHeaderProps.minimizationBehavior != react::RNSStackHeaderConfigIOSMinimizationBehavior::Automatic) {
        RCTLogWarn(@"[RNScreens] minimizationBehavior is supported for iOS >= 27");
      }
  }

  if (oldHeaderProps.restorationBehavior != newHeaderProps.restorationBehavior) {
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_VISION && !TARGET_OS_TV
    if (@available(iOS 27.0, *)) {
      _restorationBehavior = rnscreens::conversion::
          UIBarMinimizationRestorationBehaviorFromReactRNSStackHeaderConfigIOSRestorationBehavior(
              newHeaderProps.restorationBehavior);
    } else
#endif // Check for iOS >= 27 && !TARGET_OS_VISION && !TARGET_OS_TV
      if (newHeaderProps.restorationBehavior != react::RNSStackHeaderConfigIOSRestorationBehavior::Automatic) {
        RCTLogWarn(@"[RNScreens] restorationBehavior is supported for iOS >= 27");
      }
  }

  if (oldHeaderProps.safeAreaAdjustment != newHeaderProps.safeAreaAdjustment) {
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
    if (@available(iOS 27.0, *)) {
      _safeAreaAdjustment =
          rnscreens::conversion::UIBarMinimizationSafeAreaAdjustmentFromReactRNSStackHeaderConfigIOSSafeAreaAdjustment(
              newHeaderProps.safeAreaAdjustment);
    } else
#endif // Check for iOS >= 27
      if (newHeaderProps.safeAreaAdjustment != react::RNSStackHeaderConfigIOSSafeAreaAdjustment::Automatic) {
        RCTLogWarn(@"[RNScreens] safeAreaAdjustment is supported for iOS >= 27");
      }
  }

  if (oldHeaderProps.backButtonTitle != newHeaderProps.backButtonTitle) {
    _backButtonTitle = RCTNSStringFromStringNilIfEmpty(newHeaderProps.backButtonTitle);
  }

  if (oldHeaderProps.backButtonDisplayMode != newHeaderProps.backButtonDisplayMode) {
    _backButtonDisplayMode = rnscreens::conversion::
        UINavigationItemBackButtonDisplayModeFromReactRNSStackHeaderConfigIOSBackButtonDisplayMode(
            newHeaderProps.backButtonDisplayMode);
  }

  if (oldHeaderProps.backButtonMenuEnabled != newHeaderProps.backButtonMenuEnabled) {
    _backButtonMenuEnabled = newHeaderProps.backButtonMenuEnabled;
  }

  if (oldHeaderProps.standardAppearance != newHeaderProps.standardAppearance) {
    _standardAppearance = [RNSStackHeaderAppearanceMapper
        appearanceFromDictionary:[self dictionaryFromAppearanceProp:newHeaderProps.standardAppearance]];
  }

  if (oldHeaderProps.scrollEdgeAppearance != newHeaderProps.scrollEdgeAppearance) {
    _scrollEdgeAppearance = [RNSStackHeaderAppearanceMapper
        scrollEdgeAppearanceFromDictionary:[self dictionaryFromAppearanceProp:newHeaderProps.scrollEdgeAppearance]];
  }

  if (oldHeaderProps.titleMenu != newHeaderProps.titleMenu) {
    _titleMenu = [RNSStackHeaderMenuMapper
        menuFromDictionary:rnscreens::conversion::RNSConvertFollyDynamicToId(newHeaderProps.titleMenu)];
    titleMenuDidChange = YES;
  }

  [super updateProps:props oldProps:oldProps];

  [self.headerCoordinator applyConfigProperties];

  if (titleMenuDidChange) {
    // title menu is a prop on the navigation item, not on one of the bar button items
    // thus it is not configured with matching RNSStackHeaderItemComponentView
    // but here directly
    [self.headerCoordinator resetTitleMenuTracker];
    [self.headerCoordinator reapplyTitleMenu];
  }
}

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSStackHeaderConfigComponentDescriptor>();
}

+ (BOOL)shouldBeRecycled
{
  return NO;
}

- (void)updateEventEmitter:(const facebook::react::EventEmitter::Shared &)eventEmitter
{
  [super updateEventEmitter:eventEmitter];
  [_reactEventEmitter
      updateEventEmitter:std::static_pointer_cast<const react::RNSStackHeaderConfigIOSEventEmitter>(eventEmitter)];
}

#pragma mark - Private

- (nullable NSDictionary *)dictionaryFromAppearanceProp:(const folly::dynamic &)appearanceProp
{
  if (appearanceProp.type() != folly::dynamic::OBJECT) {
    return nil;
  }

  return rnscreens::conversion::RNSConvertFollyDynamicToId(appearanceProp);
}

- (nullable RNSStackScreenHeaderCoordinator *)headerCoordinator
{
  if (self.superview == nil) {
    return nil;
  }
  RCTAssert([self.superview isKindOfClass:RNSStackScreenComponentView.class],
            @"[RNScreens] Header Config should be a direct child of RNSStackScreenComponentView");
  RNSStackScreenComponentView *screen = (RNSStackScreenComponentView *)self.superview;
  return screen.controller.headerCoordinator;
}

- (RNSStackNavigationController *)requireNavigationController
{
  RCTAssert([self.superview isKindOfClass:RNSStackScreenComponentView.class],
            @"[RNScreens] Header Config should be a direct child of RNSStackScreenComponentView");
  RNSStackScreenController *screenController = static_cast<RNSStackScreenComponentView *>(self.superview).controller;
  UINavigationController *navController = screenController.navigationController;
  RCTAssert(navController != nil, @"[RNScreens] NavigationController should be initialized at this point");
  RCTAssert([navController isKindOfClass:RNSStackNavigationController.class],
            @"[RNScreens] NavigationController should be instance of RNSStackNavigationController");
  return (RNSStackNavigationController *)navController;
}

#pragma mark - Dynamic frameworks support

// Needed because of this: https://github.com/facebook/react-native/pull/37274
#ifdef RCT_DYNAMIC_FRAMEWORKS
+ (void)load
{
  [super load];
}
#endif // RCT_DYNAMIC_FRAMEWORKS

@end

Class<RCTComponentViewProtocol> RNSStackHeaderConfigComponentViewCls(void)
{
  return RNSStackHeaderConfigComponentView.class;
}
