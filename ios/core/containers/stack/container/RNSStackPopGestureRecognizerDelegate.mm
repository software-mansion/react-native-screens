#import "RNSStackPopGestureRecognizerDelegate.h"
#import "RNSStackNavigationController.h"

#if !TARGET_OS_TV

static BOOL RNSPanWaitsForEdgeSwipe(UIGestureRecognizer *otherGestureRecognizer, UIView *containerView);

@implementation RNSStackPopGestureRecognizerDelegate {
  __weak RNSStackNavigationController *_navigationController;
}

- (instancetype)initWithNavigationController:(RNSStackNavigationController *)navigationController
{
  if (self = [super init]) {
    _navigationController = navigationController;
  }
  return self;
}

- (BOOL)gestureRecognizerShouldBegin:(UIGestureRecognizer *)gestureRecognizer
{
  // Read from UIKit, not from the stack model: a push queued behind a running transition makes the
  // model longer than the stack the recognizer pops. Unlike UIKit's delegate, allows a swipe with the
  // bar hidden.
  RNSStackNavigationController *navigationController = _navigationController;
  BOOL shouldBegin = navigationController.viewControllers.count > 1;
  // Below 26, UIKit decides when the recognizer begins whether the swipe's pop follows the finger, so the
  // finish in `popViewControllerAnimated:` comes too late (undocumented, 18.6). From 26 it decides inside that
  // call (27.2, 26.5 in bare UIKit), and a finish here could end our transition for a swipe that never pops.
  if (@available(iOS 26.0, *)) {
  } else if (shouldBegin) {
    [navigationController finishRunningCustomTransition];
  }
  return shouldBegin;
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
    shouldBeRequiredToFailByGestureRecognizer:(UIGestureRecognizer *)otherGestureRecognizer
{
  // UIKit's own delegate gives the edge swipe priority over pans in the content, privately. The
  // content pop recognizer needs no rule: it already loses to horizontal scroll views.
  UINavigationController *navigationController = _navigationController;
  return gestureRecognizer == navigationController.interactivePopGestureRecognizer &&
      RNSPanWaitsForEdgeSwipe(otherGestureRecognizer, navigationController.view);
}

@end

static BOOL RNSPanWaitsForEdgeSwipe(UIGestureRecognizer *otherGestureRecognizer, UIView *containerView)
{
  // Screen-edge recognizers keep their own arbitration. A nested stack's pop recognizers, the content
  // one included, subclass `UIScreenEdgePanGestureRecognizer`, undocumented.
  if (![otherGestureRecognizer isKindOfClass:UIPanGestureRecognizer.class] ||
      [otherGestureRecognizer isKindOfClass:UIScreenEdgePanGestureRecognizer.class]) {
    return NO;
  }
  return otherGestureRecognizer.view != containerView && [otherGestureRecognizer.view isDescendantOfView:containerView];
}

#endif // !TARGET_OS_TV
