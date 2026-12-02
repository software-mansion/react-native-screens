#import "RNSStackPopGestureRecognizerDelegate.h"
#import "RNSDefines.h"
#import "RNSStackContentPopGestureRecognizer.h"
#import "RNSStackEdgePopGestureRecognizer.h"
#import "RNSStackNavigationController.h"
#import "RNSStackScreenController.h"

#if !TARGET_OS_TV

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

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer shouldReceiveTouch:(UITouch *)touch
{
  // Where the swipe cannot pop, a touch held at the screen edge would otherwise block the recognizers that wait for
  // the swipe. UIKit's edge recognizer gets no such touch either (undocumented, 18.6, 26.5 and 27.2).
  return [self isPopAllowedWithGestureRecognizer:gestureRecognizer];
}

- (BOOL)gestureRecognizerShouldBegin:(UIGestureRecognizer *)gestureRecognizer
{
  // Checked again: the stack can change while the finger is down.
  if (![self isPopAllowedWithGestureRecognizer:gestureRecognizer]) {
    return NO;
  }
  if (gestureRecognizer == _navigationController.customTransitionContentPopGestureRecognizer &&
      gestureRecognizer.numberOfTouches == 0 &&
      ![self isScrollTowardsPop:_navigationController.customTransitionContentPopGestureRecognizer]) {
    return NO;
  }
  // Below 26, UIKit decides when the recognizer begins whether the swipe's pop follows the finger, so the
  // finish in `popViewControllerAnimated:` comes too late (undocumented, 18.6). From 26 it decides inside that
  // call (27.2, 26.5 in bare UIKit), and a finish here could end our transition for a swipe that never pops.
  if (@available(iOS 26.0, *)) {
  } else {
    [_navigationController finishRunningCustomTransition];
  }
  return YES;
}

- (BOOL)isPopAllowedWithGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
  RNSStackNavigationController *navigationController = _navigationController;
  // Refuses the root, as UIKit's own delegate does. Read from UIKit, not from the container's stack
  // model: a push UIKit queues behind its running transition makes the model longer than the stack
  // the recognizer would pop.
  // Unlike UIKit's own delegate, allows a swipe while the navigation bar is hidden, which it is on
  // every screen without a header.
  if (navigationController.viewControllers.count <= 1) {
    return NO;
  }
  // Read on every touch, so a prop change applies to the next swipe and the recognizers need no resync.
  // The top screen comes from UIKit for the reason above.
  id<RNSStackContainerItemConfigProviding> topConfig = [self topScreenConfigProvider];
  if (topConfig != nil) {
    if (!topConfig.backGestureEnabled) {
      return NO;
    }
    if (!topConfig.fullScreenBackGestureEnabled && [self isContentPopGestureRecognizer:gestureRecognizer]) {
      return NO;
    }
  }
  // While UIKit plays its own transition the swipe stays UIKit's: from 26 only UIKit's recognizer continues a cancelled
  // swipe, and UIKit finishes the transition inside the swipe's pop call, so a waiting change would start with ours
  // (undocumented). A content swipe that lands then and begins after the transition ended does nothing on a screen
  // whose pop the stack plays itself. See https://github.com/software-mansion/react-native-screens-labs/issues/2079.
  if ([navigationController isUIKitTransitionRunning]) {
    if (@available(iOS 26.0, *)) {
      return ![self isCustomTransitionPopGestureRecognizer:gestureRecognizer];
    }
    // Below 26 nobody takes it, on purpose: UIKit 18 begins the swipe, but the pop it issues then is queued and never
    // follows the finger, and with the finger lifted early the app stops responding.
    return NO;
  }
  // The stack's recognizers drive the pop of a screen whose transition the stack plays itself, and UIKit's play
  // UIKit's own pop.
  return [self isCustomTransitionPopGestureRecognizer:gestureRecognizer] == [navigationController isSwipePopCustom];
}

// A trackpad scroll begins the content swipe only when it moves mostly horizontally towards the pop (our own rule).
- (BOOL)isScrollTowardsPop:(UIPanGestureRecognizer *)recognizer
{
  CGPoint translation = [recognizer translationInView:recognizer.view];
  CGFloat popSign =
      [_navigationController popGestureLayoutDirection] == UIUserInterfaceLayoutDirectionRightToLeft ? -1 : 1;
  CGFloat travel = popSign * translation.x;
  return travel > 0 && travel > ABS(translation.y);
}

- (BOOL)isCustomTransitionPopGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
  return gestureRecognizer == _navigationController.customTransitionEdgePopGestureRecognizer ||
      gestureRecognizer == _navigationController.customTransitionContentPopGestureRecognizer;
}

// Nil when the top is not a stack screen or its view is gone; the gate then allows the swipe.
- (nullable id<RNSStackContainerItemConfigProviding>)topScreenConfigProvider
{
  UIViewController *top = _navigationController.topViewController;
  return [top isKindOfClass:RNSStackScreenController.class]
      ? static_cast<RNSStackScreenController *>(top).configProvider
      : nil;
}

- (BOOL)isEdgePopGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
  return gestureRecognizer == _navigationController.interactivePopGestureRecognizer ||
      gestureRecognizer == _navigationController.customTransitionEdgePopGestureRecognizer;
}

- (BOOL)isContentPopGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    return gestureRecognizer == _navigationController.interactiveContentPopGestureRecognizer ||
        gestureRecognizer == _navigationController.customTransitionContentPopGestureRecognizer;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  return NO;
}

- (BOOL)gestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
    shouldBeRequiredToFailByGestureRecognizer:(UIGestureRecognizer *)otherGestureRecognizer
{
  // UIKit's own delegate makes every recognizer wait for the edge swipe; the priority is private and lost with any
  // other delegate, and a switch under the finger then toggles instead (undocumented, 18.6, 26.5 and 27.2).
  // The content pop recognizers need no rule: UIKit's makes nothing wait.
  return [self isEdgePopGestureRecognizer:gestureRecognizer] && [self shouldWaitForEdgeSwipe:otherGestureRecognizer];
}

- (BOOL)shouldWaitForEdgeSwipe:(UIGestureRecognizer *)recognizer
{
  // Screen-edge recognizers keep their own arbitration. A nested stack's pop recognizers, UIKit's content
  // recognizer included, subclass `UIScreenEdgePanGestureRecognizer` (undocumented, 18.6 and 27.2), and the stack's own
  // content recognizer is a plain pan.
  if ([recognizer isKindOfClass:UIScreenEdgePanGestureRecognizer.class] ||
      [recognizer isKindOfClass:RNSStackContentPopGestureRecognizer.class]) {
    return NO;
  }
  // Recognizers in a navigation bar, a nested stack's included, do not wait: on iOS 18 holding the back button at the
  // screen edge would not open its menu. UIKit instead refuses the edge swipe's touches on its bar (undocumented). We
  // differ for simplicity: with that, a swipe on a nested stack's header would pop the outer stack when the outer
  // header is hidden, because unlike UIKit we allow the swipe there, and every nested bar would need a check.
  UIView *containerView = _navigationController.view;
  for (UIView *view = recognizer.view; view != nil; view = view.superview) {
    if (view == containerView) {
      return view != recognizer.view;
    }
    if ([view isKindOfClass:UINavigationBar.class]) {
      return NO;
    }
  }
  return NO;
}

@end

#endif // !TARGET_OS_TV
