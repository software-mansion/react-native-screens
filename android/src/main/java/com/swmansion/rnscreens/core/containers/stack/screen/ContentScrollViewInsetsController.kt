package com.swmansion.rnscreens.core.containers.stack.screen

import android.view.View
import android.view.ViewGroup
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.overlapping
import com.swmansion.rnscreens.core.common.safearea.positionIn
import java.lang.ref.WeakReference

/**
 * Sets the insets of the content scroll view of a screen: the larger of the interface and the
 * system insets that overlap the scroll view.
 */
internal class ContentScrollViewInsetsController(
    private val item: StackContainerItem,
) {
    // The scroll view whose insets were set. It gets 0 when it is no longer the content scroll
    // view, or when the screen turns the insets off.
    private var scrollViewWithInsets = WeakReference<ViewGroup>(null)

    internal fun update(wrapper: StackScreenWrapper) {
        val scrollView = findScrollViewToInset(wrapper)

        val previousScrollView = scrollViewWithInsets.get()
        if (previousScrollView !== scrollView) {
            previousScrollView?.let { item.setContentScrollViewInsets(it, 0, 0) }
            scrollViewWithInsets = WeakReference(scrollView)
        }
        if (scrollView == null) {
            return
        }

        val insets = resolveInsetsOverlapping(scrollView, wrapper)
        item.setContentScrollViewInsets(scrollView, insets.top.toInt(), insets.bottom.toInt())
    }

    private fun findScrollViewToInset(wrapper: StackScreenWrapper): ViewGroup? {
        if (!item.automaticallyAdjustsContentScrollViewInsets) {
            return null
        }

        val scrollView = item.findContentScrollView() ?: return null

        // The scroll view can be in a stack nested in this screen. Then the wrapper of the nested
        // screen sets its insets.
        val nearestWrapper = scrollView.findAncestorStackScreenWrapper()
        return scrollView.takeIf { nearestWrapper === wrapper }
    }

    /**
     * An inline collapsing app bar collapses before the scroll view reaches its end. Thus the
     * bottom insets are measured from the bottom edge of [wrapper], also while it ends below the
     * window.
     */
    private fun resolveInsetsOverlapping(
        scrollView: View,
        wrapper: StackScreenWrapper,
    ): EdgeInsets {
        val interfaceInsets =
            wrapper.getInterfaceInsets().let { it.copy(bottom = it.bottom - wrapper.heightBelowCoordinatorLayout()) }
        val systemInsets =
            ViewCompat
                .getRootWindowInsets(wrapper)
                ?.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                ?.let { EdgeInsets.fromInsets(it) } ?: EdgeInsets.ZERO

        val positionInWrapper = scrollView.positionIn(wrapper)
        val positionInRoot = scrollView.positionIn(wrapper.rootView)

        return EdgeInsets.max(
            positionInWrapper?.let { interfaceInsets.overlapping(it) } ?: interfaceInsets,
            EdgeInsets.min(
                positionInRoot?.let { systemInsets.overlapping(it) } ?: systemInsets,
                positionInWrapper?.let { systemInsets.overlapping(it) } ?: systemInsets,
            ),
        )
    }

    private fun View.findAncestorStackScreenWrapper(): StackScreenWrapper? {
        var ancestor = parent
        while (ancestor != null && ancestor !is StackScreenWrapper) {
            ancestor = ancestor.parent
        }
        return ancestor as? StackScreenWrapper
    }
}
