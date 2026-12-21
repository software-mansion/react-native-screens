package com.swmansion.rnscreens.core.containers.common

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
 * Sets the insets of the content scroll view of a container item: the larger of the interface and
 * the system insets that overlap the scroll view.
 */
internal class ContentScrollViewInsetsController(
    private val item: ContainerItem,
    private val shouldInsetContentScrollView: () -> Boolean,
    private val insetsApplicator: ScrollViewInsetsApplicator,
) : ContentScrollViewChangeObserver {
    // The scroll views whose insets were set.
    private val scrollViewsWithInsets = mutableListOf<WeakReference<ViewGroup>>()

    // What lastInsets was calculated from.
    private var lastGeometry: ContentScrollViewGeometry? = null
    private var lastInsets = EdgeInsets.ZERO

    // null when the item has no content scroll view.
    private var contentScrollView: WeakReference<ViewGroup>? = null

    // Set when the item is attached and when a ScrollViewMarker registers or unregisters its
    // scroll view. Thus a scroll view that is mounted later needs a ScrollViewMarker.
    private var shouldSearchForContentScrollView = false

    override fun onContentScrollViewChanged() {
        shouldSearchForContentScrollView = true
    }

    /**
     * @param container the view that [interfaceInsets] are measured from
     * @param collapseHeight how much an inline app bar above the container can still collapse
     */
    internal fun applyInsets(
        container: View,
        interfaceInsets: EdgeInsets,
        collapseHeight: Int = 0,
    ) {
        val scrollView = if (shouldInsetContentScrollView()) findScrollViewToInset() else null
        resetInsetsExcept(scrollView)
        if (scrollView == null) {
            return
        }

        val geometry = readGeometry(scrollView, container, interfaceInsets, collapseHeight)
        val insets = geometry?.let { resolveInsets(it) } ?: EdgeInsets.ZERO
        // An inverted list is flipped in the container: its top edge is at the bottom.
        val isFlipped = scrollView.isFlippedVerticallyIn(container)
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

    // The scroll view can be in a container nested in this item. Then it belongs to an item of that
    // container, which sets its insets.
    private fun findScrollViewToInset(): ViewGroup? = findAttachedContentScrollView()?.takeIf { findParentContainerItem(it) === item }

    private fun findAttachedContentScrollView(): ViewGroup? {
        if (!shouldSearchForContentScrollView) {
            val reference = contentScrollView ?: return null
            reference.get()?.takeIf { it.isAttachedToWindow }?.let { return it }
        }

        shouldSearchForContentScrollView = false
        val newScrollView = item.findContentScrollView()?.takeIf { it.isAttachedToWindow }
        contentScrollView = newScrollView?.let { WeakReference(it) }
        return newScrollView
    }

    private fun resolveInsets(geometry: ContentScrollViewGeometry): EdgeInsets {
        if (geometry != lastGeometry) {
            lastGeometry = geometry
            lastInsets = geometry.overlappingInsets()
        }
        return lastInsets
    }

    private fun readGeometry(
        scrollView: View,
        container: View,
        interfaceInsets: EdgeInsets,
        collapseHeight: Int,
    ): ContentScrollViewGeometry? {
        val positionInContainer = scrollView.positionIn(container) ?: return null
        val positionInRoot = scrollView.positionIn(container.rootView) ?: return null
        val systemInsets =
            ViewCompat
                .getRootWindowInsets(container)
                ?.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                ?.let { EdgeInsets.fromInsets(it) } ?: EdgeInsets.ZERO

        return ContentScrollViewGeometry(
            interfaceInsets,
            systemInsets,
            positionInContainer,
            positionInRoot,
            collapseHeight,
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
}
