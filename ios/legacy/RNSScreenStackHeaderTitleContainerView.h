#pragma once

#import <UIKit/UIKit.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSScreenStackHeaderSubview;

/**
 * View set as `navigationItem.titleView` for center & title header subviews.
 *
 * Yoga lays out the title without knowing about native items of the navigation bar (back button, Liquid Glass
 * backgrounds, spacing), so the title could be wider than the space UIKit has for it ("slot"). Unlike the subview
 * itself (laid out with frames from Yoga), this container has an intrinsic size, so UIKit shrinks it to the slot.
 * The container then reports the width of the slot to the title subview, which sends it to the shadow tree, where it
 * caps the width of the title (Yoga's `maxWidth`), so that the title is laid out for the slot.
 *
 * See: https://github.com/software-mansion/react-native-screens/issues/5169
 */
@interface RNSScreenStackHeaderTitleContainerView : UIView

- (instancetype)initWithTitleSubview:(RNSScreenStackHeaderSubview *)titleSubview NS_DESIGNATED_INITIALIZER;
- (instancetype)initWithFrame:(CGRect)frame NS_UNAVAILABLE;
- (nullable instancetype)initWithCoder:(NSCoder *)coder NS_UNAVAILABLE;

@property (nonatomic, weak, readonly, nullable) RNSScreenStackHeaderSubview *titleSubview;

/**
 * Should be called when the size of the title subview changes or the subview is added to the container.
 */
- (void)titleSubviewLayoutDidChange;

/**
 * Makes the container measure the slot again on its next layout, e.g. because items of the navigation bar might have
 * changed.
 */
- (void)setNeedsSlotMeasurement;

@end

NS_ASSUME_NONNULL_END
