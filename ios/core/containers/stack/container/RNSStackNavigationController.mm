#import "RNSStackNavigationController.h"
#import "RNSContainer.h"
#import "RNSDefines.h"
#import "RNSLog.h"
#import "RNSParentContainerItemRegistry.h"
#import "RNSStackNavigationBar.h"
#import "RNSStackNavigationControllerDelegate.h"
#import "RNSStackNavigationStateManager.h"
#import "RNSStackNavigationStateObserverRegistry.h"
#import "RNSStackPopGestureRecognizerDelegate.h"
#import "RNSStackScreenController.h"
#import "RNSStackScreenHeaderCoordinator.h"
#import "RNSViewControllerViewLifecycleEventsObserver.h"
#import "RNSViewFrameChangeDelegate.h"

/**
 * The transition that shows a change of the stack. Only the tops of the two stacks decide it, see
 * `transitionKindFrom:to:`.
 */
typedef NS_ENUM(NSInteger, RNSStackTransitionKind) {
  /// The top stays. Changes below it are applied without animation.
  RNSStackTransitionKindNone,
  /// The old top stays in the stack, under the new top.
  RNSStackTransitionKindPush,
  /// The new top was already in the stack.
  RNSStackTransitionKindPop,
  /// Neither: the old top leaves the stack and the new top was not in it.
  RNSStackTransitionKindReplace,
};

@implementation RNSStackNavigationController {
  /// The only owner of the navigation state. See the class documentation for why the stack is not `viewControllers`.
  RNSStackNavigationStateManager *_Nonnull _stateManager;

  /// Request to evaluate in the next `commitTransaction`.
  RNSStackNavigationStateUpdateRequest *_Nullable _pendingNavigationStateUpdateRequest;

  /// An accepted request that waits until the stack can apply it cleanly, see `canApplyStackChangeNowFrom:to:`.
  RNSStackNavigationStateUpdateRequest *_Nullable _waitingNavigationStateUpdateRequest;

  /// YES while `applyWaitingRequest` is scheduled.
  BOOL _isWaitingRequestScheduled;

  /// YES while the controller changes UIKit's list itself: while one of the pop overrides runs, or while it shows a
  /// committed stack. UIKit may implement one navigation method with another (observed UIKit behaviour, not documented
  /// by Apple); only the outermost call is a transition, so the pop overrides only forward the inner calls.
  BOOL _isChangingViewControllers;

  /// Retiring screens UIKit still shows in a running transition: they are released only after it ends.
  NSMutableSet<RNSStackScreenController *> *_Nonnull _screensInExitTransition;

  RNSStackNavigationStateObserverRegistry *_Nonnull _observerRegistry;
  RNSParentContainerItemRegistry *_Nonnull _parentContainerRegistry;

  // UIKit holds both delegates weakly.
  RNSStackNavigationControllerDelegate *_Nonnull _navigationControllerDelegate;
#if !TARGET_OS_TV
  RNSStackPopGestureRecognizerDelegate *_Nonnull _popGestureRecognizerDelegate;
#endif // !TARGET_OS_TV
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
  _stateManager = [RNSStackNavigationStateManager new];
  _pendingNavigationStateUpdateRequest = nil;
  _waitingNavigationStateUpdateRequest = nil;
  _isWaitingRequestScheduled = NO;
  _rejectStaleNavigationStateUpdates = YES;
  _isChangingViewControllers = NO;
  _screensInExitTransition = [NSMutableSet set];
  _observerRegistry = [RNSStackNavigationStateObserverRegistry new];
  _parentContainerRegistry = [RNSParentContainerItemRegistry new];
  _navigationControllerDelegate = [RNSStackNavigationControllerDelegate new];
  self.delegate = _navigationControllerDelegate;
#if !TARGET_OS_TV
  _popGestureRecognizerDelegate = [[RNSStackPopGestureRecognizerDelegate alloc] initWithNavigationController:self];
#endif // !TARGET_OS_TV
}

- (void)viewDidLoad
{
  [super viewDidLoad];
#if !TARGET_OS_TV
  // UIKit creates the system pop recognizers with the view.
  for (UIGestureRecognizer *recognizer in [self systemPopGestureRecognizers]) {
    recognizer.delegate = _popGestureRecognizerDelegate;
  }
#endif // !TARGET_OS_TV
}

#pragma mark - Public API

