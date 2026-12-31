#import "UIScrollView+RNScreens.h"

@implementation UIScrollView (RNScreens)

- (BOOL)rnscreens_scrollToTop
{
  const CGFloat topOffsetY = -(self.adjustedContentInset.top + [self rnscreens_collapsedNavigationBarHeight]);

  if (self.contentOffset.y != topOffsetY) {
    [self setContentOffset:CGPointMake(0, topOffsetY) animated:YES];
    return YES;
  }

  return NO;
}

/**
 * Returns how much taller the navigation bar gets once the large title and the search bar that it collapsed on scroll
 * are visible again.
 *
 * `adjustedContentInset.top` ends at the bottom edge of the bar as it is now, so while the bar is collapsed it does not
 * include this height. `sizeThatFits:` returns the expanded height also when the bar is collapsed.
 */
- (CGFloat)rnscreens_collapsedNavigationBarHeight
{
  // The inset does not follow the bar when the scroll view opts out of the adjustment or is laid out below the bar.
  if (self.adjustedContentInset.top <= self.contentInset.top) {
    return 0;
  }

  UINavigationController *navigationController = [self rnscreens_findNearestNavigationController];
  if (navigationController == nil || navigationController.isNavigationBarHidden) {
    return 0;
  }

  UINavigationBar *navigationBar = navigationController.navigationBar;
  const CGSize currentSize = navigationBar.bounds.size;
  return MAX(0, [navigationBar sizeThatFits:currentSize].height - currentSize.height);
}

- (nullable UINavigationController *)rnscreens_findNearestNavigationController
{
  UIResponder *responder = self.nextResponder;
  while (responder != nil && ![responder isKindOfClass:UINavigationController.class]) {
    responder = responder.nextResponder;
  }
  return static_cast<UINavigationController *>(responder);
}

@end
