#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@protocol RNSSheetSourceViewRegistryObserver <NSObject>

- (void)sourceViewRegistryDidChangeSourceViewWithId:(NSString *)sourceViewId;

@end

/**
 * Source views that are in a window, by id, for quick lookup.
 *
 * Source views and observers are held weakly; each still unregisters or removes itself, at the latest in `invalidate`.
 */
@interface RNSSheetSourceViewRegistry : NSObject

@property (class, nonatomic, readonly) RNSSheetSourceViewRegistry *sharedRegistry;

/**
 * Registers `sourceView` under `sourceViewId`, replacing the source view registered under it before.
 */
- (void)registerSourceView:(UIView *)sourceView withId:(NSString *)sourceViewId;

/**
 * Unregisters `sourceView` if it is the one registered under `sourceViewId`.
 */
- (void)unregisterSourceView:(UIView *)sourceView withId:(NSString *)sourceViewId;

- (nullable UIView *)sourceViewWithId:(NSString *)sourceViewId;

/**
 * Register an observer.
 *
 * @returns NO if the observer is already registered or if called during an in-flight emit (modifications during
 * emission are rejected).
 */
- (BOOL)addObserver:(id<RNSSheetSourceViewRegistryObserver>)observer;

/**
 * Unregister an observer.
 *
 * @returns NO if the observer was not registered or if called during an in-flight emit (modifications during
 * emission are rejected).
 */
- (BOOL)removeObserver:(id<RNSSheetSourceViewRegistryObserver>)observer;

@end

NS_ASSUME_NONNULL_END
