#import "RNSTabBarController.h"
#import <objc/message.h>
#import <objc/runtime.h>
#import <limits>
#import "NSString+RNSUtility.h"
#import "RNSAssert.h"
#import "RNSDefines.h"
#import "RNSLog.h"
#import "RNSParentContainerItemRegistry.h"
#import "RNSTabsNavigationStateObserverRegistry.h"

#define RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE !TARGET_OS_TV && !TARGET_OS_VISION

// https://developer.apple.com/documentation/uikit/uitabbarcontroller?language=objc#The-More-navigation-controller
static constexpr NSUInteger kMinCountOfVCsForMoreVCPresence = 6;

// We need UINavigationControllerDelegate to handle navigation within `moreNavigationController`
@interface RNSTabBarController () <UITabBarControllerDelegate, UINavigationControllerDelegate>
@end

@interface RNSTabBarController ()

/// Consulted by the ISA-swizzled `pushViewController:animated:` on `moreNavigationController`
/// to decide whether a push should proceed.
- (BOOL)moreNavigationController:(UINavigationController *)navigationController
        shouldPushViewController:(UIViewController *)viewController;

@property (nonatomic, readwrite) BOOL shouldProgressStateOnMoreNavigationControllerPush;

@end

#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
/**
 * Replacement implementation for `pushViewController:animated:` injected into
 * a dynamic subclass of `UIMoreNavigationController` via ISA-swizzle.
 *
 * Before allowing the push, this function consults the owning `RNSTabBarController`
 * (reached via UIKit's `tabBarController` property on the parent chain)
 * to check whether the push should be prevented (e.g. due to `preventNativeSelection`).
 */
static void rns_pushViewController(__unsafe_unretained id self,
                                   SEL _cmd,
                                   UIViewController *viewController,
                                   BOOL animated)
{
  UITabBarController *rawTabBarController = static_cast<UIViewController *>(self).tabBarController;

  RNSAssert([rawTabBarController isKindOfClass:RNSTabBarController.class],
            @"[RNScreens] Expected tabBarController to be of class %@, got: %@",
            RNSTabBarController.class,
            rawTabBarController.class);
  RNSTabBarController *tabBarController = static_cast<RNSTabBarController *>(rawTabBarController);

  if ([tabBarController moreNavigationController:self shouldPushViewController:viewController]) {
    struct objc_super superInfo = {
        .receiver = self,
        .super_class = class_getSuperclass(object_getClass(self)),
    };
    const auto msgSendSuperPushViewController =
        reinterpret_cast<void (*)(struct objc_super *, SEL, UIViewController *, BOOL)>(objc_msgSendSuper);

    [tabBarController setShouldProgressStateOnMoreNavigationControllerPush:YES];
    msgSendSuperPushViewController(&superInfo, _cmd, viewController, animated);
  }
}
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE

/**
 * Switches tabs without any visible animation. Returned from
 * `tabBarController:animationControllerForTransitionFromViewController:toViewController:` for screens with
 * `animation: 'none'`. Returning nil there would keep UIKit's default transition (a cross-fade on iOS 18 and 26), so an
 * explicit zero-duration animator is needed.
 */
@interface RNSTabsInstantTransitionAnimator : NSObject <UIViewControllerAnimatedTransitioning>
@end

@implementation RNSTabsInstantTransitionAnimator

- (NSTimeInterval)transitionDuration:(nullable id<UIViewControllerContextTransitioning>)transitionContext
{
  return 0;
}

- (void)animateTransition:(id<UIViewControllerContextTransitioning>)transitionContext
{
  UIViewController *toViewController = [transitionContext viewControllerForKey:UITransitionContextToViewControllerKey];
  UIView *toView = [transitionContext viewForKey:UITransitionContextToViewKey] ?: toViewController.view;
  UIView *_Nullable fromView = [transitionContext viewForKey:UITransitionContextFromViewKey];

  toView.frame = [transitionContext finalFrameForViewController:toViewController];
  [transitionContext.containerView addSubview:toView];
  [fromView removeFromSuperview];

  [transitionContext completeTransition:!transitionContext.transitionWasCancelled];
}

@end

@implementation RNSTabBarController {
  NSArray<RNSTabsScreenViewController *> *_Nullable _tabScreenControllers;

  /// Controllers currently installed in UIKit (see `installScreenControllers:animated:`).
  /// On the UITab path `UITabBarController.viewControllers` is empty once `tabs` is set,
  /// so the installed set is tracked here; on the legacy path UIKit itself is the source of truth.
  NSArray<RNSTabsScreenViewController *> *_Nullable _installedScreenControllers;

  /// This property is nullable until first container update. Later it MUST NOT be nil.
  RNSTabsNavigationState *_Nullable _navigationState;

  /// Holds last state that has been a result of UI-side navigation (user request).
  /// This one is also updated in cases where UIKit modifies the selected tab implicitly,
  /// e.g. when user resizes the app and more tab disappears.
  ///
  /// This property is nullable until first container update. Later it MUST NOT be nil.
  RNSTabsNavigationState *_Nullable _lastUINavigationState;

  RNSTabsNavigationStateUpdateRequest *_Nullable _pendingStateUpdate;

  /// When YES, the controller is inside an explicit selection-changing code path (container update,
  /// delegate handling). Setter overrides skip reconciliation while this flag is set.
  BOOL _isHandlingExplicitSelectionUpdate;

  /// UITab path only. YES while this controller itself writes `tabs` / `selectedTab` /
  /// `selectedViewController`. UIKit sends `didSelectTab:` synchronously from inside those writes -
  /// this flag filters them out, so that only UIKit-driven (user) selections reach the delegate
  /// logic. Marking user selections instead is not viable: for `UISearchTab`, a mount transaction
  /// can land between `shouldSelectTab:` and `didSelectTab:`.
  BOOL _isApplyingProgrammaticTabSelection;

  /// UITab path only. Set in `tabBar:didSelectItem:` when the user selects the More tab while
  /// another tab is active. Tapping More does not necessarily show the More list - the stack may
  /// re-display a hosted screen retained from a previous visit - so the decision between emitting
  /// `onMoreTabSelected` and progressing state to the re-displayed screen is deferred to
  /// `willShowViewController:`, which reports what actually shows.
  BOOL _pendingMoreTabSelectedEmit;

  RNSTabsNavigationStateObserverRegistry *_observerRegistry;

  RNSParentContainerItemRegistry *_Nonnull _parentContainerRegistry;

  /// Screen key of the prominent tab (iOS 27+); nil when not set, letting UIKit decide. Kept as the screen key,
  /// because `UISearchTab` gets a system-assigned identifier & the tabs are rebuilt on children updates.
  NSString *_Nullable _prominentScreenKey;

  BOOL _needsUpdateOfProminentIdentifier;
}

- (instancetype)init
{
  if (self = [super init]) {
    _tabScreenControllers = nil;
    _installedScreenControllers = nil;
    _tabBarAppearanceCoordinator = [RNSTabBarAppearanceCoordinator new];
    _tabBarItemCoordinator = [RNSTabBarItemCoordinator new];
    _navigationState = nil;
    _pendingStateUpdate = nil;
    _shouldProgressStateOnMoreNavigationControllerPush = NO;
    _isApplyingProgrammaticTabSelection = NO;
    _pendingMoreTabSelectedEmit = NO;
    _prominentScreenKey = nil;
    _needsUpdateOfProminentIdentifier = NO;
    _observerRegistry = [RNSTabsNavigationStateObserverRegistry new];
    _parentContainerRegistry = [RNSParentContainerItemRegistry new];

    // Delegate field retains weakly, no risk of cycle.
    self.delegate = self;
  }
  return self;
}

#pragma mark - Public API

