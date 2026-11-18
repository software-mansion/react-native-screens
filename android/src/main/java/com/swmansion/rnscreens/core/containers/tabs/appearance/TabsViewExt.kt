package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.view.View
import android.view.ViewGroup

/**
 * Sets the start and end margins, which follow the layout direction, unlike the left and right ones. A view
 * whose direction is not resolved yet (before its first measure) reads as LTR, and its relative margins
 * resolve with it. Writes nothing when the margins are relative, equal, and resolved to the same left and
 * right ones for the params' direction, so a repeated call requests no layout; another writer of the left
 * and right margins makes it write again. No-op without margin params.
 */
internal fun View.setRelativeMargins(
    startPx: Int,
    endPx: Int,
) {
    val params = layoutParams as? ViewGroup.MarginLayoutParams ?: return
    val isRtl = params.layoutDirection == View.LAYOUT_DIRECTION_RTL
    val isApplied =
        params.isMarginRelative &&
            params.marginStart == startPx &&
            params.marginEnd == endPx &&
            params.leftMargin == (if (isRtl) endPx else startPx) &&
            params.rightMargin == (if (isRtl) startPx else endPx)
    if (isApplied) {
        return
    }
    params.marginStart = startPx
    params.marginEnd = endPx
    layoutParams = params
}
