#import "RNSStackNavigationStateRequestRejection.h"

@implementation RNSStackNavigationStateRequestRejection

- (instancetype)initWithKind:(RNSStackNavigationStateRequestRejectionKind)kind
                        screenKey:(nullable NSString *)screenKey
                     currentOrder:(nullable NSArray<NSString *> *)currentOrder
                   requestedOrder:(nullable NSArray<NSString *> *)requestedOrder
                   baseProvenance:(int)baseProvenance
                currentProvenance:(int)currentProvenance
    lastNonJsTransitionProvenance:(int)lastNonJsTransitionProvenance
{
  if (self = [super init]) {
    _kind = kind;
    _screenKey = [screenKey copy];
    _currentOrder = [currentOrder copy];
    _requestedOrder = [requestedOrder copy];
    _baseProvenance = baseProvenance;
    _currentProvenance = currentProvenance;
    _lastNonJsTransitionProvenance = lastNonJsTransitionProvenance;
  }
  return self;
}

+ (instancetype)rejectionOfKind:(RNSStackNavigationStateRequestRejectionKind)kind
{
  return [[self alloc] initWithKind:kind
                          screenKey:nil
                       currentOrder:nil
                     requestedOrder:nil
                     baseProvenance:RNSStackNavigationStateInitialProvenance
                  currentProvenance:RNSStackNavigationStateInitialProvenance
      lastNonJsTransitionProvenance:RNSStackNavigationStateInitialProvenance];
}

+ (instancetype)unknownBaseProvenance:(int)baseProvenance currentProvenance:(int)currentProvenance
{
  return [[self alloc] initWithKind:RNSStackNavigationStateRequestRejectionKindUnknownBaseProvenance
                          screenKey:nil
                       currentOrder:nil
                     requestedOrder:nil
                     baseProvenance:baseProvenance
                  currentProvenance:currentProvenance
      lastNonJsTransitionProvenance:RNSStackNavigationStateInitialProvenance];
}

+ (instancetype)emptyStack
{
  return [self rejectionOfKind:RNSStackNavigationStateRequestRejectionKindEmptyStack];
}

+ (instancetype)duplicateScreenKey:(NSString *)screenKey
{
  return [[self alloc] initWithKind:RNSStackNavigationStateRequestRejectionKindDuplicateScreenKey
                          screenKey:screenKey
                       currentOrder:nil
                     requestedOrder:nil
                     baseProvenance:RNSStackNavigationStateInitialProvenance
                  currentProvenance:RNSStackNavigationStateInitialProvenance
      lastNonJsTransitionProvenance:RNSStackNavigationStateInitialProvenance];
}

+ (instancetype)missingScreen:(NSString *)screenKey
{
  return [[self alloc] initWithKind:RNSStackNavigationStateRequestRejectionKindMissingScreen
                          screenKey:screenKey
                       currentOrder:nil
                     requestedOrder:nil
                     baseProvenance:RNSStackNavigationStateInitialProvenance
                  currentProvenance:RNSStackNavigationStateInitialProvenance
      lastNonJsTransitionProvenance:RNSStackNavigationStateInitialProvenance];
}

+ (instancetype)reorderedScreensFrom:(NSArray<NSString *> *)currentOrder to:(NSArray<NSString *> *)requestedOrder
{
  return [[self alloc] initWithKind:RNSStackNavigationStateRequestRejectionKindReorderedScreens
                          screenKey:nil
                       currentOrder:currentOrder
                     requestedOrder:requestedOrder
                     baseProvenance:RNSStackNavigationStateInitialProvenance
                  currentProvenance:RNSStackNavigationStateInitialProvenance
      lastNonJsTransitionProvenance:RNSStackNavigationStateInitialProvenance];
}

+ (instancetype)repeated
{
  return [self rejectionOfKind:RNSStackNavigationStateRequestRejectionKindRepeated];
}

+ (instancetype)staleBaseProvenance:(int)baseProvenance lastNonJsTransitionProvenance:(int)lastNonJsTransitionProvenance
{
  return [[self alloc] initWithKind:RNSStackNavigationStateRequestRejectionKindStale
                          screenKey:nil
                       currentOrder:nil
                     requestedOrder:nil
                     baseProvenance:baseProvenance
                  currentProvenance:RNSStackNavigationStateInitialProvenance
      lastNonJsTransitionProvenance:lastNonJsTransitionProvenance];
}

- (RNSStackNavigationStateRejectionReason)reason
{
  switch (_kind) {
    case RNSStackNavigationStateRequestRejectionKindUnknownBaseProvenance:
    case RNSStackNavigationStateRequestRejectionKindEmptyStack:
    case RNSStackNavigationStateRequestRejectionKindDuplicateScreenKey:
    case RNSStackNavigationStateRequestRejectionKindMissingScreen:
    case RNSStackNavigationStateRequestRejectionKindReorderedScreens:
      return RNSStackNavigationStateRejectionReasonInvalid;
    case RNSStackNavigationStateRequestRejectionKindRepeated:
      return RNSStackNavigationStateRejectionReasonRepeated;
    case RNSStackNavigationStateRequestRejectionKindStale:
      return RNSStackNavigationStateRejectionReasonStale;
  }
}

- (NSString *)description
{
  switch (_kind) {
    case RNSStackNavigationStateRequestRejectionKindUnknownBaseProvenance:
      return [NSString stringWithFormat:@"UnknownBaseProvenance(baseProvenance: %d, currentProvenance: %d)",
                                        _baseProvenance,
                                        _currentProvenance];
    case RNSStackNavigationStateRequestRejectionKindEmptyStack:
      return @"EmptyStack";
    case RNSStackNavigationStateRequestRejectionKindDuplicateScreenKey:
      return [NSString stringWithFormat:@"DuplicateScreenKey(screenKey: %@)", _screenKey];
    case RNSStackNavigationStateRequestRejectionKindMissingScreen:
      return [NSString stringWithFormat:@"MissingScreen(screenKey: %@)", _screenKey];
    case RNSStackNavigationStateRequestRejectionKindReorderedScreens:
      return [NSString stringWithFormat:@"ReorderedScreens(currentOrder: [%@], requestedOrder: [%@])",
                                        [_currentOrder componentsJoinedByString:@", "],
                                        [_requestedOrder componentsJoinedByString:@", "]];
    case RNSStackNavigationStateRequestRejectionKindRepeated:
      return @"Repeated";
    case RNSStackNavigationStateRequestRejectionKindStale:
      return [NSString stringWithFormat:@"Stale(baseProvenance: %d, lastNonJsTransitionProvenance: %d)",
                                        _baseProvenance,
                                        _lastNonJsTransitionProvenance];
  }
}

@end
