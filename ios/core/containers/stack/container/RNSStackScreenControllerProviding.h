#pragma once

#import <Foundation/Foundation.h>

NS_ASSUME_NONNULL_BEGIN

@class RNSStackScreenController;

/**
 * Gives a stack container access to the screens that can be put in the stack: the screens rendered in its host,
 * whether they are in the stack or not.
 */
@protocol RNSStackScreenControllerProviding <NSObject>

/**
 * @returns the controller of the rendered screen with `screenKey`, or nil if no such screen is rendered.
 */
- (nullable RNSStackScreenController *)screenControllerForKey:(NSString *)screenKey;

@end

NS_ASSUME_NONNULL_END
