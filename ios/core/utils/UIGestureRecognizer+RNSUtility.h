#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface UIGestureRecognizer (RNSUtility)

/**
 * Cancels the gesture the recognizer is recognizing, if it is enabled, by disabling and re-enabling it. The recognizer
 * moves to `UIGestureRecognizerStateCancelled` and doesn't restart until the touches that started it end.
 */
- (void)rnscreens_cancelRecognition;

@end

NS_ASSUME_NONNULL_END
