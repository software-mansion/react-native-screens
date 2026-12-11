#pragma once

#import <UIKit/UIKit.h>
#import "RNSReactBaseView.h"
#import "RNSSafeAreaProviding.h"

NS_ASSUME_NONNULL_BEGIN

@interface RNSSafeAreaProviderComponentView : RNSReactBaseView <RNSSafeAreaProviding>

@end

NS_ASSUME_NONNULL_END
