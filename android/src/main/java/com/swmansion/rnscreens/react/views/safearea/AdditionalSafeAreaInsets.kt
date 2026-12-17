package com.swmansion.rnscreens.react.views.safearea

import com.facebook.react.bridge.ReadableMap
import kotlin.math.max

/**
 * The `additionalSafeAreaInsets` prop: the inset of each edge in dp, not less than 0.
 */
internal data class AdditionalSafeAreaInsets(
    val top: Float,
    val bottom: Float,
    val start: Float,
    val end: Float,
) {
    companion object {
        val ZERO = AdditionalSafeAreaInsets(0f, 0f, 0f, 0f)

        private fun ReadableMap.getInset(edge: String): Float =
            if (hasKey(edge) && !isNull(edge)) max(0f, getDouble(edge).toFloat()) else 0f

        fun fromProp(map: ReadableMap?): AdditionalSafeAreaInsets =
            map?.let {
                AdditionalSafeAreaInsets(
                    top = map.getInset("top"),
                    bottom = map.getInset("bottom"),
                    start = map.getInset("start"),
                    end = map.getInset("end"),
                )
            } ?: ZERO
    }
}

internal enum class SafeAreaAdditionalInsetMode {
    ADDITIVE,
    MAXIMUM,
}

/**
 * The `additionalSafeAreaInsetsMode` prop: the mode of each edge.
 */
internal data class AdditionalSafeAreaInsetsMode(
    val top: SafeAreaAdditionalInsetMode,
    val bottom: SafeAreaAdditionalInsetMode,
    val start: SafeAreaAdditionalInsetMode,
    val end: SafeAreaAdditionalInsetMode,
) {
    companion object {
        private const val MODE_MAXIMUM = "maximum"

        val ADDITIVE =
            AdditionalSafeAreaInsetsMode(
                top = SafeAreaAdditionalInsetMode.ADDITIVE,
                bottom = SafeAreaAdditionalInsetMode.ADDITIVE,
                start = SafeAreaAdditionalInsetMode.ADDITIVE,
                end = SafeAreaAdditionalInsetMode.ADDITIVE,
            )

        private fun ReadableMap.getMode(edge: String): SafeAreaAdditionalInsetMode =
            if (hasKey(edge) && getString(edge) == MODE_MAXIMUM) {
                SafeAreaAdditionalInsetMode.MAXIMUM
            } else {
                SafeAreaAdditionalInsetMode.ADDITIVE
            }

        fun fromProp(map: ReadableMap?): AdditionalSafeAreaInsetsMode =
            map?.let {
                AdditionalSafeAreaInsetsMode(
                    top = map.getMode("top"),
                    bottom = map.getMode("bottom"),
                    start = map.getMode("start"),
                    end = map.getMode("end"),
                )
            } ?: ADDITIVE
    }
}
