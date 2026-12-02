#import "RNSStackNavigationController.h"
#import "RNSAssert.h"
#import "RNSContainer.h"
#import "RNSDefines.h"
#import "RNSLog.h"
#import "RNSParentContainerItemRegistry.h"
#import "RNSStackAnimationResolver.h"
#import "RNSStackAnimationTransitionTimeline.h"
#import "RNSStackContentPopGestureRecognizer.h"
#import "RNSStackEdgePopGestureRecognizer.h"
#import "RNSStackInteractivePopDriver.h"
#import "RNSStackNavigationBar.h"
#import "RNSStackNavigationControllerDelegate.h"
#import "RNSStackOperation.h"
#import "RNSStackPopGestureObserver.h"
#import "RNSStackPopGestureRecognizerDelegate.h"
#import "RNSStackScreenController.h"
#import "RNSStackScreenHeaderCoordinator.h"
#import "RNSViewControllerViewLifecycleEventsObserver.h"
#import "RNSViewFrameChangeDelegate.h"

@implementation RNSStackNavigationController {
  // The screens in the stack, bottom to top. `viewControllers` cannot serve as the model (undocumented):
  // it ignores a `setViewControllers:` UIKit queues behind its running transition, and it drops the
  // swiped screen when the swipe begins, before it commits or cancels.
  NSMutableArray<RNSStackScreenController *> *_Nonnull _stackModel;
  NSMutableArray<RNSPushOperation *> *_Nonnull _pendingPushOperations;
  NSMutableArray<RNSPopOperation *> *_Nonnull _pendingPopOperations;
  RNSParentContainerItemRegistry *_Nonnull _parentContainerRegistry;
  // UIKit holds both delegates weakly.
  RNSStackNavigationControllerDelegate *_Nonnull _navigationControllerDelegate;
#if !TARGET_OS_TV
  RNSStackPopGestureRecognizerDelegate *_Nonnull _popGestureRecognizerDelegate;
  // Recognizers do not retain their targets.
  RNSStackInteractivePopDriver *_Nonnull _interactivePopDriver;
#endif // !TARGET_OS_TV
  BOOL _needsLayoutDirectionUpdateBelowIOS17;
}

- (instancetype)init
{
#if !TARGET_OS_TV
  self = [super initWithNavigationBarClass:RNSStackNavigationBar.class toolbarClass:nil];
#else // !TARGET_OS_TV
  self = [super init];
#endif // !TARGET_OS_TV
  if (self != nil) {
    _navigationBarCoordinator = [RNSStackNavigationBarCoordinator new];
    [_navigationBarCoordinator initializeNavigationBarOfNavigationController:self];
    [self initState];
  }
  return self;
}

- (void)initState
{
  _stackModel = [NSMutableArray array];
  _pendingPushOperations = [NSMutableArray array];
  _pendingPopOperations = [NSMutableArray array];
  _parentContainerRegistry = [RNSParentContainerItemRegistry new];
  _navigationControllerDelegate = [RNSStackNavigationControllerDelegate new];
  self.delegate = _navigationControllerDelegate;
  _layoutDirection = UITraitEnvironmentLayoutDirectionUnspecified;
  _needsLayoutDirectionUpdateBelowIOS17 = NO;
#if !TARGET_OS_TV
  _popGestureRecognizerDelegate = [[RNSStackPopGestureRecognizerDelegate alloc] initWithNavigationController:self];
  _interactivePopDriver = [[RNSStackInteractivePopDriver alloc] initWithNavigationController:self];
  _customTransitionEdgePopGestureRecognizer =
      [[RNSStackEdgePopGestureRecognizer alloc] initWithTarget:_interactivePopDriver
                                                        action:@selector(handlePopGesture:)];
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    _customTransitionContentPopGestureRecognizer =
        [[RNSStackContentPopGestureRecognizer alloc] initWithTarget:_interactivePopDriver
                                                             action:@selector(handlePopGesture:)];
    // UIKit's content swipe waits for its edge swipe the same way (undocumented). Away from the edge the edge
    // recognizer fails within milliseconds, so the content swipe starts no later.
    [_customTransitionContentPopGestureRecognizer
        requireGestureRecognizerToFail:_customTransitionEdgePopGestureRecognizer];
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
#endif // !TARGET_OS_TV
#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (@available(iOS 17.0, *)) {
    [self registerForTraitChanges:@[ UITraitLayoutDirection.class ]
                       withAction:@selector(updateViewSemanticContentAttribute)];
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
}

