#pragma once

#import <UIKit/UIKit.h>
#import "RNSStackTransitionAnimator.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSStackAnimationTransitionTimeline;

/**
 * UIKit asks it for the animation of every animated push and pop, except a pop started by UIKit's own swipe, which
 * UIKit does not document.
 */
@interface RNSStackNavigationControllerDelegate
    : NSObject <UINavigationControllerDelegate, RNSStackTransitionAnimatorDelegate>

/**
 * The animator of the transition in flight when the stack plays its own; nil when UIKit plays the transition or
 * none is in flight.
 */
@property (nonatomic, strong, readonly, nullable) RNSStackTransitionAnimator *transitionAnimator;

#if !TARGET_OS_TV
/**
 * The transition the next pop call drives; set only around that call.
 */
@property (nonatomic, strong, nullable) id<UIViewControllerInteractiveTransitioning> interactivePopTransition;
#endif // !TARGET_OS_TV

/**
 * The timeline the stack plays for this push or pop; nil when UIKit plays its own transition.
 */
- (nullable RNSStackAnimationTransitionTimeline *)transitionTimelineForOperation:
                                                      (UINavigationControllerOperation)operation
                                                              fromViewController:(UIViewController *)fromVC
                                                                toViewController:(UIViewController *)toVC;

@end

NS_ASSUME_NONNULL_END
