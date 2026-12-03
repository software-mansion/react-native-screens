#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackNavigationState.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;

/**
 * Resolves a screen key to the controller of the rendered screen with that key, or nil if there is none.
 */
typedef RNSStackScreenController *_Nullable (^RNSStackScreenControllerLookup)(NSString *screenKey);

/**
 * Outcome of evaluating a navigation state update request against the current state.
 */
@interface RNSStackNavigationStateRequestEvaluation : NSObject

@property (nonatomic, readonly) BOOL isAccepted;

/**
 * Why the request was rejected. Meaningless for an accepted request.
 */
@property (nonatomic, readonly) RNSStackNavigationStateRejectionReason rejectionReason;

/**
 * For a request rejected as invalid: a description of the rule it broke, for development logs. Nil otherwise.
 */
@property (nonatomic, copy, readonly, nullable) NSString *violatedRule;

/**
 * For an accepted request: the screens of the requested stack, bottom to top. Nil otherwise.
 */
@property (nonatomic, strong, readonly, nullable) NSArray<RNSStackScreenController *> *targetStack;

@end

/**
 * Owns the navigation state of a stack container: the screens in the stack, the provenance of the state and the
 * provenance of the last transition of an origin other than JS.
 *
 * It never touches UIKit and never notifies anyone: the container makes the UIKit calls and reports what `commitStack:`
 * returns to its observers. The container keeps no copy of this state.
 */
@interface RNSStackNavigationStateManager : NSObject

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
 * Commits a transition: `stack` becomes the stack and the provenance grows by one (the first state has provenance 0).
 *
 * `stack` MUST NOT be empty, MUST NOT contain duplicates, and MUST NOT be mutated by the caller afterwards: the manager
 * keeps the reference.
 *
 * @returns the context of the update, for the container to report.
 */
- (RNSStackNavigationStateUpdateContext *)commitStack:(NSArray<RNSStackScreenController *> *)stack
                                           withOrigin:(RNSStackActionOrigin)origin;

/**
 * See `-[RNSStackNavigationController isJsRequestBaseProvenanceStale:]`.
 */
- (BOOL)isJsRequestBaseProvenanceStale:(int)baseProvenance;

/**
 * Evaluates a request against the current state, without changing it. The checks run in this order:
 *
 * 1. `invalid`: the base provenance is unknown, i.e. neither `RNSStackNavigationStateInitialProvenance` nor a
 *    provenance of a state this manager has committed; or the requested stack is not a valid target: it is empty, has
 *    duplicate keys, has a key `lookup` doesn't resolve, or changes the relative order of the screens that stay in the
 *    stack;
 * 2. `repeated`: the requested stack equals the current one;
 * 3. `stale`: only when `rejectStale` is YES, see `isJsRequestBaseProvenanceStale:`.
 *
 * Before the first commit there is no state to be repeated or stale, and any base provenance is accepted: the first
 * request defines the initial stack.
 *
 * Keys of screens that left the stack and haven't been released yet are not checked: nothing releases screens yet.
 */
- (RNSStackNavigationStateRequestEvaluation *)evaluateRequest:(RNSStackNavigationStateUpdateRequest *)request
                                         resolvingScreensWith:(RNSStackScreenControllerLookup)lookup
                                       rejectingStaleRequests:(BOOL)rejectStale;

@end

NS_ASSUME_NONNULL_END
