#pragma once

#import <UIKit/UIKit.h>
#import "RNSContainedModalPresentationContextProviding.h"
#import "RNSReactBaseView.h"

NS_ASSUME_NONNULL_BEGIN

@interface RNSContainedModalProviderComponentView : RNSReactBaseView <RNSContainedModalPresentationContextProviding>

@end

NS_ASSUME_NONNULL_END
