package com.swmansion.rnscreens.core.containers.stack.header

import android.annotation.SuppressLint
import android.content.Context
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import android.view.WindowInsets
import android.widget.FrameLayout
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.OnInterfaceInsetsChangeListener
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.WindowInsetsBoundary
import com.swmansion.rnscreens.core.common.safearea.findAncestorSafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.overlapping
import com.swmansion.rnscreens.core.common.safearea.positionIn
import com.swmansion.rnscreens.core.containers.stack.screen.StackContainerItem
import java.lang.ref.WeakReference
import kotlin.math.max

/**
 * Holds the screen in [StackHeaderCoordinatorLayout] and provides the interface insets to the
 * views in it: the insets of the provider above the stack and the app bar of the screen. It also
 * sets the insets of the content scroll view of the screen.
 *
 * Below an expanded inline collapsing app bar this view ends below the bottom edge of the
 * window, and [StackHeaderCoordinatorLayout] adds that part to the bottom window inset of the
 * views in it. Thus that inset is measured from the bottom edge of this view.
 *
 * @param appBarBottom returns the bottom edge of the app bar: its distance in pixels from the
 * top edge of [StackHeaderCoordinatorLayout], or 0 when the screen has no app bar. This view
 * gets no notification when the app bar moves or changes its height, so it reads the edge
 * before each draw.
 */
@SuppressLint("ViewConstructor")
internal class StackScreenWrapper(
    context: Context,
    private val item: StackContainerItem,
    private val appBarBottom: () -> Int,
) : FrameLayout(context),
    SafeAreaProvider,
    WindowInsetsBoundary,
    OnInterfaceInsetsChangeListener,
    ViewTreeObserver.OnPreDrawListener {
    private var ancestorProvider = WeakReference<SafeAreaProvider>(null)

    // Measured from the edges of the ancestor provider.
    private var ancestorInterfaceInsets = EdgeInsets.ZERO

    // Measured from the edges of this view.
    private var interfaceInsets = EdgeInsets.ZERO
    private val interfaceInsetsChangeListeners = mutableListOf<OnInterfaceInsetsChangeListener>()

    private var dispatchedSystemInsets = EdgeInsets.ZERO

    // The scroll view whose insets this view set. It gets 0 when it is no longer the content
    // scroll view, or when the screen turns the insets off.
    private var scrollViewWithInsets = WeakReference<ViewGroup>(null)

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        viewTreeObserver.addOnPreDrawListener(this)

        val provider = findAncestorSafeAreaProvider()
        provider?.addOnInterfaceInsetsChangeListener(this)
        ancestorProvider = WeakReference(provider)
        ancestorInterfaceInsets = provider?.getInterfaceInsets() ?: EdgeInsets.ZERO
    }

    override fun onDetachedFromWindow() {
        ancestorProvider.get()?.removeOnInterfaceInsetsChangeListener(this)
        ancestorProvider.clear()
        viewTreeObserver.removeOnPreDrawListener(this)
        super.onDetachedFromWindow()
    }

    override fun onInterfaceInsetsChange(newInterfaceInsets: EdgeInsets) {
        ancestorInterfaceInsets = newInterfaceInsets
    }

    override fun addOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener) {
        interfaceInsetsChangeListeners.add(listener)
    }

    override fun removeOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener) {
        interfaceInsetsChangeListeners.remove(listener)
    }

    override fun getInterfaceInsets(): EdgeInsets = interfaceInsets

    override fun getDispatchedSystemInsets(): EdgeInsets = dispatchedSystemInsets

    override fun dispatchApplyWindowInsets(insets: WindowInsets): WindowInsets {
        dispatchedSystemInsets =
            EdgeInsets.fromSystemBarsAndDisplayCutout(WindowInsetsCompat.toWindowInsetsCompat(insets, this))
        return super.dispatchApplyWindowInsets(insets)
    }

    // The app bar and the position of the stack in the ancestor provider can change without
    // a change of this view's frame, so the insets are calculated before each draw.
    override fun onPreDraw(): Boolean {
        val newInterfaceInsets = resolveInterfaceInsets()
        if (newInterfaceInsets != interfaceInsets) {
            interfaceInsets = newInterfaceInsets
            interfaceInsetsChangeListeners.forEach { it.onInterfaceInsetsChange(newInterfaceInsets) }
        }
        updateContentScrollViewInsets()
        return true
    }

    private fun resolveInterfaceInsets(): EdgeInsets {
        val coordinatorLayout = parent as? View ?: return EdgeInsets.ZERO
        val ancestorView = ancestorProvider.get() as? View
        val positionInAncestor = ancestorView?.let { coordinatorLayout.positionIn(it) }
        val inheritedInsets =
            positionInAncestor?.let { ancestorInterfaceInsets.overlapping(it) } ?: ancestorInterfaceInsets

        // The part of each that overlaps this view. An inline app bar ends at the top edge of this
        // view and an overlay one below it.
        val inheritedOverlap = (inheritedInsets.top - top).coerceAtLeast(0f)
        val appBarOverlap = (appBarBottom() - top).coerceAtLeast(0).toFloat()

        return inheritedInsets.copy(
            top = max(inheritedOverlap, appBarOverlap),
            bottom = inheritedInsets.bottom + heightBelowCoordinatorLayout(),
        )
    }

    // Below an expanded inline collapsing app bar this view ends below the coordinator layout.
    private fun heightBelowCoordinatorLayout(): Int {
        val coordinatorLayout = parent as? View ?: return 0
        return (bottom - coordinatorLayout.height).coerceAtLeast(0)
    }

    private fun updateContentScrollViewInsets() {
        val scrollView = findScrollViewToInset()

        val previousScrollView = scrollViewWithInsets.get()
        if (previousScrollView !== scrollView) {
            previousScrollView?.let { item.setContentScrollViewInsets(it, 0, 0) }
            scrollViewWithInsets = WeakReference(scrollView)
        }
        if (scrollView == null) {
            return
        }

        val insets = resolveInsetsOverlapping(scrollView)
        item.setContentScrollViewInsets(scrollView, insets.top.toInt(), insets.bottom.toInt())
    }

    private fun findScrollViewToInset(): ViewGroup? {
        if (!item.automaticallyAdjustsContentScrollViewInsets) {
            return null
        }

        // A scroll view in a nested stack has its insets from the wrapper of its own screen.
        return item.findContentScrollView()?.takeIf { it.findAncestorStackScreenWrapper() === this }
    }

    /**
     * The larger of the interface and the system insets that overlap [scrollView].
     *
     * An inline collapsing app bar collapses before the scroll view reaches its end. Thus the
     * bottom insets are measured from the bottom edge of this view, also while it ends below
     * the window.
     */
    private fun resolveInsetsOverlapping(scrollView: View): EdgeInsets {
        val interfaceInsets = interfaceInsets.copy(bottom = interfaceInsets.bottom - heightBelowCoordinatorLayout())
        val systemInsets =
            ViewCompat
                .getRootWindowInsets(this)
                ?.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout())
                ?.let { EdgeInsets.fromInsets(it) } ?: EdgeInsets.ZERO

        val positionInWrapper = scrollView.positionIn(this)
        val positionInRoot = scrollView.positionIn(rootView)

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
