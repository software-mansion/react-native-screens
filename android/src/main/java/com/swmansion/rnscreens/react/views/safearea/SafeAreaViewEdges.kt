// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1
package com.swmansion.rnscreens.react.views.safearea

import com.facebook.react.bridge.ReadableMap

data class SafeAreaViewEdges(
    val top: Boolean,
    val bottom: Boolean,
    val start: Boolean,
    val end: Boolean,
) {
    companion object {
        val ZERO: SafeAreaViewEdges =
            SafeAreaViewEdges(
                top = false,
                bottom = false,
                start = false,
                end = false,
            )

        fun fromProp(map: ReadableMap?): SafeAreaViewEdges? =
            map?.let {
                SafeAreaViewEdges(
                    top = map.getBoolean("top"),
                    bottom = map.getBoolean("bottom"),
                    start = map.getBoolean("start"),
                    end = map.getBoolean("end"),
                )
            }
    }
}