- (nullable RNSStackNavigationState *)navigationState
{
  return _stateManager.navigationState;
}

- (BOOL)addNavigationStateObserver:(id<RNSStackNavigationStateObserver>)observer
{
  return [_observerRegistry addObserver:observer];
}

- (BOOL)removeNavigationStateObserver:(id<RNSStackNavigationStateObserver>)observer
{
  return [_observerRegistry removeObserver:observer];
}

#pragma mark - Internal API

- (BOOL)isBaseProvenance:(int)baseProvenance staleForOrigin:(RNSStackActionOrigin)origin
{
  return [_stateManager isBaseProvenance:baseProvenance staleForOrigin:origin];
}

- (void)submitNavigationStateUpdateRequest:(RNSStackNavigationStateUpdateRequest *)request
{
  _pendingNavigationStateUpdateRequest = request;
}

- (void)tearDown
{
  [_observerRegistry clear];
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
    [self attachToParentContainerItem];
  } else {
    [self detachFromParentContainerItem];
  }
}

#pragma mark - RNSContainerTransactionSupporting

- (void)beginTransaction
{
  // noop
}

- (void)commitTransaction
{
  [self evaluatePendingNavigationStateUpdateRequest];
}

#pragma mark - Navigation state

/**
 * Commits a transition through the state manager and notifies the observers. Does not touch UIKit; the caller makes the
 * matching UIKit call.
 */
- (void)commitStack:(nonnull NSArray<RNSStackScreenController *> *)stack withOrigin:(RNSStackActionOrigin)origin
{
  RNSStackNavigationStateUpdateContext *context = [_stateManager commitStack:stack withOrigin:origin];
#if !TARGET_OS_TV
  [self applyBackButtonConfigs];
#endif // !TARGET_OS_TV
  [_observerRegistry emitDidUpdateStateTo:context.navState withContext:context sender:self];
}

- (RNSStackReplaceAnimation)replaceAnimationOf:(nonnull RNSStackScreenController *)incoming
{
  // A screen without a config provider plays the default.
  id<RNSStackContainerItemConfigProviding> configProvider = incoming.configProvider;
  return configProvider != nil ? configProvider.replaceAnimation : RNSStackReplaceAnimationPop;
}

#pragma mark - Releasing screens

/**
 * Called after each change of UIKit's list, once the change has been committed. `outgoing` is the screen UIKit showed
 * before it. If it left the stack and UIKit animates its exit, it is held until the transition ends; the other screens
 * that left the stack and that UIKit no longer has are released now.
 */
- (void)releaseScreensAfterTransitionFrom:(nullable UIViewController *)outgoing
{
  if ([outgoing isKindOfClass:RNSStackScreenController.class]) {
    [self holdUntilExitTransitionEnds:static_cast<RNSStackScreenController *>(outgoing)];
  }
  [self releaseRetiredScreens];
}

- (void)holdUntilExitTransitionEnds:(nonnull RNSStackScreenController *)screenController
{
  id<UIViewControllerTransitionCoordinator> coordinator = self.transitionCoordinator;
  if (coordinator == nil || [_screensInExitTransition containsObject:screenController] ||
      ![_stateManager.retiringItems containsObject:screenController]) {
    return;
  }
  [_screensInExitTransition addObject:screenController];

  __weak auto weakSelf = self;
  BOOL queued = [coordinator animateAlongsideTransition:nil
                                             completion:^(id<UIViewControllerTransitionCoordinatorContext> context) {
                                               [weakSelf exitTransitionDidEndForScreen:screenController];
                                             }];
  if (!queued) {
    // The transition has ended already.
    [_screensInExitTransition removeObject:screenController];
  }
}

- (void)exitTransitionDidEndForScreen:(nonnull RNSStackScreenController *)screenController
{
  [_screensInExitTransition removeObject:screenController];
  // UIKit may run the completions of a transition before the `viewDidDisappear:` of the screen that left (observed
  // UIKit behaviour, not documented by Apple). The screen is released when the navigation controller has shown the new
  // top, or on the next turn of the run loop, whichever comes first.
  __weak auto weakSelf = self;
  dispatch_async(dispatch_get_main_queue(), ^{
    [weakSelf releaseRetiredScreens];
  });
}

/**
 * Releases the screens that left the stack and that UIKit no longer needs: they are not in its list, not held in an
 * exit transition, and not part of the transition UIKit is running, such as a held swipe.
 */
