package com.swmansion.rnscreens.core.common.safearea

import android.view.View
import android.view.ViewTreeObserver
import java.lang.ref.WeakReference

/**
 * Reads the interface insets of the nearest [SafeAreaProvider] above [view].
 *
 * The position of [view] in that provider can change without a change of its frame, so the insets
 * are calculated before each draw.
 *
 * @param updateInsets called before each draw, except in an overlay that is not connected to the
 * root view
 */
internal class InheritedInterfaceInsetsController(
    private val view: View,
    private val updateInsets: () -> Unit,
) : OnInterfaceInsetsChangeListener,
    ViewTreeObserver.OnPreDrawListener {
    private var provider = WeakReference<SafeAreaProvider>(null)

    // Measured from the edges of the provider.
    private var providerInterfaceInsets = EdgeInsets.ZERO

    internal fun onViewAttachedToWindow() {
        if (!view.isConnectedToRootView()) {
            return
        }

        val newProvider = view.findAncestorSafeAreaProvider()
        newProvider?.addOnInterfaceInsetsChangeListener(this)
        provider = WeakReference(newProvider)
        providerInterfaceInsets = newProvider?.getInterfaceInsets() ?: EdgeInsets.ZERO

        view.viewTreeObserver.addOnPreDrawListener(this)
    }

    internal fun onViewDetachedFromWindow() {
        view.viewTreeObserver.removeOnPreDrawListener(this)

        provider.get()?.removeOnInterfaceInsetsChangeListener(this)
        provider.clear()
    }

    /**
     * @return the part of the insets of the provider that overlaps [target]
     */
    internal fun insetsOverlapping(target: View): EdgeInsets {
        val positionInProvider = (provider.get() as? View)?.let { target.positionIn(it) }
        return positionInProvider?.let { providerInterfaceInsets.overlapping(it) } ?: providerInterfaceInsets
    }

    override fun onInterfaceInsetsChange(newInterfaceInsets: EdgeInsets) {
        providerInterfaceInsets = newInterfaceInsets
    }

    override fun onPreDraw(): Boolean {
        updateInsets()
        return true
    }
}
