#import "RNSStackPopGestureRecognizerDelegate.h"
#import "RNSDefines.h"
#import "RNSStackNavigationController.h"
#import "RNSStackScreenController.h"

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
  RNSStackNavigationController *navigationController = _navigationController;
  // Read from UIKit, not from the stack model: a push queued behind a running transition makes the
  // model longer than the stack the recognizer pops. Unlike UIKit's delegate, allows a swipe with the
  // bar hidden.
  if (navigationController.viewControllers.count <= 1) {
    return NO;
  }
  // Read for every swipe, so a prop change applies to the next one. The top screen comes from UIKit for the reason
  // above.
  id<RNSStackContainerItemConfigProviding> topConfig = [self topScreenConfigProvider];
  if (topConfig != nil) {
    if (!topConfig.backGestureEnabled) {
      return NO;
    }
    if (!topConfig.fullScreenBackGestureEnabled && [self isContentPopGestureRecognizer:gestureRecognizer]) {
      return NO;
    }
  }
  // Below iOS 26 UIKit decides when the recognizer begins whether the swipe's pop follows the finger, so the finish
  // in `popViewControllerAnimated:` would come too late (undocumented). From 26 a finish here could end our
  // transition for a swipe that never pops.
  if (@available(iOS 26.0, *)) {
  } else {
    [navigationController finishRunningCustomTransition];
  }
  return YES;
}

// Nil when the top is not a stack screen or its view is gone; the gate then allows the swipe.
- (nullable id<RNSStackContainerItemConfigProviding>)topScreenConfigProvider
{
  UIViewController *top = _navigationController.topViewController;
  return [top isKindOfClass:RNSStackScreenController.class]
      ? static_cast<RNSStackScreenController *>(top).configProvider
      : nil;
}

- (BOOL)isContentPopGestureRecognizer:(UIGestureRecognizer *)gestureRecognizer
{
#if RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  if (@available(iOS 26.0, *)) {
    return gestureRecognizer == _navigationController.interactiveContentPopGestureRecognizer;
  }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(26_0)
  return NO;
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
