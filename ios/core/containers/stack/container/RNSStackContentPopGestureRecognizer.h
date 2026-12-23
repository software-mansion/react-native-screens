#pragma once

#import <UIKit/UIKit.h>
#import "RNSStackPopGestureTravelProviding.h"

#if !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

/**
 * Pan that pops from anywhere in the content, with the begin rule of UIKit's content swipe: it begins only after the
 * finger has travelled far enough towards the pop and stayed mostly horizontal. The pop direction follows the view's
 * `semanticContentAttribute`.
 */
@interface RNSStackContentPopGestureRecognizer : UIPanGestureRecognizer <RNSStackPopGestureTravelProviding>

@end

NS_ASSUME_NONNULL_END

#endif // !TARGET_OS_TV
