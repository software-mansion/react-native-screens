#import "RNSStackNavigationStateManager.h"
#import "RNSAssert.h"
#import "RNSLog.h"
#import "RNSStackScreenController.h"

@implementation RNSStackNavigationStateRequestEvaluation

- (instancetype)initWithRejection:(nullable RNSStackNavigationStateRequestRejection *)rejection
                      targetStack:(nullable NSArray<RNSStackScreenController *> *)targetStack
{
  if (self = [super init]) {
    _rejection = rejection;
    _targetStack = targetStack;
  }
  return self;
}

+ (instancetype)acceptedWithTargetStack:(NSArray<RNSStackScreenController *> *)targetStack
{
  return [[self alloc] initWithRejection:nil targetStack:targetStack];
}

+ (instancetype)rejectedWith:(RNSStackNavigationStateRequestRejection *)rejection
{
  return [[self alloc] initWithRejection:rejection targetStack:nil];
}

- (BOOL)isAccepted
{
  return _rejection == nil;
}

@end

@implementation RNSStackNavigationStateRequestCommitResult

- (instancetype)initWithRejection:(nullable RNSStackNavigationStateRequestRejection *)rejection
                    updateContext:(nullable RNSStackNavigationStateUpdateContext *)updateContext
{
  if (self = [super init]) {
    _rejection = rejection;
    _updateContext = updateContext;
  }
  return self;
}

+ (instancetype)acceptedWithUpdateContext:(RNSStackNavigationStateUpdateContext *)updateContext
{
  return [[self alloc] initWithRejection:nil updateContext:updateContext];
}

+ (instancetype)rejectedWith:(RNSStackNavigationStateRequestRejection *)rejection
{
  return [[self alloc] initWithRejection:rejection updateContext:nil];
}

- (BOOL)isAccepted
{
  return _rejection == nil;
}

@end

@implementation RNSStackNavigationStateManager {
  /// The items the container may put in the stack, whether they are in the stack or not.
  NSMutableSet<RNSStackScreenController *> *_Nonnull _items;
  /// The retiring items, in the order they left the stack.
  NSMutableArray<RNSStackScreenController *> *_Nonnull _retiringItems;
  /// The screen key each retiring item had in the stack. Its view, and so its key, may be gone before it's released.
  NSMapTable<RNSStackScreenController *, NSString *> *_Nonnull _retiringItemKeys;
  /// Staleness doesn't need the whole history of transitions, only the current *series*: the longest run of the latest
  /// transitions that share one origin. `_seriesOrigin` is that origin, and `_seriesStartProvenance` the provenance of
  /// the state the series started from, i.e. the one created by the last transition of another origin, or
  /// `RNSStackNavigationStateInitialProvenance` if there has been none. Meaningless before the first commit.
  RNSStackActionOrigin _seriesOrigin;
  int _seriesStartProvenance;
}

- (instancetype)init
{
  if (self = [super init]) {
    _items = [NSMutableSet set];
    _retiringItems = [NSMutableArray array];
    _retiringItemKeys = [NSMapTable strongToStrongObjectsMapTable];
    _stack = @[];
    _navigationState = nil;
    _seriesOrigin = RNSStackActionOriginProgrammaticJs;
    _seriesStartProvenance = RNSStackNavigationStateInitialProvenance;
  }
  return self;
}

#pragma mark - Items

- (BOOL)addItem:(RNSStackScreenController *)item
{
  if ([_items containsObject:item]) {
    return NO;
  }
  [_items addObject:item];
  return YES;
}

- (BOOL)removeItem:(RNSStackScreenController *)item
{
  if (![_items containsObject:item]) {
    return NO;
  }
  [_items removeObject:item];
  return YES;
}

- (void)removeAllItems
{
  [_items removeAllObjects];
}

- (nullable RNSStackScreenController *)findItemWithScreenKey:(NSString *)screenKey
{
  for (RNSStackScreenController *item in _items) {
    if ([item.configProvider.screenKey isEqualToString:screenKey]) {
      return item;
    }
  }
  return nil;
}

#pragma mark - Retiring items

- (NSArray<RNSStackScreenController *> *)retiringItems
{
  return [_retiringItems copy];
}

- (NSArray<NSString *> *)releaseItems:(NSArray<RNSStackScreenController *> *)items
{
  NSSet<RNSStackScreenController *> *itemsToRelease = [NSSet setWithArray:items];
  NSMutableArray<NSString *> *releasedKeys = [NSMutableArray array];
  NSMutableIndexSet *releasedIndexes = [NSMutableIndexSet indexSet];
  [_retiringItems enumerateObjectsUsingBlock:^(RNSStackScreenController *item, NSUInteger index, BOOL *stop) {
    if ([itemsToRelease containsObject:item]) {
      [releasedKeys addObject:[_retiringItemKeys objectForKey:item]];
      [releasedIndexes addIndex:index];
      [_retiringItemKeys removeObjectForKey:item];
    }
  }];
  [_retiringItems removeObjectsAtIndexes:releasedIndexes];
  return releasedKeys;
}

