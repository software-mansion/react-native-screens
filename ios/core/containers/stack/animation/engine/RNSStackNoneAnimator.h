#pragma once

#import "RNSStackTransitionAnimator.h"

NS_ASSUME_NONNULL_BEGIN

/**
 * Plays a static transition that UIKit starts itself, such as a back button pop: the incoming screen replaces the
 * outgoing one at once.
 */
@interface RNSStackNoneAnimator : RNSStackTransitionAnimator

@end

NS_ASSUME_NONNULL_END
