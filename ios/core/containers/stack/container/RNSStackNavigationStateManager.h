#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackNavigationState.h"
#import "RNSStackNavigationStateRequestRejection.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;

/**
 * Outcome of evaluating a navigation state update request against the current state.
 */
@interface RNSStackNavigationStateRequestEvaluation : NSObject

/**
 * YES if and only if `rejection` is nil.
 */
@property (nonatomic, readonly) BOOL isAccepted;

/**
 * For a rejected request: the rule it broke. Nil for an accepted request.
 */
@property (nonatomic, strong, readonly, nullable) RNSStackNavigationStateRequestRejection *rejection;

/**
 * For an accepted request: the screens of the requested stack, bottom to top. Nil otherwise.
 */
@property (nonatomic, strong, readonly, nullable) NSArray<RNSStackScreenController *> *targetStack;

@end

/**
 * Outcome of committing a navigation state update request: either the request was rejected and the state stays
 * unchanged, or the requested stack was committed.
 */
@interface RNSStackNavigationStateRequestCommitResult : NSObject

/**
 * YES if and only if `rejection` is nil.
 */
@property (nonatomic, readonly) BOOL isAccepted;

/**
 * For a rejected request: the rule it broke. Nil for an accepted request.
 */
@property (nonatomic, strong, readonly, nullable) RNSStackNavigationStateRequestRejection *rejection;

/**
 * For an accepted request: the context of the committed update, for the container to report. Nil otherwise.
 */
@property (nonatomic, strong, readonly, nullable) RNSStackNavigationStateUpdateContext *updateContext;

@end

/**
 * Owns the navigation state of a stack container: the items available to the container, the screens in the stack, the
 * screens that left it and haven't been released yet, the provenance of the state and what staleness needs to know
 * about the history of transitions.
 *
 * It never touches UIKit and never notifies anyone: the container makes the UIKit calls and reports the update contexts
 * the commits return to its observers. The container keeps no copy of this state.
 *
 * A request reaches the stack only through `commitRequest:rejectingStaleRequests:`, which validates it before it
 * commits. `commitStack:withOrigin:` is for transitions that don't come from a request.
 */
@interface RNSStackNavigationStateManager : NSObject

/**
 * Makes `item` available to the container, whether it is in the stack or not.
 *
 * @returns NO if `item` is already available.
 */
- (BOOL)addItem:(RNSStackScreenController *)item;

/**
 * Makes `item` unavailable to the container.
 *
 * @returns NO if `item` is not available.
 */
- (BOOL)removeItem:(RNSStackScreenController *)item;

- (void)removeAllItems;

/**
 * @returns the available item whose screen key is `screenKey`, or nil if there is none.
 */
- (nullable RNSStackScreenController *)findItemWithScreenKey:(NSString *)screenKey;

/**
 * The screens in the stack, bottom to top. Empty until the first commit. Replaced, never mutated, by each commit, so a
 * reference obtained from here stays valid as a snapshot.
 */
@property (nonatomic, strong, readonly) NSArray<RNSStackScreenController *> *stack;

/**
 * The current navigation state. Nil until the first commit, never nil afterwards.
 *
 * `stack` is the source of truth; the screen keys in this state are derived from it once per commit and kept in sync,
 * because they are read on every commit (to report it) and on every request evaluation.
 */
@property (nonatomic, strong, readonly, nullable) RNSStackNavigationState *navigationState;

/**
 * The screens that left the stack and haven't been released yet ("retiring"), in the order they left it. Every screen
 * that leaves the stack is retiring until the container releases it, exactly once, with `releaseItems:`.
 */
@property (nonatomic, readonly) NSArray<RNSStackScreenController *> *retiringItems;

/**
 * Releases `items`. Items that are not retiring are ignored.
 *
 * @returns the screen keys of the released items, as they were in the stack when they left it, in the order they left
 * it.
 */
- (NSArray<NSString *> *)releaseItems:(NSArray<RNSStackScreenController *> *)items;

/**
 * Commits a transition that doesn't come from a request, such as a native pop: `stack` becomes the stack and the
 * provenance grows by one (the first state has provenance 0). The screens of the previous stack that are not in `stack`
 * become retiring. Nothing is validated: a request goes through `commitRequest:rejectingStaleRequests:` instead.
 *
 * `stack` MUST NOT be empty, MUST NOT contain duplicates, and MUST NOT be mutated by the caller afterwards: the manager
 * keeps the reference.
 *
 * @returns the context of the update, for the container to report.
 */
- (RNSStackNavigationStateUpdateContext *)commitStack:(NSArray<RNSStackScreenController *> *)stack
                                           withOrigin:(RNSStackActionOrigin)origin;

/**
 * See `-[RNSStackNavigationController isBaseProvenance:staleForOrigin:]`.
 */
- (BOOL)isBaseProvenance:(int)baseProvenance staleForOrigin:(RNSStackActionOrigin)origin;

/**
 * Evaluates `request` as `evaluateRequest:rejectingStaleRequests:` does and, if it is accepted, commits the requested
 * stack with the request's `actionOrigin`, as one step.
 *
 * @returns the rejection, with the state unchanged, or the context of the committed update.
 */
- (RNSStackNavigationStateRequestCommitResult *)commitRequest:(RNSStackNavigationStateUpdateRequest *)request
                                       rejectingStaleRequests:(BOOL)rejectStale;

/**
 * Evaluates a request against the current state, without changing it: whether `commitRequest:rejectingStaleRequests:`
 * would accept it now. The checks run in this order:
 *
 * 1. `invalid`: the base provenance is unknown, i.e. neither `RNSStackNavigationStateInitialProvenance` nor a
 *    provenance of a state this manager has committed; or the requested stack is not a valid target: it is empty, has
 *    duplicate keys, has a key of no available item, has a key of a retiring item, or changes the relative order of
 *    the screens that stay in the stack;
 * 2. `repeated`: the requested stack equals the current one;
 * 3. `stale`: only when `rejectStale` is YES, see `isBaseProvenance:staleForOrigin:`. The origin is the request's
 *    `actionOrigin`; no origin is treated specially.
 *
 * Before the first commit there is no state to be repeated or stale, and any base provenance is accepted: the first
 * request defines the initial stack.
 */
- (RNSStackNavigationStateRequestEvaluation *)evaluateRequest:(RNSStackNavigationStateUpdateRequest *)request
                                       rejectingStaleRequests:(BOOL)rejectStale;

@end

NS_ASSUME_NONNULL_END
