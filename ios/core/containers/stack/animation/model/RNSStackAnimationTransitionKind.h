#pragma once

#import <Foundation/Foundation.h>

/**
 * A replace plays one of the two, see `replaceAnimation`.
 */
typedef NS_ENUM(NSInteger, RNSStackAnimationTransitionKind) {
  RNSStackAnimationTransitionKindPush,
  RNSStackAnimationTransitionKindPop,
};
