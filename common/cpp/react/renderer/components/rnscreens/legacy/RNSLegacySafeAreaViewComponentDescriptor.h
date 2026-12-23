// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1

#pragma once

#include <react/renderer/components/rnscreens/legacy/RNSLegacySafeAreaViewShadowNode.h>
#include <react/renderer/core/ConcreteComponentDescriptor.h>

namespace facebook::react {

/*
 * Descriptor for <RNSLegacySafeAreaView> component.
 */
class RNSLegacySafeAreaViewComponentDescriptor final
    : public ConcreteComponentDescriptor<RNSLegacySafeAreaViewShadowNode> {
 public:
  using ConcreteComponentDescriptor::ConcreteComponentDescriptor;

  void adopt(ShadowNode &shadowNode) const override {
    react_native_assert(
        dynamic_cast<RNSLegacySafeAreaViewShadowNode *>(&shadowNode));

    auto &concreteShadowNode =
        static_cast<RNSLegacySafeAreaViewShadowNode &>(shadowNode);
    concreteShadowNode.adjustLayoutWithState();

    ConcreteComponentDescriptor::adopt(shadowNode);
  }
};

} // namespace facebook::react
