package com.swmansion.rnscreens.core.containers.stack.screen

import android.view.View
import android.view.ViewGroup
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.ScrollViewInsetsApplicator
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
) : ContentScrollViewChangeObserver {
    // The scroll views whose insets were set.
    private val scrollViewsWithInsets = mutableListOf<WeakReference<ViewGroup>>()

    // What lastInsets was calculated from.
    private var lastGeometry: ContentScrollViewGeometry? = null
    private var lastInsets = EdgeInsets.ZERO

    // null when the screen has no content scroll view. Read when the screen is attached and when
    // a ScrollViewMarker registers its scroll view. Thus a scroll view that is mounted later
    // needs a ScrollViewMarker.
    private var contentScrollView: WeakReference<ViewGroup>? = null

    internal fun readContentScrollView() {
        contentScrollView = item.findContentScrollView()?.let { WeakReference(it) }
    }

    override fun onContentScrollViewChanged() {
        readContentScrollView()
    }

    internal fun applyInsets(wrapper: StackScreenWrapper) {
        val scrollView =
            if (item.automaticallyAdjustsContentScrollViewInsets) findScrollViewToInset(wrapper) else null
        resetInsetsExcept(scrollView)
        if (scrollView == null) {
            return
        }

        val insets = resolveInsetsOverlapping(scrollView, wrapper)
        // An inverted list is flipped in the screen: its top edge is at the bottom.
        val isFlipped = scrollView.isFlippedVerticallyIn(wrapper)
        val top = if (isFlipped) insets.bottom else insets.top
        val bottom = if (isFlipped) insets.top else insets.bottom
        insetsApplicator.applyInsets(scrollView, top.toInt(), bottom.toInt())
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
        val scrollView = findAttachedContentScrollView() ?: return null

        // The scroll view can be in a stack nested in this screen. Then the wrapper of the nested
        // screen sets its insets.
        val nearestWrapper = scrollView.findAncestorStackScreenWrapper()
        return scrollView.takeIf { nearestWrapper === wrapper }
    }

    private fun findAttachedContentScrollView(): ViewGroup? {
        val reference = contentScrollView ?: return null
        reference.get()?.takeIf { it.isAttachedToWindow }?.let { return it }

        // The scroll view was removed from the window, for example a new one took its place.
        val newScrollView = item.findContentScrollView()?.takeIf { it.isAttachedToWindow }
        contentScrollView = newScrollView?.let { WeakReference(it) }
        return newScrollView
    }

    private fun resolveInsetsOverlapping(
        scrollView: View,
        wrapper: StackScreenWrapper,
    ): EdgeInsets {
        val geometry = readGeometry(scrollView, wrapper) ?: return EdgeInsets.ZERO
        if (geometry != lastGeometry) {
            lastGeometry = geometry
            lastInsets = geometry.overlappingInsets()
        }
        return lastInsets
    }

    private fun readGeometry(
        scrollView: View,
        wrapper: StackScreenWrapper,
    ): ContentScrollViewGeometry? {
        val positionInWrapper = scrollView.positionIn(wrapper) ?: return null
        val positionInRoot = scrollView.positionIn(wrapper.rootView) ?: return null
        val systemInsets =
            ViewCompat
                .getRootWindowInsets(wrapper)
                ?.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                ?.let { EdgeInsets.fromInsets(it) } ?: EdgeInsets.ZERO

        return ContentScrollViewGeometry(
            wrapper.getInterfaceInsets(),
            systemInsets,
            positionInWrapper,
            positionInRoot,
            collapseHeight = wrapper.heightBelowCoordinatorLayout(),
        )
    }

    // Whether a transform of this view, or of a view between it and the ancestor, turns its top
    // edge to the bottom: a scale of -1 or a rotation by 180 degrees.
    private fun View.isFlippedVerticallyIn(ancestor: View): Boolean {
        val down = floatArrayOf(0f, 1f)
        var view = this
        while (view !== ancestor) {
            view.matrix.mapVectors(down)
            view = view.parent as? View ?: break
        }
        return down[1] < 0
    }

    private fun View.findAncestorStackScreenWrapper(): StackScreenWrapper? {
        var ancestor = parent
        while (ancestor != null && ancestor !is StackScreenWrapper) {
            ancestor = ancestor.parent
        }
        return ancestor as? StackScreenWrapper
    }
}