- (void)releaseRetiredScreens
{
  NSArray<RNSStackScreenController *> *retiringItems = _stateManager.retiringItems;
  if (retiringItems.count == 0) {
    return;
  }
  NSMutableSet<UIViewController *> *inUse = [NSMutableSet setWithArray:self.viewControllers];
  [inUse unionSet:_screensInExitTransition];
  id<UIViewControllerTransitionCoordinator> coordinator = self.transitionCoordinator;
  if (coordinator != nil) {
    UIViewController *from = [coordinator viewControllerForKey:UITransitionContextFromViewControllerKey];
    UIViewController *to = [coordinator viewControllerForKey:UITransitionContextToViewControllerKey];
    if (from != nil) {
      [inUse addObject:from];
    }
    if (to != nil) {
      [inUse addObject:to];
    }
  }

  NSMutableArray<RNSStackScreenController *> *retired = [NSMutableArray array];
  for (RNSStackScreenController *screenController in retiringItems) {
    if (![inUse containsObject:screenController]) {
      [retired addObject:screenController];
    }
  }
  if (retired.count == 0) {
    return;
  }
  [_observerRegistry emitDidReleaseScreensWithKeys:[_stateManager releaseItems:retired] sender:self];
}

- (void)didShowViewController
{
  [self releaseRetiredScreens];
  if (_stateManager.retiringItems.count > 0) {
    // The transition UIKit has just shown may not have ended yet.
    __weak auto weakSelf = self;
    dispatch_async(dispatch_get_main_queue(), ^{
      [weakSelf releaseRetiredScreens];
    });
  }
}

#pragma mark - Back button

#if !TARGET_OS_TV
// UIKit builds a screen's back button from the navigation item of the screen below it. The top item keeps the config
// of the screen that was above it: UIKit reads it only while a screen sits above, and clearing it on a pop would
// relabel the leaving screen's back button during the transition.
- (void)applyBackButtonConfigs
{
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  for (NSUInteger index = 1; index < stack.count; index++) {
    [stack[index].headerCoordinator applyBackButtonConfigToNavigationItem:stack[index - 1].navigationItem];
  }
}
#endif // !TARGET_OS_TV

#pragma mark - Items

- (BOOL)addItem:(RNSStackScreenController *)item
{
  return [_stateManager addItem:item];
}

- (BOOL)removeItem:(RNSStackScreenController *)item
{
  return [_stateManager removeItem:item];
}

- (void)removeAllItems
{
  [_stateManager removeAllItems];
}

#pragma mark - Requests

- (BOOL)hasWaitingNavigationStateUpdateRequest
{
  return _waitingNavigationStateUpdateRequest != nil;
}

/**
 * Evaluates the request submitted in this transaction. A new request supersedes the one that waits, whether it is
 * accepted or rejected: the waiting one is dropped silently.
 */
- (void)evaluatePendingNavigationStateUpdateRequest
{
  RNSStackNavigationStateUpdateRequest *request = _pendingNavigationStateUpdateRequest;
  if (request == nil) {
    return;
  }
  _pendingNavigationStateUpdateRequest = nil;
  _waitingNavigationStateUpdateRequest = nil;

#if DEBUG
  if (_stateManager.navigationState == nil && request.baseProvenance != RNSStackNavigationStateInitialProvenance) {
    RNSLogW(
        @"[RNScreens] The first navigation state request of a stack should be based on the initial provenance "
        @"(%d), got %d. Applying it anyway.",
        RNSStackNavigationStateInitialProvenance,
        request.baseProvenance);
  }
#endif // DEBUG

  [self evaluateAndApplyRequest:request];
}

/**
 * Rejects the request, applies it, or makes it wait until the stack can apply it cleanly. A waiting request is
 * evaluated again, against the state at that moment, when it is applied.
 */
