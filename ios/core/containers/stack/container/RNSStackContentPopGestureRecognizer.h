#pragma once

#import <UIKit/UIKit.h>

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

/**
 * Pan that pops from anywhere in the content, with the begin rule of UIKit's content swipe: it begins only after the
 * finger has travelled far enough towards the pop and stayed mostly horizontal.
 */
@interface RNSStackContentPopGestureRecognizer : UIPanGestureRecognizer

/**
 * The finger travels rightwards to pop in a left-to-right layout and leftwards in a right-to-left one.
 */
@property (nonatomic) UIUserInterfaceLayoutDirection layoutDirection;

/**
 * Points the finger travelled towards the pop that the translation leaves out: the travel before the recognizer began,
 * minus the last step it starts the translation with. 0 until it begins.
 */
@property (nonatomic, readonly) CGFloat heldBackTravel;

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
