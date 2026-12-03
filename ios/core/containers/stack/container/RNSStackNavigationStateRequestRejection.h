#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackNavigationState.h"

NS_ASSUME_NONNULL_BEGIN

/**
 * The rule a rejected navigation state request broke. Each kind maps to one `RNSStackNavigationStateRejectionReason`.
 */
typedef NS_ENUM(NSInteger, RNSStackNavigationStateRequestRejectionKind) {
  /**
   * The base provenance is neither `RNSStackNavigationStateInitialProvenance` nor the provenance of a committed state.
   * Invalid.
   */
  RNSStackNavigationStateRequestRejectionKindUnknownBaseProvenance = 0,
  /**
   * The requested stack is empty. Invalid.
   */
  RNSStackNavigationStateRequestRejectionKindEmptyStack,
  /**
   * A screen key appears more than once in the requested stack. Invalid.
   */
  RNSStackNavigationStateRequestRejectionKindDuplicateScreenKey,
  /**
   * No screen with a requested key is available to the container. Invalid.
   */
  RNSStackNavigationStateRequestRejectionKindMissingScreen,
  /**
   * The screens that stay in the stack change their relative order. Invalid.
   */
  RNSStackNavigationStateRequestRejectionKindReorderedScreens,
  /**
   * The requested stack equals the current one. Repeated.
   */
  RNSStackNavigationStateRequestRejectionKindRepeated,
  /**
   * The base provenance is older than the last transition of an origin other than JS. Stale.
   */
  RNSStackNavigationStateRequestRejectionKindStale,
};

/**
 * Why the container rejected a navigation state request: the rule it broke and the data that broke it. Only the
 * properties documented for `kind` are meaningful. Instances are immutable; `description` renders them for logs.
 */
@interface RNSStackNavigationStateRequestRejection : NSObject

@property (nonatomic, readonly) RNSStackNavigationStateRequestRejectionKind kind;

/**
 * The reason reported to observers, derived from `kind`.
 */
@property (nonatomic, readonly) RNSStackNavigationStateRejectionReason reason;

/**
 * `DuplicateScreenKey`, `MissingScreen`: the offending key.
 */
@property (nonatomic, copy, readonly, nullable) NSString *screenKey;

/**
 * `ReorderedScreens`: the screens that stay in the stack, in their current order.
 */
@property (nonatomic, copy, readonly, nullable) NSArray<NSString *> *currentOrder;

/**
 * `ReorderedScreens`: the screens that stay in the stack, in their requested order.
 */
@property (nonatomic, copy, readonly, nullable) NSArray<NSString *> *requestedOrder;

/**
 * `UnknownBaseProvenance`, `Stale`: the base provenance of the request.
 */
@property (nonatomic, readonly) int baseProvenance;

/**
 * `UnknownBaseProvenance`: the provenance of the current state.
 */
@property (nonatomic, readonly) int currentProvenance;

/**
 * `Stale`: the provenance of the state created by the last transition of an origin other than JS.
 */
@property (nonatomic, readonly) int lastNonJsTransitionProvenance;

- (instancetype)init NS_UNAVAILABLE;

+ (instancetype)unknownBaseProvenance:(int)baseProvenance currentProvenance:(int)currentProvenance;
+ (instancetype)emptyStack;
+ (instancetype)duplicateScreenKey:(NSString *)screenKey;
+ (instancetype)missingScreen:(NSString *)screenKey;
+ (instancetype)reorderedScreensFrom:(NSArray<NSString *> *)currentOrder to:(NSArray<NSString *> *)requestedOrder;
+ (instancetype)repeated;
+ (instancetype)staleBaseProvenance:(int)baseProvenance
      lastNonJsTransitionProvenance:(int)lastNonJsTransitionProvenance;

@end

NS_ASSUME_NONNULL_END
