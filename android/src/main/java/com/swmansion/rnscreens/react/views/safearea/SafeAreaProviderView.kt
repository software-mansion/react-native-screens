package com.swmansion.rnscreens.react.views.safearea

import android.annotation.SuppressLint
import android.view.View
import android.view.ViewTreeObserver
import android.view.WindowInsets
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.views.view.ReactViewGroup
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.OnInterfaceInsetsChangeListener
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProviderIdentifying
import com.swmansion.rnscreens.core.common.safearea.findNearestAncestorSafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.overlapping
import com.swmansion.rnscreens.core.common.safearea.positionIn
import com.swmansion.rnscreens.core.utils.RNSLog
import java.lang.ref.WeakReference

/**
 * Provides the interface insets of the provider above it for its own position, under its own id.
 */
@SuppressLint("ViewConstructor") // Should never be recreated
class SafeAreaProviderView(
    reactContext: ThemedReactContext,
) : ReactViewGroup(reactContext),
    SafeAreaProvider,
    SafeAreaProviderIdentifying,
    OnInterfaceInsetsChangeListener,
    ViewTreeObserver.OnPreDrawListener {
    override var safeAreaProviderId: String? = null
        set(value) {
            if (field != null && field != value) {
                RNSLog.w(
                    TAG,
                    "[RNScreens] safeAreaProviderId cannot be changed after it is set. The change is ignored.",
                )
                return
            }
            field = value
        }

    private var ancestorProvider = WeakReference<SafeAreaProvider>(null)

    // Measured from the edges of the ancestor provider.
    private var ancestorInterfaceInsets = EdgeInsets.ZERO

    // Measured from the edges of this view.
    private var interfaceInsets = EdgeInsets.ZERO
    private val interfaceInsetsChangeListeners = mutableListOf<OnInterfaceInsetsChangeListener>()

    private var dispatchedSystemInsets = EdgeInsets.ZERO

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        viewTreeObserver.addOnPreDrawListener(this)

        val provider = findNearestAncestorSafeAreaProvider()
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

    override fun getDispatchedSystemBarsAndDisplayCutoutInsets(): EdgeInsets = dispatchedSystemInsets

    override fun dispatchApplyWindowInsets(insets: WindowInsets): WindowInsets {
        dispatchedSystemInsets =
            EdgeInsets.fromSystemBarsAndDisplayCutout(WindowInsetsCompat.toWindowInsetsCompat(insets, this))
        return super.dispatchApplyWindowInsets(insets)
    }

    // This view can move in the ancestor provider without a change of its frame, so the insets
    // are calculated before each draw.
    override fun onPreDraw(): Boolean {
        val newInterfaceInsets = resolveInterfaceInsets()
        if (newInterfaceInsets != interfaceInsets) {
            interfaceInsets = newInterfaceInsets
            interfaceInsetsChangeListeners.forEach { it.onInterfaceInsetsChange(newInterfaceInsets) }
        }
        return true
    }

    private fun resolveInterfaceInsets(): EdgeInsets {
        val positionInAncestor = (ancestorProvider.get() as? View)?.let { positionIn(it) }
        return positionInAncestor?.let { ancestorInterfaceInsets.overlapping(it) } ?: ancestorInterfaceInsets
    }

    companion object {
        const val TAG = "SafeAreaProviderView"
    }
}
