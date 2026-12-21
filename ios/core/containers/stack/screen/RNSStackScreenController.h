#pragma once

#import <UIKit/UIKit.h>
#import "RNSContainerItem.h"
#import "RNSStackAnimationTransitionKind.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationEasing;
@class RNSStackController;
@class RNSStackScreenHeaderCoordinator;
@protocol RNSStackAnimationConfig;
@protocol RNSStackContainerItemConfigProviding;
@protocol RNSStackScreenControllerDelegate;

@interface RNSStackScreenController : UIViewController <RNSContainerItem>

@property (nonatomic, strong, readonly, nonnull) RNSStackScreenHeaderCoordinator *headerCoordinator;

@property (nonatomic, weak, nullable) id<RNSStackScreenControllerDelegate> delegate;
@property (nonatomic, weak, nullable) id<RNSStackContainerItemConfigProviding> configProvider;

@end

/**
 * Receives the lifecycle of a stack screen from its controller.
 */
@protocol RNSStackScreenControllerDelegate <NSObject>

- (void)viewControllerViewWillAppear:(RNSStackScreenController *)controller;
- (void)viewControllerViewDidAppear:(RNSStackScreenController *)controller;
- (void)viewControllerViewWillDisappear:(RNSStackScreenController *)controller;
- (void)viewControllerViewDidDisappear:(RNSStackScreenController *)controller;

/**
 * Called when the controller has been removed from its navigation controller, after the pop transition completed.
 * The removal may have been requested by the owner of the screen or made by UIKit (e.g. the back gesture); the
 * delegate tells them apart.
 */
- (void)stackScreenControllerDidLeaveStack:(RNSStackScreenController *)controller;

@end

/**
 * What the view of a stack screen provides to its `RNSStackScreenController`.
 */
@protocol RNSStackContainerItemConfigProviding <NSObject>

@property (nonatomic, readonly, nullable) NSString *screenKey;

@property (nonatomic, readonly, nonnull) id<RNSStackAnimationConfig> animation;

/**
 * nil follows `animation`.
 */
@property (nonatomic, readonly, nullable) id<RNSStackAnimationConfig> backGestureAnimation;

@property (nonatomic, readonly, nullable) RNSStackAnimationEasing *backGestureEasing;

/**
 * The transition a replace plays when this screen is the one replacing the top: its own push transition, or the
 * pop transition of the screen it replaces.
 */
@property (nonatomic, readonly) RNSStackAnimationTransitionKind replaceAnimation;

@property (nonatomic, readonly) BOOL backGestureEnabled;

@property (nonatomic, readonly) BOOL fullScreenBackGestureEnabled;

/**
 * Content scroll view registered within the screen, or nil if none has been registered.
 */
- (nullable UIScrollView *)cachedContentScrollView;

@end

NS_ASSUME_NONNULL_END