- (void)viewDidLoad
{
  [super viewDidLoad];
#if !TARGET_OS_TV
  [self.view addGestureRecognizer:_customTransitionEdgePopGestureRecognizer];
  if (_customTransitionContentPopGestureRecognizer != nil) {
    [self.view addGestureRecognizer:_customTransitionContentPopGestureRecognizer];
  }
  // UIKit creates the system pop recognizers with the view.
  for (UIGestureRecognizer *recognizer in [self popGestureRecognizers]) {
    recognizer.delegate = _popGestureRecognizerDelegate;
    [recognizer addTarget:self action:@selector(observePopGesture:)];
  }
#endif // !TARGET_OS_TV
  [self updateViewSemanticContentAttribute];
}

#pragma mark-- Layout

- (void)viewDidLayoutSubviews
{
  [super viewDidLayoutSubviews];
  [_navigationBarFrameChangeDelegate viewFrameDidChange:self.navigationBar];
  [_viewFrameChangeDelegate viewFrameDidChange:self.view];
}

#pragma mark - View lifecycle events

- (void)viewWillAppear:(BOOL)animated
{
  [super viewWillAppear:animated];
  [_viewLifecycleEventsObserver viewControllerViewWillAppear:self];
}

- (void)viewDidAppear:(BOOL)animated
{
  [super viewDidAppear:animated];
  [_viewLifecycleEventsObserver viewControllerViewDidAppear:self];
}

- (void)viewWillDisappear:(BOOL)animated
{
  [super viewWillDisappear:animated];
  [_viewLifecycleEventsObserver viewControllerViewWillDisappear:self];
}

- (void)viewDidDisappear:(BOOL)animated
{
  [super viewDidDisappear:animated];
  [_viewLifecycleEventsObserver viewControllerViewDidDisappear:self];
}

#pragma mark - Layout direction

- (void)setLayoutDirection:(UITraitEnvironmentLayoutDirection)layoutDirection
{
  _layoutDirection = layoutDirection;
#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (@available(iOS 17.0, *)) {
    // Assigning `Unspecified` installs an override with that value, which views resolve against the app direction
    // instead of the parent's (undocumented, 18 and 27). Removing the override restores inheritance, see
    // https://developer.apple.com/videos/play/wwdc2023/10057/.
    if (layoutDirection == UITraitEnvironmentLayoutDirectionUnspecified) {
      [self.traitOverrides removeTrait:UITraitLayoutDirection.class];
    } else {
      self.traitOverrides.layoutDirection = layoutDirection;
    }
    return;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  // Before iOS 17 only the parent overrides a child's traits; applied once there is one.
  _needsLayoutDirectionUpdateBelowIOS17 = YES;
  if (self.parentViewController != nil) {
    [self updateLayoutDirectionBelowIOS17];
  }
}

- (void)updateLayoutDirectionBelowIOS17
{
  _needsLayoutDirectionUpdateBelowIOS17 = NO;
  [self.parentViewController
      setOverrideTraitCollection:[UITraitCollection traitCollectionWithLayoutDirection:_layoutDirection]
          forChildViewController:self];
}

