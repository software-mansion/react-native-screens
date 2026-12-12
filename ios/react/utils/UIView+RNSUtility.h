#pragma once

#import <UIKit/UIKit.h>

@class RCTSurfaceTouchHandler;

NS_ASSUME_NONNULL_BEGIN

@interface UIView (RNSUtility)

- (nullable RCTSurfaceTouchHandler *)rnscreens_findTouchHandlerInAncestorChain;

/**
 * Clears any explicit `accessibilityContainer` override on this view and its
 * descendant subviews. Used when unmounting children of views hosted inside a
 * `UINavigationBar`, where UIKit may assign the navigation bar as their
 * `accessibilityContainer`. Leaving that reference set when the views return to
 * Fabric's recycle pool can create an accessibility ancestor cycle if a recycled
 * view is later mounted above the same navigation bar.
 */
- (void)rnscreens_clearAccessibilityContainerRecursively;

/**
 * Walks this view's subview hierarchy and clears `accessibilityContainer`
 * recursively on any view whose `tag` is present in `tags`.
 */
- (void)rnscreens_clearAccessibilityContainerForTags:(NSSet<NSNumber *> *)tags;

@end

NS_ASSUME_NONNULL_END
