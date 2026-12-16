#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * The context controller's root view: the provider's content is
 * mounted straight into it with the UIKit subview API. It only presets the
 * background; the owning context wrapper view sets its geometry.
 */
@interface RNSContainedModalPresentationContextView : UIView

/// The context wrapper view that owns this view. Unlike `superview`, it stays
/// set while UIKit takes this view out for a replacing presentation.
@property (nonatomic, weak, nullable) UIView *wrapperView;

@end

NS_ASSUME_NONNULL_END
