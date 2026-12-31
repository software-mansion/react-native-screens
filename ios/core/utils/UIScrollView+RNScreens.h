#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@interface UIScrollView (RNScreens)
/**
 * Scrolls to top taking into account adjustedContentInset. If the navigation bar collapsed its large title
 * or search bar on scroll, scrolls far enough to show them again, like the status bar tap does.
 * Returns true if scroll was necessary, false if ScrollView was already at the top.
 */
- (BOOL)rnscreens_scrollToTop;

@end

NS_ASSUME_NONNULL_END
