#pragma once

#import <UIKit/UIKit.h>
#import "RNSStackPopGestureTravelProviding.h"

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

@class RNSStackNavigationController;

/**
 * Target of the stack's own pop recognizers, edge and content. Pops the top screen when the swipe begins, drives that
 * pop's transition with the finger and settles it on release, one transition per swipe. A pop without animation has
 * nothing to drive, so it happens without animation on a release that would finish, if the screen the swipe began on
 * is still on top.
 */
@interface RNSStackInteractivePopDriver : NSObject

- (instancetype)initWithNavigationController:(RNSStackNavigationController *)navigationController;

- (void)handlePopGesture:(UIGestureRecognizer<RNSStackPopGestureTravelProviding> *)recognizer;

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
