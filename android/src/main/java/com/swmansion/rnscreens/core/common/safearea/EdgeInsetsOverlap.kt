package com.swmansion.rnscreens.core.common.safearea

import android.view.View

/**
 * The part of these insets that overlaps [view], on each edge.
 *
 * The position of [view] is the one the layout set, so a translation or a scroll offset does
 * not count.
 *
 * @receiver insets measured from the edges of [ancestor]
 * @param view the view the insets are for
 * @param ancestor an ancestor of [view]; when it is not one, the insets are returned unchanged
 * @param appliedMargin the margin that the insets added to [view]; the position of [view] is
 * read without it
 * @return on each edge, the inset minus the distance from that edge of [ancestor] to the same
 * edge of [view], not less than 0 and not more than the inset
 */
internal fun EdgeInsets.overlapping(
    view: View,
    ancestor: View,
    appliedMargin: EdgeInsets = EdgeInsets.ZERO,
): EdgeInsets {
    val width = view.width + appliedMargin.left + appliedMargin.right
    val height = view.height + appliedMargin.top + appliedMargin.bottom

    // From an edge of the ancestor to the same edge of the view.
    var leftDistance = -appliedMargin.left
    var topDistance = -appliedMargin.top
    var current = view
    while (current !== ancestor) {
        leftDistance += current.left
        topDistance += current.top
        current = current.parent as? View ?: return this
    }
    val rightDistance = ancestor.width - leftDistance - width
    val bottomDistance = ancestor.height - topDistance - height

    return EdgeInsets(
        overlap(left, leftDistance),
        overlap(top, topDistance),
        overlap(right, rightDistance),
        overlap(bottom, bottomDistance),
    )
}

private fun overlap(
    inset: Float,
    distance: Float,
): Float = (inset - distance).coerceIn(0f, inset.coerceAtLeast(0f))
