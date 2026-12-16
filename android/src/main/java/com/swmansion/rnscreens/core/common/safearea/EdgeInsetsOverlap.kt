package com.swmansion.rnscreens.core.common.safearea

import android.view.View

/**
 * Where the layout put a view in an ancestor: the distance from each edge of the ancestor to the
 * same edge of the view.
 */
internal data class PositionInAncestor(
    val fromLeft: Int,
    val fromTop: Int,
    val fromRight: Int,
    val fromBottom: Int,
)

/**
 * The position of this view in [ancestor].
 *
 * The position is the one the layout set, so a translation or a scroll offset does not count.
 *
 * @return null when [ancestor] is not an ancestor of this view
 */
internal fun View.positionIn(ancestor: View): PositionInAncestor? {
    var fromLeft = 0
    var fromTop = 0
    var current = this
    while (current !== ancestor) {
        fromLeft += current.left
        fromTop += current.top
        current = current.parent as? View ?: return null
    }
    val fromRight = ancestor.width - fromLeft - width
    val fromBottom = ancestor.height - fromTop - height

    return PositionInAncestor(fromLeft, fromTop, fromRight, fromBottom)
}

/**
 * Whether the root view is an ancestor of this view.
 *
 * While a screen closes or gets covered, its view is in an overlay that is not connected to the
 * root view. A view in that overlay has no position in the window, and the providers above the
 * screen are not its ancestors.
 *
 * A view is attached again each time it enters or leaves the overlay, so it is sufficient to check
 * this in `onAttachedToWindow`.
 */
internal fun View.isConnectedToRootView(): Boolean = positionIn(rootView) != null

/**
 * The part of these insets that overlaps a view, on each edge.
 *
 * @receiver insets measured from the edges of an ancestor of the view
 * @param position the position of the view in that ancestor
 * @return on each edge, the inset minus the distance from that edge of the ancestor to the same
 * edge of the view, not less than 0 and not more than the inset
 */
internal fun EdgeInsets.overlapping(position: PositionInAncestor): EdgeInsets =
    EdgeInsets(
        overlap(left, position.fromLeft),
        overlap(top, position.fromTop),
        overlap(right, position.fromRight),
        overlap(bottom, position.fromBottom),
    )

private fun overlap(
    inset: Float,
    distance: Int,
): Float = (inset - distance).coerceIn(0f, inset.coerceAtLeast(0f))
