package com.swmansion.rnscreens.core.common.safearea

import androidx.annotation.Keep

/**
 * Receives notifications about changes to **interface** safe area insets from a [SafeAreaProvider].
 */
@Keep
interface OnInterfaceInsetsChangeListener {
    /**
     * Called by the [SafeAreaProvider] the listener is registered with when its **interface**
     * safe area insets change. It may also be called with unchanged insets, so implementations
     * should tolerate duplicate notifications.
     *
     * @param newInterfaceInsets the new **interface** safe area insets.
     */
    fun onInterfaceInsetsChange(newInterfaceInsets: EdgeInsets)
}
