#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * The `UINavigationControllerDelegate` of `RNSStackNavigationController`. The stack owns it, so that the transitions
 * UIKit runs can be configured from the stack's own model.
 *
 * UIKit asks it for the animation of every animated push and pop, except a pop started by a swipe (observed UIKit
 * behaviour, not documented by Apple). It tells the stack when UIKit has shown a view controller, so the stack can
 * release the screens whose exit transition has ended.
 */
@interface RNSStackNavigationControllerDelegate : NSObject <UINavigationControllerDelegate>
@end

NS_ASSUME_NONNULL_END
