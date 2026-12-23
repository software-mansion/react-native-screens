#import "RNSSheetSourceViewRegistry.h"

@implementation RNSSheetSourceViewRegistry {
  NSMapTable<NSString *, UIView *> *_sourceViews;
  NSHashTable<id<RNSSheetSourceViewRegistryObserver>> *_observers;
  BOOL _isEmitting;
}

+ (RNSSheetSourceViewRegistry *)sharedRegistry
{
  static RNSSheetSourceViewRegistry *sharedRegistry;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    sharedRegistry = [RNSSheetSourceViewRegistry new];
  });
  return sharedRegistry;
}

- (instancetype)init
{
  if (self = [super init]) {
    _sourceViews = [NSMapTable strongToWeakObjectsMapTable];
    _observers = [NSHashTable weakObjectsHashTable];
    _isEmitting = NO;
  }
  return self;
}

- (void)registerSourceView:(UIView *)sourceView withId:(NSString *)sourceViewId
{
  [_sourceViews setObject:sourceView forKey:sourceViewId];
  [self emitDidChangeSourceViewWithId:sourceViewId];
}

- (void)unregisterSourceView:(UIView *)sourceView withId:(NSString *)sourceViewId
{
  if ([_sourceViews objectForKey:sourceViewId] != sourceView) {
    return;
  }
  [_sourceViews removeObjectForKey:sourceViewId];
  [self emitDidChangeSourceViewWithId:sourceViewId];
}

- (nullable UIView *)sourceViewWithId:(NSString *)sourceViewId
{
  return [_sourceViews objectForKey:sourceViewId];
}

- (BOOL)addObserver:(id<RNSSheetSourceViewRegistryObserver>)observer
{
  if (_isEmitting || [_observers containsObject:observer]) {
    return NO;
  }
  [_observers addObject:observer];
  return YES;
}

- (BOOL)removeObserver:(id<RNSSheetSourceViewRegistryObserver>)observer
{
  if (_isEmitting || ![_observers containsObject:observer]) {
    return NO;
  }
  [_observers removeObject:observer];
  return YES;
}

- (void)emitDidChangeSourceViewWithId:(NSString *)sourceViewId
{
  _isEmitting = YES;
  for (id<RNSSheetSourceViewRegistryObserver> observer in _observers.allObjects) {
    [observer sourceViewRegistryDidChangeSourceViewWithId:sourceViewId];
  }
  _isEmitting = NO;
}

@end
