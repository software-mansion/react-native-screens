#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * Provides the configuration of the tab bar and of the whole tab bar controller (e.g. tint color, layout direction)
 * to `RNSTabBarController`.
 */
@protocol RNSTabBarControllerAppearanceProvider <NSObject>

@property (nonatomic, readonly, nullable) UIColor *tabBarTintColor;
@property (nonatomic, readonly) UITraitEnvironmentLayoutDirection layoutDirection;

/**
 * Whether the owner of the tab bar controller wants the tab bar hidden (`tabBarHidden` prop of `TabsHost`).
 * Stacks nested in a tab read it, so that showing the tab bar again after a screen that hid it
 * keeps it hidden while the owner asks for that.
 */
@property (nonatomic, readonly) BOOL tabBarHidden;

@end

NS_ASSUME_NONNULL_END
