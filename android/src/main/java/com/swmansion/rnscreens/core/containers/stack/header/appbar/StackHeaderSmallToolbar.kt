package com.swmansion.rnscreens.core.containers.stack.header.appbar

import android.content.Context
import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.util.Log
import android.view.Gravity
import android.view.View
import android.view.ViewGroup.LayoutParams.WRAP_CONTENT
import android.widget.ImageView
import androidx.appcompat.widget.Toolbar
import androidx.core.view.children
import androidx.core.view.isInvisible
import com.google.android.material.appbar.MaterialToolbar

/**
 * Toolbar of a small header. It exists to place the leading view before the title, as in the
 * collapsing headers. Toolbar lays out custom views after the title and has only one slot between
 * the navigation button and the title: the logo. An invisible logo of the leading view's size
 * reserves the space there, and the leading view gets the logo's frame.
 *
 * This relies on implementation details of Toolbar and MaterialToolbar (verified against appcompat
 * 1.7.1 and 1.8.0, and Material 1.14.0). It MUST be re-verified every time one of them is bumped.
 *
 * The logo is reserved for the leading view: setting it elsewhere removes or replaces the spacer.
 */
internal class StackHeaderSmallToolbar(
    context: Context,
) : MaterialToolbar(context) {
    private var leadingView: View? = null
    private var leadingSpacer: ImageView? = null

    /** Adds [view], which must have no parent, as the leading view. Call at most once. */
    internal fun addLeadingView(view: View) {
        check(leadingView == null) { "[RNScreens] Toolbar already has a leading view." }

        val placeholder = ColorDrawable(Color.TRANSPARENT)
        logo = placeholder
        val spacer = children.filterIsInstance<ImageView>().firstOrNull { it.drawable === placeholder }
        if (spacer == null) {
            Log.e(TAG, "[RNScreens] Toolbar has no logo view, the leading view is placed after the title.")
            logo = null
            addView(view, Toolbar.LayoutParams(WRAP_CONTENT, WRAP_CONTENT, Gravity.START))
            return
        }

        // Takes space, but Android dispatches no touches to it and it is not an accessibility node.
        spacer.isInvisible = true

        // The copy keeps the logo's view type. Toolbar measures and lays out custom views and the
        // system views it has created itself, so it leaves this one to us.
        val params = Toolbar.LayoutParams(spacer.layoutParams as Toolbar.LayoutParams)
        // Toolbar creates the logo with WRAP_CONTENT params. Set them anyway: an exact size from a
        // different default would reach the view as an EXACTLY spec, and the view may take it as
        // its new size.
        params.width = WRAP_CONTENT
        params.height = WRAP_CONTENT
        // After the spacer, so the leading view is the later child and gets the touches first, also
        // in hit testing that does not skip INVISIBLE children.
        addView(view, params)

        // Toolbar lays out the logo before the title. After super.onLayout would be too late:
        // MaterialToolbar takes the view as a bound for a centered title and would see its old frame.
        spacer.addOnLayoutChangeListener { _, left, top, right, bottom, _, _, _, _ ->
            // The view may have moved to the toolbar of a rebuilt header.
            if (view.parent === this) {
                view.layout(left, top, right, bottom)
            }
        }

        leadingView = view
        leadingSpacer = spacer
    }

    override fun onMeasure(
        widthMeasureSpec: Int,
        heightMeasureSpec: Int,
    ) {
        val view = leadingView
        val spacer = leadingSpacer
        if (view != null && spacer != null && view.parent === this) {
            measureChild(view, widthMeasureSpec, heightMeasureSpec)

            // Writing the fields instead of setting the params does not request layout.
            val params = spacer.layoutParams
            params.width = view.measuredWidth
            params.height = view.measuredHeight
            // Otherwise the listener runs only when the spacer's frame changes, and a leading view
            // that was re-measured at the same frame is not laid out again.
            spacer.forceLayout()
        }

        super.onMeasure(widthMeasureSpec, heightMeasureSpec)
    }

    private companion object {
        private const val TAG = "StackHeaderSmallToolbar"
    }
}
