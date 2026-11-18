package com.swmansion.rnscreens.core.utils

import android.content.res.Configuration
import androidx.annotation.StyleRes
import com.google.android.material.R

/**
 * The Material 3 Expressive theme for [uiNightMode]; UNDEFINED selects DayNight. The Expressive themes are
 * the ones whose `bottomNavigationStyle` is `Widget.Material3Expressive.BottomNavigationView`, the
 * Material 3 Expressive navigation bar (https://m3.material.io/components/navigation-bar/specs).
 */
@StyleRes
internal fun materialExpressiveTheme(uiNightMode: Int): Int =
    when (uiNightMode) {
        Configuration.UI_MODE_NIGHT_YES -> R.style.Theme_Material3Expressive_Dark_NoActionBar
        Configuration.UI_MODE_NIGHT_NO -> R.style.Theme_Material3Expressive_Light_NoActionBar
        else -> R.style.Theme_Material3Expressive_DayNight_NoActionBar
    }
