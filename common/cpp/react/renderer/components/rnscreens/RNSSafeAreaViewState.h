// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1

#pragma once

#include <react/renderer/components/rnscreens/Props.h>
#include <vector>

#ifdef ANDROID
#include <folly/dynamic.h>
#include <react/renderer/mapbuffer/MapBuffer.h>
#include <react/renderer/mapbuffer/MapBufferBuilder.h>
#endif

namespace facebook {
namespace react {

struct RNSSafeAreaViewInsets {
  float top{0};
  float bottom{0};
  float start{0};
  float end{0};
};

/*
 * State for <RNSSafeAreaView> component.
 */
class JSI_EXPORT RNSSafeAreaViewState final {
 public:
  using Shared = std::shared_ptr<const RNSSafeAreaViewState>;

  RNSSafeAreaViewState() {};
  RNSSafeAreaViewState(RNSSafeAreaViewInsets insets_, bool isRTL_)
      : insets(insets_), isRTL(isRTL_) {};

#ifdef ANDROID
  RNSSafeAreaViewState(
      RNSSafeAreaViewState const &previousState,
      folly::dynamic data)
      : insets(insetsFromDynamic(data["insets"])),
        isRTL(data["isRTL"].getBool()) {};
#endif

  RNSSafeAreaViewInsets insets{};
  bool isRTL{false};

#ifdef ANDROID
  inline RNSSafeAreaViewInsets insetsFromDynamic(const folly::dynamic &value) {
    return RNSSafeAreaViewInsets{
        .top = (float)value["top"].getDouble(),
        .bottom = (float)value["bottom"].getDouble(),
        .start = (float)value["start"].getDouble(),
        .end = (float)value["end"].getDouble(),
    };
  }
  folly::dynamic getDynamic() const;
  MapBuffer getMapBuffer() const {
    return MapBufferBuilder::EMPTY();
  };

#endif
};

} // namespace react
} // namespace facebook
