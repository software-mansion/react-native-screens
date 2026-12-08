#pragma once

#import "RNSContainer.h"
#import "RNSContainerTransactionSupporting.h"
#import "RNSDefines.h"
#include "RNSStackNavigationBarCoordinator.h"

@class RNSStackContentPopGestureRecognizer;
@class RNSStackEdgePopGestureRecognizer;
@class RNSStackScreenController;
@protocol RNSStackPopGestureObserver;
@protocol RNSViewControllerViewLifecycleEventsObserver;
@protocol RNSViewFrameChangeDelegate;

@interface RNSStackNavigationController : UINavigationController <RNSContainer, RNSContainerTransactionSupporting>

@property (nonatomic, weak, nullable) id<RNSViewFrameChangeDelegate> navigationBarFrameChangeDelegate;

/**
 * Notified when this controller lays out its view.
 */
@property (nonatomic, weak, nullable) id<RNSViewFrameChangeDelegate> viewFrameChangeDelegate;

/**
 * Notified about the lifecycle events of this controller's view.
 */
@property (nonatomic, weak, nullable) id<RNSViewControllerViewLifecycleEventsObserver> viewLifecycleEventsObserver;

@property (nonatomic, weak, nullable) id<RNSStackPopGestureObserver> popGestureObserver;

@property (nonatomic, readonly, nonnull) RNSStackNavigationBarCoordinator *navigationBarCoordinator;

/**
 * Layout direction the stack lays out by: the navigation bar, the system transitions and the back swipe follow it, and
 * it propagates to nested containers. `Unspecified` inherits the direction of the parent view controller.
 */
@property (nonatomic) UITraitEnvironmentLayoutDirection layoutDirection;

- (void)enqueuePushOperation:(nonnull RNSStackScreenController *)screenController;

- (void)enqueuePopOperation:(nonnull RNSStackScreenController *)screenController;

/**
 * Jumps the transition animation the stack plays itself to the end it is heading to before this returns, so the next
 * navigation call applies at once. Does nothing while UIKit plays the transition, while a swipe holds it, or when none
 * runs.
 */
- (void)finishRunningCustomTransition;

#if !TARGET_OS_TV
/**
 * Edge pop recognizer of the screens whose pop the stack plays itself. UIKit's `interactivePopGestureRecognizer` keeps
 * the other screens.
 */
@property (nonatomic, readonly, nonnull) RNSStackEdgePopGestureRecognizer *customTransitionEdgePopGestureRecognizer;

#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
/**
 * Content pop recognizer of the screens whose pop the stack plays itself. UIKit's
 * `interactiveContentPopGestureRecognizer` keeps the other screens.
 */
@property (nonatomic, readonly, nonnull)
    RNSStackContentPopGestureRecognizer *customTransitionContentPopGestureRecognizer API_AVAILABLE(ios(26.0));
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)

/**
 * Pops the top screen with `transition` driving it. Call only from the handler of a pop recognizer in `Began`: the
 * screen then leaves the stack model when the transition commits. From anywhere else the pop is a programmatic one and
 * the screen leaves the model at once, even if `transition` cancels.
 */
- (void)popWithInteractiveTransition:(nonnull id<UIViewControllerInteractiveTransitioning>)transition;

/**
 * Whether a transition runs that UIKit plays itself, not the stack.
 */
- (BOOL)isUIKitTransitionRunning;

/**
 * The screen whose back swipe was released short and is sliding back, or nil. UIKit's `viewControllers` lacks it
 * until the slide-back ends.
 */
- (nullable UIViewController *)screenOfCancelledSwipePop;

/**
 * Whether that slide-back runs and the stack plays it itself.
 */
- (BOOL)isCancelledSwipePopCustom;

/**
 * Whether the pop of the two screens a back swipe would pop now is a transition the stack plays itself.
 */
- (BOOL)isSwipePopCustom;

/**
 * Whether that pop has no animation.
 */
- (BOOL)isSwipePopStatic;

/**
 * Writes every screen's back-button config onto the navigation item of the screen below it, from the stack model.
 */
- (void)applyBackButtonConfigs;
#endif // !TARGET_OS_TV

@end