- (void)submitSelectionOfTabsScreenWithKey:(nonnull NSString *)screenKey
{
  RNSAssert(screenKey != nil, @"[RNScreens] Requested screenKey MUST NOT be nil");
  int baseProvenance = _navigationState != nil ? _navigationState.provenance : std::numeric_limits<int>::min();
  RNSTabsNavigationStateUpdateRequest *request =
      [RNSTabsNavigationStateUpdateRequest requestWithSelectedScreenKey:screenKey
                                                         baseProvenance:baseProvenance
                                                           actionOrigin:RNSTabsActionOriginProgrammaticNative];
  [self setPendingNavigationStateUpdate:request];
}

- (void)flushPendingUpdates
{
  [self performContainerUpdate];
}

- (BOOL)addNavigationStateObserver:(id<RNSTabsNavigationStateObserver>)observer
{
  return [_observerRegistry addObserver:observer];
}

- (BOOL)removeNavigationStateObserver:(id<RNSTabsNavigationStateObserver>)observer
{
  return [_observerRegistry removeObserver:observer];
}

- (void)tearDown
{
  [_observerRegistry clear];
  _pendingStateUpdate = nil;
}

#pragma mark - RNSContainer

- (nullable UIScrollView *)resolveCurrentContentScrollView
{
  // The effective selection may be the `moreNavigationController` (a `UINavigationController`) -
  // we only resolve for our own tab screens.
  UIViewController *selectedController = [self effectiveSelectedViewController];
  if (![selectedController isKindOfClass:RNSTabsScreenViewController.class]) {
    return nil;
  }
  return [static_cast<RNSTabsScreenViewController *>(selectedController) findContentScrollView];
}

- (void)attachToParentContainerItem
{
  [_parentContainerRegistry attachContainer:self];
}

- (void)detachFromParentContainerItem
{
  [_parentContainerRegistry detachContainer:self];
}

#pragma mark - UIKit callbacks

- (void)didMoveToParentViewController:(UIViewController *)parent
{
  [super didMoveToParentViewController:parent];

  if (parent != nil) {
    [self updateLayoutDirectionBelowIOS17IfNeeded];
    [self attachToParentContainerItem];
  } else {
    [self detachFromParentContainerItem];
  }
}

- (void)tabBar:(UITabBar *)tabBar didSelectItem:(UITabBarItem *)item
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE && RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    // The only direct "user tapped More" signal on the UITab path - no UITab delegate covers More.
    // Mirrors the More branch of the legacy `shouldSelectViewController:`: enforce selection
    // prevention on the More stack top before UIKit displays it.
    if ([self isMoreNavigationControllerPresentInTabBar] && item == self.moreNavigationController.tabBarItem) {
      [self prepareForMoreNavigationControllerHandlingIfNeeded];
      [self disableNavigationBarInMoreNavigationController];
      UIViewController *_Nullable poppedViewController =
          [self popToRootInMoreNavigationControllerRespectSelectionPrevention:YES animated:NO];
      if (poppedViewController != nil) {
        [self
            onDidPreventUserFromSelectingViewControllerWithKey:[self screenKeyForViewController:poppedViewController]];
      }

      // At this point, the `view.selectedViewController` is not yet updated and points
      // to previous tab's viewController, which allows us to tell if whether
      // we've just navigated to More tab or we've been there earlier
      // Verified on both iOS 26 and 27. There's no other simple way to check that
      // since `didSelectTab:` doesn't fire for More tab
      if (![self isSelectedViewControllerTheMoreNavigationController]) {
        _pendingMoreTabSelectedEmit = YES;
      }
    }
  }
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE && RNS_UITAB_API_SDK_AVAILABLE
}

- (void)setSelectedIndex:(NSUInteger)selectedIndex
{
  [super setSelectedIndex:selectedIndex];
  if (!_isHandlingExplicitSelectionUpdate) {
    [self reconcileNavigationStateWithUIKitState];
  }
}

- (void)setSelectedViewController:(__kindof UIViewController *)selectedViewController
{
  [super setSelectedViewController:selectedViewController];
  if (!_isHandlingExplicitSelectionUpdate) {
    [self reconcileNavigationStateWithUIKitState];
  }
}

#if RNS_UITAB_API_SDK_AVAILABLE
- (void)setSelectedTab:(UITab *)selectedTab API_AVAILABLE(ios(18.0))
{
  [super setSelectedTab:selectedTab];
  if (!_isHandlingExplicitSelectionUpdate) {
    [self reconcileNavigationStateWithUIKitState];
  }
}
#endif // RNS_UITAB_API_SDK_AVAILABLE

- (void)traitCollectionDidChange:(UITraitCollection *)previousTraitCollection
{
  [super traitCollectionDidChange:previousTraitCollection];

  UIViewController *_Nullable selectedController = [self effectiveSelectedViewController];
  if (previousTraitCollection == nil || selectedController == nil) {
    return;
  }

  if (self.traitCollection.horizontalSizeClass != previousTraitCollection.horizontalSizeClass &&
      [self isViewControllerHostedByMoreNavigationController:selectedController]) {
    [self disableNavigationBarInMoreNavigationController];
  }
}

- (void)viewDidLayoutSubviews
{
  [super viewDidLayoutSubviews];
  for (RNSTabsScreenViewController *screenController in [self installedScreenControllers]) {
    [self updateBottomSafeAreaOfScreenController:screenController];
  }
}

// UIKit keeps deriving a tab's bottom safe area from `tabBar` after the bar leaves the window. On an
// iPhone in landscape with the iOS 27 sidebar placement, the sidebar replaces the bar, and while the
// sidebar shows (and through its transitions) the tab gets the stale height of the detached bar.
// Without a bar or accessory on screen, the tab's bottom inset is capped at this controller's own.
- (void)updateBottomSafeAreaOfScreenController:(nonnull UIViewController *)screenController
{
  if (screenController.view.window == nil) {
    // A view outside the window reports zero insets.
    return;
  }

  UIEdgeInsets additionalInsets = screenController.additionalSafeAreaInsets;
  CGFloat correction = 0;
  if (![self hasBottomBarInWindow]) {
    const CGFloat bottomInset = screenController.view.safeAreaInsets.bottom;
    const CGFloat expectedBottomInset = self.view.safeAreaInsets.bottom;
    correction = additionalInsets.bottom;
    if (bottomInset > expectedBottomInset) {
      correction -= bottomInset - expectedBottomInset;
    } else if (bottomInset < expectedBottomInset) {
      // UIKit dropped the stale bar, so the correction overshoots and the inset may be clamped at zero.
      correction = 0;
    }
  }

  if (fabs(correction - additionalInsets.bottom) < 0.01) {
    return;
  }
  additionalInsets.bottom = correction;
  screenController.additionalSafeAreaInsets = additionalInsets;
}

- (BOOL)hasBottomBarInWindow
{
  if (self.tabBar.window != nil) {
    return YES;
  }
#if RNS_TABS_BOTTOM_ACCESSORY_AVAILABLE
  if (@available(iOS 26.0, *)) {
    return self.bottomAccessory.contentView.window != nil;
  }
#endif // RNS_TABS_BOTTOM_ACCESSORY_AVAILABLE
  return NO;
}

#pragma mark - Signals

- (void)setPendingNavigationStateUpdate:(nullable RNSTabsNavigationStateUpdateRequest *)stateUpdate
{
  _pendingStateUpdate = stateUpdate;
}

- (void)childViewControllersHaveChangedTo:(NSArray<RNSTabsScreenViewController *> *)childControllers
{
  _tabScreenControllers = childControllers;
  self.needsUpdateOfChildViewControllers = true;
}

- (void)setNeedsUpdateOfChildViewControllers:(bool)needsChildrenUpdate
{
  _needsUpdateOfChildViewControllers = true;
}

