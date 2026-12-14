#pragma once

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@interface NSArray <ObjectType>(RNSUtility)

/**
 * Whether the receiver is equal to the elements of `array` in `range`, as `isEqualToArray:` would report for
 * `[array subarrayWithRange:range]`, without copying them.
 *
 * @returns NO if `range` doesn't lie within `array`.
 */
- (BOOL)rnscreens_isEqualToSubarrayOfArray:(NSArray<ObjectType> *)array inRange:(NSRange)range;

@end

NS_ASSUME_NONNULL_END
