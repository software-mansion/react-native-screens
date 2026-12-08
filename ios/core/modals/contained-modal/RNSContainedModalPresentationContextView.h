#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

/**
 * The context controller's root view: the provider's content is
 * mounted straight into it with the UIKit subview API. It only presets the
 * background; the owning context wrapper view sets its geometry.
 */
@interface RNSContainedModalPresentationContextView : UIView

@end

NS_ASSUME_NONNULL_END