- (void)setNeedsUpdateOfTabBarAppearance:(bool)needsUpdateOfTabBarAppearance
{
  _needsUpdateOfTabBarAppearance = needsUpdateOfTabBarAppearance;
}

- (void)setNeedsOrientationUpdate:(bool)needsOrientationUpdate
{
  _needsOrientationUpdate = needsOrientationUpdate;
}

- (void)setNeedsLayoutDirectionUpdateBelowIOS17:(bool)needsLayoutDirectionUpdate
{
  _needsLayoutDirectionUpdateBelowIOS17 = needsLayoutDirectionUpdate;
}

#pragma mark - RNSContainerTransactionSupporting

- (void)beginTransaction
{
  RNSLogD(@"TabBarCtrl beginTransaction");
}

- (void)commitTransaction
{
  RNSLogD(@"TabBarCtrl commitTransaction running updates");
  [self performContainerUpdate];
}

#pragma mark - Container update

- (void)performContainerUpdate
{
  _isHandlingExplicitSelectionUpdate = YES;
  [self createTabBarItemsIfNeeded];
  [self updateChildViewControllersIfNeeded];
  [self updateSearchTabsIfNeeded];
  [self updateSelectedViewControllerIfNeeded];
  _isHandlingExplicitSelectionUpdate = NO;

  [self updateTabBarItemsIfNeeded];
  [self updateTabBarAppearanceIfNeeded];
  [self updateTabBarA11yIfNeeded];
  [self updateProminentIdentifierIfNeeded];
  [self updateOrientationIfNeeded];
}

/**
 * Update UIKit model and associated navigation state.
 *
 * This method will advance state in case the selected view controller is repeated.
 *
 * This method MUST be called only in situations where `UITabBarController` state has not been updated yet.
 * Otherwise it'll progress the state incorrectly.
 *
 * @returns whether the state has been updated or not.
 */
- (BOOL)updateSelectedViewControllerTo:(nullable UIViewController *)nextSelectedViewController
                               withKey:(nullable NSString *)screenKey
                          actionOrigin:(RNSTabsActionOrigin)actionOrigin
{
  if (nextSelectedViewController == nil) {
    return NO;
  }

  RNSAssert(![NSString rnscreens_isBlankOrNull:screenKey],
            @"[RNScreens] The screenKey MUST NOT be null if the view controller is not null");

  [self progressNavigationState:screenKey withOrigin:actionOrigin];

  if (![self isScreenControllerCurrentlySelected:nextSelectedViewController]) {
    [self applySelectedScreenController:nextSelectedViewController];
  }

  return YES;
}

/**
 * Update tabs navigation state in reaction to UIKit model update.
 *
 * This method does not update the UIKit model. It assumes that exactly one model update happened,
 * and will sync the state with the UIKit and progress the provenance.
 */
- (void)updateNavigationStateOnModelUpdate
{
  UIViewController *viewController = [self effectiveSelectedViewController];
  [self progressNavigationState:[self screenKeyForViewController:viewController] withOrigin:RNSTabsActionOriginUser];
}

- (void)userDidRepeatSelectionOfScreenController:(nonnull RNSTabsScreenViewController *)screenController
{
  RNSAssert([self isScreenControllerCurrentlySelected:screenController],
            @"[RNScreens] Expected the repeated screen controller to be the current selection");

  [self progressNavigationState:[self screenKeyForViewController:screenController] withOrigin:RNSTabsActionOriginUser];

  // After state progression we trigger the special effect.
  BOOL repeatedSelectionHandledBySpecialEffect = [screenController tabScreenSelectedRepeatedly];
  [self emitSelectionUpdateWithOrigin:RNSTabsActionOriginUser
                             repeated:YES
            hasTriggeredSpecialEffect:repeatedSelectionHandledBySpecialEffect];
}

- (void)userDidSelectViewController:(nonnull UIViewController *)viewController
{
  // At this moment the `UITabBarController` model is already updated.
  RNSAssert(self.selectedViewController == viewController,
            @"[RNScreens] Expected UIKit to update selectedViewController");

  if (![self usesUITabAPI] && [self isSelectedViewControllerTheMoreNavigationController]) {
    [self disableNavigationBarInMoreNavigationController];
    [self prepareForMoreNavigationControllerHandlingIfNeeded];

    // We don't want to progress state in case a user selected the more navigation controller.
    // Instead, we emit a dedicated event so JS knows the More tab was tapped.
    [_observerRegistry emitDidSelectMoreTabWithCurrentState:_navigationState sender:self];
  } else {
    [self updateNavigationStateOnModelUpdate];
    [self emitSelectionUpdateWithOrigin:RNSTabsActionOriginUser repeated:NO hasTriggeredSpecialEffect:NO];
  }
}

- (void)emitSelectionUpdateWithOrigin:(RNSTabsActionOrigin)actionOrigin
                             repeated:(BOOL)repeated
            hasTriggeredSpecialEffect:(BOOL)hasTriggeredSpecialEffect
{
  auto *updateContext = [[RNSTabsNavigationStateUpdateContext alloc] initWithNavState:_navigationState
                                                                           isRepeated:repeated
                                                            hasTriggeredSpecialEffect:hasTriggeredSpecialEffect
                                                                         actionOrigin:actionOrigin];
  [_observerRegistry emitDidUpdateStateTo:_navigationState withContext:updateContext sender:self];
}

- (void)onDidPreventUserFromSelectingViewControllerWithKey:(nonnull NSString *)screenKey
{
  [_observerRegistry emitPreventedSelectionOf:screenKey currentState:_navigationState sender:self];
}

- (BOOL)shouldPreventNativeTabSelection:(nonnull UIViewController *)nextViewController
{
  if (![nextViewController isKindOfClass:RNSTabsScreenViewController.class]) {
    // Allow for more view controller selection
    return NO;
  }

  auto *screenViewController = static_cast<RNSTabsScreenViewController *>(nextViewController);
  return screenViewController.isPreventNativeSelectionEnabled;
}

/// Shared handling for the `shouldSelect` delegate callbacks - the legacy
/// `tabBarController:shouldSelectViewController:` and the `UITab` `tabBarController:shouldSelectTab:`.
- (BOOL)interceptUserSelectionOfViewController:(nonnull UIViewController *)viewController
{
  BOOL repeatedSelection = viewController == self.selectedViewController;
#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    repeatedSelection = viewController.tab == self.selectedTab && ![self isMoreNavigationControllerTabBarItemSelected];
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE

  if (repeatedSelection) {
    // On repeated selection we block the native *pop to root* effect (works from iOS 26) that
    // interferes with our implementation (necessary for controlled tabs). The did-select callback
    // won't fire on a blocked selection, so we trigger the state update here.
    if (![self isViewControllerTheMoreNavigationController:viewController]) {
      [self userDidRepeatSelectionOfScreenController:static_cast<RNSTabsScreenViewController *>(viewController)];
    }
    return YES;
  }

  if ([self shouldPreventNativeTabSelection:viewController]) {
    // Ideally we'd call this AFTER we prevent, but there is no appropriate callback. As long as we
    // emit the event asynchronously this is rather fine.
    [self onDidPreventUserFromSelectingViewControllerWithKey:[self screenKeyForViewController:viewController]];
    return YES;
  }

  return NO;
}

#pragma mark - UITabBarControllerDelegate

