#pragma once

#ifdef ANDROID
#include <fbjni/fbjni.h>
#endif // ANDROID
#include <react/debug/react_native_assert.h>
#include <react/renderer/components/rnscreens/Props.h>
#include <react/renderer/core/ConcreteComponentDescriptor.h>
#include "RNSScreenStackHeaderSubviewShadowNode.h"
#include "utils/RectUtil.h"

namespace facebook::react {

using namespace rnscreens;

class RNSScreenStackHeaderSubviewComponentDescriptor final
    : public ConcreteComponentDescriptor<
          RNSScreenStackHeaderSubviewShadowNode> {
 public:
  using ConcreteComponentDescriptor::ConcreteComponentDescriptor;

  void adopt(ShadowNode &shadowNode) const override {
    // Note: Be very careful with calling `shadowNode.setSize` here. By doing
    // that, you are likely to introduce a regressions on both platforms. See:
    // https://github.com/software-mansion/react-native-screens/pull/2905

    ConcreteComponentDescriptor::adopt(shadowNode);

#if !defined(ANDROID)
    // Yoga does not know about the native items of the navigation bar (back
    // button, Liquid Glass backgrounds, spacing), so it can lay out the title
    // wider than the slot UIKit gives to it. Native side reports the width of
    // that slot, and we cap the title with it. `maxWidth` (unlike `setSize`)
    // still lets the title resize when its content changes.
    // See: https://github.com/software-mansion/react-native-screens/issues/5169
    auto &subviewShadowNode =
        static_cast<RNSScreenStackHeaderSubviewShadowNode &>(shadowNode);
    const auto type = subviewShadowNode.getConcreteProps().type;
    const auto availableWidth = subviewShadowNode.getStateData().availableWidth;
    if (type == RNSScreenStackHeaderSubviewType::Center ||
        type == RNSScreenStackHeaderSubviewType::Title) {
      // Non-positive width means that the slot is being measured again, so
      // the previous cap must be removed.
      subviewShadowNode.applyMaxWidth(availableWidth);
    }
#endif // !ANDROID
  }
};

} // namespace facebook::react
