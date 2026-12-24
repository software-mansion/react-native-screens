#pragma once

#import <UIKit/UIKit.h>
#import "RNSViewFrameChangeDelegate.h"

NS_ASSUME_NONNULL_BEGIN

@interface RNSStackHeaderItemWrapperView : UIView

@property (nonatomic, weak, nullable) id<RNSViewFrameChangeDelegate> delegate;

- (instancetype)initWithDelegate:(nullable id<RNSViewFrameChangeDelegate>)delegate;

/**
 * Hit-tests the subviews of `contentView`, the view that a wrapper view holds, also outside of its bounds.
 * `point` is in the coordinate system of `view`.
 */
+ (nullable UIView *)hitTestContentView:(UIView *)contentView
                                atPoint:(CGPoint)point
                                 inView:(UIView *)view
                              withEvent:(nullable UIEvent *)event;

@end

NS_ASSUME_NONNULL_END
