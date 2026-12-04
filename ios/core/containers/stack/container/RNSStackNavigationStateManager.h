#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackNavigationState.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;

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

@end

NS_ASSUME_NONNULL_END
