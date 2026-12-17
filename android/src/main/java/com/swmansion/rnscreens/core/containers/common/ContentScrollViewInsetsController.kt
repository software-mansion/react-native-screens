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
    private val isEnabled: () -> Boolean,
    private val insetsApplicator: ScrollViewInsetsApplicator,
) {
    // The scroll views whose insets were set.
    private val scrollViewsWithInsets = mutableListOf<WeakReference<ViewGroup>>()

    // What lastInsets was calculated from.
    private var lastGeometry: ContentScrollViewGeometry? = null
    private var lastInsets = EdgeInsets.ZERO

    /**
     * @param container the view that [interfaceInsets] are measured from
     * @param collapseHeight how much an inline app bar above the container can still collapse
     */
    internal fun applyInsets(
        container: View,
        interfaceInsets: EdgeInsets,
        collapseHeight: Int = 0,
    ) {
        val scrollView = if (isEnabled()) findScrollViewToInset() else null
        resetInsetsExcept(scrollView)
        if (scrollView == null) {
            return
        }

        val geometry = readGeometry(scrollView, container, interfaceInsets, collapseHeight)
        val insets = geometry?.let { resolveInsets(it) } ?: EdgeInsets.ZERO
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

    // The scroll view can be in a container nested in this item. Then it belongs to an item of that
    // container, which sets its insets.
    private fun findScrollViewToInset(): ViewGroup? = item.findContentScrollView()?.takeIf { findParentContainerItem(it) === item }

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
}