- (BOOL)tabBarController:(UITabBarController *)tabBarController
    shouldSelectViewController:(UIViewController *)viewController
{
  RNSAssert(tabBarController == self, @"[RNScreens] Unexpected type of controller: %@", tabBarController.class);

  // Can be UINavigationController in case of MoreNavigationController
  RNSAssert([viewController isKindOfClass:RNSTabsScreenViewController.class] ||
                [viewController isKindOfClass:UINavigationController.class],
            @"[RNScreens] Unexpected type of controller: %@",
            viewController.class);

  // TODO: handle enforcing orientation with natively-driven tabs

  BOOL selectionWasIntercepted = [self interceptUserSelectionOfViewController:viewController];
  if (selectionWasIntercepted) {
    return NO;
  }

  // If we're gonna allow navigation to `moreNavigationController`, then we need to ensure
  // that on top of its stack there is no controller with preventNativeSelection enabled.
  // In such case, we want to pop to root.
  // We do it here, because in `tabBarController:didSelectViewController:` we won't receive
  // `moreNavigationController` in case there is already a tab pushed on the stack.
  // Legacy path only - on the UITab path More never arrives here; `tabBar:didSelectItem:` covers it.
  if (![self usesUITabAPI] && [self isViewControllerTheMoreNavigationController:viewController]) {
    auto *poppedViewController = [self popToRootInMoreNavigationControllerRespectSelectionPrevention:YES animated:NO];
    if (poppedViewController != nil) {
      // We actually popped something -> let's notify JS realm of this fact.
      [self onDidPreventUserFromSelectingViewControllerWithKey:[self screenKeyForViewController:poppedViewController]];
    }
  }

  _isHandlingExplicitSelectionUpdate = YES;
  return YES;
}

- (void)tabBarController:(UITabBarController *)tabBarController
    didSelectViewController:(UIViewController *)viewController
{
  RNSAssert(self == tabBarController, @"[RNScreens] Unexpected type of controller: %@", tabBarController.class);

  // Can be UINavigationController in case of MoreNavigationController
  RNSAssert([viewController isKindOfClass:RNSTabsScreenViewController.class] ||
                [viewController isKindOfClass:UINavigationController.class],
            @"[RNScreens] Unexpected type of controller: %@",
            viewController.class);

  [self userDidSelectViewController:viewController];
  _isHandlingExplicitSelectionUpdate = NO;
}

- (nullable id<UIViewControllerAnimatedTransitioning>)tabBarController:(UITabBarController *)tabBarController
                    animationControllerForTransitionFromViewController:(UIViewController *)fromVC
                                                      toViewController:(UIViewController *)toVC
{
  // The destination screen decides. `toVC` is `moreNavigationController` when the More tab gets selected - there is
  // no screen to ask, so the system transition is kept.
  if ([toVC isKindOfClass:RNSTabsScreenViewController.class] &&
      static_cast<RNSTabsScreenViewController *>(toVC).configProvider.animation == RNSTabsScreenAnimationNone) {
    return [RNSTabsInstantTransitionAnimator new];
  }

  // nil -> UIKit's default transition.
  return nil;
}

#if RNS_UITAB_API_SDK_AVAILABLE

#pragma mark UITabBarControllerDelegate (UITab API)

- (BOOL)tabBarController:(UITabBarController *)tabBarController shouldSelectTab:(UITab *)tab API_AVAILABLE(ios(18.0))
{
  return [self tabBarController:tabBarController shouldSelectViewController:tab.viewController];
}

- (void)tabBarController:(UITabBarController *)tabBarController
            didSelectTab:(UITab *)selectedTab
             previousTab:(nullable UITab *)previousTab API_AVAILABLE(ios(18.0))
{
  if (_isApplyingProgrammaticTabSelection) {
    return;
  }

  RNSAssert(self.selectedTab == selectedTab, @"[RNScreens] Expected UIKit to update selectedTab");
  [self tabBarController:tabBarController didSelectViewController:selectedTab.viewController];
}

#endif // RNS_UITAB_API_SDK_AVAILABLE

#pragma mark - UIKit configuration boundary

// Every UIKit read/write related to child installation & selection goes through the methods below.
// The legacy `viewControllers`-based API and the `UITab`-based API (iOS 26.1+) are mutually
// exclusive - funnelling the accesses through a single boundary is what lets the rest of the
// controller stay path-agnostic.

- (void)installScreenControllers:(nonnull NSArray<RNSTabsScreenViewController *> *)screenControllers
                        animated:(BOOL)animated
{
  _installedScreenControllers = screenControllers;

#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    UITab *_Nullable previouslySelectedTab = self.selectedTab;

    // Restoring the stale `selectedTab` while More is active would yank the selection away.
    BOOL shouldRestoreSelectedTab =
        previouslySelectedTab != nil && ![self isMoreNavigationControllerTabBarItemSelected];

    NSMutableArray<__kindof UITab *> *tabs = [NSMutableArray arrayWithCapacity:screenControllers.count];
    for (RNSTabsScreenViewController *screenController in screenControllers) {
      [tabs addObject:[self tabForTabScreenController:screenController]];
    }
    _isApplyingProgrammaticTabSelection = YES;
    [self setTabs:tabs animated:animated];
    [self assertAtMostOneSearchTabInstalled];

    if (shouldRestoreSelectedTab && [tabs containsObject:previouslySelectedTab]) {
      self.selectedTab = previouslySelectedTab;
    }
    _isApplyingProgrammaticTabSelection = NO;

    // The prominent screen key might point to a tab created in this update - re-resolve it.
    _needsUpdateOfProminentIdentifier = YES;
    return;
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE

  [self setViewControllers:screenControllers animated:animated];
}

#if RNS_UITAB_API_SDK_AVAILABLE
/// Debug-build sanity check run after the tabs are installed: UIKit gives only the system search
/// role special placement & behavior, so more than one `role: 'search'` screen is a config error.
- (void)assertAtMostOneSearchTabInstalled API_AVAILABLE(ios(18.0))
{
#ifndef NS_BLOCK_ASSERTIONS
  NSUInteger searchTabCount = 0;
  for (UITab *tab in self.tabs) {
    if ([tab isKindOfClass:UISearchTab.class]) {
      searchTabCount += 1;
    }
  }
  RNSAssert(searchTabCount <= 1,
            @"[RNScreens] At most one tab screen can have `role: 'search'`, got %lu",
            (unsigned long)searchTabCount);
#endif // NS_BLOCK_ASSERTIONS
}
#endif // RNS_UITAB_API_SDK_AVAILABLE

// Controllers currently installed in UIKit, not including more controller.
- (nonnull NSArray<RNSTabsScreenViewController *> *)installedScreenControllers
{
#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    return _installedScreenControllers ?: @[];
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE
  return self.viewControllers ?: @[];
}

- (void)applySelectedScreenController:(nonnull UIViewController *)screenController
{
#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    // Both writes below are our own. UIKit sends `didSelectTab:` synchronously from inside them, and
    // `didSelectTab:` must not treat that as a user selection - otherwise the state is progressed
    // twice and a second, `user`-origin event is emitted.
    _isApplyingProgrammaticTabSelection = YES;
    if (![self isMoreNavigationControllerTabBarItemSelected]) {
      RNSAssert(screenController.tab != nil,
                @"[RNScreens] No installed UITab for screenKey: %@",
                [self screenKeyForViewController:screenController]);
      self.selectedTab = screenController.tab;
    } else {
      // While More is active `selectedTab` lags behind UIKit's selection, so the write goes through
      // the legacy setter (our own override, so that reconciliation of implicit UIKit-driven updates
      // keeps working).
      [self setSelectedViewController:screenController];
    }
    _isApplyingProgrammaticTabSelection = NO;
    return;
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE

  // Goes through our own setter override, so that reconciliation of implicit UIKit-driven
  // updates keeps working.
  [self setSelectedViewController:screenController];
}

/// Whether `screenController` is already the effective current selection.
- (BOOL)isScreenControllerCurrentlySelected:(nonnull UIViewController *)screenController
{
  if ([self isMoreNavigationControllerTabBarItemSelected]) {
    return screenController == [self resolveMoreNavigationController].topViewController;
  }

#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    return screenController == self.selectedTab.viewController;
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE
  return screenController == self.selectedViewController;
}