- (BOOL)isScreenKeyRetiring:(NSString *)screenKey
{
  for (RNSStackScreenController *item in _retiringItems) {
    if ([[_retiringItemKeys objectForKey:item] isEqualToString:screenKey]) {
      return YES;
    }
  }
  return NO;
}

/**
 * The screens of the previous stack that are not in `stack` become retiring. A request can't put a retiring screen
 * back in the stack, so no screen in `stack` is retiring.
 */
- (void)retireScreensLeavingFor:(NSArray<RNSStackScreenController *> *)stack
{
  NSSet<RNSStackScreenController *> *nextStack = [NSSet setWithArray:stack];
  NSArray<NSString *> *previousKeys = _navigationState.stack;
  [_stack enumerateObjectsUsingBlock:^(RNSStackScreenController *item, NSUInteger index, BOOL *stop) {
    if (![nextStack containsObject:item]) {
      [_retiringItems addObject:item];
      [_retiringItemKeys setObject:previousKeys[index] forKey:item];
    }
  }];
  RNSAssert(![self isAnyItemRetiringIn:stack], @"[RNScreens] A retiring screen MUST NOT return to the stack");
}

- (BOOL)isAnyItemRetiringIn:(NSArray<RNSStackScreenController *> *)stack
{
  for (RNSStackScreenController *item in stack) {
    if ([_retiringItemKeys objectForKey:item] != nil) {
      return YES;
    }
  }
  return NO;
}

#pragma mark - State

- (RNSStackNavigationStateUpdateContext *)commitStack:(NSArray<RNSStackScreenController *> *)stack
                                           withOrigin:(RNSStackActionOrigin)origin
{
  RNSAssert(stack.count > 0, @"[RNScreens] Attempt to commit an empty stack");

  int previousProvenance =
      _navigationState != nil ? _navigationState.provenance : RNSStackNavigationStateInitialProvenance;
  if (_navigationState == nil || origin != _seriesOrigin) {
    _seriesOrigin = origin;
    _seriesStartProvenance = previousProvenance;
  }

  [self retireScreensLeavingFor:stack];
  _stack = stack;
  _navigationState = [RNSStackNavigationState stateWithStack:[self screenKeysOfStack:stack]
                                                  provenance:previousProvenance + 1];

  [self dumpState];

  return [[RNSStackNavigationStateUpdateContext alloc] initWithNavState:_navigationState actionOrigin:origin];
}

- (BOOL)isBaseProvenance:(int)baseProvenance staleForOrigin:(RNSStackActionOrigin)origin
{
  return _navigationState != nil && baseProvenance < [self invalidatingProvenanceForOrigin:origin];
}

/**
 * @returns the provenance of the latest state created by a transition of an origin other than `origin`, or
 * `RNSStackNavigationStateInitialProvenance` if there is none. A request of `origin` is stale iff its base is older.
 *
 * If `origin` started the current series, every transition after the series start is its own, and the last foreign
 * one created the state the series started from. Otherwise the last transition is foreign and created the current
 * state.
 */
- (int)invalidatingProvenanceForOrigin:(RNSStackActionOrigin)origin
{
  if (_navigationState == nil) {
    return RNSStackNavigationStateInitialProvenance;
  }
  return origin == _seriesOrigin ? _seriesStartProvenance : _navigationState.provenance;
}

- (RNSStackNavigationStateRequestCommitResult *)commitRequest:(RNSStackNavigationStateUpdateRequest *)request
                                       rejectingStaleRequests:(BOOL)rejectStale
{
  RNSStackNavigationStateRequestEvaluation *evaluation = [self evaluateRequest:request
                                                        rejectingStaleRequests:rejectStale];
  if (!evaluation.isAccepted) {
    return [RNSStackNavigationStateRequestCommitResult rejectedWith:evaluation.rejection];
  }
  RNSStackNavigationStateUpdateContext *context = [self commitStack:evaluation.targetStack
                                                         withOrigin:request.actionOrigin];
  return [RNSStackNavigationStateRequestCommitResult acceptedWithUpdateContext:context];
}

- (RNSStackNavigationStateRequestEvaluation *)evaluateRequest:(RNSStackNavigationStateUpdateRequest *)request
                                       rejectingStaleRequests:(BOOL)rejectStale
{
  NSArray<RNSStackScreenController *> *targetStack = nil;
  RNSStackNavigationStateRequestRejection *rejection = [self validateRequest:request targetStack:&targetStack];
  if (rejection != nil) {
    return [RNSStackNavigationStateRequestEvaluation rejectedWith:rejection];
  }

  if (_navigationState != nil && [_navigationState.stack isEqualToArray:request.stack]) {
    return [RNSStackNavigationStateRequestEvaluation rejectedWith:[RNSStackNavigationStateRequestRejection repeated]];
  }

  if (rejectStale && [self isBaseProvenance:request.baseProvenance staleForOrigin:request.actionOrigin]) {
    return [RNSStackNavigationStateRequestEvaluation
        rejectedWith:[RNSStackNavigationStateRequestRejection
                            staleBaseProvenance:request.baseProvenance
                         invalidatingProvenance:[self invalidatingProvenanceForOrigin:request.actionOrigin]]];
  }

  return [RNSStackNavigationStateRequestEvaluation acceptedWithTargetStack:targetStack];
}

