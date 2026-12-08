#pragma once

#import <UIKit/UIKit.h>
#import "RNSStackPopGestureTravelProviding.h"

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

@class RNSStackNavigationController;

/**
 * Target of the stack's own pop recognizers, edge and content. Pops the top screen when the swipe begins, drives that
 * pop's transition with the finger and settles it on release. A swipe during the slide-back after a short release
 * continues that transition. A pop without animation happens on release.
 */
@interface RNSStackInteractivePopDriver : NSObject

- (instancetype)initWithNavigationController:(RNSStackNavigationController *)navigationController;

- (void)handlePopGesture:(UIGestureRecognizer<RNSStackPopGestureTravelProviding> *)recognizer;

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
