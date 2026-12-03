#import "RNSScreenStackHeaderTitleContainerView.h"
#import "RNSScreenStackHeaderSubview.h"

// Tolerance for comparing widths coming from Yoga (rounded to the pixel grid) and from UIKit (not rounded).
static const CGFloat RNSTitleWidthEpsilon = 1.0;

@implementation RNSScreenStackHeaderTitleContainerView {
  // Width of the navigation bar when we were laid out the last time.
  CGFloat _lastNavigationBarWidth;
  BOOL _needsSlotMeasurement;
  BOOL _isAvailableWidthUpdateScheduled;
}

- (instancetype)initWithTitleSubview:(RNSScreenStackHeaderSubview *)titleSubview
{
  if (self = [super initWithFrame:CGRectZero]) {
    _titleSubview = titleSubview;
    self.translatesAutoresizingMaskIntoConstraints = NO;
  }
  return self;
}

// Unlike a title view laid out with frames, a view with an intrinsic size is shrunk by UIKit to the space available
// for the title (after UIKit collapses the back button title, as it does for a long native title).
- (CGSize)intrinsicContentSize
{
  RNSScreenStackHeaderSubview *titleSubview = _titleSubview;
  if (titleSubview == nil || titleSubview.superview != self) {
    return CGSizeZero;
  }
  return titleSubview.bounds.size;
}

- (void)titleSubviewLayoutDidChange
{
  [self invalidateIntrinsicContentSize];
  [self setNeedsLayout];
}

- (void)setNeedsSlotMeasurement
{
  _needsSlotMeasurement = YES;
  [self setNeedsLayout];
}

- (void)layoutSubviews
{
  [super layoutSubviews];

  RNSScreenStackHeaderSubview *titleSubview = _titleSubview;
  if (titleSubview == nil || titleSubview.superview != self) {
    return;
  }

  // The title might have been capped by a slot that has grown since then (e.g. items of the navigation bar changed or
  // the bar got wider on rotation). In that case we remove the cap, so that the title takes its own width again and
  // UIKit shrinks it if needed.
  UINavigationBar *navigationBar = [self findNavigationBar];
  if (navigationBar != nil) {
    // The width is updated only when it changes by more than the tolerance, so that small changes (e.g. while the
    // window is resized slowly) add up.
    const CGFloat navigationBarWidth = navigationBar.bounds.size.width;
    if (_lastNavigationBarWidth <= 0) {
      _lastNavigationBarWidth = navigationBarWidth;
    } else if (fabs(navigationBarWidth - _lastNavigationBarWidth) > RNSTitleWidthEpsilon) {
      _needsSlotMeasurement = YES;
      _lastNavigationBarWidth = navigationBarWidth;
    }
  }

  const BOOL isNarrowerThanTitle = [self isNarrowerThanTitle];
  if (_needsSlotMeasurement || isNarrowerThanTitle) {
    [self scheduleAvailableWidthUpdate];
  }

  // Until the title is laid out for the space UIKit gave to us, do not let it overlap items of the navigation bar, and
  // show its beginning. We clip only then, so that content of a title that fits (e.g. shadows) is not cut.
  self.clipsToBounds = isNarrowerThanTitle;
  const CGSize containerSize = self.bounds.size;
  const CGSize titleSize = titleSubview.bounds.size;
  CGFloat centerX = containerSize.width / 2;
  if (isNarrowerThanTitle) {
    const BOOL isRTL = self.effectiveUserInterfaceLayoutDirection == UIUserInterfaceLayoutDirectionRightToLeft;
    centerX = isRTL ? containerSize.width - titleSize.width / 2 : titleSize.width / 2;
  }
  titleSubview.center = CGPointMake(centerX, containerSize.height / 2);
}

- (BOOL)isNarrowerThanTitle
{
  const CGFloat width = self.bounds.size.width;
  return width > 0 && width < _titleSubview.bounds.size.width - RNSTitleWidthEpsilon;
}

// Shadow state of the title is updated here, outside of the layout pass of the navigation bar: a synchronous state
// update can mount views and lay out the bar again while it is being laid out (see #4811 for a similar problem).
// One block handles both kinds of updates, so that an older measurement cannot restore a cap that was just removed.
- (void)scheduleAvailableWidthUpdate
{
  if (_isAvailableWidthUpdateScheduled) {
    return;
  }
  _isAvailableWidthUpdateScheduled = YES;

  __weak RNSScreenStackHeaderTitleContainerView *weakSelf = self;
  dispatch_async(dispatch_get_main_queue(), ^{
    RNSScreenStackHeaderTitleContainerView *strongSelf = weakSelf;
    if (strongSelf == nil) {
      return;
    }
    strongSelf->_isAvailableWidthUpdateScheduled = NO;
    [strongSelf updateAvailableWidth];
  });
}

- (void)updateAvailableWidth
{
  RNSScreenStackHeaderSubview *titleSubview = _titleSubview;
  UINavigationBar *navigationBar = [self findNavigationBar];
  if (titleSubview == nil || titleSubview.superview != self || self.window == nil || navigationBar == nil) {
    return;
  }

  if (_needsSlotMeasurement) {
    _needsSlotMeasurement = NO;
    if (titleSubview.availableWidth > 0) {
      // Remove the cap. The title gets its own width from Yoga, and we measure it again on the next layout.
      [titleSubview invalidateAvailableWidth];
      return;
    }
  }

  // Make sure that UIKit has laid us out for our current intrinsic size, e.g. after items of the bar changed.
  [navigationBar layoutIfNeeded];
  if ([self isNarrowerThanTitle]) {
    // UIKit shrank us below the width of the title, so our width is the space available for the title.
    [titleSubview updateShadowStateWithAvailableWidth:self.bounds.size.width];
  }
}

- (nullable UINavigationBar *)findNavigationBar
{
  for (UIView *view = self.superview; view != nil; view = view.superview) {
    if ([view isKindOfClass:UINavigationBar.class]) {
      return (UINavigationBar *)view;
    }
  }
  return nil;
}

@end
