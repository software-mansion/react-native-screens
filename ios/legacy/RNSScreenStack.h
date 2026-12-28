#pragma once

#import "RNSReactBaseView.h"
#import "RNSScreenContainer.h"
#import "RNSTabsSpecialEffectsSupporting.h"

#if !TARGET_OS_TV
#import "RNSOrientationProviding.h"
#endif // !TARGET_OS_TV

NS_ASSUME_NONNULL_BEGIN

@interface RNSNavigationController : UINavigationController <RNSViewControllerDelegate,
                                                             RNSTabsSpecialEffectsSupporting
#if !TARGET_OS_TV
                                                             ,
                                                             RNSOrientationProviding
#endif // !TARGET_OS_TV
                                                             >

#if !TARGET_OS_TV && !TARGET_OS_VISION
/**
 * Hides the tab bar of the enclosing `TabsHost` when `viewController`, becoming (or staying) the top screen of this
 * stack, is not its root and has `hideTabBarWhenPushed`. Otherwise gives the tab bar back to `TabsHost` (its
 * `tabBarHidden` prop) if this stack hid it, and leaves it as it is if not. Runs along with the ongoing stack
 * transition when `animated` is `YES`. Does nothing below iOS 18, or unless this stack is placed directly in a tab
 * of `TabsHost`.
 */
- (void)updateTabBarVisibilityForViewController:(UIViewController *)viewController animated:(BOOL)animated;
#endif // !TARGET_OS_TV && !TARGET_OS_VISION

@end

@interface RNSScreenStackView : RNSReactBaseView <RNSScreenContainerDelegate>

- (void)markChildUpdated;
- (void)didUpdateChildren;
- (void)startScreenTransition;
- (void)updateScreenTransition:(double)progress;
- (void)finishScreenTransition:(BOOL)canceled;

@property (nonatomic) BOOL customAnimation;
@property (nonatomic) BOOL disableSwipeBack;

@end

#pragma mark-- Integration

@interface RNSScreenStackView ()

/**
 * \return Arrray with ids of screens owned by this stack. Ids are returned in no particular order. The list might be
 * empty. The strings inside the list are nullable if the screen has not been assigned an ID.
 */
@property (nonatomic, readonly, nonnull) NSArray<NSString *> *screenIds;

@property (nonatomic, strong, readonly, nullable) UIColor *nativeContainerBackgroundColor;

@end

#if defined(__cplusplus)
@interface RNSScreenStackManager : RCTViewManager
#else
@interface RNSScreenStackManager : NSObject
#endif // __cplusplus

@end

NS_ASSUME_NONNULL_END
