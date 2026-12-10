package com.swmansion.rnscreens.core.utils

import android.content.Context
import android.content.res.Resources
import androidx.annotation.StyleRes
import androidx.appcompat.view.ContextThemeWrapper

/**
 * A [ContextThemeWrapper] whose [setTheme] replaces the current style instead of applying the new
 * one on top of it. The theme object stays the same, so contexts and views holding it see the
 * change.
 *
 * Applying a style that the theme already holds corrupts the theme's resource cache key, so
 * drawables and color state lists with `?attr` references come back in the previous palette. See
 * https://android.googlesource.com/platform/frameworks/base/+/ab3cb30aa0ea166c8bcb0531a5a47ca119a000c3
 * and https://android.googlesource.com/platform/frameworks/base/+/c2ad00b665d75e3d1dc68c0feb382f852c4d75c5.
 */
internal class ReplaceableThemeContextWrapper(
    base: Context,
    @StyleRes themeResId: Int,
) : ContextThemeWrapper(base, themeResId) {
    override fun onApplyThemeResource(
        theme: Resources.Theme,
        @StyleRes resid: Int,
        first: Boolean,
    ) {
        // On first use the superclass has already copied the base theme.
        if (!first) {
            theme.setTo(baseContext.theme)
        }
        super.onApplyThemeResource(theme, resid, first)
    }
}
