// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1

#include "RNSSafeAreaViewShadowNode.h"

#include <react/renderer/components/view/conversions.h>
#include <react/renderer/core/LayoutContext.h>
#include <yoga/Yoga.h>
#include <algorithm>

namespace facebook {
namespace react {

using namespace yoga;

extern const char RNSSafeAreaViewComponentName[] = "RNSSafeAreaView";

// A style value that is not in points (percent, auto) counts as 0 next to an
// inset. Yoga resolves it only during layout, and an edge holds one value.
inline float pointsOrZero(Style::Length styleValue) {
  return styleValue.isPoints() ? styleValue.value().unwrap() : 0;
}

inline Style::Length
applyInset(Style::Length styleValue, bool isEdgeEnabled, float inset) {
  if (!isEdgeEnabled || inset <= 0) {
    return styleValue;
  }
  return Style::Length::points(pointsOrZero(styleValue) + inset);
}

inline Style::Length applyInset(
    Style::Length styleValue,
    Style::Length physicalEdgeValue,
    bool isEdgeEnabled,
    float inset) {
  if (!isEdgeEnabled || inset <= 0) {
    return styleValue;
  }
  return applyInset(
      styleValue.isDefined() ? styleValue : physicalEdgeValue,
      isEdgeEnabled,
      inset);
}

void RNSSafeAreaViewShadowNode::adjustLayoutWithState() {
  ensureUnsealed();

  auto &props = getConcreteProps();
  auto state =
      std::static_pointer_cast<const RNSSafeAreaViewShadowNode::ConcreteState>(
          getState());
  auto insets = state->getData().insets;
  auto edges = props.edges;
  auto &style = props.yogaStyle;

  const bool isRTL = state->getData().isRTL;
  const Edge startSide = isRTL ? Edge::Right : Edge::Left;
  const Edge endSide = isRTL ? Edge::Left : Edge::Right;

  yoga::Style adjustedStyle = yogaNode_.style();

  if (props.mode == RNSSafeAreaViewMode::Padding) {
    adjustedStyle.setPadding(
        Edge::Top, applyInset(style.padding(Edge::Top), edges.top, insets.top));
    adjustedStyle.setPadding(
        Edge::Bottom,
        applyInset(style.padding(Edge::Bottom), edges.bottom, insets.bottom));
    adjustedStyle.setPadding(
        Edge::Start,
        applyInset(
            style.padding(Edge::Start),
            style.padding(startSide),
            edges.start,
            insets.start));
    adjustedStyle.setPadding(
        Edge::End,
        applyInset(
            style.padding(Edge::End),
            style.padding(endSide),
            edges.end,
            insets.end));
  } else {
    adjustedStyle.setMargin(
        Edge::Top, applyInset(style.margin(Edge::Top), edges.top, insets.top));
    adjustedStyle.setMargin(
        Edge::Bottom,
        applyInset(style.margin(Edge::Bottom), edges.bottom, insets.bottom));
    adjustedStyle.setMargin(
        Edge::Start,
        applyInset(
            style.margin(Edge::Start),
            style.margin(startSide),
            edges.start,
            insets.start));
    adjustedStyle.setMargin(
        Edge::End,
        applyInset(
            style.margin(Edge::End),
            style.margin(endSide),
            edges.end,
            insets.end));
  }

  if (adjustedStyle != yogaNode_.style()) {
    yogaNode_.setStyle(adjustedStyle);
    yogaNode_.setDirty(true);
  }
}

} // namespace react
} // namespace facebook
