#pragma once

#import <UIKit/UIKit.h>

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

/**
 * Travel of a pop swipe, as the interactive pop driver reads it. Values are along the pop direction of the recognizer's
 * view: positive is towards the pop.
 */
@protocol RNSStackPopGestureTravelProviding <NSObject>

/**
 * Points the screen follows.
 */
@property (nonatomic, readonly) CGFloat translationTowardsPop;

/**
 * Points the finger has travelled since it touched down. More than the translation when the recognizer holds back its
 * begin. Decides a slow release.
 */
@property (nonatomic, readonly) CGFloat travelTowardsPop;

/**
 * Points per second.
 */
@property (nonatomic, readonly) CGFloat velocityTowardsPop;

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
