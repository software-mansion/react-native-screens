#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Plays a transition with one `UIViewPropertyAnimator`; subclasses implement `transitionDuration:` and
 * `propertyAnimatorForTransition:` (`RNSStackTransitionAnimatorSubclass.h`).
 */
@interface RNSStackTransitionAnimator : NSObject <UIViewControllerAnimatedTransitioning>

@end

NS_ASSUME_NONNULL_END