- (void)traitCollectionDidChange:(UITraitCollection *)previousTraitCollection
{
  [super traitCollectionDidChange:previousTraitCollection];
#if RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  // From iOS 17 the trait change registration in `initState` covers this.
  if (@available(iOS 17.0, *)) {
    return;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(17_0)
  if (self.traitCollection.layoutDirection != previousTraitCollection.layoutDirection) {
    [self updateViewSemanticContentAttribute];
  }
}

// UIKit picks the edge of the system pop recognizers and the direction of the content swipe from this view's
// `semanticContentAttribute` resolved against the app direction, never from the trait (undocumented): an RTL trait in
// an LTR app pushes from the left but pops from the left edge. The stack's own recognizers follow the same rule.
// Descendants keep their own direction: a view resolves it from its own attribute and the trait.
// See https://developer.apple.com/forums/thread/704049.
- (void)updateViewSemanticContentAttribute
{
  if (!self.isViewLoaded) {
    return;
  }
  switch (self.traitCollection.layoutDirection) {
    case UITraitEnvironmentLayoutDirectionLeftToRight:
      self.view.semanticContentAttribute = UISemanticContentAttributeForceLeftToRight;
      break;
    case UITraitEnvironmentLayoutDirectionRightToLeft:
      self.view.semanticContentAttribute = UISemanticContentAttributeForceRightToLeft;
      break;
    case UITraitEnvironmentLayoutDirectionUnspecified:
      // Views resolve an unspecified trait against the app direction, and so does this attribute.
      self.view.semanticContentAttribute = UISemanticContentAttributeUnspecified;
      break;
  }
#if !TARGET_OS_TV
  UIUserInterfaceLayoutDirection popGestureLayoutDirection = [self popGestureLayoutDirection];
  _customTransitionEdgePopGestureRecognizer.edges =
      popGestureLayoutDirection == UIUserInterfaceLayoutDirectionRightToLeft ? UIRectEdgeRight : UIRectEdgeLeft;
  _customTransitionContentPopGestureRecognizer.layoutDirection = popGestureLayoutDirection;
#endif // !TARGET_OS_TV
}

#pragma mark - RNSContainer

- (nullable UIScrollView *)resolveCurrentContentScrollView
{
  // We assume `topViewController` corresponds to the currently presented screen.
  UIViewController *topController = self.topViewController;
  if (![topController isKindOfClass:RNSStackScreenController.class]) {
    return nil;
  }
  return [static_cast<RNSStackScreenController *>(topController) findContentScrollView];
}

- (void)attachToParentContainerItem
{
  [_parentContainerRegistry attachContainer:self];
}

- (void)detachFromParentContainerItem
{
  [_parentContainerRegistry detachContainer:self];
}

#pragma mark - View controller containment

- (void)didMoveToParentViewController:(UIViewController *)parent
{
  [super didMoveToParentViewController:parent];

  if (parent != nil) {
    if (_needsLayoutDirectionUpdateBelowIOS17) {
      [self updateLayoutDirectionBelowIOS17];
    }
    [self attachToParentContainerItem];
  } else {
    [self detachFromParentContainerItem];
  }
}

- (BOOL)hasPendingOperations
{
  return _pendingPushOperations.count > 0 || _pendingPopOperations.count > 0;
}

- (void)enqueuePushOperation:(nonnull RNSStackScreenController *)screenController
{
  RNSPushOperation *operation = [[RNSPushOperation alloc] initWithScreenController:screenController];
  [_pendingPushOperations addObject:operation];
}

- (void)enqueuePopOperation:(nonnull RNSStackScreenController *)screenController
{
  RNSPopOperation *operation = [[RNSPopOperation alloc] initWithScreenController:screenController];
  [_pendingPopOperations addObject:operation];
}

#pragma mark - RNSContainerTransactionSupporting

- (void)beginTransaction
{
  // noop
}

- (void)commitTransaction
{
  if (![self hasPendingOperations]) {
    return;
  }

  NSMutableArray<RNSStackScreenController *> *target = [_stackModel mutableCopy];
  for (RNSPopOperation *op in _pendingPopOperations) {
    RNSAssert(target.count > 1, @"[RNScreens] Attempt to pop last screen from the stack");
    RNSAssert(target.lastObject == op.screenController, @"[RNScreens] Attempt to pop non-top screen");
    [target removeObject:op.screenController];
  }
  for (RNSPushOperation *op in _pendingPushOperations) {
    [target addObject:op.screenController];
  }
  RNSAssert(target.count > 0, @"[RNScreens] Stack should never be empty after updates");

  [_pendingPopOperations removeAllObjects];
  [_pendingPushOperations removeAllObjects];

  [self applyStackModel:target];
}

- (void)applyStackModel:(nonnull NSArray<RNSStackScreenController *> *)target
{
  if ([target isEqualToArray:_stackModel]) {
    return;
  }
  // A swipe's transition is left to settle; the change waits for it below, like for UIKit's own swipe.
  if (!self.transitionCoordinator.initiallyInteractive) {
    [self finishRunningCustomTransition];
  }
  NSArray<RNSStackScreenController *> *previous = [_stackModel copy];
  [_stackModel setArray:target];
  [self stackModelDidChange];
  // UIKit mishandles `setViewControllers:` during an interactive transition: a back swipe, or dragging down an
  // `RNSSheetContentController` the stack is in or under. From 26 a swiped pop commits inside the call even if the
  // finger cancels, below 26 the call is replayed after the swipe; the popped screen stays shown although it left the
  // model (undocumented, 18 and 27). A sheet drag queues each call and replays them after it ends (undocumented, 27).
  // A replace that looks like a pop is two calls (see `updateViewControllersTransitioningFrom:`). Issued during a
  // running transition they draw wrong frames on 26 and later, where UIKit finishes that transition inside the first
  // call (undocumented, 27.2; a pure UIKit app does the same), and below 26 UIKit queues them. The completion plays
  // them cleanly on every version.
  if (self.transitionCoordinator != nil &&
      (self.transitionCoordinator.initiallyInteractive || [self isPopLookReplaceFrom:previous])) {
    [self updateViewControllersWhenTransitionEnds];
    return;
  }
  [self updateViewControllersTransitioningFrom:previous];
}

// Each change made during the transition registers its own completion. A pending flag would work too; this keeps the
// controller free of extra state until the stack model refactor handles changes during transitions. The completions run
// in order once the transition has ended, the first with no transition running (undocumented, 18 and 27). It hands the
// model to UIKit; the later ones return because the push or pop it started is running (during a pop `viewControllers`
// still lists the outgoing screen) or because the lists are equal. A swipe leaves its screen in `viewControllers` after
// a cancel and removes it after a commit.
- (void)updateViewControllersWhenTransitionEnds
{
  __weak auto weakSelf = self;
  [self.transitionCoordinator
      animateAlongsideTransition:nil
                      completion:^(id<UIViewControllerTransitionCoordinatorContext> context) {
                        auto strongSelf = weakSelf;
                        if (strongSelf == nil || strongSelf.transitionCoordinator != nil) {
                          return;
                        }
                        NSArray<RNSStackScreenController *> *shown =
                            static_cast<NSArray<RNSStackScreenController *> *>(strongSelf.viewControllers);
                        if (![shown isEqualToArray:strongSelf->_stackModel]) {
                          [strongSelf updateViewControllersTransitioningFrom:shown];
                        }
                      }];
}

- (void)updateViewControllersTransitioningFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
{
  RNSStackScreenController *outgoing = previous.lastObject;
  RNSStackScreenController *incoming = _stackModel.lastObject;
  // A change below an unchanged top is neither a push nor a pop, so no screen's animation applies to it.
  if (outgoing == nil || incoming == outgoing) {
    [self setViewControllers:[_stackModel copy] animated:outgoing != nil];
    return;
  }
  RNSStackAnimationTransitionKind kind = [self transitionKindFrom:previous];
  RNSStackAnimationTransitionTimeline *timeline = [RNSStackAnimationResolver transitionTimelineForKind:kind
                                                                                              outgoing:outgoing
                                                                                              incoming:incoming];
  if (timeline.isStatic) {
    [self setViewControllers:[_stackModel copy] animated:NO];
    return;
  }
  // `setViewControllers:` plays a new top as a push. A replace that looks like a pop keeps the outgoing screen on
  // top without animation, with the new screens underneath, and pops it: UIKit then asks for that screen's pop
  // transition or plays its own pop. Same two calls as the legacy stack.
  if (kind == RNSStackAnimationTransitionKindPop && ![previous containsObject:incoming]) {
    [self setViewControllers:[_stackModel arrayByAddingObject:outgoing] animated:NO];
    // `super`: the model is already cut, and this pop is not a native one.
    [super popViewControllerAnimated:YES];
    return;
  }
  [self setViewControllers:[_stackModel copy] animated:YES];
}

// The kind of the transition from `previous` to the model, same rule as Android: a top still in the model was
// covered, a new top that was in the stack is revealed, a replaced top plays as the incoming screen's
// `replaceAnimation` says.
- (RNSStackAnimationTransitionKind)transitionKindFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
{
  RNSStackScreenController *incoming = _stackModel.lastObject;
  if ([previous containsObject:incoming]) {
    return RNSStackAnimationTransitionKindPop;
  }
  if ([_stackModel containsObject:previous.lastObject]) {
    return RNSStackAnimationTransitionKindPush;
  }
  // A screen whose view is gone has no config and plays the default look.
  id<RNSStackContainerItemConfigProviding> configProvider = incoming.configProvider;
  return configProvider != nil ? configProvider.replaceAnimation : RNSStackAnimationTransitionKindPop;
}

// A replace that looks like a pop and animates, see `updateViewControllersTransitioningFrom:`.
- (BOOL)isPopLookReplaceFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
{
  RNSStackScreenController *outgoing = previous.lastObject;
  RNSStackScreenController *incoming = _stackModel.lastObject;
  if (outgoing == nil || [previous containsObject:incoming] ||
      [self transitionKindFrom:previous] != RNSStackAnimationTransitionKindPop) {
    return NO;
  }
  return ![RNSStackAnimationResolver transitionTimelineForKind:RNSStackAnimationTransitionKindPop
                                                      outgoing:outgoing
                                                      incoming:incoming]
              .isStatic;
}

#pragma mark - Native pops

- (nullable UIViewController *)popViewControllerAnimated:(BOOL)animated
{
  [self finishRunningCustomTransition];
  // The pop recognizers call this when they begin (UIKit's from their own handler, undocumented). The swipe can still
  // cancel, so the screen leaves the model only when it commits, through the coordinator `super` creates. UIKit pops
  // its own top, which is below the model's while a change waits for a transition to end.
  if ([self isPopGestureBeginning]) {
    UIViewController *popped = [super popViewControllerAnimated:animated];
    if (popped != nil) {
      [self removeFromStackModelWhenSwipeCommits:static_cast<RNSStackScreenController *>(popped)];
    }
    return popped;
  }
  [self removeTopFromStackModel];
  return [super popViewControllerAnimated:animated];
}

// The back button menu pops through here.
- (nullable NSArray<UIViewController *> *)popToViewController:(UIViewController *)viewController animated:(BOOL)animated
{
  [self finishRunningCustomTransition];
  NSUInteger index = [_stackModel indexOfObject:static_cast<RNSStackScreenController *>(viewController)];
  if (index != NSNotFound) {
    [self cutStackModelAboveIndex:index];
  }
  return [super popToViewController:viewController animated:animated];
}

// A tab bar re-selecting its tab pops to root through here. `RNSTabBarController` refuses the repeated selection,
// so only another tab bar controller reaches it.
- (nullable NSArray<UIViewController *> *)popToRootViewControllerAnimated:(BOOL)animated
{
  [self finishRunningCustomTransition];
  [self cutStackModelAboveIndex:0];
  return [super popToRootViewControllerAnimated:animated];
}

- (void)cutStackModelAboveIndex:(NSUInteger)index
{
  if (index + 1 < _stackModel.count) {
    [_stackModel removeObjectsInRange:NSMakeRange(index + 1, _stackModel.count - index - 1)];
    [self stackModelDidChange];
  }
}

- (void)removeTopFromStackModel
{
  // UIKit refuses to pop the root.
  if (_stackModel.count > 1) {
    [_stackModel removeLastObject];
    [self stackModelDidChange];
  }
}

- (void)removeFromStackModelWhenSwipeCommits:(nonnull RNSStackScreenController *)screenController
{
  id<UIViewControllerTransitionCoordinator> coordinator = self.transitionCoordinator;
  // No interactive transition started: UIKit 18 queued the pop behind a running transition, or UIKit plays its own pop
  // under the stack's recognizer. Nothing can cancel the pop anymore.
  if (coordinator == nil || !coordinator.isInteractive) {
    [self removeFromStackModelUnlessFirst:screenController];
    return;
  }
  __weak auto weakSelf = self;
  [coordinator notifyWhenInteractionChangesUsingBlock:^(id<UIViewControllerTransitionCoordinatorContext> context) {
    if (!context.isCancelled) {
      [weakSelf removeFromStackModelUnlessFirst:screenController];
    }
  }];
}

- (void)removeFromStackModelUnlessFirst:(nonnull RNSStackScreenController *)screenController
{
  // UIKit refuses to pop the root.
  NSUInteger index = [_stackModel indexOfObject:screenController];
  if (index != NSNotFound && index > 0) {
    [_stackModel removeObjectAtIndex:index];
    [self stackModelDidChange];
  }
}

- (void)stackModelDidChange
{
  [self dumpStackModel];
#if !TARGET_OS_TV
  [self applyBackButtonConfigs];
#endif // !TARGET_OS_TV
}

// UIKit queues a navigation call behind a running custom animator and a swipe's queued pop then plays without the
// finger (undocumented, 18 and 27). UIKit finishes its own running transition inside the next call on 26 and later
// (undocumented); this does the same for ours.
- (void)finishRunningCustomTransition
{
  [_navigationControllerDelegate.transitionAnimator finish];
}

- (BOOL)isPopGestureBeginning
{
#if !TARGET_OS_TV
  for (UIGestureRecognizer *recognizer in [self popGestureRecognizers]) {
    if (recognizer.state == UIGestureRecognizerStateBegan) {
      return YES;
    }
  }
#endif // !TARGET_OS_TV
  return NO;
}

#if !TARGET_OS_TV
- (nonnull NSArray<UIGestureRecognizer *> *)systemPopGestureRecognizers
{
  NSMutableArray<UIGestureRecognizer *> *recognizers = [NSMutableArray new];
  if (self.interactivePopGestureRecognizer != nil) {
    [recognizers addObject:self.interactivePopGestureRecognizer];
  }
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    if (self.interactiveContentPopGestureRecognizer != nil) {
      [recognizers addObject:self.interactiveContentPopGestureRecognizer];
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  return recognizers;
}

- (nonnull NSArray<UIGestureRecognizer *> *)popGestureRecognizers
{
  NSArray<UIGestureRecognizer *> *recognizers =
      [[self systemPopGestureRecognizers] arrayByAddingObject:_customTransitionEdgePopGestureRecognizer];
  if (_customTransitionContentPopGestureRecognizer != nil) {
    recognizers = [recognizers arrayByAddingObject:_customTransitionContentPopGestureRecognizer];
  }
  return recognizers;
}

- (UIUserInterfaceLayoutDirection)popGestureLayoutDirection
{
  return [UIView userInterfaceLayoutDirectionForSemanticContentAttribute:self.view.semanticContentAttribute];
}

- (void)popWithInteractiveTransition:(nonnull id<UIViewControllerInteractiveTransitioning>)transition
{
  // A change waiting for the running transition applies inside the finish and must not pick up `transition`.
  [self finishRunningCustomTransition];
  _navigationControllerDelegate.interactivePopTransition = transition;
  [self popViewControllerAnimated:YES];
  _navigationControllerDelegate.interactivePopTransition = nil;
}

- (BOOL)isUIKitTransitionRunning
{
  return self.transitionCoordinator != nil && _navigationControllerDelegate.transitionAnimator == nil;
}

- (BOOL)isSwipePopCustom
{
  // UIKit's list ends with the pair a swipe pops, also while a push or a programmatic pop runs (undocumented). During
  // a cancelled swipe's slide-back the list lacks the swiped screen, so a second swipe is judged on the pair below.
  NSArray<UIViewController *> *shown = self.viewControllers;
  if (shown.count < 2) {
    return NO;
  }
  RNSStackAnimationTransitionTimeline *timeline =
      [_navigationControllerDelegate transitionTimelineForOperation:UINavigationControllerOperationPop
                                                 fromViewController:shown[shown.count - 1]
                                                   toViewController:shown[shown.count - 2]];
  return timeline != nil && !timeline.isStatic;
}

- (void)observePopGesture:(nonnull UIGestureRecognizer *)recognizer
{
  if (recognizer.state == UIGestureRecognizerStateBegan) {
    [_popGestureObserver stackNavigationControllerPopGestureDidBegin:self];
  }
}
#endif // !TARGET_OS_TV

#pragma mark - Back button

#if !TARGET_OS_TV
// The top item keeps the config of the screen that was above it. UIKit reads it only while a screen sits above, and
// every change that puts one there rewrites it here first; clearing it on a pop would relabel the back button of the
// leaving screen, which iOS 18 and 26 redraw live.
- (void)applyBackButtonConfigs
{
  for (NSUInteger index = 1; index < _stackModel.count; index++) {
    [_stackModel[index].headerCoordinator applyBackButtonConfigToNavigationItem:_stackModel[index - 1].navigationItem];
  }
}
#endif // !TARGET_OS_TV

#pragma mark - Debug

- (void)dumpStackModel
{
#ifdef RNS_DEBUG_LOGGING
  RNSLogD(@"[RNScreens] StackContainer [%ld] MODEL BEGIN", self.view.tag);
  for (RNSStackScreenController *screenController in _stackModel) {
    RNSLogD(@"[RNScreens] %@", screenController.configProvider.screenKey);
  }
#endif // RNS_DEBUG_LOGGING
}

@end
