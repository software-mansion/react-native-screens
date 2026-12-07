#pragma once

// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1

#import <UIKit/UIKit.h>
#import "RNSReactBaseView.h"
#import "RNSSafeAreaProviding.h"

NS_ASSUME_NONNULL_BEGIN

@interface RNSSafeAreaViewComponentView : RNSReactBaseView <RNSSafeAreaProviding>

@end

NS_ASSUME_NONNULL_END
