package com.swmansion.rnscreens.react.views.safearea

import android.annotation.SuppressLint
import android.view.View
import android.view.WindowInsets
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.views.view.ReactViewGroup
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.InheritedInterfaceInsetsController
import com.swmansion.rnscreens.core.common.safearea.OnInterfaceInsetsChangeListener
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProviderIdentifying
import com.swmansion.rnscreens.core.common.safearea.findWindowInsetsBoundary
import com.swmansion.rnscreens.core.common.safearea.positionIn
import com.swmansion.rnscreens.core.utils.dpToPx
import java.lang.ref.WeakReference
import kotlin.math.max

/**
 * Provides the interface insets of the provider above it for its own position, under its own id.
 * The additional insets from its props are a part of the interface insets it provides.
 */
@SuppressLint("ViewConstructor") // Should never be recreated
class SafeAreaProviderView(
    reactContext: ThemedReactContext,
) : ReactViewGroup(reactContext),
    SafeAreaProvider,
    SafeAreaProviderIdentifying {
    override var safeAreaProviderId: String? = null

    private val inheritedInterfaceInsetsController = InheritedInterfaceInsetsController(this, ::updateInterfaceInsets)

    // Measured from the edges of this view.
    private var interfaceInsets = EdgeInsets.ZERO
    private val interfaceInsetsChangeListeners = mutableListOf<OnInterfaceInsetsChangeListener>()

    private var dispatchedSystemInsets = EdgeInsets.ZERO
    private var windowInsetsBoundary = WeakReference<View>(null)

    private var customSafeAreaInsets = AdditionalSafeAreaInsets.ZERO
    private var customSafeAreaInsetsMode = AdditionalSafeAreaInsetsMode.ADDITIVE

    internal fun setAdditionalSafeAreaInsets(insets: AdditionalSafeAreaInsets) {
        customSafeAreaInsets = insets
        // Trigger a draw to recalculate insets.
        invalidate()
    }

    internal fun setAdditionalSafeAreaInsetsMode(mode: AdditionalSafeAreaInsetsMode) {
        customSafeAreaInsetsMode = mode
        // Trigger a draw to recalculate insets.
        invalidate()
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        inheritedInterfaceInsetsController.onViewAttachedToWindow()
        windowInsetsBoundary = WeakReference(findWindowInsetsBoundary(parent))
    }

    override fun onDetachedFromWindow() {
        inheritedInterfaceInsetsController.onViewDetachedFromWindow()
        windowInsetsBoundary.clear()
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
    }

    private fun resolveInterfaceInsets(): EdgeInsets {
        val interfaceInsetsFromParent = inheritedInterfaceInsetsController.insetsOverlapping(this)

        if (customSafeAreaInsets == AdditionalSafeAreaInsets.ZERO) {
            return interfaceInsetsFromParent
        }

        // The custom insets start where the insets from the parent end, like a bar of the app.
        val safeAreaInsetsFromParent = EdgeInsets.max(interfaceInsetsFromParent, resolveOverlappingSystemInsets())

        val mode = customSafeAreaInsetsMode
        val isRtl = layoutDirection == LAYOUT_DIRECTION_RTL
        val customLeftInset = if (isRtl) customSafeAreaInsets.end else customSafeAreaInsets.start
        val customRightInset = if (isRtl) customSafeAreaInsets.start else customSafeAreaInsets.end
        val leftMode = if (isRtl) mode.end else mode.start
        val rightMode = if (isRtl) mode.start else mode.end

        return EdgeInsets(
            resolveInset(safeAreaInsetsFromParent.left, customLeftInset, leftMode),
            resolveInset(safeAreaInsetsFromParent.top, customSafeAreaInsets.top, mode.top),
            resolveInset(safeAreaInsetsFromParent.right, customRightInset, rightMode),
            resolveInset(safeAreaInsetsFromParent.bottom, customSafeAreaInsets.bottom, mode.bottom),
        )
    }

    private fun resolveInset(
        safeAreaInsetFromParent: Float,
        customSafeAreaInsetInDp: Float,
        mode: SafeAreaAdditionalInsetMode,
    ): Float {
        val customSafeAreaInset = dpToPx(customSafeAreaInsetInDp)
        return when (mode) {
            SafeAreaAdditionalInsetMode.ADDITIVE -> safeAreaInsetFromParent + customSafeAreaInset
            SafeAreaAdditionalInsetMode.MAXIMUM -> max(safeAreaInsetFromParent, customSafeAreaInset)
        }
    }

    // The system insets that overlap this view.
    private fun resolveOverlappingSystemInsets(): EdgeInsets =
        dispatchedSystemInsets.overlappingFromWindow(
            positionIn(rootView),
            windowInsetsBoundary.get()?.let { positionIn(it) },
        )
}
