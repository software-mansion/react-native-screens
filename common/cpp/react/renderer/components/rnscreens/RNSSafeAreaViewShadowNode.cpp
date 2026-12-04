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

struct EdgeValues {
  Style::Length top;
  Style::Length bottom;
  Style::Length start;
  Style::Length end;
  Style::Length left;
  Style::Length right;
  Style::Length horizontal;
};

inline EdgeValues paddingValues(const yoga::Style &style) {
  return {
      .top = style.padding(Edge::Top),
      .bottom = style.padding(Edge::Bottom),
      .start = style.padding(Edge::Start),
      .end = style.padding(Edge::End),
      .left = style.padding(Edge::Left),
      .right = style.padding(Edge::Right),
      .horizontal = style.padding(Edge::Horizontal),
  };
}

inline EdgeValues marginValues(const yoga::Style &style) {
  return {
      .top = style.margin(Edge::Top),
      .bottom = style.margin(Edge::Bottom),
      .start = style.margin(Edge::Start),
      .end = style.margin(Edge::End),
      .left = style.margin(Edge::Left),
      .right = style.margin(Edge::Right),
      .horizontal = style.margin(Edge::Horizontal),
  };
}

inline Style::Length firstDefined(Style::Length first, Style::Length second) {
  return first.isDefined() ? first : second;
}

// A style value that is not in points (percent, auto) counts as 0 next to an
// inset. Yoga resolves it only during layout, and an edge holds one value.
inline float pointsOrZero(Style::Length styleValue) {
  return styleValue.isPoints() ? styleValue.value().unwrap() : 0;
}

template <typename EdgeMode>
inline Style::Length applyInset(
    Style::Length styleValue,
    Style::Length fallbackValue,
    EdgeMode edgeMode,
    float inset) {
  if (edgeMode == EdgeMode::Off) {
    return styleValue;
  }

  const float stylePoints =
      pointsOrZero(firstDefined(styleValue, fallbackValue));
  if (inset <= 0) {
    // Without an inset the style value stays, also when it is not in points.
    // Only `maximum` changes it: a negative value becomes 0.
    const bool isNegativeUnderMaximum =
        edgeMode == EdgeMode::Maximum && stylePoints < 0;
    return isNegativeUnderMaximum ? Style::Length::points(0) : styleValue;
  }

  const float edgePoints = edgeMode == EdgeMode::Maximum
      ? std::max(stylePoints, inset)
      : stylePoints + inset;
  return Style::Length::points(edgePoints);
}

void RNSSafeAreaViewShadowNode::adjustLayoutWithState() {
  ensureUnsealed();

  auto &props = getConcreteProps();
  auto state =
      std::static_pointer_cast<const RNSSafeAreaViewShadowNode::ConcreteState>(
          getState());
  auto insets = state->getData().insets;
  auto edges = props.edges;
  const bool isPadding = props.mode == RNSSafeAreaViewMode::Padding;
  const bool isRTL = state->getData().isRTL;

  auto values = isPadding ? paddingValues(props.yogaStyle)
                          : marginValues(props.yogaStyle);

  // In RTL React Native moves `Left` / `Right` of a style to `Start` / `End`
  // before the layout, unless the app turned that off. The same is done here,
  // so that it does not overwrite the edges written below.
  if (getLayoutMetrics().wasLeftAndRightSwapped) {
    values.start = firstDefined(values.left, values.start);
    values.end = firstDefined(values.right, values.end);
    values.left = Style::Length::undefined();
    values.right = Style::Length::undefined();
  }

  auto startFallback =
      firstDefined(isRTL ? values.right : values.left, values.horizontal);
  auto endFallback =
      firstDefined(isRTL ? values.left : values.right, values.horizontal);

  auto top = applyInset(values.top, {}, edges.top, insets.top);
  auto bottom = applyInset(values.bottom, {}, edges.bottom, insets.bottom);
  auto start =
      applyInset(values.start, startFallback, edges.start, insets.start);
  auto end = applyInset(values.end, endFallback, edges.end, insets.end);

  yoga::Style adjustedStyle = yogaNode_.style();

  if (isPadding) {
    adjustedStyle.setPadding(Edge::Top, top);
    adjustedStyle.setPadding(Edge::Bottom, bottom);
    adjustedStyle.setPadding(Edge::Start, start);
    adjustedStyle.setPadding(Edge::End, end);
    adjustedStyle.setPadding(Edge::Left, values.left);
    adjustedStyle.setPadding(Edge::Right, values.right);
  } else {
    adjustedStyle.setMargin(Edge::Top, top);
    adjustedStyle.setMargin(Edge::Bottom, bottom);
    adjustedStyle.setMargin(Edge::Start, start);
    adjustedStyle.setMargin(Edge::End, end);
    adjustedStyle.setMargin(Edge::Left, values.left);
    adjustedStyle.setMargin(Edge::Right, values.right);
  }

  if (adjustedStyle != yogaNode_.style()) {
    yogaNode_.setStyle(adjustedStyle);
    yogaNode_.setDirty(true);
  }
}

} // namespace react
} // namespace facebook
