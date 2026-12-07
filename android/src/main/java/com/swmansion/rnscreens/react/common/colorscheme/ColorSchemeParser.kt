package com.swmansion.rnscreens.react.common.colorscheme

import com.facebook.react.bridge.JSApplicationIllegalArgumentException
import com.swmansion.rnscreens.core.common.colorscheme.ColorScheme

internal fun parseColorScheme(value: String?): ColorScheme =
    when (value) {
        null, "inherit" -> ColorScheme.INHERIT
        "light" -> ColorScheme.LIGHT
        "dark" -> ColorScheme.DARK
        else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid color scheme: $value.")
    }
