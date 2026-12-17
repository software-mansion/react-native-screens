#import "RNSSafeAreaViewEventEmitter.h"
#import <React/RCTLog.h>

@implementation RNSSafeAreaViewEventEmitter {
  std::shared_ptr<const react::RNSSafeAreaViewEventEmitter> _reactEventEmitter;
}

- (BOOL)emitOnInsetsChange:(NSDirectionalEdgeInsets)total
{
  if (_reactEventEmitter != nullptr) {
    _reactEventEmitter->onInsetsChange(
        {.total = {.top = total.top, .bottom = total.bottom, .start = total.leading, .end = total.trailing}});
    return YES;
  } else {
    RCTLogWarn(@"[RNScreens] Skipped OnInsetsChange event emission due to nullish emitter");
    return NO;
  }
}

- (void)updateEventEmitter:(const std::shared_ptr<const react::RNSSafeAreaViewEventEmitter> &)emitter
{
  _reactEventEmitter = emitter;
}

@end