- (void)evaluateAndApplyRequest:(nonnull RNSStackNavigationStateUpdateRequest *)request
{
  RNSStackNavigationStateRequestEvaluation *evaluation =
      [_stateManager evaluateRequest:request rejectingStaleRequests:_rejectStaleNavigationStateUpdates];

  RNSStackNavigationStateRequestRejection *rejection = evaluation.rejection;
  if (rejection != nil) {
#if DEBUG
    if (rejection.reason == RNSStackNavigationStateRejectionReasonInvalid) {
      RNSLogW(
          @"[RNScreens] Stack rejected navigation state request [%@] as invalid: %@",
          [request.stack componentsJoinedByString:@", "],
          rejection);
    }
#endif // DEBUG
    [_observerRegistry emitRejectedStateUpdate:request
                                  currentState:_stateManager.navigationState
                                    withReason:rejection.reason
                                        sender:self];
    return;
  }

  NSArray<RNSStackScreenController *> *stack = evaluation.targetStack;
  if (![self canApplyStackChangeNowFrom:_stateManager.stack to:stack]) {
    _waitingNavigationStateUpdateRequest = request;
    // An accepted request wins over a swipe the finger still holds. The cancelled swipe makes no transition, so the
    // request is still valid when it is applied, once the cancel animation has ended.
    [self cancelHeldSwipe];
    [self applyWaitingRequestWhenPossible];
    return;
  }
  [self applyStack:stack ofRequest:request];
}

/**
 * Whether the stack can show the change from `previous` to `stack` now, cleanly. This is the one place that decides
 * whether a change waits; a transition the stack runs itself can extend it.
 *
 * - Off a window, always: UIKit completes the change synchronously and nothing animates when the stack is shown again.
 * - The initial stack, always: it has nothing to transition from and is set without animation, also while an ancestor
 *   brings this stack on screen, e.g. the parent stack's push of the screen that hosts it.
 * - Never from inside a UIKit navigation call: UIKit may run the completions of a running transition there, and a call
 *   from one of them makes it run both transitions (observed UIKit behaviour, not documented by Apple).
 * - Never during an interactive transition, such as a back swipe, held, being cancelled or settling after release:
 *   UIKit then commits a swiped pop the finger cancels, or replays the call after the gesture. A swipe the finger still
 *   holds is cancelled first, see `cancelHeldSwipe`.
 * - Never during a transition of an ancestor, such as the parent stack's pop of the screen that hosts this one: this
 *   stack's view is part of it, and UIKit reports unbalanced appearance transitions.
 * - During any other running transition of this stack, only a push of one screen or a pop to the screen directly
 *   below. UIKit finishes the running transition first; that glitches for a replace that looks like a pop (two calls),
 *   a multi-pop and a change below the top (observed UIKit behaviour on iOS 26 and 27, not documented by Apple).
 */
- (BOOL)canApplyStackChangeNowFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
                                to:(nonnull NSArray<RNSStackScreenController *> *)stack
{
  if (self.viewIfLoaded.window == nil || previous.count == 0) {
    return YES;
  }
  if (_isChangingViewControllers) {
    return NO;
  }
  id<UIViewControllerTransitionCoordinator> coordinator = [self runningTransitionCoordinator];
  if (coordinator == nil) {
    return YES;
  }
  if (coordinator.initiallyInteractive || ![self isOwnTransition:coordinator]) {
    return NO;
  }
  BOOL isPushOfOneScreen = stack.count == previous.count + 1 &&
      [previous isEqualToArray:[stack subarrayWithRange:NSMakeRange(0, previous.count)]];
  BOOL isPopOfOneScreen = stack.count + 1 == previous.count &&
      [stack isEqualToArray:[previous subarrayWithRange:NSMakeRange(0, stack.count)]];
  return isPushOfOneScreen || isPopOfOneScreen;
}

/**
 * The coordinator of the transition that moves this stack's view: its own, or an ancestor's. Depending on the case,
 * `transitionCoordinator` reports an ancestor's coordinator or nil during an ancestor's transition (observed UIKit
 * behaviour, not documented by Apple), so the ancestors, parents and presenters, are asked too.
 */
- (nullable id<UIViewControllerTransitionCoordinator>)runningTransitionCoordinator
{
  id<UIViewControllerTransitionCoordinator> coordinator = self.transitionCoordinator;
  for (UIViewController *ancestor = self.parentViewController ?: self.presentingViewController;
       coordinator == nil && ancestor != nil;
       ancestor = ancestor.parentViewController ?: ancestor.presentingViewController) {
    coordinator = ancestor.transitionCoordinator;
  }
  return coordinator;
}

- (BOOL)isOwnTransition:(nonnull id<UIViewControllerTransitionCoordinator>)coordinator
{
  return [self isTransition:coordinator ofNavigationController:self];
}

