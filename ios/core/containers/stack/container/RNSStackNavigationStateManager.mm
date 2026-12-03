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

@implementation RNSStackNavigationStateManager {
  /// Provenance of the state created by the last transition of an origin other than JS, or
  /// `RNSStackNavigationStateInitialProvenance` if there has been none.
  int _lastNonJsTransitionProvenance;
}

- (instancetype)init
{
  if (self = [super init]) {
    _stack = @[];
    _navigationState = nil;
    _lastNonJsTransitionProvenance = RNSStackNavigationStateInitialProvenance;
  }
  return self;
}

- (RNSStackNavigationStateUpdateContext *)commitStack:(NSArray<RNSStackScreenController *> *)stack
                                           withOrigin:(RNSStackActionOrigin)origin
{
  RNSAssert(stack.count > 0, @"[RNScreens] Attempt to commit an empty stack");
  RNSAssert([NSSet setWithArray:stack].count == stack.count, @"[RNScreens] Attempt to commit a stack with duplicates");

  int provenance = _navigationState != nil ? _navigationState.provenance + 1 : 0;

  _stack = stack;
  _navigationState = [RNSStackNavigationState stateWithStack:[self screenKeysOfStack:stack] provenance:provenance];
  if (origin != RNSStackActionOriginProgrammaticJs) {
    _lastNonJsTransitionProvenance = provenance;
  }

  [self dumpState];

  return [[RNSStackNavigationStateUpdateContext alloc] initWithNavState:_navigationState actionOrigin:origin];
}

- (BOOL)isJsRequestBaseProvenanceStale:(int)baseProvenance
{
  return baseProvenance < _lastNonJsTransitionProvenance;
}

- (RNSStackNavigationStateRequestEvaluation *)evaluateRequest:(RNSStackNavigationStateUpdateRequest *)request
                                         resolvingScreensWith:(RNSStackScreenControllerLookup)lookup
                                       rejectingStaleRequests:(BOOL)rejectStale
{
  NSArray<RNSStackScreenController *> *targetStack = nil;
  RNSStackNavigationStateRequestRejection *rejection = [self validateRequest:request
                                                        resolvingScreensWith:lookup
                                                                 targetStack:&targetStack];
  if (rejection != nil) {
    return [RNSStackNavigationStateRequestEvaluation rejectedWith:rejection];
  }

  if (_navigationState != nil && [_navigationState.stack isEqualToArray:request.stack]) {
    return [RNSStackNavigationStateRequestEvaluation rejectedWith:[RNSStackNavigationStateRequestRejection repeated]];
  }

  if (rejectStale && _navigationState != nil && [self isJsRequestBaseProvenanceStale:request.baseProvenance]) {
    return [RNSStackNavigationStateRequestEvaluation
        rejectedWith:[RNSStackNavigationStateRequestRejection staleBaseProvenance:request.baseProvenance
                                                    lastNonJsTransitionProvenance:_lastNonJsTransitionProvenance]];
  }

  return [RNSStackNavigationStateRequestEvaluation acceptedWithTargetStack:targetStack];
}

/**
 * @returns the first rule the request breaks, as an invalid-request rejection, or nil if it is valid. For a valid
 * request, `targetStack` is set to the resolved screens of the requested stack.
 */
- (nullable RNSStackNavigationStateRequestRejection *)
         validateRequest:(RNSStackNavigationStateUpdateRequest *)request
    resolvingScreensWith:(RNSStackScreenControllerLookup)lookup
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

    RNSStackScreenController *screenController = lookup(screenKey);
    if (screenController == nil) {
      return [RNSStackNavigationStateRequestRejection missingScreen:screenKey];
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
