package com.swmansion.rnscreens.core.containers.stack.screen

import android.annotation.SuppressLint
import android.content.Context
import android.view.View
import android.view.WindowInsets
import android.widget.FrameLayout
import androidx.core.view.WindowInsetsCompat
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.InheritedInterfaceInsetsController
import com.swmansion.rnscreens.core.common.safearea.OnInterfaceInsetsChangeListener
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.WindowInsetsBoundary
import com.swmansion.rnscreens.core.containers.stack.header.StackHeaderCoordinatorLayout
import kotlin.math.max

/**
 * Holds the screen in [StackHeaderCoordinatorLayout] and provides the interface insets to the
 * views in it: the insets of the provider above the stack and the app bar of the screen.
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
    private val contentScrollViewInsetsController: ContentScrollViewInsetsController,
    private val appBarBottom: () -> Int,
) : FrameLayout(context),
    SafeAreaProvider,
    WindowInsetsBoundary {
    private val inheritedInterfaceInsetsController = InheritedInterfaceInsetsController(this, ::updateInterfaceInsets)

    // Measured from the edges of this view.
    private var interfaceInsets = EdgeInsets.ZERO
    private val interfaceInsetsChangeListeners = mutableListOf<OnInterfaceInsetsChangeListener>()

    private var dispatchedSystemInsets = EdgeInsets.ZERO

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        inheritedInterfaceInsetsController.onViewAttachedToWindow()
    }

    override fun onDetachedFromWindow() {
        inheritedInterfaceInsetsController.onViewDetachedFromWindow()
        super.onDetachedFromWindow()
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

    private fun updateInterfaceInsets() {
        val newInterfaceInsets = resolveInterfaceInsets()
        if (newInterfaceInsets != interfaceInsets) {
            interfaceInsets = newInterfaceInsets
            interfaceInsetsChangeListeners.forEach { it.onInterfaceInsetsChange(newInterfaceInsets) }
        }
        contentScrollViewInsetsController.update(this)
    }

    private fun resolveInterfaceInsets(): EdgeInsets {
        val coordinatorLayout = parent as? View ?: return EdgeInsets.ZERO
        val inheritedInsets = inheritedInterfaceInsetsController.insetsOverlapping(coordinatorLayout)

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
    internal fun heightBelowCoordinatorLayout(): Int {
        val coordinatorLayout = parent as? View ?: return 0
        return (bottom - coordinatorLayout.height).coerceAtLeast(0)
    }
}
