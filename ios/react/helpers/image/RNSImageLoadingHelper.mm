#import "RNSImageLoadingHelper.h"
#import <React/RCTUtils.h>
#import "RCTImageSource+AccessHiddenMembers.h"

@implementation RNSImageLoadingHelper

+ (void)loadImageSyncIfPossibleFromJsonSource:(nonnull NSDictionary *)jsonImageSource
                              withImageLoader:(nonnull RCTImageLoader *)imageLoader
                                   asTemplate:(BOOL)isTemplate
                              completionBlock:(void (^_Nonnull)(UIImage *_Nullable image))imageLoadingCompletionBlock
{
  RCTAssert(RCTIsMainQueue(), @"[RNScreens] Expected to run on main queue");

  RCTImageSource *imageSource = [RCTConvert RCTImageSource:jsonImageSource];
  RCTAssert(imageSource != nil, @"[RNScreens] Expected nonnil image source");

#if !defined(NDEBUG) // We're in debug mode here
  if (imageSource.packagerAsset) {
    // Metro serves assets over http in debug builds, which `RCTImageLoader` loads asynchronously.
    // `+[RCTConvert UIImage:]` downloads packager assets synchronously.
    UIImage *image = [RCTConvert UIImage:jsonImageSource];
    imageLoadingCompletionBlock([RNSImageLoadingHelper handleRenderingModeForImage:image isTemplate:isTemplate]);
  } else
#endif // !defined(NDEBUG)
  {
    [self loadImageFromSource:imageSource
              withImageLoader:imageLoader
                   asTemplate:isTemplate
              completionBlock:imageLoadingCompletionBlock];
  }
}

+ (void)loadImageFromSource:(nonnull RCTImageSource *)imageSource
            withImageLoader:(nonnull RCTImageLoader *)imageLoader
                 asTemplate:(BOOL)isTemplate
            completionBlock:(void (^_Nonnull)(UIImage *_Nullable image))imageLoadingCompletionBlock
{
  RCTAssert(imageSource != nil, @"[RNScreens] imageSource must not be nil");
  RCTAssert(imageLoader != nil, @"[RNScreens] imageLoader must not be nil");

  // `RCTImageLoader` is synchronous only for png and jpg files inside the app bundle. Bundle files stay on it, as
  // `+[RCTConvert UIImage:]` would apply the default scale of 1 to asset catalog images.
  NSURL *url = imageSource.request.URL;
  if (RCTIsMainQueue() && url.isFileURL && RCTBundlePathForURL(url) == nil) {
    UIImage *image = [RCTConvert UIImage:[self jsonSourceFromImageSource:imageSource]];
    // `RCTImageLoader` also tries the decoders the app registers, so a file `RCTConvert` cannot read falls through.
    if (image != nil) {
      imageLoadingCompletionBlock([RNSImageLoadingHelper handleRenderingModeForImage:image isTemplate:isTemplate]);
      return;
    }
  }

  [imageLoader loadImageWithURLRequest:imageSource.request
      size:imageSource.size
      scale:imageSource.scale
      clipped:true
      resizeMode:RCTResizeModeCenter
      progressBlock:^(int64_t progress, int64_t total) {
      }
      partialLoadBlock:^(UIImage *_Nonnull image) {
      }
      completionBlock:^(NSError *_Nullable error, UIImage *_Nullable image) {
        if (RCTIsMainQueue()) {
          imageLoadingCompletionBlock([RNSImageLoadingHelper handleRenderingModeForImage:image isTemplate:isTemplate]);
        } else {
          dispatch_async(dispatch_get_main_queue(), ^{
            imageLoadingCompletionBlock([RNSImageLoadingHelper handleRenderingModeForImage:image
                                                                                isTemplate:isTemplate]);
          });
        }
      }];
}

+ (nonnull NSDictionary *)jsonSourceFromImageSource:(nonnull RCTImageSource *)imageSource
{
  return @{
    @"uri" : imageSource.request.URL.absoluteString,
    @"width" : @(imageSource.size.width),
    @"height" : @(imageSource.size.height),
    @"scale" : @(imageSource.scale),
  };
}

+ (nullable UIImage *)symbolImageNamed:(nonnull NSString *)name
{
  UIImage *image = [UIImage systemImageNamed:name];
  if (image == nil) {
    image = [UIImage imageNamed:name];
  }
  return image;
}

+ (nullable UIImage *)handleRenderingModeForImage:(nullable UIImage *)image isTemplate:(BOOL)isTemplate
{
  if (isTemplate) {
    return [image imageWithRenderingMode:UIImageRenderingModeAlwaysTemplate];
  } else {
    return [image imageWithRenderingMode:UIImageRenderingModeAlwaysOriginal];
  }
}

@end