/// Effective current selection for reads, path-agnostic. On the UITab path `selectedViewController`
/// is not the source of truth and `selectedTab` lags behind while More is active, so More is
/// resolved explicitly: the hosted screen when one is displayed, the More navigation controller
/// itself otherwise.
- (nullable UIViewController *)effectiveSelectedViewController
{
  if ([self isMoreNavigationControllerTabBarItemSelected]) {
    UINavigationController *moreNavigationController = [self resolveMoreNavigationController];
    UIViewController *_Nullable topViewController = moreNavigationController.topViewController;
    return [topViewController isKindOfClass:RNSTabsScreenViewController.class] ? topViewController
                                                                               : moreNavigationController;
  }

#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    return self.selectedTab.viewController;
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE
  return self.selectedViewController;
}

#if RNS_UITAB_API_SDK_AVAILABLE

- (UITab *)tabForTabScreenController:(RNSTabsScreenViewController *)screenController API_AVAILABLE(ios(18.0))
{
  // Return existing tab if present. Note that this "latches"
  // the type of the tab: you cannot swap regular UITab with UISearchTab;
  // and we want it this way because tabs hold view controller references
  // and UIKit asserts they are unique even for the detached, not-deallocated tabs
  if (screenController.tab) {
    return screenController.tab;
  }

  UITab *tab = [self makeTabForTabScreenController:screenController];
  [self disableUserCustomizationOfTab:tab];
  return tab;
}

/// Customizable tab would force the Edit button into the iPad sidebar,
/// and we don't support tab editing as of now.
- (void)disableUserCustomizationOfTab:(UITab *)tab API_AVAILABLE(ios(18.0))
{
  tab.preferredPlacement = UITabPlacementFixed;
}

/// Always builds a FRESH instance, seeded with current content - the bar reads a `UITab` only
/// when its instance enters the tabs array.
- (UITab *)makeTabForTabScreenController:(RNSTabsScreenViewController *)screenController API_AVAILABLE(ios(18.0))
{
  __weak RNSTabsScreenViewController *weakScreenController = screenController;

  if (screenController.configProvider.tabRole == RNSTabsScreenTabRoleSearch) {
    // The designated initializer of `UISearchTab` takes no identifier - UIKit assigns a system one.
    UISearchTab *searchTab = [[UISearchTab alloc] initWithViewControllerProvider:^UIViewController *(UITab *) {
      return weakScreenController;
    }];
    // Set the custom title here, like `initWithTitle:` does for a regular tab. Setting it
    // after the tab is installed results in incorrect title truncation for the other tabs.
    // See https://github.com/software-mansion/react-native-screens/issues/5015
    NSString *_Nullable title = screenController.configProvider.title;
    if (title != nil) {
      searchTab.title = title;
    }
#if RNS_UITAB_API_SDK_AVAILABLE && RNS_IPHONE_OS_VERSION_AVAILABLE(26_0) && !TARGET_OS_TV && !TARGET_OS_VISION
    if (@available(iOS 26.0, *)) {
      if (RNS_UITAB_API_ENABLED) {
        searchTab.automaticallyActivatesSearch = screenController.configProvider.automaticallyActivatesSearch;
      }
    }
#endif // RNS_UITAB_API_SDK_AVAILABLE && RNS_IPHONE_OS_VERSION_AVAILABLE(26_0) && !TARGET_OS_TV && !TARGET_OS_VISION

    return searchTab;
  }

  return [[UITab alloc] initWithTitle:[screenController.configProvider title] ?: @""
                                image:nil
                           identifier:[screenController.configProvider screenKey]
               viewControllerProvider:^UIViewController *(UITab *) {
                 return weakScreenController;
               }];
}

#endif // RNS_UITAB_API_SDK_AVAILABLE

#pragma mark - UINavigationControllerDelegate - for More controller

- (void)navigationController:(UINavigationController *)navigationController
      willShowViewController:(UIViewController *)viewController
                    animated:(BOOL)animated
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  RNSAssert(self.moreNavigationController == navigationController,
            @"[RNScreens] Unexpected view controller called delegate method: %@",
            navigationController);

  // The root view controller is of different type.
  if ([viewController isKindOfClass:RNSTabsScreenViewController.class] &&
      [self shouldProgressStateOnMoreNavigationControllerPush]) {
    [self userDidSelectViewController:viewController];
    [self setShouldProgressStateOnMoreNavigationControllerPush:NO];
    return;
  }

  if ([self usesUITabAPI]) {
    [self handleMoreNavigationControllerTransitionToViewController:viewController];
  }
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

- (void)handleMoreNavigationControllerTransitionToViewController:(nonnull UIViewController *)viewController
{
  if ([viewController isKindOfClass:RNSTabsScreenViewController.class]) {
    // A screen retained on the More stack is being re-displayed - not a More list entry.
    _pendingMoreTabSelectedEmit = NO;
    [self progressStateOnMoreHostedScreenRedisplayIfNeeded:viewController];
    return;
  }

  // Transition to the More list root.
  if (_pendingMoreTabSelectedEmit) {
    _pendingMoreTabSelectedEmit = NO;
    [_observerRegistry emitDidSelectMoreTabWithCurrentState:_navigationState sender:self];
  }
}

- (void)progressStateOnMoreHostedScreenRedisplayIfNeeded:(nonnull UIViewController *)viewController
{
  if (_navigationState == nil || _isHandlingExplicitSelectionUpdate ||
      ![viewController isKindOfClass:RNSTabsScreenViewController.class]) {
    return;
  }

  // Also skips iOS 27's stale willShow fired for the OUTGOING hosted screen when the selection
  // moves away from More - the bar item flips synchronously before that willShow arrives.
  if (![self isMoreNavigationControllerTabBarItemSelected]) {
    return;
  }

  NSString *screenKey = [self screenKeyForViewController:viewController];
  if ([_navigationState.selectedScreenKey isEqualToString:screenKey]) {
    // Already reflected in the state, e.g. a programmatic selection progressed it before the
    // transition fired this callback.
    return;
  }

  [self progressNavigationState:screenKey withOrigin:RNSTabsActionOriginUser];
  [self emitSelectionUpdateWithOrigin:RNSTabsActionOriginUser repeated:NO hasTriggeredSpecialEffect:NO];
}

#pragma mark - Signals related

- (void)updateChildViewControllersIfNeeded
{
  if (_needsUpdateOfChildViewControllers) {
    [self updateChildViewControllers];
  }
}

- (void)updateChildViewControllers
{
  RNSLogD(@"TabBarCtrl updateChildViewControllers");
  _needsUpdateOfChildViewControllers = false;

  if (_tabScreenControllers == nil) {
    RNSLogW(@"[RNScreens] Attempt to update children while the _tabScreenControllers array is nil!");
    return;
  }

  [self installScreenControllers:_tabScreenControllers animated:[self installedScreenControllers].count != 0];
}

- (void)updateSelectedViewControllerIfNeeded
{
  if (_pendingStateUpdate != nil) {
    [self updateSelectedViewController];
  }
}

- (void)updateSelectedViewController
{
  if (_pendingStateUpdate == nil || [self installedScreenControllers].count == 0) {
    return;
  }

  RNSLogD(@"TabBarCtrl updateSelectedViewController");
  [self updateSelectedViewControllerInner];
  _pendingStateUpdate = nil;
}

/**
 * NEVER call this method directly. Call the proper function `updateSelectedViewController`
 *
 * The logic is extracted to an inner method to correctly manage `_pendingStateUpdate` cleanup.
 */
