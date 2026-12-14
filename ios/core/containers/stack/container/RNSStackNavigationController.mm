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
#import "RNSViewControllerViewLifecycleEventsObserver.h"
#import "RNSViewFrameChangeDelegate.h"

@implementation RNSStackNavigationController {
  /// The only owner of the navigation state. See the class documentation for why the stack is not `viewControllers`.
  RNSStackNavigationStateManager *_Nonnull _stateManager;

  /// Request to evaluate in the next `commitTransaction`.
  RNSStackNavigationStateUpdateRequest *_Nullable _pendingNavigationStateUpdateRequest;

  /// YES while one of the pop overrides runs. UIKit may implement one pop method with another (observed UIKit
  /// behaviour, not documented by Apple); only the outermost call is a transition.
  BOOL _isHandlingNativePop;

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
  _isHandlingNativePop = NO;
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
 * Commits a transition that doesn't come from a request through the state manager and notifies the observers. Does not
 * touch UIKit; the caller makes the matching UIKit call.
 */
- (void)commitStack:(nonnull NSArray<RNSStackScreenController *> *)stack withOrigin:(RNSStackActionOrigin)origin
{
  [self reportStateUpdate:[_stateManager commitStack:stack withOrigin:origin]];
}

- (void)reportStateUpdate:(nonnull RNSStackNavigationStateUpdateContext *)context
{
  [_observerRegistry emitDidUpdateStateTo:context.navState withContext:context sender:self];
}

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

  if (_stateManager.navigationState != nil) {
    // Applying an accepted request to an existing stack is not implemented yet: the request is only evaluated.
    RNSStackNavigationStateRequestEvaluation *evaluation =
        [_stateManager evaluateRequest:request rejectingStaleRequests:_rejectStaleNavigationStateUpdates];
    if (!evaluation.isAccepted) {
      [self rejectRequest:request withRejection:evaluation.rejection];
      return;
    }
#if DEBUG
    RNSLogW(
        @"[RNScreens] Stack accepted navigation state request [%@], but applying it is not supported yet",
        [request.stack componentsJoinedByString:@", "]);
#endif // DEBUG
    return;
  }

  [self applyInitialStackOfRequest:request];
}

/**
 * The first request defines the initial stack. It is committed before the UIKit call, so the state change is reported
 * before the lifecycle events of the screens.
 */
- (void)applyInitialStackOfRequest:(nonnull RNSStackNavigationStateUpdateRequest *)request
{
  RNSStackNavigationStateRequestCommitResult *result = [_stateManager commitRequest:request
                                                             rejectingStaleRequests:_rejectStaleNavigationStateUpdates];
  if (!result.isAccepted) {
    [self rejectRequest:request withRejection:result.rejection];
    return;
  }
#if DEBUG
  if (request.baseProvenance != RNSStackNavigationStateInitialProvenance) {
    RNSLogW(
        @"[RNScreens] The first navigation state request of a stack should be based on the initial provenance "
        @"(%d), got %d. Applying it anyway.",
        RNSStackNavigationStateInitialProvenance,
        request.baseProvenance);
  }
#endif // DEBUG
  [self reportStateUpdate:result.updateContext];
  [self setViewControllers:_stateManager.stack animated:NO];
}

- (void)rejectRequest:(nonnull RNSStackNavigationStateUpdateRequest *)request
        withRejection:(nonnull RNSStackNavigationStateRequestRejection *)rejection
{
#if DEBUG
  if (rejection.reason == RNSStackNavigationStateRejectionReasonInvalid) {
    RNSLogW(
        @"[RNScreens] Stack rejected navigation state request [%@] as invalid: %@",
        [request.stack componentsJoinedByString:@", "],
        rejection);
  }
#endif // DEBUG
  [_observerRegistry emitRejectedStateUpdate:request
                                currentState:_stateManager.navigationState ?: RNSStackNavigationState.emptyState
                                  withReason:rejection.reason
                                      sender:self];
}

#pragma mark - Native pops

// The back button and the system pop recognizers pop through here.
- (nullable UIViewController *)popViewControllerAnimated:(BOOL)animated
{
  if (_isHandlingNativePop) {
    return [super popViewControllerAnimated:animated];
  }
  _isHandlingNativePop = YES;
  UIViewController *popped = [self handleNativePopViewControllerAnimated:animated];
  _isHandlingNativePop = NO;
  return popped;
}

// The back button menu pops through here.
- (nullable NSArray<UIViewController *> *)popToViewController:(UIViewController *)viewController animated:(BOOL)animated
{
  if (_isHandlingNativePop) {
    return [super popToViewController:viewController animated:animated];
  }
  _isHandlingNativePop = YES;
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  NSUInteger index = [stack indexOfObject:static_cast<RNSStackScreenController *>(viewController)];
  if (index != NSNotFound && index + 1 < stack.count) {
    [self commitNativePopTo:[stack subarrayWithRange:NSMakeRange(0, index + 1)]];
  }
  NSArray<UIViewController *> *popped = [super popToViewController:viewController animated:animated];
  _isHandlingNativePop = NO;
  return popped;
}

- (nullable NSArray<UIViewController *> *)popToRootViewControllerAnimated:(BOOL)animated
{
  if (_isHandlingNativePop) {
    return [super popToRootViewControllerAnimated:animated];
  }
  _isHandlingNativePop = YES;
  // Nothing in UIKit pops a nested navigation controller to its root on its own; whoever calls this directly is
  // treated as the user, like the back button menu.
  NSArray<RNSStackScreenController *> *stack = _stateManager.stack;
  if (stack.count > 1) {
    [self commitNativePopTo:@[ stack.firstObject ]];
  }
  NSArray<UIViewController *> *popped = [super popToRootViewControllerAnimated:animated];
  _isHandlingNativePop = NO;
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
  if (self.topViewController != top) {
    // The screen UIKit is about to pop is no longer on top of the stack: its pop is already committed. This happens on
    // iOS 17, where UIKit defers a pop called during a running transition, returns nil, and calls this method again
    // once the transition finishes (seen on the iOS 17.5 simulator, not on 18.6 or 26.5, see
    // https://github.com/software-mansion/react-native-screens/pull/5363#discussion_r4892341060). Without this check
    // the second call would commit the removal of one more screen.
    // The pops to a given screen need no such check: on a repeated call their target is already committed.
    return [super popViewControllerAnimated:animated];
  }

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

  [self commitNativePopTo:target];
  return [super popViewControllerAnimated:animated];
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
