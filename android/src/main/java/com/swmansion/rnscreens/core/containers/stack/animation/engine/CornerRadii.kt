package com.swmansion.rnscreens.core.containers.stack.animation.engine

import android.graphics.Rect
import android.os.Build
import android.view.RoundedCorner
import android.view.View
import android.view.WindowManager
import androidx.annotation.RequiresApi

private val CORNER_POSITIONS =
    intArrayOf(
        RoundedCorner.POSITION_TOP_LEFT,
        RoundedCorner.POSITION_TOP_RIGHT,
        RoundedCorner.POSITION_BOTTOM_RIGHT,
        RoundedCorner.POSITION_BOTTOM_LEFT,
    )

/**
 * The radii of a view's four corners in pixels.
 */
internal data class CornerRadii(
    val topLeft: Float,
    val topRight: Float,
    val bottomRight: Float,
    val bottomLeft: Float,
) {
    val isUniform: Boolean
        get() = topLeft == topRight && topRight == bottomRight && bottomRight == bottomLeft

    val smallest: Float
        get() = minOf(topLeft, topRight, bottomRight, bottomLeft)

    fun toPathRadii() = floatArrayOf(topLeft, topLeft, topRight, topRight, bottomRight, bottomRight, bottomLeft, bottomLeft)

    companion object {
        internal val ZERO = uniform(0f)

        internal fun uniform(radius: Float) = CornerRadii(radius, radius, radius, radius)

        /**
         * The system's window corner radius on every corner of [view] that lies on a corner of its window, 0 on the
         * others. The view must be laid out, and neither it nor its ancestors transformed.
         */
        internal fun system(view: View): CornerRadii {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return ZERO
            val radius = windowCornerRadius(view)
            if (radius == 0f) return ZERO

            val origin = IntArray(2).also(view::getLocationInWindow)
            val bounds = Rect(origin[0], origin[1], origin[0] + view.width, origin[1] + view.height)
            val window = Rect(0, 0, view.rootView.width, view.rootView.height)
            return CornerRadii(
                topLeft = if (reachesCorner(bounds, window, RoundedCorner.POSITION_TOP_LEFT)) radius else 0f,
                topRight = if (reachesCorner(bounds, window, RoundedCorner.POSITION_TOP_RIGHT)) radius else 0f,
                bottomRight = if (reachesCorner(bounds, window, RoundedCorner.POSITION_BOTTOM_RIGHT)) radius else 0f,
                bottomLeft = if (reachesCorner(bounds, window, RoundedCorner.POSITION_BOTTOM_LEFT)) radius else 0f,
            )
        }
    }
}

// One radius for all corners, the smallest of the display's corners that the window shares, as the system picks for
// its own window corners.
@RequiresApi(Build.VERSION_CODES.S)
private fun windowCornerRadius(view: View): Float {
    val insets = view.rootWindowInsets ?: return 0f
    val display =
        view.context
            .getSystemService(WindowManager::class.java)
            .maximumWindowMetrics.bounds
    val window = windowOnScreen(view)
    var radius: Int? = null
    for (position in CORNER_POSITIONS) {
        // The display's corners outside the window may be missing from the window's insets.
        if (!reachesCorner(window, display, position)) continue
        // A display corner inside the window without a radius is square, and the system's window radius is then 0.
        val cornerRadius = insets.getRoundedCorner(position)?.radius ?: return 0f
        radius = minOf(radius ?: cornerRadius, cornerRadius)
    }
    return radius?.toFloat() ?: 0f
}

// The view's own window, which can be a dialog; the context's window manager describes the activity's window.
private fun windowOnScreen(view: View): Rect {
    val root = view.rootView
    val origin = IntArray(2).also(root::getLocationOnScreen)
    return Rect(origin[0], origin[1], origin[0] + root.width, origin[1] + root.height)
}

private fun reachesCorner(
    inner: Rect,
    outer: Rect,
    position: Int,
): Boolean =
    when (position) {
        RoundedCorner.POSITION_TOP_LEFT -> inner.left <= outer.left && inner.top <= outer.top
        RoundedCorner.POSITION_TOP_RIGHT -> inner.right >= outer.right && inner.top <= outer.top
        RoundedCorner.POSITION_BOTTOM_RIGHT -> inner.right >= outer.right && inner.bottom >= outer.bottom
        else -> inner.left <= outer.left && inner.bottom >= outer.bottom
    }
