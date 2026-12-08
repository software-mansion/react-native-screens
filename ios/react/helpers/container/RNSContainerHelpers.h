#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface RNSContainerHelpers : NSObject

+ (BOOL)addChildViewController:(nullable UIViewController *)childViewController
      toViewControllerManaging:(nullable UIView *)startingView
             withContainerView:(nullable UIView *)containerView;

/// The closest view controller managing `view`, found via `reactViewController`
/// up the `reactSuperview` chain.
+ (nullable UIViewController *)findParentViewControllerCandidateFromView:(nullable UIView *)view;

@end

NS_ASSUME_NONNULL_END