- (void)updateSelectedViewControllerInner
{
  RNSAssert(_pendingStateUpdate != nil, @"[RNScreens] Pending update MUST NOT be nil");

  NSString *_Nonnull nextSelectedViewControllerKey = _pendingStateUpdate.selectedScreenKey;
  RNSTabsScreenViewController *nextSelectedViewController =
      [self findChildViewControllerForKey:nextSelectedViewControllerKey];

  RNSAssert(nextSelectedViewController != nil,
            @"[RNScreens] Failed to determine next selected view controller for key: %@",
            nextSelectedViewControllerKey);

  RNSAssert([nextSelectedViewController isKindOfClass:RNSTabsScreenViewController.class],
            @"[RNScreens] nextSelectedViewController MUST be %@, got: %@",
            RNSTabsScreenViewController.class,
            nextSelectedViewController.class);

  if (self.rejectStaleNavigationStateUpdates && [self isNavigationStateUpdateStale:_pendingStateUpdate]) {
    [_observerRegistry emitRejectedStateUpdate:_pendingStateUpdate
                                  currentState:_navigationState
                                    withReason:RNSTabsNavigationStateRejectionReasonStale
                                        sender:self];
    return;
  }

  BOOL isRepeatedSelection = [self isScreenControllerCurrentlySelected:nextSelectedViewController];

  // Programmatic repeat selection is rejected, unless we're during first render.
  if (isRepeatedSelection && _navigationState != nil) {
    [_observerRegistry emitRejectedStateUpdate:_pendingStateUpdate
                                  currentState:_navigationState
                                    withReason:RNSTabsNavigationStateRejectionReasonRepeated
                                        sender:self];
    return;
  }

  // TODO: move the user interface style update to a callback; should it run only on JS updates?
  if (@available(iOS 26.0, *)) {
    // On iOS 26, we need to set user interface style 2 parent views above the tab bar
    // for this prop to take effect.
    self.tabBar.superview.superview.overrideUserInterfaceStyle =
        nextSelectedViewController.configProvider.userInterfaceStyle;
  } else {
    self.tabBar.overrideUserInterfaceStyle = nextSelectedViewController.configProvider.userInterfaceStyle;
  }

  RNSLogD(@"Change selected view controller to: %@", nextSelectedViewControllerKey);
  BOOL hasStateProgressed = [self updateSelectedViewControllerTo:nextSelectedViewController
                                                         withKey:nextSelectedViewControllerKey
                                                    actionOrigin:_pendingStateUpdate.actionOrigin];

  if (hasStateProgressed && [self isViewControllerHostedByMoreNavigationController:nextSelectedViewController]) {
    [self disableNavigationBarInMoreNavigationController];
  }

  if (hasStateProgressed) {
    [self emitSelectionUpdateWithOrigin:_pendingStateUpdate.actionOrigin repeated:NO hasTriggeredSpecialEffect:NO];
  }
}

- (void)createTabBarItemsIfNeeded
{
  [_tabBarItemCoordinator createTabBarItemsForTabScreenControllers:_tabScreenControllers];
}

- (void)updateTabBarItemsIfNeeded
{
  [_tabBarItemCoordinator updateTabBarItemsForTabScreenControllers:_tabScreenControllers];
}

- (void)updateTabBarAppearanceIfNeeded
{
  if (_needsUpdateOfTabBarAppearance) {
    [self updateTabBarAppearance];
  }
}

- (void)updateTabBarAppearance
{
  RNSLogD(@"TabBarCtrl updateTabBarAppearance");
  _needsUpdateOfTabBarAppearance = false;

  [_tabBarAppearanceCoordinator updateAppearanceOfTabBarController:self
                                                     withTintColor:_appearanceProvider.tabBarTintColor
                                              tabScreenControllers:_tabScreenControllers
                                                       imageLoader:_imageLoader];
}

- (void)updateTabBarA11yIfNeeded
{
  for (RNSTabsScreenViewController *tabViewController in [self installedScreenControllers]) {
    auto screenView = tabViewController.configProvider;
    if (!screenView.tabBarItemNeedsA11yUpdate) {
      continue;
    }

    screenView.tabBarItemNeedsA11yUpdate = NO;
    tabViewController.tabBarItem.accessibilityIdentifier = screenView.tabItemTestID;
    tabViewController.tabBarItem.accessibilityLabel = screenView.tabItemAccessibilityLabel;
  }
}

/**
 * Perform SearchTab-related updates. This should be called before tab selection update has run,
 * otherwise the search activation may not trigger.
 */
