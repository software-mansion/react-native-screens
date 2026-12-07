#pragma once

#import <Foundation/Foundation.h>
#import "RNSStackAnimationConfig.h"

NS_ASSUME_NONNULL_BEGIN

@interface RNSStackAnimationCustomTransitionConfig : NSObject <RNSStackAnimationTransitionConfig>

@property (nonatomic, readonly) id<RNSStackAnimationMotionConfig> enter;
@property (nonatomic, readonly) id<RNSStackAnimationMotionConfig> exit;

- (instancetype)initWithEnter:(id<RNSStackAnimationMotionConfig>)enter exit:(id<RNSStackAnimationMotionConfig>)exit;

@end

NS_ASSUME_NONNULL_END
