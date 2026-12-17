#pragma once

#import <UIKit/UIKit.h>
#import "RNSOrientationProviding.h"

NS_ASSUME_NONNULL_BEGIN

@protocol RNSSafeAreaProviderControllerDelegate;

/**
 * The view controller of a safe area provider. Its view holds the provider's content.
 *
 * It has no orientation of its own and answers with the orientation of its last child.
 */
@interface RNSSafeAreaProviderController : UIViewController <RNSOrientationProviding>

@property (nonatomic, weak, nullable) id<RNSSafeAreaProviderControllerDelegate> delegate;

@end

@protocol RNSSafeAreaProviderControllerDelegate <NSObject>

- (void)safeAreaProviderControllerViewSafeAreaInsetsDidChange:(RNSSafeAreaProviderController *)controller;

@end

NS_ASSUME_NONNULL_END