- (BOOL)isTransition:(nonnull id<UIViewControllerTransitionCoordinator>)coordinator
    ofNavigationController:(nonnull UINavigationController *)navigationController
{
  NSArray<UIViewController *> *viewControllers = navigationController.viewControllers;
  UIViewController *from = [coordinator viewControllerForKey:UITransitionContextFromViewControllerKey];
  UIViewController *to = [coordinator viewControllerForKey:UITransitionContextToViewControllerKey];
  return (from != nil && [viewControllers containsObject:from]) || (to != nil && [viewControllers containsObject:to]);
}

/**
 * Cancels the back swipe of this stack, or of an ancestor stack, that moves this stack's view while the finger still
 * holds it. Once the finger is lifted the swipe can't be cancelled, and the waiting request is applied when it ends.
 *
 * Disabling the pop recognizers cancels the transition synchronously, then UIKit plays the cancel animation; the
 * gesture doesn't restart while the finger stays down. On iOS 26 and later most swipes run on the content pop
 * recognizer, so both are toggled (verified for RFC-1941 on iOS 18.6, 26.5 and 27.0, not documented by Apple).
 *
 * An ancestor's other interactive transitions, such as a sheet's dismissal, can't be cancelled from code yet: the
 * request waits for them to end.
 */
- (void)cancelHeldSwipe
{
  id<UIViewControllerTransitionCoordinator> coordinator = [self runningTransitionCoordinator];
  if (coordinator == nil || !coordinator.isInteractive) {
    return;
  }
  for (UIViewController *ancestor = self; ancestor != nil;
       ancestor = ancestor.parentViewController ?: ancestor.presentingViewController) {
    if ([ancestor isKindOfClass:UINavigationController.class] &&
        [self isTransition:coordinator ofNavigationController:static_cast<UINavigationController *>(ancestor)]) {
      [self cancelSwipeOfNavigationController:static_cast<UINavigationController *>(ancestor)];
      return;
    }
  }
}

- (void)cancelSwipeOfNavigationController:(nonnull UINavigationController *)navigationController
{
#if !TARGET_OS_TV
  NSMutableArray<UIGestureRecognizer *> *recognizers = [NSMutableArray array];
  if (navigationController.interactivePopGestureRecognizer != nil) {
    [recognizers addObject:navigationController.interactivePopGestureRecognizer];
  }
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    if (navigationController.interactiveContentPopGestureRecognizer != nil) {
      [recognizers addObject:navigationController.interactiveContentPopGestureRecognizer];
    }
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  for (UIGestureRecognizer *recognizer in recognizers) {
    if (recognizer.enabled) {
      recognizer.enabled = NO;
      recognizer.enabled = YES;
    }
  }
#endif // !TARGET_OS_TV
}

/**
 * Applies the waiting request once the running transition has ended, never from inside the UIKit call that ends it:
 * always on a later turn of the run loop.
 */
- (void)applyWaitingRequestWhenPossible
{
  if (_isWaitingRequestScheduled) {
    return;
  }
  _isWaitingRequestScheduled = YES;

  __weak auto weakSelf = self;
  void (^applyLater)(void) = ^{
    dispatch_async(dispatch_get_main_queue(), ^{
      auto strongSelf = weakSelf;
      if (strongSelf == nil) {
        return;
      }
      strongSelf->_isWaitingRequestScheduled = NO;
      [strongSelf applyWaitingRequest];
    });
  };

  id<UIViewControllerTransitionCoordinator> coordinator = [self runningTransitionCoordinator];
  BOOL queued = coordinator != nil &&
      [coordinator animateAlongsideTransition:nil
                                   completion:^(id<UIViewControllerTransitionCoordinatorContext> context) {
                                     applyLater();
                                   }];
  if (!queued) {
    applyLater();
  }
}

- (void)applyWaitingRequest
{
  RNSStackNavigationStateUpdateRequest *request = _waitingNavigationStateUpdateRequest;
  if (request == nil) {
    return;
  }
  _waitingNavigationStateUpdateRequest = nil;
  [self evaluateAndApplyRequest:request];
}

/**
 * An accepted request is committed with its own origin before the UIKit call, so the state change is reported before
 * the lifecycle events of the transition. The first request, which defines the initial stack, goes through here too.
 */
- (void)applyStack:(nonnull NSArray<RNSStackScreenController *> *)stack
         ofRequest:(nonnull RNSStackNavigationStateUpdateRequest *)request
{
  NSArray<RNSStackScreenController *> *previous = _stateManager.stack;
  [self commitStack:stack withOrigin:request.actionOrigin];
  [self updateViewControllersFrom:previous];
}

