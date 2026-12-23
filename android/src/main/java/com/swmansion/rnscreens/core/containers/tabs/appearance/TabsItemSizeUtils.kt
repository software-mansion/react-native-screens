package com.swmansion.rnscreens.core.containers.tabs.appearance

import com.swmansion.rnscreens.core.utils.dpToPx
import com.swmansion.rnscreens.core.utils.pxToDp
import kotlin.math.roundToInt

// Rounds like Material's getDimensionPixelSize, so a prop value lands on the same px as the style value
// Material reads.
internal fun dpToPxRounded(
    dp: Float,
    density: Float,
): Int = dpToPx(dp, density).roundToInt()

internal fun defaultIconSizeDp(
    defaults: TabsAppearanceDefaults,
    density: Float,
): Float = pxToDp(defaults.iconSizePx, density)

internal fun effectiveIconSizeDp(
    appearance: TabsAppearance?,
    defaults: TabsAppearanceDefaults,
    density: Float,
): Float = appearance?.tabBarItemIconSize?.takeIf { it > 0f } ?: defaultIconSizeDp(defaults, density)
