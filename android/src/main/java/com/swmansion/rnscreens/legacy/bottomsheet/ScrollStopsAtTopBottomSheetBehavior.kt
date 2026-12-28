package com.swmansion.rnscreens.legacy.bottomsheet

import android.graphics.Matrix
import android.view.MotionEvent
import android.view.View
import android.view.ViewGroup
import androidx.coordinatorlayout.widget.CoordinatorLayout
import com.google.android.material.bottomsheet.BottomSheetBehavior
import com.swmansion.rnscreens.legacy.Screen

/**
 * A drag that starts on content that can scroll up scrolls that content and stops at its top.
 *
 * `BottomSheetBehavior` asks whether the content can scroll up only of the one nested-scrolling view
 * it found at its last layout. A list mounted after that layout, a list with nested scrolling
 * disabled, or a list inside a wrapper such as `SwipeRefreshLayout` (which forwards the list's nested
 * scrolls as its own and never scrolls itself) is not that view, so the sheet takes the drag and
 * moves instead of the list. This behavior asks the views under the touch instead.
 *
 * `BottomSheetBehavior` also hands the rest of such a drag to the sheet as soon as the list reaches
 * its top, so a sheet with a single detent is dismissed mid-gesture: a list scrolled down by less
 * than the length of one drag can't be scrolled back up without closing the sheet. A drag that
 * starts with the content already at its top moves the sheet as before.
 */
internal class ScrollStopsAtTopBottomSheetBehavior : BottomSheetBehavior<Screen>() {
    // Whether the ongoing touch started on content that can scroll up. Set on every touch down.
    private var touchStartedOnScrolledContent = false

    override fun onInterceptTouchEvent(
        parent: CoordinatorLayout,
        child: Screen,
        event: MotionEvent,
    ): Boolean {
        if (event.actionMasked == MotionEvent.ACTION_DOWN) {
            touchStartedOnScrolledContent = canScrollUpAt(child, event.x, event.y)
        }
        // The content scrolls during this drag, so the sheet's drag helper must not capture it.
        if (touchStartedOnScrolledContent && event.actionMasked == MotionEvent.ACTION_MOVE) {
            return false
        }
        return super.onInterceptTouchEvent(parent, child, event)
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
        if (touchStartedOnScrolledContent && dy < 0 && !target.canScrollVertically(-1)) {
            return
        }
        super.onNestedPreScroll(coordinatorLayout, child, target, dx, dy, consumed, type)
    }

    // Whether `view` is visible under (x, y), a point in the coordinates of its parent's content,
    // and it or one of its descendants under that point can scroll up. The point is mapped into each
    // view the same way `ViewGroup` maps a touch: through the view's position, scroll and transform.
    private fun canScrollUpAt(
        view: View,
        x: Float,
        y: Float,
    ): Boolean {
        if (view.visibility != View.VISIBLE) {
            return false
        }
        val point = floatArrayOf(x - view.left, y - view.top)
        if (!view.matrix.isIdentity) {
            val inverse = Matrix()
            if (!view.matrix.invert(inverse)) {
                return false
            }
            inverse.mapPoints(point)
        }
        val (localX, localY) = point
        if (localX < 0 || localY < 0 || localX >= view.width || localY >= view.height) {
            return false
        }
        if (view.canScrollVertically(-1)) {
            return true
        }
        if (view !is ViewGroup) {
            return false
        }
        for (i in view.childCount - 1 downTo 0) {
            if (canScrollUpAt(view.getChildAt(i), localX + view.scrollX, localY + view.scrollY)) {
                return true
            }
        }
        return false
    }
}
