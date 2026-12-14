package com.swmansion.rnscreens.core.containers.stack.screen

import android.content.res.Configuration

internal interface StackScreenFragmentDelegate {
    /**
     * Notifies the delegate that the fragment received a configuration update,
     * e.g. theme change from JS via Appearance.setColorScheme. Fragments are
     * the only place where such updates are delivered reliably.
     */
    fun onFragmentConfigurationChanged(config: Configuration)

    /**
     * Notifies the delegate that the fragment was destroyed. A fragment that left the stack is destroyed only once
     * FragmentManager has finished with it: after its exit transition, and after its view was destroyed.
     */
    fun onFragmentDestroyed(fragment: StackScreenFragment)

    /**
     * Notifies the delegate that the fragment's view was destroyed. FragmentManager destroys the view of a fragment
     * that leaves the top, whether it is removed or covered, only once its exit transition has ended.
     */
    fun onFragmentViewDestroyed(fragment: StackScreenFragment)
}
