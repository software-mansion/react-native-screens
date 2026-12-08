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
        private const val EDGE_MODE_OFF = "off"

        private fun ReadableMap.isEdgeInset(edge: String): Boolean = hasKey(edge) && getString(edge) != EDGE_MODE_OFF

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
                    top = map.isEdgeInset("top"),
                    bottom = map.isEdgeInset("bottom"),
                    start = map.isEdgeInset("start"),
                    end = map.isEdgeInset("end"),
                )
            }
    }
}
