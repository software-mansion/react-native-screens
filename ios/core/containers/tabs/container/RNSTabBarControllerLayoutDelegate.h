#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSTabBarController;

/**
 * Receives tab bar layout updates from `RNSTabBarController`.
 *
 * The controller calls it after a layout pass changes the tab bar height, so the delegate can report the height to JS.
 */
@protocol RNSTabBarControllerLayoutDelegate <NSObject>

- (void)tabBarController:(RNSTabBarController *)tabBarController didChangeTabBarHeight:(CGFloat)tabBarHeight;

@end

NS_ASSUME_NONNULL_END
