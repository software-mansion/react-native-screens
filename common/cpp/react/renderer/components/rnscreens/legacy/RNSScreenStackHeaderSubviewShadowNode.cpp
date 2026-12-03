#include "RNSScreenStackHeaderSubviewShadowNode.h"

namespace facebook::react {

extern const char RNSScreenStackHeaderSubviewComponentName[] =
    "RNSScreenStackHeaderSubview";

void RNSScreenStackHeaderSubviewShadowNode::layout(
    LayoutContext layoutContext) {
  YogaLayoutableShadowNode::layout(layoutContext);
  applyFrameCorrections();
}

void RNSScreenStackHeaderSubviewShadowNode::applyFrameCorrections() {
  ensureUnsealed();

  const auto &stateData = getStateData();
  layoutMetrics_.frame.origin.x = stateData.contentOffset.x;
  layoutMetrics_.frame.origin.y = stateData.contentOffset.y;
}

#if !defined(ANDROID)
void RNSScreenStackHeaderSubviewShadowNode::applyMaxWidth(Float maxWidth) {
  ensureUnsealed();

  // The max width from props wins when it is smaller. A non-positive width
  // (slot not known) restores the max width from props. A max width in percent
  // can't be compared with the slot here (the size of the parent is not known
  // yet), so the slot wins then: the title must not overlap the bar items.
  const auto propsMaxWidth =
      getConcreteProps().yogaStyle.maxDimension(yoga::Dimension::Width);
  const bool usePropsMaxWidth = maxWidth <= 0 ||
      (propsMaxWidth.isPoints() && propsMaxWidth.value().unwrap() <= maxWidth);

  const auto newMaxWidth = usePropsMaxWidth
      ? propsMaxWidth
      : yoga::StyleSizeLength::points(maxWidth);

  auto style = yogaNode_.style();
  if (style.maxDimension(yoga::Dimension::Width) == newMaxWidth) {
    return;
  }
  style.setMaxDimension(yoga::Dimension::Width, newMaxWidth);
  yogaNode_.setStyle(style);
  yogaNode_.setDirty(true);
}
#endif // !ANDROID

} // namespace facebook::react