- (void)updateSearchTabsIfNeeded
{
#if RNS_UITAB_API_SDK_AVAILABLE && RNS_IPHONE_OS_VERSION_AVAILABLE(26_0) && !TARGET_OS_TV && !TARGET_OS_VISION
  if (@available(iOS 26.0, *)) {
    if (RNS_UITAB_API_ENABLED) {
      for (UITab *tab in self.tabs) {
        if (![tab isKindOfClass:UISearchTab.class]) {
          continue;
        }
        auto *searchTab = static_cast<UISearchTab *>(tab);
        auto *screenController = static_cast<RNSTabsScreenViewController *>(tab.viewController);
        auto *screenView = screenController.configProvider;

        if (searchTab.automaticallyActivatesSearch != screenView.automaticallyActivatesSearch) {
          searchTab.automaticallyActivatesSearch = screenView.automaticallyActivatesSearch;
        }
      }
    }
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE && RNS_IPHONE_OS_VERSION_AVAILABLE(26_0) && !TARGET_OS_TV && !TARGET_OS_VISION
}

#pragma mark - Prominent tab

- (void)setProminentScreenKey:(nullable NSString *)screenKey
{
  NSString *_Nullable newScreenKey = screenKey.length > 0 ? [screenKey copy] : nil;
  if (newScreenKey == _prominentScreenKey || [newScreenKey isEqualToString:_prominentScreenKey]) {
    return;
  }
  _prominentScreenKey = newScreenKey;
  _needsUpdateOfProminentIdentifier = YES;
}

/// Resolves `_prominentScreenKey` against the installed tabs & pushes the result to UIKit.
- (void)updateProminentIdentifierIfNeeded
{
  if (!_needsUpdateOfProminentIdentifier) {
    return;
  }
  _needsUpdateOfProminentIdentifier = NO;

#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
  if (@available(iOS 27.0, *)) {
    NSString *_Nullable tabIdentifier = nil;

    if (_prominentScreenKey != nil) {
      // The lookup goes through the view controller, because `UISearchTab` carries
      // a system-assigned identifier.
      UITab *_Nullable tab = [self findChildViewControllerForKey:_prominentScreenKey].tab;
      if (tab != nil) {
        tabIdentifier = tab.identifier;
      } else {
        RNSLogW(@"[RNScreens] prominentScreenKey '%@' does not match the screenKey of any tab screen",
                _prominentScreenKey);
      }
    }

    if (tabIdentifier == self.prominentTabIdentifier || [tabIdentifier isEqualToString:self.prominentTabIdentifier]) {
      return;
    }
    // Animate only runtime changes, not the initial setup before the tab bar is on screen.
    [self setProminentTabIdentifier:tabIdentifier animated:self.viewIfLoaded.window != nil];
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
}

#pragma mark - Utility

- (nullable RNSTabsScreenViewController *)findChildViewControllerForKey:(nullable NSString *)screenKey
{
  if (screenKey == nil) {
    return nil;
  }
  for (RNSTabsScreenViewController *screenViewController in [self installedScreenControllers]) {
    if ([screenViewController.getScreenKeyOrNull isEqualToString:screenKey]) {
      return screenViewController;
    }
  }
  return nil;
}

- (void)progressNavigationState:(nonnull NSString *)newSelectedScreenKey withOrigin:(RNSTabsActionOrigin)origin
{
  RNSAssert(newSelectedScreenKey != nil, @"[RNScreens] newSelectedScreenKey MUST NOT be nil");

  if (_navigationState == nil) {
    _navigationState = [RNSTabsNavigationState stateWithSelectedScreenKey:newSelectedScreenKey provenance:0];
    return;
  }

  _navigationState = [RNSTabsNavigationState stateWithSelectedScreenKey:newSelectedScreenKey
                                                             provenance:_navigationState.provenance + 1];

  if (origin != RNSTabsActionOriginProgrammaticJs) {
    _lastUINavigationState = [_navigationState cloneState];
  }
}

- (BOOL)usesUITabAPI
{
#if RNS_UITAB_API_SDK_AVAILABLE
  if (RNS_UITAB_API_ENABLED) {
    return YES;
  }
#endif // RNS_UITAB_API_SDK_AVAILABLE
  return NO;
}

- (nonnull NSString *)screenKeyForViewController:(nonnull UIViewController *)viewController
{
  RNSAssert([viewController isKindOfClass:RNSTabsScreenViewController.class],
            @"[RNScreens] Expected selected view controller to be of class %@, got: %@",
            RNSTabsScreenViewController.class,
            viewController.class);

  auto *screenKey = static_cast<RNSTabsScreenViewController *>(viewController).getScreenKeyOrNull;
  RNSAssert(screenKey != nil, @"[RNScreens] screenKey MUST NOT be nil");
  return screenKey;
}

- (nonnull NSString *)screenKeyForSelectedViewController
{
  return [self screenKeyForViewController:self.selectedViewController];
}

/**
 * Detect and fix any mismatch between `_navigationState` and UIKit's actual selected view controller.
 *
 * This is called from the `setSelectedIndex:` / `setSelectedViewController:` overrides when
 * the change was NOT initiated by a known code path (container update, delegate handling).
 * The primary case is UIKit restoring a tab when the More navigation controller disappears
 * during a horizontal size class transition on iPad.
 */
- (void)reconcileNavigationStateWithUIKitState
{
  if (_navigationState == nil) {
    // Before the first container update, _navigationState is nil — there is no established baseline
    // to drift from. The normal initialization path (performContainerUpdate → progressNavigationState:)
    // handles the nil → first state transition. Reconciling here would prematurely initialize state
    // and emit a delegate notification before the controller is fully set up.
    return;
  }

  if ([self isSelectedViewControllerTheMoreNavigationController]) {
    // We don't want to progress the state in case of more navigation controller.
    // If we're reconciling here, it means that it won't be handled correctly.
    // I'm not aware of any flow where this could happen, hence assertion.
    RNSAssert(NO, @"[RNScreens] Unexpected state reconciliation with More Navigation Controller");
    return;
  }

  UIViewController *_Nullable selectedController = [self effectiveSelectedViewController];
  if (selectedController == nil) {
    return;
  }

  if (![selectedController isKindOfClass:RNSTabsScreenViewController.class]) {
    RNSAssert(NO, @"[RNScreens] Unexpected controller type during state reconciliation: %@", selectedController.class);
    return;
  }

  NSString *selectedScreenKey = [self screenKeyForViewController:selectedController];
  if ([_navigationState.selectedScreenKey isEqualToString:selectedScreenKey]) {
    return;
  }

  RNSLogD(@"TabBarCtrl reconcileNavigationStateWithUIKitState: %@ -> %@",
          _navigationState.selectedScreenKey,
          selectedScreenKey);
  [self progressNavigationState:selectedScreenKey withOrigin:RNSTabsActionOriginImplicit];

  if ([self isViewControllerHostedByMoreNavigationController:self.selectedViewController]) {
    [self disableNavigationBarInMoreNavigationController];
  }

  [self emitSelectionUpdateWithOrigin:RNSTabsActionOriginImplicit repeated:NO hasTriggeredSpecialEffect:NO];
}

/**
 * This function assumes that the source of the state is NOT user. In current model, user update is never stale.
 */
- (BOOL)isNavigationStateUpdateStale:(nullable RNSTabsNavigationStateUpdateRequest *)stateUpdate
{
  if (stateUpdate == nil) {
    return YES;
  }

  if (_navigationState == nil || _lastUINavigationState == nil) {
    return NO;
  }

  return stateUpdate.baseProvenance < _lastUINavigationState.provenance;
}

#pragma mark-- More Navigation Controller

- (BOOL)canHaveMoreNavigationController
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  // https://developer.apple.com/documentation/uikit/uitabbarcontroller?language=objc#The-More-navigation-controller
  // The count is documented. Size class check is empirical, to tighten the condition and have less
  // false positives. If we ever find it not correct, we can safely remove it.
  return [self installedScreenControllers].count >= kMinCountOfVCsForMoreVCPresence &&
      self.traitCollection.horizontalSizeClass == UIUserInterfaceSizeClassCompact;
#else
  return NO;
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

- (BOOL)isViewControllerHostedByMoreNavigationController:(nonnull UIViewController *)viewController
{
  if (![self canHaveMoreNavigationController] || ![self isMoreNavigationControllerPresentInTabBar]) {
    return NO;
  }

  // Guard: VC must be one we manage (excludes arbitrary external VCs).
  if (![[self installedScreenControllers] containsObject:static_cast<RNSTabsScreenViewController *>(viewController)]) {
    return NO;
  }

  // Ground truth: if our VC's tabBarItem is NOT in the visible tab bar, it is hosted by the
  // More navigation controller. Correct even when users reorder tabs via the More list's Edit UI.
  return ![self.tabBar.items containsObject:viewController.tabBarItem];
}

- (BOOL)isViewControllerTheMoreNavigationController:(nonnull UIViewController *)viewController
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  return [self canHaveMoreNavigationController] && viewController == self.moreNavigationController;
#else
  return NO;
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

- (BOOL)isSelectedViewControllerTheMoreNavigationController
{
  return [self isViewControllerTheMoreNavigationController:self.selectedViewController];
}

- (BOOL)isMoreNavigationControllerPresentInTabBar
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  return [self canHaveMoreNavigationController] &&
      [self.tabBar.items containsObject:self.moreNavigationController.tabBarItem];
#else
  return NO;
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

- (BOOL)isMoreNavigationControllerTabBarItemSelected
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  return [self canHaveMoreNavigationController] && self.tabBar.selectedItem == self.moreNavigationController.tabBarItem;
#else
  return NO;
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

- (void)disableNavigationBarInMoreNavigationController
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  if (!self.moreNavigationController.navigationBar.isHidden) {
    [self.moreNavigationController setNavigationBarHidden:YES animated:NO];
  }
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

- (nullable UIViewController *)popToRootInMoreNavigationControllerRespectSelectionPrevention:
                                   (BOOL)shouldRespectSelectionPrevention
                                                                                    animated:(BOOL)shouldAnimate
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  if ([self isMoreNavigationControllerPresentInTabBar] && self.moreNavigationController.viewControllers.count > 1) {
    // We quietly assume here, that the root view controller is the `UIMoreListViewController`.
    if (shouldRespectSelectionPrevention) {
      UIViewController *topViewController = self.moreNavigationController.topViewController;
      RNSAssert([topViewController isKindOfClass:RNSTabsScreenViewController.class],
                @"[RNScreens] Unexpected type of view controller on moreNavigationControllerStack: %@",
                topViewController.class);
      RNSTabsScreenViewController *screenController = static_cast<RNSTabsScreenViewController *>(topViewController);
      if (screenController.isPreventNativeSelectionEnabled) {
        return [self popToRootMoreNavigationController:self.moreNavigationController animated:shouldAnimate];
      }
    } else {
      return [self popToRootMoreNavigationController:self.moreNavigationController animated:shouldAnimate];
    }
  }
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  return nil;
}

/**
 * Pops the top view controller from more navigation controller. We expect at most two controllers on the stack of more
 * navigation controller. If this assumption ever becomes invalid, this method needs to be updated.
 *
 * @returns nil if there was nothing to pop, the topViewController otherwise.
 */
- (nullable UIViewController *)popToRootMoreNavigationController:
                                   (nonnull UINavigationController *)moreNavigationController
                                                        animated:(BOOL)animated
{
  if (moreNavigationController.viewControllers.count < 2) {
    return nil;
  }

  auto *poppedViewControllers = [moreNavigationController popToRootViewControllerAnimated:animated];
  RNSAssert(poppedViewControllers != nil && poppedViewControllers.count == 1,
            @"[RNScreens] Expected exactly one view controller to be popped");
  return [poppedViewControllers firstObject];
}

- (void)prepareForMoreNavigationControllerHandlingIfNeeded
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  // This can be called multiple times in lifetime of `RNSTabBarController`.
  // UIKit reuses the same `UIMoreNavigationController` instance, but resets both
  // the delegate and the isa pointer when the More controller disappears from the
  // tab bar (e.g. user resizing the app on iPad). We re-apply both unconditionally.
  if (self.moreNavigationController.delegate == nil) {
    self.moreNavigationController.delegate = self;
  }
  [self ensurePushInterceptorOnMoreNavigationController];
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

/// Creates a dynamic subclass of the runtime class of `moreNavigationController`
/// (which is the private `UIMoreNavigationController`) and overrides `pushViewController:animated:`
/// with our gating implementation.
///
/// The subclass name is derived from the actual runtime class of `moreNavigationController`
/// (e.g. `RNS_UIMoreNavigationController`), so if another library ISA-swizzles it first or Apple
/// changes the private class, each distinct original class gets its own correct dynamic subclass.
///
/// This method is idempotent — safe to call multiple times regardless of whether UIKit has
/// reset the ISA between calls. When the ISA already carries our `RNS_` prefix, we return
/// early. When UIKit has reset the ISA (e.g. iPad app resize crossing the threshold at which UIKit introduces the More
/// controller (currently >5 tabs)), the dynamic subclass is looked up (or created) and re-applied.
- (void)ensurePushInterceptorOnMoreNavigationController
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  Class currentClass = object_getClass(self.moreNavigationController);
  const char *currentClassName = class_getName(currentClass);

  // If the ISA already points to our dynamic subclass, the interceptor is in place.
  // Without this guard, repeated calls when UIKit has NOT reset the ISA would stack
  // `RNS_RNS_...` subclasses, causing infinite recursion in rns_pushViewController's
  // objc_msgSendSuper call.
  if (strncmp(currentClassName, "RNS_", 4) == 0) {
    return;
  }

  // Build a unique subclass name per original runtime class: "RNS_<originalClassName>"
  char dynamicSubclassName[256];
  snprintf(dynamicSubclassName, sizeof(dynamicSubclassName), "RNS_%s", currentClassName);

  Class dynamicSubclass = objc_getClass(dynamicSubclassName);

  if (dynamicSubclass == nil) {
    dynamicSubclass = objc_allocateClassPair(currentClass, dynamicSubclassName, 0);
    RNSAssert(dynamicSubclass != nil, @"[RNScreens] Failed to allocate dynamic subclass of %s", currentClassName);

    Method pushMethod = class_getInstanceMethod(currentClass, @selector(pushViewController:animated:));
    class_addMethod(dynamicSubclass,
                    @selector(pushViewController:animated:),
                    (IMP)rns_pushViewController,
                    method_getTypeEncoding(pushMethod));

    objc_registerClassPair(dynamicSubclass);
  }

  object_setClass(self.moreNavigationController, dynamicSubclass);
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

/// Decides whether `moreNavigationController` should be allowed to push `viewController`.
/// This mirrors the logic in `shouldPreventNativeTabSelection:` for the More list context.
- (BOOL)moreNavigationController:(UINavigationController *)navigationController
        shouldPushViewController:(UIViewController *)viewController
{
  BOOL shouldPrevent = [self shouldPreventNativeTabSelection:viewController];

  if (shouldPrevent) {
    [self onDidPreventUserFromSelectingViewControllerWithKey:[self screenKeyForViewController:viewController]];
    [self deselectMoreListSelectionInNavigationController:navigationController];
  }

  return !shouldPrevent;
}

/// When we prevent a push from the More list, the tapped table view cell stays highlighted
/// because UIKit expects the push to handle deselection on return. We deselect it manually.
- (void)deselectMoreListSelectionInNavigationController:(UINavigationController *)navigationController
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  UIViewController *topVC = navigationController.topViewController;
  UITableView *tableView = [self findTableViewInView:topVC.view];

  if (tableView != nil) {
    NSIndexPath *selectedIndexPath = tableView.indexPathForSelectedRow;
    if (selectedIndexPath != nil) {
      [tableView deselectRowAtIndexPath:selectedIndexPath animated:YES];
    }
  } else {
    RNSLogW(@"[RNScreens] Failed to find a table view to clear focus!");
  }
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
}

