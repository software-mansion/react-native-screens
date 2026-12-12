#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface UIViewController (RNScreens)

/**
 * Follows the last child from this view controller. If that child's exact class is `UIViewController`,
 * the search follows its last child in turn. The search ends at a subclass or when there is no last child.
 *
 * Stopping at a subclass keeps the lookup the same for hierarchies with only screens controllers.
 *
 * @returns the first `UIViewController` subclass on this path, or `nil` if the path ends without one
 */
- (nullable UIViewController *)rnscreens_findLastChildViewControllerThroughPlainControllers;

@end

NS_ASSUME_NONNULL_END
