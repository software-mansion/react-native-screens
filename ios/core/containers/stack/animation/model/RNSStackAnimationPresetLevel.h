#pragma once

#import <Foundation/Foundation.h>

/**
 * Where a preset name is written in an animation prop.
 */
typedef NS_ENUM(NSInteger, RNSStackAnimationPresetLevel) {
  RNSStackAnimationPresetLevelAnimation,
  RNSStackAnimationPresetLevelTransition,
  RNSStackAnimationPresetLevelMotion,
};
