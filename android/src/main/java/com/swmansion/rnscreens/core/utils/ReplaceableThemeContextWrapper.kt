package com.swmansion.rnscreens.core.utils

import android.content.Context
import androidx.annotation.StyleRes
import androidx.appcompat.view.ContextThemeWrapper

/**
 * A [ContextThemeWrapper] whose theme can be replaced by another style. [replaceTheme] rebuilds the
 * theme from the base context's theme and the new style, the way the wrapper builds it on first use,
 * instead of applying the style on top of the current theme as [setTheme] does. The theme object
 * stays the same, so contexts and views holding it see the change.
 *
 * On Android 14+ a style that is applied, replaced and applied again corrupts the theme's resource
 * cache key: `ThemeKey.append` drops the duplicate by moving the existing entry to the end of its
 * arrays without recomputing the hash, and the cache stores shallow key clones sharing those
 * arrays, so drawables and color state lists with `?attr` references come back in the previous
 * palette. Attribute resolution is not affected. See
 * https://android.googlesource.com/platform/frameworks/base/+/ab3cb30aa0ea166c8bcb0531a5a47ca119a000c3
 * and https://android.googlesource.com/platform/frameworks/base/+/c2ad00b665d75e3d1dc68c0feb382f852c4d75c5.
 */
internal class ReplaceableThemeContextWrapper(
    base: Context,
    @StyleRes themeResId: Int,
) : ContextThemeWrapper(base, themeResId) {
    @StyleRes
    private var appliedThemeResId = themeResId

    // The superclass keeps returning the constructor's style. Its readers, MaterialThemeOverlay.wrap and
    // AppCompatViewInflater, only compare the value with overlay ids, so the live style is the right answer.
    override fun getThemeResId(): Int = appliedThemeResId

    fun replaceTheme(
        @StyleRes themeResId: Int,
    ) {
        if (themeResId == appliedThemeResId) {
            return
        }
        appliedThemeResId = themeResId
        theme.setTo(baseContext.theme)
        theme.applyStyle(themeResId, true)
    }
}
