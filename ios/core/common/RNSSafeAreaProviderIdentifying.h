#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * @protocol RNSSafeAreaProviderIdentifying
 * @brief Allows a view to give an id to a view below it that cannot carry the id itself, for example a view of UIKit.
 */
@protocol RNSSafeAreaProviderIdentifying

/**
 * @brief Returns the ancestor of `view` that this view gives `providerId` to, nil when there is none.
 *
 * The returned view does not have to conform to `RNSSafeAreaProviding`. Then it provides its `safeAreaInsets`.
 */
- (nullable UIView *)safeAreaProviderWithId:(NSString *)providerId forView:(UIView *)view;

@end

NS_ASSUME_NONNULL_END
