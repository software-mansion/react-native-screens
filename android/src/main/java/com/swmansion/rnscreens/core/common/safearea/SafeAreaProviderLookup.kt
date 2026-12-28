package com.swmansion.rnscreens.core.common.safearea

import android.view.View

internal fun View.findNearestAncestorSafeAreaProvider(): SafeAreaProvider? {
    var ancestor = parent
    while (ancestor != null && ancestor !is SafeAreaProvider) {
        ancestor = ancestor.parent
    }
    return ancestor as? SafeAreaProvider
}

/**
 * @return the provider that the nearest ancestor with [safeAreaProviderId] gives that id to,
 * null when no ancestor has that id
 */
internal fun View.findAncestorSafeAreaProviderWithId(safeAreaProviderId: String): SafeAreaProvider? {
    var ancestor = parent
    while (ancestor != null) {
        if (ancestor is SafeAreaProviderIdentifying && ancestor.safeAreaProviderId == safeAreaProviderId) {
            return ancestor as? SafeAreaProvider ?: (ancestor as? View)?.findNearestAncestorSafeAreaProvider()
        }
        ancestor = ancestor.parent
    }
    return null
}
