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

  /// YES while the controller changes UIKit's list itself: while one of the pop overrides runs, or while it shows a
  /// committed stack. UIKit may implement one navigation method with another (observed UIKit behaviour, not documented
  /// by Apple); only the outermost call is a transition, so the pop overrides only forward the inner calls.
  BOOL _isChangingViewControllers;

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
  _rejectStaleNavigationStateUpdates = YES;
  _isChangingViewControllers = NO;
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

- (BOOL)isPopLookReplaceFrom:(nonnull NSArray<RNSStackScreenController *> *)previous
                          to:(nonnull NSArray<RNSStackScreenController *> *)stack
{
  return [self transitionKindFrom:previous to:stack] == RNSStackTransitionKindReplace &&
      [self replaceAnimationOf:stack.lastObject] == RNSStackReplaceAnimationPop;
}

- (RNSStackReplaceAnimation)replaceAnimationOf:(nonnull RNSStackScreenController *)incoming
{
  // A screen without a config provider plays the default.
  id<RNSStackContainerItemConfigProviding> configProvider = incoming.configProvider;
  return configProvider != nil ? configProvider.replaceAnimation : RNSStackReplaceAnimationPop;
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

- (void)evaluatePendingNavigationStateUpdateRequest
{
  RNSStackNavigationStateUpdateRequest *request = _pendingNavigationStateUpdateRequest;
  if (request == nil) {
    return;
  }
  _pendingNavigationStateUpdateRequest = nil;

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

#if DEBUG
  if (_stateManager.navigationState == nil && request.baseProvenance != RNSStackNavigationStateInitialProvenance) {
    RNSLogW(
        @"[RNScreens] The first navigation state request of a stack should be based on the initial provenance "
        @"(%d), got %d. Applying it anyway.",
        RNSStackNavigationStateInitialProvenance,
        request.baseProvenance);
  }
#endif // DEBUG

  [self applyStack:evaluation.targetStack ofRequest:request];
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

  // UIKit mishandles `setViewControllers:` during an interactive transition, such as a back swipe: it commits a swiped
  // pop the finger cancels, or replays the call after the gesture. A replace that looks like a pop is two calls, which
  // UIKit splits around a running transition or queues, drawing wrong frames (observed UIKit behaviour, not documented
  // by Apple).
  id<UIViewControllerTransitionCoordinator> coordinator = self.transitionCoordinator;
  if (coordinator != nil && (coordinator.initiallyInteractive || [self isPopLookReplaceFrom:previous to:stack])) {
    [self updateViewControllersWhenTransitionEnds];
    return;
  }
  [self updateViewControllersFrom:previous];
}

/**
 * Each change registers its own completion. They run in order once the transition has ended, only the first with no
 * transition running (observed UIKit behaviour, not documented by Apple): it shows the stack committed last, and the
 * later ones find a running transition or nothing left to change.
 */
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
                        // Not read as the model: it is what UIKit shows now, the start of the next transition.
                        NSArray<RNSStackScreenController *> *shown =
                            static_cast<NSArray<RNSStackScreenController *> *>(strongSelf.viewControllers);
                        if (![shown isEqualToArray:strongSelf->_stateManager.stack]) {
                          [strongSelf updateViewControllersFrom:shown];
                        }
                      }];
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
  return popped;
}

- (nullable NSArray<UIViewController *> *)popToRootViewControllerAnimated:(BOOL)animated
{
  if (_isChangingViewControllers) {
    return [super popToRootViewControllerAnimated:animated];
  }
  _isChangingViewControllers = YES;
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

  if (![self canCommitNativePopBeforeUIKitCall]) {
    UIViewController *popped = [super popViewControllerAnimated:animated];
    if (popped != nil) {
      [self commitNativePopTo:target];
    }
    return popped;
  }

  [self commitNativePopTo:target];
  return [super popViewControllerAnimated:animated];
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
