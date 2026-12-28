package com.swmansion.rnscreens.legacy.bottomsheet

import android.view.View
import androidx.coordinatorlayout.widget.CoordinatorLayout
import androidx.core.view.ViewCompat
import com.google.android.material.bottomsheet.BottomSheetBehavior
import com.swmansion.rnscreens.legacy.Screen
import kotlin.math.abs

/**
 * A drag that starts on a scrolled list scrolls the list and stops at its top.
 *
 * `BottomSheetBehavior` hands the rest of such a drag to the sheet as soon as the list reaches
 * its top, so a sheet with a single detent is dismissed mid-gesture: a list scrolled down by less
 * than the length of one drag can't be scrolled back up without closing the sheet. A drag that
 * starts with the list already at its top moves the sheet as before.
 *
 * `BottomSheetBehavior` also hides a sheet with a single detent after any drag on its content that
 * moved it, however short or slow. Such a drag here hides the sheet by the rule a drag on the rest of
 * the sheet follows: the finger lifts while moving down faster than the significant velocity
 * threshold, or with the sheet past halfway down. Any other release returns the sheet to its detent.
 */
internal class ScrollStopsAtTopBottomSheetBehavior : BottomSheetBehavior<Screen>() {
    // Whether the ongoing touch nested scroll started with its target scrolled away from its top.
    // Set when this behavior accepts a touch nested scroll and cleared when it stops; in between
    // `CoordinatorLayout` dispatches the nested scroll callbacks of that type to this behavior only.
    private var nestedScrollStartedScrolled = false

    // Whether the ongoing touch nested scroll has moved the sheet.
    private var nestedScrollMovedSheet = false

    // How fast the content moved down the screen as the finger lifted, in pixels per second. The
    // target reports it before it stops its nested scroll, and only above its own fling threshold.
    private var releaseVelocityDown = 0f

    override fun onStartNestedScroll(
        coordinatorLayout: CoordinatorLayout,
        child: Screen,
        directTargetChild: View,
        target: View,
        axes: Int,
        type: Int,
    ): Boolean {
        val accepted = super.onStartNestedScroll(coordinatorLayout, child, directTargetChild, target, axes, type)
        if (accepted && type == ViewCompat.TYPE_TOUCH) {
            nestedScrollStartedScrolled = target.canScrollVertically(-1)
            nestedScrollMovedSheet = false
            releaseVelocityDown = 0f
        }
        return accepted
    }

    override fun onNestedPreScroll(
        coordinatorLayout: CoordinatorLayout,
        child: Screen,
        target: View,
        dx: Int,
        dy: Int,
        consumed: IntArray,
        type: Int,
    ) {
        if (nestedScrollStartedScrolled && dy < 0 && !target.canScrollVertically(-1)) {
            return
        }
        val top = child.top
        super.onNestedPreScroll(coordinatorLayout, child, target, dx, dy, consumed, type)
        if (type == ViewCompat.TYPE_TOUCH && child.top != top) {
            nestedScrollMovedSheet = true
        }
    }

    override fun onNestedPreFling(
        coordinatorLayout: CoordinatorLayout,
        child: Screen,
        target: View,
        velocityX: Float,
        velocityY: Float,
    ): Boolean {
        // A scroll's velocity points toward the content's end, so a finger moving down gives a negative one.
        releaseVelocityDown = if (abs(velocityY) > abs(velocityX)) -velocityY else 0f
        return super.onNestedPreFling(coordinatorLayout, child, target, velocityX, velocityY)
    }

    override fun onStopNestedScroll(
        coordinatorLayout: CoordinatorLayout,
        child: Screen,
        target: View,
        type: Int,
    ) {
        if (type == ViewCompat.TYPE_TOUCH) {
            nestedScrollStartedScrolled = false
            val movedSheet = nestedScrollMovedSheet
            nestedScrollMovedSheet = false
            if (
                movedSheet &&
                skipCollapsed &&
                state == STATE_DRAGGING &&
                child.top > expandedOffset &&
                !releasedToHide(coordinatorLayout, child)
            ) {
                state = STATE_EXPANDED
                return
            }
        }
        super.onStopNestedScroll(coordinatorLayout, child, target, type)
    }

    // The rule `BottomSheetBehavior` applies when a drag on the sheet itself is released.
    private fun releasedToHide(
        parent: CoordinatorLayout,
        child: Screen,
    ): Boolean = releaseVelocityDown > significantVelocityThreshold || child.top > (parent.height + expandedOffset) / 2
}
