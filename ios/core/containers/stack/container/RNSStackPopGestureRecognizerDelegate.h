#pragma once

#import <UIKit/UIKit.h>

@class RNSStackNavigationController;

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

/**
 * Delegate of a navigation controller's system pop recognizers, in place of UIKit's own. UIKit's delegate refuses
 * every swipe once the navigation controller's delegate implements
 * `navigationController:animationControllerForOperation:fromViewController:toViewController:`, even when it returns
 * nil (observed UIKit behaviour, not documented by Apple). See https://developer.apple.com/forums/thread/116977.
 *
 * It also refuses a swipe while an accepted navigation state request waits to be applied: the request would cancel the
 * swipe anyway, so refusing it avoids a visible start and snap-back.
 */
@interface RNSStackPopGestureRecognizerDelegate : NSObject <UIGestureRecognizerDelegate>

- (instancetype)initWithNavigationController:(RNSStackNavigationController *)navigationController;

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
