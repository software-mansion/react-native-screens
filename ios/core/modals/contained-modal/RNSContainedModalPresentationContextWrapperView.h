#pragma once

#import <UIKit/UIKit.h>
#import "RNSContainedModalPresentationContextController.h"

NS_ASSUME_NONNULL_BEGIN

/**
 * The view a contained modal is presented in. It owns the context controller
 * and keeps that controller's view as its own subview, filling it. The owner
 * sets this view's frame.
 *
 * UIKit adds the modal's presentation container to the superview of the context
 * view (observed, not documented), and the container takes every touch inside
 * its bounds. This view is always that superview, so the container covers
 * exactly the provider and stays with it however the owner arranges its own
 * subviews.
 */
@interface RNSContainedModalPresentationContextWrapperView : UIView

/// The context controller (`definesPresentationContext == YES`) to present from.
@property (nonatomic, strong, readonly)
    RNSContainedModalPresentationContextController *presentationContextViewController;

/// The context controller's view, which holds the provider's content.
@property (nonatomic, readonly) UIView *contextView;

/// Adds the context controller as a child of `parentViewController`; a no-op
/// when it already is, and re-parents when it has a different parent.
- (void)attachContextControllerToParentViewController:(UIViewController *)parentViewController;

/// Removes the context controller from its parent. The context view stays.
- (void)detachContextControllerFromParentViewController;

#if DEBUG
/**
 * Warns when `presentedView` (a content controller's view) is not inside a
 * presentation container that is this view's direct, exactly-filling subview.
 * The attach point is observed, not documented, UIKit behavior, and the
 * container's bounds are the modal's touch-blocking area, so an escaped
 * container means dead touch zones, not just a misplaced view.
 */
- (void)validateContainmentOfPresentedView:(nullable UIView *)presentedView;
#endif

@end

NS_ASSUME_NONNULL_END