/**
 * Shows the committed stack in one transition. Changes below the top are part of it and are not animated.
 */
- (void)updateViewControllersFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
{
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  _isChangingViewControllers = YES;
  switch ([self transitionKindFrom:previous to:stack]) {
    case RNSStackTransitionKindNone:
      [self setViewControllers:stack animated:NO];
      break;
    case RNSStackTransitionKindPush:
    case RNSStackTransitionKindPop:
      // UIKit plays `setViewControllers:` as a pop when the new top was in its list, as a push otherwise.
      [self setViewControllers:stack animated:YES];
      break;
    case RNSStackTransitionKindReplace:
      if ([self replaceAnimationOf:stack.lastObject] == RNSStackReplaceAnimationPop) {
        // `setViewControllers:` plays a new top as a push. To reveal it from under the old top instead, the new stack
        // is set under the old top without animation, then the old top is popped.
        [self setViewControllers:[stack arrayByAddingObject:previous.lastObject] animated:NO];
        [super popViewControllerAnimated:YES];
      } else {
        [self setViewControllers:stack animated:YES];
      }
      break;
  }
  _isChangingViewControllers = NO;
  [self releaseScreensAfterTransitionFrom:previous.lastObject];
}

- (RNSStackTransitionKind)transitionKindFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
                                          to:(nonnull NSArray<RNSStackScreenController *> *)stack
{
  RNSStackScreenController *outgoing = previous.lastObject;
  RNSStackScreenController *incoming = stack.lastObject;
  // The initial stack has nothing to transition from.
  if (outgoing == nil || outgoing == incoming) {
    return RNSStackTransitionKindNone;
  }
  if ([previous containsObject:incoming]) {
    return RNSStackTransitionKindPop;
  }
  if ([stack containsObject:outgoing]) {
    return RNSStackTransitionKindPush;
  }
  return RNSStackTransitionKindReplace;
}

#pragma mark - Native pops

// The back button and the system pop recognizers pop through here.
- (nullable UIViewController *)popViewControllerAnimated:(BOOL)animated
{
  if (_isChangingViewControllers) {
    return [super popViewControllerAnimated:animated];
  }
  _isChangingViewControllers = YES;
  UIViewController *popped = [self handleNativePopViewControllerAnimated:animated];
  _isChangingViewControllers = NO;
  return popped;
}

// The back button menu pops through here.
- (nullable NSArray<UIViewController *> *)popToViewController:(UIViewController *)viewController animated:(BOOL)animated
{
  if (_isChangingViewControllers) {
    return [super popToViewController:viewController animated:animated];
  }
  _isChangingViewControllers = YES;
  UIViewController *outgoing = self.topViewController;
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  NSUInteger index = [stack indexOfObject:static_cast<RNSStackScreenController *>(viewController)];
  BOOL popsInStack = index != NSNotFound && index + 1 < stack.count;
  BOOL commitsFirst = [self canCommitNativePopBeforeUIKitCall];
  if (popsInStack && commitsFirst) {
    [self commitNativePopTo:[stack subarrayWithRange:NSMakeRange(0, index + 1)]];
  }
  NSArray<UIViewController *> *popped = [super popToViewController:viewController animated:animated];
  if (popsInStack && !commitsFirst && popped.count > 0) {
    [self commitNativePopTo:[stack subarrayWithRange:NSMakeRange(0, index + 1)]];
  }
  _isChangingViewControllers = NO;
  [self releaseScreensAfterTransitionFrom:outgoing];
  return popped;
}

- (nullable NSArray<UIViewController *> *)popToRootViewControllerAnimated:(BOOL)animated
{
  if (_isChangingViewControllers) {
    return [super popToRootViewControllerAnimated:animated];
  }
  _isChangingViewControllers = YES;
  UIViewController *outgoing = self.topViewController;
  // Nothing in UIKit pops a nested navigation controller to its root on its own; whoever calls this directly is
  // treated as the user, like the back button menu.
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  BOOL commitsFirst = [self canCommitNativePopBeforeUIKitCall];
  if (stack.count > 1 && commitsFirst) {
    [self commitNativePopTo:@[ stack.firstObject ]];
  }
  NSArray<UIViewController *> *popped = [super popToRootViewControllerAnimated:animated];
  if (stack.count > 1 && !commitsFirst && popped.count > 0) {
    [self commitNativePopTo:@[ stack.firstObject ]];
  }
  _isChangingViewControllers = NO;
  [self releaseScreensAfterTransitionFrom:outgoing];
  return popped;
}