/**
 * @returns the first rule the request breaks, as an invalid-request rejection, or nil if it is valid. For a valid
 * request, `targetStack` is set to the resolved screens of the requested stack.
 */
- (nullable RNSStackNavigationStateRequestRejection *)
    validateRequest:(RNSStackNavigationStateUpdateRequest *)request
        targetStack:(NSArray<RNSStackScreenController *> *_Nullable *_Nonnull)targetStack
{
  int baseProvenance = request.baseProvenance;
  if (_navigationState != nil && baseProvenance != RNSStackNavigationStateInitialProvenance &&
      (baseProvenance < 0 || baseProvenance > _navigationState.provenance)) {
    return [RNSStackNavigationStateRequestRejection unknownBaseProvenance:baseProvenance
                                                        currentProvenance:_navigationState.provenance];
  }

  NSArray<NSString *> *requestedKeys = request.stack;
  if (requestedKeys.count == 0) {
    return [RNSStackNavigationStateRequestRejection emptyStack];
  }

  NSMutableSet<NSString *> *seenKeys = [NSMutableSet setWithCapacity:requestedKeys.count];
  NSMutableArray<RNSStackScreenController *> *resolvedStack = [NSMutableArray arrayWithCapacity:requestedKeys.count];
  for (NSString *screenKey in requestedKeys) {
    if ([seenKeys containsObject:screenKey]) {
      return [RNSStackNavigationStateRequestRejection duplicateScreenKey:screenKey];
    }
    [seenKeys addObject:screenKey];

    RNSStackScreenController *screenController = [self findItemWithScreenKey:screenKey];
    if (screenController == nil) {
      return [RNSStackNavigationStateRequestRejection missingScreen:screenKey];
    }
    if ([self isScreenKeyRetiring:screenKey]) {
      return [RNSStackNavigationStateRequestRejection retiringScreen:screenKey];
    }
    [resolvedStack addObject:screenController];
  }

  if (_navigationState != nil) {
    RNSStackNavigationStateRequestRejection *reorder = [self reorderOfStayingScreens:requestedKeys];
    if (reorder != nil) {
      return reorder;
    }
  }

  *targetStack = resolvedStack;
  return nil;
}

/**
 * @returns a `ReorderedScreens` rejection if the screens that stay in the stack appear in `requestedKeys` in a
 * different relative order than in the current state, nil otherwise.
 */
- (nullable RNSStackNavigationStateRequestRejection *)reorderOfStayingScreens:(NSArray<NSString *> *)requestedKeys
{
  NSArray<NSString *> *currentKeys = _navigationState.stack;
  NSSet<NSString *> *currentKeySet = [NSSet setWithArray:currentKeys];
  NSSet<NSString *> *requestedKeySet = [NSSet setWithArray:requestedKeys];

  NSMutableArray<NSString *> *stayingInCurrentOrder = [NSMutableArray array];
  for (NSString *screenKey in currentKeys) {
    if ([requestedKeySet containsObject:screenKey]) {
      [stayingInCurrentOrder addObject:screenKey];
    }
  }

  NSMutableArray<NSString *> *stayingInRequestedOrder = [NSMutableArray array];
  for (NSString *screenKey in requestedKeys) {
    if ([currentKeySet containsObject:screenKey]) {
      [stayingInRequestedOrder addObject:screenKey];
    }
  }

  if ([stayingInCurrentOrder isEqualToArray:stayingInRequestedOrder]) {
    return nil;
  }
  return [RNSStackNavigationStateRequestRejection reorderedScreensFrom:stayingInCurrentOrder
                                                                    to:stayingInRequestedOrder];
}

- (NSArray<NSString *> *)screenKeysOfStack:(NSArray<RNSStackScreenController *> *)stack
{
  NSMutableArray<NSString *> *screenKeys = [NSMutableArray arrayWithCapacity:stack.count];
  for (RNSStackScreenController *screenController in stack) {
    NSString *screenKey = screenController.configProvider.screenKey;
    RNSAssert(screenKey != nil, @"[RNScreens] Screen in the stack MUST have a screenKey");
    [screenKeys addObject:screenKey != nil ? screenKey : @""];
  }
  return screenKeys;
}

#pragma mark - Debug

- (void)dumpState
{
#ifdef RNS_DEBUG_LOGGING
  RNSLogD(@"[RNScreens] Stack navigation state BEGIN, provenance: %d", _navigationState.provenance);
  for (RNSStackScreenController *screenController in _stack) {
    RNSLogD(@"[RNScreens] %@", screenController.configProvider.screenKey);
  }
  RNSLogD(@"[RNScreens] Stack navigation state END");
#endif // RNS_DEBUG_LOGGING
}

@end
