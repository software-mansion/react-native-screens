#pragma once

#import "RNSEnums.h"
#import "RNSReactBaseView.h"

NS_ASSUME_NONNULL_BEGIN

@class RNSSplitHostComponentView;
@class RNSSplitColumnCoordinator;
@class RNSStackNavigationController;

/**
 * @class RNSSplitScreenComponentView
 * @brief Native view component representing one column in a UISplitViewController layout.
 *
 * Responsible for a lifecycle management, layout, and event emission for a single screen; used as a child
 * of RNSSplitHostComponentView.
 */
@interface RNSSplitScreenComponentView : RNSReactBaseView

@property (nonatomic, strong, readonly, nonnull) RNSSplitColumnCoordinator *columnCoordinator;
@property (nonatomic, weak, readwrite, nullable) RNSSplitHostComponentView *splitHost;

/**
 * @brief The navigation controller the Split installs for the column.
 *
 * A column with a Stack.Host in headless mode as its child provides the navigation controller of that host. Any
 * other column provides the one its coordinator creates.
 */
@property (nonatomic, readonly) RNSStackNavigationController *columnNavigationController;

@end

#pragma mark - Props

/**
 * @category Props
 * @brief Definitions for React Native props.
 */
@interface RNSSplitScreenComponentView ()

/**
 * @brief Determines the purpose for the column (classic Column or one of specific types, like Inspector)
 */
@property (nonatomic, readonly) RNSSplitScreenColumnType columnType;

/**
 * @brief The id that a view inside the column can name to get its insets from the column.
 */
@property (nonatomic, readonly, nullable) NSString *safeAreaProviderId;

@end

NS_ASSUME_NONNULL_END
