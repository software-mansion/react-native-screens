#pragma once

#import <Foundation/Foundation.h>

@class RNSStackHeaderMenuToggleStateTracker;

NS_ASSUME_NONNULL_BEGIN

@interface RNSStackHeaderMenuTrackerRegistry : NSObject

- (RNSStackHeaderMenuToggleStateTracker *)trackerForItemId:(NSString *)itemId;

- (void)resetTrackerForItemId:(NSString *)itemId;

/**
 * Returns a new registry that holds only the trackers of the items with the given ids.
 */
- (RNSStackHeaderMenuTrackerRegistry *)filterTrackersForItemIds:(NSArray<NSString *> *)itemIds;

- (void)clear;

@end

NS_ASSUME_NONNULL_END