/**
 * Unbounded DFS looking for ANY `UITableView` in the subtree rooted at view.
 * The `view` parameter is included in the search.
 */
- (nullable UITableView *)findTableViewInView:(UIView *)view
{
  if ([view isKindOfClass:UITableView.class]) {
    return (UITableView *)view;
  }
  for (UIView *subview in view.subviews) {
    UITableView *result = [self findTableViewInView:subview];
    if (result != nil) {
      return result;
    }
  }
  return nil;
}

/**
 * This method allows getting the `moreNavigationController` instance under a couple of conditions.
 *
 * First, it verifies whether we are on an appropriate platform, where the `moreNavigationController`
 * is available.
 * Second, it verifies whether the `moreNavigationController` can even be in the interface right now.
 */
- (nullable UINavigationController *)resolveMoreNavigationController
{
#if RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  if ([self canHaveMoreNavigationController]) {
    return self.moreNavigationController;
  }
#endif // RNS_MORE_NAVIGATION_CONTROLLER_AVAILABLE
  return nil;
}

- (void)updateOrientationIfNeeded
{
  if (_needsOrientationUpdate) {
    [self updateOrientation];
  }
}

- (void)updateOrientation
{
  _needsOrientationUpdate = false;
  [_orientationDelegate containerDidRequestOrientationUpdate:self];
}

- (void)updateLayoutDirectionBelowIOS17IfNeeded
{
  if (_needsLayoutDirectionUpdateBelowIOS17) {
    [self updateLayoutDirectionBelowIOS17];
  }
}

- (void)updateLayoutDirectionBelowIOS17
{
  _needsLayoutDirectionUpdateBelowIOS17 = false;

#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (@available(iOS 17.0, *)) {
    return;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)

  RNSAssert(self.parentViewController != nil,
            @"[RNScreens] Expected non-null parent view controller for layout direction update.");
  [self.parentViewController
      setOverrideTraitCollection:[UITraitCollection
                                     traitCollectionWithLayoutDirection:_appearanceProvider.layoutDirection]
          forChildViewController:self];
}

#pragma mark - RNSOrientationProviding

#if !TARGET_OS_TV

- (RNSOrientation)evaluateOrientation
{
  UIViewController *_Nullable selectedController = [self effectiveSelectedViewController];
  if ([selectedController respondsToSelector:@selector(evaluateOrientation)]) {
    id<RNSOrientationProviding> selected = static_cast<id<RNSOrientationProviding>>(selectedController);
    return [selected evaluateOrientation];
  }

  return RNSOrientationInherit;
}

#endif // !TARGET_OS_TV

@end
