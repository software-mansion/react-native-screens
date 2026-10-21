#pragma once

#import <Foundation/Foundation.h>

#import "RNSSymbolEffectData.h"

NS_ASSUME_NONNULL_BEGIN

@interface RNSSymbolEffectMapper : NSObject

/// Parses `{ type: string, speed?: number }` dictionary coming from JS.
/// Returns nil for anything that does not describe a known effect.
+ (nullable RNSSymbolEffectData *)symbolEffectFromDictionary:(nullable id)dictionary;

@end

NS_ASSUME_NONNULL_END
