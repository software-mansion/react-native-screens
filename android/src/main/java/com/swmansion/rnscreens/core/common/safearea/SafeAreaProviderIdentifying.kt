package com.swmansion.rnscreens.core.common.safearea

/**
 * A view that gives an id to the [SafeAreaProvider] of its content: to itself, or to the nearest
 * provider above it.
 */
internal interface SafeAreaProviderIdentifying {
    val safeAreaProviderId: String?
}
