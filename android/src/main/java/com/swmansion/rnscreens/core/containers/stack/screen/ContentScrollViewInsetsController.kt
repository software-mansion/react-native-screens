package com.swmansion.rnscreens.core.containers.stack.screen

import android.view.View
import android.view.ViewGroup
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.ScrollViewInsetsApplicator
import com.swmansion.rnscreens.core.common.safearea.overlapping
import com.swmansion.rnscreens.core.common.safearea.positionIn
import com.swmansion.rnscreens.core.utils.refersToCompat
import java.lang.ref.WeakReference

/**
 * Sets the insets of the content scroll view of a screen: the larger of the interface and the
 * system insets that overlap the scroll view.
 */
internal class ContentScrollViewInsetsController(
    private val item: StackContainerItem,
    private val insetsApplicator: ScrollViewInsetsApplicator,
) {
    // The scroll views whose insets were set.
    private val scrollViewsWithInsets = mutableListOf<WeakReference<ViewGroup>>()

    internal fun applyInsets(wrapper: StackScreenWrapper) {
        val scrollView =
            if (item.automaticallyAdjustsContentScrollViewInsets) findScrollViewToInset(wrapper) else null
        resetInsetsExcept(scrollView)
        if (scrollView == null) {
            return
        }

        val insets = resolveInsetsOverlapping(scrollView, wrapper)
        insetsApplicator.applyInsets(scrollView, insets.top.toInt(), insets.bottom.toInt())
        if (scrollViewsWithInsets.none { it.refersToCompat(scrollView) }) {
            scrollViewsWithInsets.add(WeakReference(scrollView))
        }
    }

    // A scroll view in a tab that is not selected is detached from the window. It keeps its insets:
    // without them its scroll range is shorter, so a layout can change its scroll position.
    private fun resetInsetsExcept(currentScrollView: ViewGroup?) {
        scrollViewsWithInsets.removeAll { reference ->
            val scrollView = reference.get() ?: return@removeAll true
            val shouldReset = scrollView !== currentScrollView && scrollView.isAttachedToWindow
            if (shouldReset) {
                insetsApplicator.applyInsets(scrollView, 0, 0)
            }
            shouldReset
        }
    }

    private fun findScrollViewToInset(wrapper: StackScreenWrapper): ViewGroup? {
        val scrollView = item.findContentScrollView() ?: return null

        // The scroll view can be in a stack nested in this screen. Then the wrapper of the nested
        // screen sets its insets.
        val nearestWrapper = scrollView.findAncestorStackScreenWrapper()
        return scrollView.takeIf { nearestWrapper === wrapper }
    }

    private fun resolveInsetsOverlapping(
        scrollView: View,
        wrapper: StackScreenWrapper,
    ): EdgeInsets {
        val positionInWrapper = scrollView.positionIn(wrapper) ?: return EdgeInsets.ZERO
        val positionInRoot = scrollView.positionIn(wrapper.rootView) ?: return EdgeInsets.ZERO

        // An inline app bar collapses before the scroll view reaches its end, and the scroll view
        // moves up by this height. Thus the bottom insets are calculated for that position.
        val collapseHeight = wrapper.heightBelowCoordinatorLayout()

        val interfaceInsets = wrapper.getInterfaceInsets().let { it.copy(bottom = it.bottom - collapseHeight) }
        val systemInsets =
            ViewCompat
                .getRootWindowInsets(wrapper)
                ?.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                ?.let { EdgeInsets.fromInsets(it) } ?: EdgeInsets.ZERO
        val positionInWindow = positionInRoot.copy(fromBottom = positionInRoot.fromBottom + collapseHeight)

        return EdgeInsets.max(
            interfaceInsets.overlapping(positionInWrapper),
            systemInsets.overlapping(positionInWindow),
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
