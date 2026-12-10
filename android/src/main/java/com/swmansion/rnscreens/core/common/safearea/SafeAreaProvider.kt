package com.swmansion.rnscreens.core.common.safearea

import android.view.View

/**
 * Allows containers that obscure some part of its children views to provide safe area.
 *
 * This protocol only handles **interface insets** (e.g. toolbar, bottomNavigationView).
 * System insets (e.g. `systemBars`, `displayCutout`) are handled through Android inset
 * dispatch mechanism (via `onApplyWindowInsets`).
 *
 * Classes implementing this protocol are responsible for notifying every registered
 * [OnInterfaceInsetsChangeListener] about changes to **interface** safe area insets.
 * More than one listener can be registered at the same time.
 */
interface SafeAreaProvider {
    /**
     * Responsible for registering **interface** safe area insets listener.
     *
     * @param listener listener that wants to receive notifications about changes
     * to **interface** safe area insets via `onInterfaceInsetsChange`.
     */
    fun addOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener)

    /**
     * Responsible for unregistering **interface** safe area insets listener.
     *
     * @param listener listener that wants to stop receiving notifications about changes
     * to **interface** safe area insets.
     */
    fun removeOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener)

    /**
     * Responsible for providing current **interface** safe area insets.
     *
     * @returns `EdgeInsets` describing the current **interface** safe area insets.
     */
    fun getInterfaceInsets(): EdgeInsets

    /**
     * Responsible for providing the **system** insets (system bars and display cutout) that
     * this provider dispatches to its children.
     *
     * A view that gets its insets from the nearest provider has them from the dispatch. A view
     * that names a provider further up reads them here, because the views between them can
     * consume a part of the dispatched insets.
     *
     * @returns `EdgeInsets` describing the **system** insets this provider last dispatched.
     */
    fun getDispatchedSystemInsets(): EdgeInsets
}

internal fun View.findAncestorSafeAreaProvider(): SafeAreaProvider? {
    var ancestor = parent
    while (ancestor != null && ancestor !is SafeAreaProvider) {
        ancestor = ancestor.parent
    }
    return ancestor as? SafeAreaProvider
}
