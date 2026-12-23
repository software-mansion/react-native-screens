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
  // the swipe. UIKit's edge recognizer gets no such touch either (undocumented).
  return [self isPopAllowedWithGestureRecognizer:gestureRecognizer];
}

- (BOOL)gestureRecognizerShouldBegin:(UIGestureRecognizer *)gestureRecognizer
{
  // Checked again: the stack can change while the finger is down.
  if (![self isPopAllowedWithGestureRecognizer:gestureRecognizer]) {
    return NO;
  }
  // Below iOS 26 UIKit decides when the recognizer begins whether the swipe's pop follows the finger, so the finish
  // in `popViewControllerAnimated:` would come too late (undocumented). From 26 a finish here could end our
  // transition for a swipe that never pops.
  if (@available(iOS 26.0, *)) {
  } else {
    [_navigationController finishRunningCustomTransition];
  }
  return YES;
}

- (BOOL)isPopAllowedWithGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
  RNSStackNavigationController *navigationController = _navigationController;
  // A swipe during a cancelled swipe's slide-back continues that pop, so it is judged on the swiped screen.
  UIViewController *cancelledScreen = [navigationController screenOfCancelledSwipePop];
  // Read from UIKit, not from the stack model: a push queued behind a running transition makes the
  // model longer than the stack the recognizer pops. Unlike UIKit's delegate, allows a swipe with the
  // bar hidden.
  if (navigationController.viewControllers.count + (cancelledScreen != nil ? 1 : 0) <= 1) {
    return NO;
  }
  // Read for every swipe, so a prop change applies to the next one. The top screen comes from UIKit for the reason
  // above.
  if (![self isPopAllowedByScreen:cancelledScreen ?: navigationController.topViewController
            withGestureRecognizer:gestureRecognizer]) {
    return NO;
  }
  // While UIKit plays its own transition the swipe stays UIKit's (undocumented): from iOS 26 only UIKit's recognizer
  // continues a cancelled swipe, and UIKit finishes the transition inside the swipe's pop call, where a waiting change
  // would pick up ours.
  if ([navigationController isUIKitTransitionRunning]) {
    if (@available(iOS 26.0, *)) {
      return ![self isCustomTransitionPopGestureRecognizer:gestureRecognizer];
    }
    // Below iOS 26 the pop a swipe issues now is queued and never follows the finger, and an early release leaves the
    // app unresponsive.
    return NO;
  }
  if ([navigationController isCancelledSwipePopCustom]) {
    // Below iOS 26 UIKit takes no touch during its own slide-back.
    if (@available(iOS 26.0, *)) {
      return [self isCustomTransitionPopGestureRecognizer:gestureRecognizer];
    }
    return NO;
  }
  // The stack's recognizers drive the pop of a screen whose transition the stack plays itself, and UIKit's play
  // UIKit's own pop.
  return [self isCustomTransitionPopGestureRecognizer:gestureRecognizer] == [navigationController isSwipePopCustom];
}

- (BOOL)isCustomTransitionPopGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
  if (gestureRecognizer == _navigationController.customTransitionEdgePopGestureRecognizer) {
    return YES;
  }
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    return gestureRecognizer == _navigationController.customTransitionContentPopGestureRecognizer;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  return NO;
}

// A screen that is not a stack screen, or whose view is gone, allows the swipe.
- (BOOL)isPopAllowedByScreen:(nullable UIViewController *)screen
       withGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
  id<RNSStackContainerItemConfigProviding> config = [screen isKindOfClass:RNSStackScreenController.class]
      ? static_cast<RNSStackScreenController *>(screen).configProvider
      : nil;
  if (config == nil) {
    return YES;
  }
  if (!config.backGestureEnabled) {
    return NO;
  }
  return config.fullScreenBackGestureEnabled || ![self isContentPopGestureRecognizer:gestureRecognizer];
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
  // UIKit's own delegate makes every recognizer wait for the edge swipe; that priority is private and lost with any
  // other delegate (undocumented). The content pop recognizers need no rule: UIKit's makes nothing wait.
  return [self isEdgePopGestureRecognizer:gestureRecognizer] && [self shouldWaitForEdgeSwipe:otherGestureRecognizer];
}

- (BOOL)shouldWaitForEdgeSwipe:(UIGestureRecognizer *)recognizer
{
  // Screen-edge recognizers keep their own arbitration. A nested stack's UIKit pop recognizers, content recognizer
  // included, subclass `UIScreenEdgePanGestureRecognizer` (undocumented); a nested stack's
  // `RNSStackContentPopGestureRecognizer` is a plain pan.
  if ([recognizer isKindOfClass:UIScreenEdgePanGestureRecognizer.class] ||
      [recognizer isKindOfClass:RNSStackContentPopGestureRecognizer.class]) {
    return NO;
  }
  // Recognizers in a navigation bar, a nested stack's included, do not wait, or holding the back button at the screen
  // edge would not open its menu. UIKit refuses the edge swipe's touches on its bar instead (undocumented).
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
