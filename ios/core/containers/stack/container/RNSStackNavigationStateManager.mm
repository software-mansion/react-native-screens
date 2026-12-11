#import "RNSStackNavigationStateManager.h"
#import "RNSAssert.h"
#import "RNSLog.h"
#import "RNSStackScreenController.h"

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
