package com.swmansion.rnscreens.core.utils

import android.graphics.drawable.ColorDrawable
import android.view.View
import android.view.ViewGroup
import androidx.fragment.app.Fragment
import androidx.fragment.app.findFragment

internal fun View.parentAsView() = this.parent as? View

internal fun View.parentAsViewGroup() = this.parent as? ViewGroup

internal fun View.recycle(): View {
    // screen fragments reuse view instances instead of creating new ones. In order to reuse a given
    // view it needs to be detached from the view hierarchy to allow the fragment to attach it back.
    this.parentAsViewGroup()?.let { parent ->
        parent.endViewTransition(this)
        parent.removeView(this)
    }

    // view detached from fragment manager get their visibility changed to GONE after their state is
    // dumped. Since we don't restore the state but want to reuse the view we need to change
    // visibility back to VISIBLE in order for the fragment manager to animate in the view.
    this.visibility = View.VISIBLE

    // Needed for cases where the Screen is is animated by translationY manipulation (e.g. formSheet)
    // and then reused (reattached).
    this.translationY = 0f

    return this
}

internal fun View.maybeBgColor(): Int? {
    val bgDrawable = this.background
    if (bgDrawable is ColorDrawable) {
        return bgDrawable.color
    }
    return null
}

internal fun View.asViewGroupOrNull(): ViewGroup? = this as? ViewGroup

internal fun View.findFragmentOrNull(): Fragment? =
    try {
        this.findFragment()
    } catch (_: IllegalStateException) {
        null
    }

/**
 * This will fail in case the view has been measured with (0, 0) dimensions and laid out
 * before being attached to window.
 */
internal fun View.isMeasured(): Boolean = this.measuredWidth != 0 || this.measuredHeight != 0 || this.isLaidOut

internal fun View.detachFromCurrentParent() {
    (parent as? ViewGroup)?.removeView(this)
}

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
