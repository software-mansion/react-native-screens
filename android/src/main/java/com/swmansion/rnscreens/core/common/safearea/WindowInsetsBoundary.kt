package com.swmansion.rnscreens.core.common.safearea

import android.view.View
import android.view.ViewParent

/**
 * Marks a view that can end outside the window and that adds the part outside the window to the
 * window inset of its descendants on that edge.
 *
 * A descendant needs only the part of an inset that overlaps it: the inset minus its distance from
 * the edge where the inset starts. Usually that is the edge of the window. The increased inset
 * starts at the edge of this view, so the distance from the window gives too much.
 *
 * For example, an expanded inline app bar moves the bottom of the screen content 70 dp below the
 * window. With a navigation bar of 48 dp, the content gets a bottom inset of 118 dp. A view 40 dp
 * above the bottom of the content needs 118 - 40 = 78 dp. Measured from the window, it would get
 * all 118 dp, because it ends 30 dp below the window.
 *
 * This view can also end inside the window. Then the distance from the window is the correct one.
 * Thus a descendant calculates both and uses the smaller result.
 */
internal interface WindowInsetsBoundary

/**
 * @return the nearest [WindowInsetsBoundary] among [start] and its ancestors, null when there is
 * none
 */
internal fun findWindowInsetsBoundary(start: ViewParent?): View? {
    var current = start
    while (current != null && current !is WindowInsetsBoundary) {
        current = current.parent
    }
    return current as? View
}