- (nullable UIViewController *)handleNativePopViewControllerAnimated:(BOOL)animated
{
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  if (stack.count < 2) {
    // Only the root is in the stack: nothing to commit. UIKit does not pop its root either.
    return [super popViewControllerAnimated:animated];
  }

  RNSStackScreenController *top = stack.lastObject;
  NSArray<RNSStackScreenController *> *target = [stack subarrayWithRange:NSMakeRange(0, stack.count - 1)];

  if ([self isSystemPopGestureBeginning]) {
    // A back swipe starts with UIKit calling `popViewControllerAnimated:` (observed UIKit behaviour, not documented by
    // Apple). The swipe can still be cancelled, so the screen leaves the stack only when the swipe commits.
    UIViewController *popped = [super popViewControllerAnimated:animated];
    if (popped == nil) {
      return nil;
    }
    [self commitWhenSwipeCommits:top];
    return popped;
  }

  UIViewController *outgoing = self.topViewController;
  if (![self canCommitNativePopBeforeUIKitCall]) {
    UIViewController *popped = [super popViewControllerAnimated:animated];
    if (popped != nil) {
      [self commitNativePopTo:target];
      [self releaseScreensAfterTransitionFrom:outgoing];
    }
    return popped;
  }

  [self commitNativePopTo:target];
  UIViewController *popped = [super popViewControllerAnimated:animated];
  [self releaseScreensAfterTransitionFrom:outgoing];
  return popped;
}

/**
 * Whether UIKit is sure to carry out a pop when asked, so it can be committed before the UIKit call.
 *
 * During a transition UIKit may defer a pop. On iOS 17.5 the pop method has been reported to return nil, and UIKit
 * calls it again once the transition ends (UIKit behaviour, not documented by Apple). So during a transition a native
 * pop is committed only after the UIKit call, and only if UIKit has popped. A deferred pop is then committed once, when
 * UIKit carries it out.
 */
- (BOOL)canCommitNativePopBeforeUIKitCall
{
  return self.transitionCoordinator == nil;
}

/**
 * A non-interactive native pop is committed right away, before the UIKit call, so the state change is reported before
 * the lifecycle events of the transition. A multi-pop is one transition.
 */
- (void)commitNativePopTo:(nonnull NSArray<RNSStackScreenController *> *)target
{
  [self commitStack:target withOrigin:RNSStackActionOriginUser];
}

- (void)commitWhenSwipeCommits:(nonnull RNSStackScreenController *)swipedScreenController
{
  id<UIViewControllerTransitionCoordinator> coordinator = self.transitionCoordinator;
  if (coordinator == nil || !coordinator.isInteractive) {
    // UIKit did not start an interactive transition after all. Nothing can cancel the pop anymore.
    [self commitRemovalOfSwipedScreen:swipedScreenController];
    return;
  }

  __weak auto weakSelf = self;
  [coordinator notifyWhenInteractionChangesUsingBlock:^(id<UIViewControllerTransitionCoordinatorContext> context) {
    auto strongSelf = weakSelf;
    if (strongSelf == nil) {
      return;
    }
    if (context.isCancelled) {
      // No transition: the swiped screen stays on top.
      return;
    }
    [strongSelf commitRemovalOfSwipedScreen:swipedScreenController];
  }];
}

- (void)commitRemovalOfSwipedScreen:(nonnull RNSStackScreenController *)swipedScreenController
{
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  if (![stack containsObject:swipedScreenController]) {
    return;
  }
  NSMutableArray<RNSStackScreenController *> *target = [stack mutableCopy];
  [target removeObject:swipedScreenController];
  [self commitStack:target withOrigin:RNSStackActionOriginUser];
  // The swipe's transition is still finishing, with the swiped screen on screen.
  [self releaseScreensAfterTransitionFrom:swipedScreenController];
}

- (BOOL)isSystemPopGestureBeginning
{
#if !TARGET_OS_TV
  for (UIGestureRecognizer *recognizer in [self systemPopGestureRecognizers]) {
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
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    return @[ self.interactivePopGestureRecognizer, self.interactiveContentPopGestureRecognizer ];
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  return @[ self.interactivePopGestureRecognizer ];
}
#endif // !TARGET_OS_TV

@end
