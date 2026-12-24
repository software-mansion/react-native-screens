#import "RNSStackHeaderItemWrapperView.h"
#import "RNSDefines.h"

@implementation RNSStackHeaderItemWrapperView

- (instancetype)initWithDelegate:(nullable id<RNSViewFrameChangeDelegate>)delegate
{
  if (self = [super init]) {
    _delegate = delegate;
  }
  return self;
}

+ (nullable UIView *)hitTestContentView:(UIView *)contentView
                                atPoint:(CGPoint)point
                                 inView:(UIView *)view
                              withEvent:(nullable UIEvent *)event
{
  for (UIView *hitableView in [contentView.subviews reverseObjectEnumerator]) {
    UIView *hitView = [hitableView hitTest:[view convertPoint:point toView:hitableView] withEvent:event];
    if (hitView != nil) {
      return hitView;
    }
  }
  return nil;
}

/**
 Notify the delegate when the view changes bounds.
 This is required specifically for iOS 26 navigation bar layout.
 */
- (void)setBounds:(CGRect)bounds
{
  [super setBounds:bounds];

  UINavigationBar *navBar = [self findNavigationBar];
  if (navBar != nil) {
    [_delegate viewFrameDidChange:navBar];
  }
}

/**
 Notify the delegate when the view is added to the navigation bar
 and is required for the first layout to succeed on iOS 26.
 */
- (void)didMoveToWindow
{
  [super didMoveToWindow];

  UINavigationBar *navBar = [self findNavigationBar];
  if (navBar != nil) {
    [_delegate viewFrameDidChange:navBar];
  }
}

/**
 Notify the delegate when the view changes in any way so that react state can be updated accordingly.
 This is required for iOS 18 specifically, since setBounds etc are called too early.
 */
- (void)layoutSubviews
{
  [super layoutSubviews];

  UINavigationBar *navBar = [self findNavigationBar];
  if (navBar != nil) {
    [_delegate viewFrameDidChange:navBar];
  }
}

/**
 Returns the navigation bar of the navigation controller that shows this item. The item is not always inside that bar:
 on iPhone Duo it can be shown in the vertical bar instead, so the bar can't be found by looking at superviews.
 */
- (nullable UINavigationBar *)findNavigationBar
{
  // Go up through superviews; after the navigation controller's root view comes the navigation controller itself.
  UIResponder *responder = self.nextResponder;
  while (responder != nil && ![responder isKindOfClass:UINavigationController.class]) {
    responder = responder.nextResponder;
  }
  return ((UINavigationController *)responder).navigationBar;
}

@end
