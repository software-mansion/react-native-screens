#pragma once

#import "RNSContainer.h"
#import "RNSContainerTransactionSupporting.h"
#include "RNSStackNavigationBarCoordinator.h"
#import "RNSStackNavigationState.h"

@class RNSStackScreenController;
@protocol RNSViewControllerViewLifecycleEventsObserver;
@protocol RNSViewFrameChangeDelegate;

NS_ASSUME_NONNULL_BEGIN

/**
 * The controller holds the navigation state of the stack: the list of screens in the stack and the
 * provenance of that state. The state is owned by an `RNSStackNavigationStateManager`, and its list is the only model
 * of the stack; `viewControllers` is never read back as the model (observed UIKit behaviour, not documented by Apple):
 * it ignores a `setViewControllers:` UIKit queues behind its running transition, and it drops the swiped screen when a
 * swipe begins, before it commits or cancels.
 *
 * The controller owns its `delegate` and the delegate of its system pop gesture recognizers. Do not replace them.
 *
 * Every screen that leaves the stack is released exactly once, after the transition that removed it no longer shows it:
 * at the end of its exit transition if it was on screen, right after the change otherwise. Observers learn about it
 * through `stackContainer:didReleaseScreensWithKeys:`, after the state change that removed it.
 *
 * # Public API
 *
 * Members under `#pragma mark - Public API` are the contract third-party native consumers may rely on:
 *   - read the current navigation state via `navigationState`,
 *   - observe its changes via `addNavigationStateObserver:` / `removeNavigationStateObserver:` (see
 *     `RNSStackNavigationStateObserver` in `RNSStackNavigationState.h`).
 *
 * # Internal API
 *
 * Members under `#pragma mark - Internal API` are host-only (the view that owns this controller) and may change
 * without notice.
 */
@interface RNSStackNavigationController : UINavigationController <RNSContainer, RNSContainerTransactionSupporting>

#pragma mark - Public API

/**
 * The current navigation state. Nil until the first state of the stack is committed, never nil afterwards.
 *
 * The provenance grows by one with each transition. The controller manages this state; it MUST NOT be changed by any
 * external actor.
 */
@property (nonatomic, strong, readonly, nullable) RNSStackNavigationState *navigationState;

/**
 * Registers an observer of the navigation state. Observers are held strongly: remove the observer before it is
 * deallocated, or rely on the host calling `tearDown`.
 *
 * @returns NO if the observer is already registered, or if called from an observer callback.
 */
- (BOOL)addNavigationStateObserver:(id<RNSStackNavigationStateObserver>)observer;

/**
 * Unregisters an observer.
 *
 * @returns NO if the observer is not registered, or if called from an observer callback.
 */
- (BOOL)removeNavigationStateObserver:(id<RNSStackNavigationStateObserver>)observer;

#pragma mark - Internal API (host-only; subject to change without notice)

@property (nonatomic, weak, nullable) id<RNSViewFrameChangeDelegate> navigationBarFrameChangeDelegate;

/**
 * Notified when this controller lays out its view.
 */
@property (nonatomic, weak, nullable) id<RNSViewFrameChangeDelegate> viewFrameChangeDelegate;

/**
 * Notified about the lifecycle events of this controller's view.
 */
@property (nonatomic, weak, nullable) id<RNSViewControllerViewLifecycleEventsObserver> viewLifecycleEventsObserver;

@property (nonatomic, readonly, nonnull) RNSStackNavigationBarCoordinator *navigationBarCoordinator;

/**
 * Whether stale requests are rejected, see `isBaseProvenance:staleForOrigin:`. YES by default.
 */
@property (nonatomic) BOOL rejectStaleNavigationStateUpdates;

/**
 * Makes `item` available to the container: a request may put it in the stack. The container holds the item strongly
 * until it is removed.
 *
 * @returns NO if `item` is already available.
 */
- (BOOL)addItem:(RNSStackScreenController *)item;

/**
 * Makes `item` unavailable to the container. Removing an item that is in the stack doesn't change the stack yet.
 *
 * @returns NO if `item` is not available.
 */
- (BOOL)removeItem:(RNSStackScreenController *)item;

- (void)removeAllItems;

/**
 * Stores a request to evaluate in the next `commitTransaction`, after the children of the same transaction are
 * mounted. Replaces a request that hasn't been evaluated yet.
 *
 * An accepted request the stack can't apply cleanly yet, e.g. during a running transition, waits and is evaluated again
 * when it is applied. The next request drops it, whether that one is accepted or rejected. A back swipe of this stack,
 * or of an ancestor stack, that the finger still holds is cancelled for an accepted request; a rejected one leaves it
 * alone.
 */
- (void)submitNavigationStateUpdateRequest:(RNSStackNavigationStateUpdateRequest *)request;

/**
 * Whether an accepted request waits until the stack can apply it. While one waits, a back swipe doesn't start.
 *
 * A parent container can't flush a waiting request before it shows the stack (e.g. a split view installing a column):
 * a request never waits for a window, as the stack applies it right away off a window, and one that waits for a
 * running transition can only be applied when that transition ends.
 */
@property (nonatomic, readonly) BOOL hasWaitingNavigationStateUpdateRequest;

/**
 * Whether a request of `origin` based on `baseProvenance` is stale, i.e. a transition of an origin other than `origin`
 * has been committed since the state with that provenance. The rule is the same for every origin. A request based on
 * `RNSStackNavigationStateInitialProvenance` is stale iff such a transition has been committed since the controller
 * was created.
 *
 * Does not check whether `baseProvenance` is known to the controller.
 */
- (BOOL)isBaseProvenance:(int)baseProvenance staleForOrigin:(RNSStackActionOrigin)origin;

#if !TARGET_OS_TV
/**
 * Writes the back-button config of every screen in the stack onto the navigation item of the screen below it. The
 * controller calls it before it shows a committed stack to UIKit; a screen calls it when its config changes. Native
 * pops don't need it: every screen that stays keeps the same screen below it.
 */
- (void)applyBackButtonConfigs;
#endif // !TARGET_OS_TV

/**
 * Called by the controller's `delegate` when UIKit has shown a view controller, at the end of every transition.
 */
- (void)didShowViewController;

/**
 * Idempotent teardown. Releases the observers. Called by the host when its view is invalidated.
 */
- (void)tearDown;

@end

NS_ASSUME_NONNULL_END
