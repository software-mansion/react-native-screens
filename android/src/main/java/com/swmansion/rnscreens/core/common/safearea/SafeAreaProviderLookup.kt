package com.swmansion.rnscreens.core.common.safearea

import android.view.View

internal fun View.findAncestorSafeAreaProvider(): SafeAreaProvider? {
    var ancestor = parent
    while (ancestor != null && ancestor !is SafeAreaProvider) {
        ancestor = ancestor.parent
    }
    return ancestor as? SafeAreaProvider
}
