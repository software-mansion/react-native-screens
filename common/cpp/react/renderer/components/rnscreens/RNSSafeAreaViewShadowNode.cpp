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

inline Style::Length valueFromEdges(
    Style::Length edge,
    Style::Length axis,
    Style::Length defaultValue) {
  if (edge.isDefined()) {
    return edge;
  }
  if (axis.isDefined()) {
    return axis;
  }
  return defaultValue;
}

// A style value that is not in points (percent, auto) counts as 0 next to an
// inset. Yoga resolves it only during layout, and an edge holds one value.
inline float pointsOrZero(Style::Length styleValue) {
  return styleValue.isPoints() ? styleValue.value().unwrap() : 0;
}

void RNSSafeAreaViewShadowNode::adjustLayoutWithState() {
  ensureUnsealed();

  auto &props = getConcreteProps();
  auto state =
      std::static_pointer_cast<const RNSSafeAreaViewShadowNode::ConcreteState>(
          getState());
  auto stateData = state->getData();
  auto edges = props.edges;
  const bool isPadding = props.mode == RNSSafeAreaViewMode::Padding;

  yoga::Style adjustedStyle = props.yogaStyle;

  auto applyInset = [&adjustedStyle, &props, isPadding](
                        Edge edge, Edge axis, bool isEdgeEnabled, float inset) {
    if (!isEdgeEnabled || inset <= 0) {
      return;
    }

    if (isPadding) {
      auto styleValue = valueFromEdges(
          props.yogaStyle.padding(edge),
          props.yogaStyle.padding(axis),
          props.yogaStyle.padding(Edge::All));
      adjustedStyle.setPadding(
          edge, Style::Length::points(pointsOrZero(styleValue) + inset));
    } else {
      auto styleValue = valueFromEdges(
          props.yogaStyle.margin(edge),
          props.yogaStyle.margin(axis),
          props.yogaStyle.margin(Edge::All));
      adjustedStyle.setMargin(
          edge, Style::Length::points(pointsOrZero(styleValue) + inset));
    }
  };

  applyInset(Edge::Top, Edge::Vertical, edges.top, stateData.insets.top);
  applyInset(Edge::Left, Edge::Horizontal, edges.left, stateData.insets.left);
  applyInset(
      Edge::Right, Edge::Horizontal, edges.right, stateData.insets.right);
  applyInset(
      Edge::Bottom, Edge::Vertical, edges.bottom, stateData.insets.bottom);

  auto currentStyle = yogaNode_.style();
  if (adjustedStyle.padding(Edge::Top) != currentStyle.padding(Edge::Top) ||
      adjustedStyle.padding(Edge::Left) != currentStyle.padding(Edge::Left) ||
      adjustedStyle.padding(Edge::Right) != currentStyle.padding(Edge::Right) ||
      adjustedStyle.padding(Edge::Bottom) !=
          currentStyle.padding(Edge::Bottom) ||
      adjustedStyle.margin(Edge::Top) != currentStyle.margin(Edge::Top) ||
      adjustedStyle.margin(Edge::Left) != currentStyle.margin(Edge::Left) ||
      adjustedStyle.margin(Edge::Right) != currentStyle.margin(Edge::Right) ||
      adjustedStyle.margin(Edge::Bottom) != currentStyle.margin(Edge::Bottom)) {
    yogaNode_.setStyle(adjustedStyle);
    yogaNode_.setDirty(true);
  }
}

} // namespace react
} // namespace facebook
