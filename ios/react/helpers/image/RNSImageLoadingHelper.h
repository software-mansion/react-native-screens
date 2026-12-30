#pragma once

#if defined(__cplusplus)

#import <React/RCTImageLoader.h>
#import <React/RCTImageSource.h>

@interface RNSImageLoadingHelper : NSObject

/**
 * Should be called from UI thread only. Loads local files and, in debug builds, assets served by Metro synchronously;
 * other images load asynchronously. `completionBlock` is executed on main queue.
 */
+ (void)loadImageSyncIfPossibleFromJsonSource:(nonnull NSDictionary *)jsonImageSource
                              withImageLoader:(nonnull RCTImageLoader *)imageLoader
                                   asTemplate:(BOOL)isTemplate
                              completionBlock:(void (^_Nonnull)(UIImage *_Nullable image))imageLoadingCompletionBlock;

/**
 * Loads image from `RCTImageSource`; `completionBlock` is executed on main queue. Called from UI thread, a local file
 * outside the app bundle loads with `+[RCTConvert UIImage:]` and `completionBlock` runs before the method returns.
 * Other images go through `RCTImageLoader`.
 */
+ (void)loadImageFromSource:(nonnull RCTImageSource *)imageSource
            withImageLoader:(nonnull RCTImageLoader *)imageLoader
                 asTemplate:(BOOL)isTemplate
            completionBlock:(void (^_Nonnull)(UIImage *_Nullable image))imageLoadingCompletionBlock;

/**
 * Loads a symbol image by name: a built-in SF Symbol if one matches, otherwise a custom
 * symbol from the app's asset catalog (custom symbols are semantically SF Symbols, but
 * UIKit only resolves them via `imageNamed:`).
 */
+ (nullable UIImage *)symbolImageNamed:(nonnull NSString *)name;

@end

#endif // defined(__cplusplus)
