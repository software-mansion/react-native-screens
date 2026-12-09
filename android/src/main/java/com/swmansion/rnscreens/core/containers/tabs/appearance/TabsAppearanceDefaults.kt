package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.ColorStateList
import android.content.res.TypedArray
import android.util.TypedValue
import androidx.annotation.AttrRes
import androidx.annotation.StyleRes
import androidx.core.content.res.use
import com.google.android.material.R
import com.swmansion.rnscreens.core.utils.resolveColorAttr
import com.swmansion.rnscreens.core.utils.resolveStyleResAttr

/**
 * What the tab bar shows when a [TabsAppearance] field is unset. Each access reads the theme again, so
 * an instance never holds a stale value.
 *
 * Values come from the bar style, read through a themed context, as the bar's own context holds a
 * one-time copy of the theme (MaterialThemeOverlay). Icon and label colors are the tokens of
 * https://m3.material.io/components/navigation-bar/specs, as the style's selector states do not map
 * onto the props.
 */
@SuppressLint("PrivateResource") // The fallback dimens are private Material resources.
internal class TabsAppearanceDefaults(
    private val context: Context,
) {
    @get:StyleRes
    private val barStyle: Int
        get() = resolveStyleResAttr(context, R.attr.bottomNavigationStyle)

    @get:StyleRes
    private val indicatorStyle: Int
        get() {
            val style = readStyleAttr(barStyle, R.attr.itemActiveIndicatorStyle) { it.getResourceId(0, 0) }
            require(style != 0) { "[RNScreens] Bottom navigation style defines no active indicator style." }
            return style
        }

    @get:StyleRes
    private val badgeStyle: Int
        get() = readBadgeStyle()

    private val onSurfaceVariant: Int
        get() = resolveColorAttr(context, R.attr.colorOnSurfaceVariant)

    val backgroundColor: Int
        get() =
            readStyleColorOrNull(barStyle, android.R.attr.background)
                // When the bar style names a drawable instead of a color: the M3 navigation bar container color.
                ?: resolveColorAttr(context, R.attr.colorSurfaceContainer)

    // Null when the indicator style names no color, which Material draws as an unfilled pill.
    val activeIndicatorColor: ColorStateList?
        get() = readStyleAttr(indicatorStyle, android.R.attr.color) { it.getColorStateList(0) }

    // Null when the style defines no ripple, which Material treats as "no custom ripple".
    val rippleColor: ColorStateList?
        get() = readStyleAttr(barStyle, R.attr.itemRippleColor) { it.getColorStateList(0) }

    val normal: ItemStateAppearanceDefaults
        get() =
            ItemStateAppearanceDefaults(
                iconColor = onSurfaceVariant,
                titleFontColor = resolveColorAttr(context, R.attr.colorSecondary),
            )

    val selected: ItemStateAppearanceDefaults
        get() =
            ItemStateAppearanceDefaults(
                iconColor = resolveColorAttr(context, R.attr.colorOnSecondaryContainer),
                titleFontColor = resolveColorAttr(context, R.attr.colorOnSurface),
            )

    // The selectors have no focused or disabled entry, so both states show the inactive colors.
    val focused: ItemStateAppearanceDefaults
        get() = ItemStateAppearanceDefaults(iconColor = onSurfaceVariant, titleFontColor = onSurfaceVariant)
    val disabled: ItemStateAppearanceDefaults
        get() = ItemStateAppearanceDefaults(iconColor = onSurfaceVariant, titleFontColor = onSurfaceVariant)

    val badgeBackgroundColor: Int
        get() =
            readStyleColorOrNull(badgeStyle, R.attr.backgroundColor)
                // Widget.MaterialComponents.Badge's value.
                // https://github.com/material-components/material-components-android/blob/master/docs/getting-started.md#non-transitive-r-classes-referencing-library-resources-programmatically
                ?: resolveColorAttr(context, androidx.appcompat.R.attr.colorError)

    val badgeTextColor: Int
        get() =
            readStyleColorOrNull(badgeStyle, R.attr.badgeTextColor)
                // BadgeState falls back to badgeTextAppearance's textColor; Material's badge styles all set badgeTextColor.
                ?: resolveColorAttr(context, R.attr.colorOnError)

    val iconSizePx: Float
        get() =
            readStyleAttr(barStyle, R.attr.itemIconSize) {
                // Fallback as in NavigationBarView's constructor.
                it.getDimension(0, context.resources.getDimension(R.dimen.mtrl_navigation_bar_item_default_icon_size))
            }

    val activeIndicatorWidthPx: Int
        get() = readStyleAttr(indicatorStyle, android.R.attr.width) { it.getDimensionPixelSize(0, 0) }

    val activeIndicatorHeightPx: Int
        get() = readStyleAttr(indicatorStyle, android.R.attr.height) { it.getDimensionPixelSize(0, 0) }

    val inactiveLabelTextSizePx: Float
        get() = resolveLabelTextSizePx(R.attr.itemTextAppearanceInactive)

    val activeLabelTextSizePx: Float
        get() = resolveLabelTextSizePx(R.attr.itemTextAppearanceActive)

    // The text appearance the bar style names for a label is the one NavigationBarView applies to it.
    private fun resolveLabelTextSizePx(
        @AttrRes textAppearanceAttr: Int,
    ): Float {
        val appearanceRes = readStyleAttr(barStyle, textAppearanceAttr) { it.getResourceId(0, 0) }
        require(appearanceRes != 0) { "[RNScreens] Bottom navigation style defines no label text appearance." }
        val textSizePx = readStyleAttr(appearanceRes, android.R.attr.textSize) { it.getDimension(0, 0f) }
        require(textSizePx > 0f) { "[RNScreens] Tab bar label text appearance defines no text size." }
        return textSizePx
    }

    // BadgeDrawable.create resolves ?attr/badgeStyle through the bar's context, which layers the bar
    // style's materialThemeOverlay over the theme (MaterialThemeOverlay.wrap), so the overlay's value
    // wins.
    @StyleRes
    private fun readBadgeStyle(): Int {
        val overlay = readStyleAttr(barStyle, R.attr.materialThemeOverlay) { it.getResourceId(0, 0) }
        val fromOverlay = if (overlay != 0) readStyleAttr(overlay, R.attr.badgeStyle) { it.getResourceId(0, 0) } else 0
        if (fromOverlay != 0) {
            return fromOverlay
        }
        val fromTheme = TypedValue()
        return if (context.theme.resolveAttribute(R.attr.badgeStyle, fromTheme, true)) {
            fromTheme.resourceId
        } else {
            // Fallback as in BadgeDrawable.create.
            R.style.Widget_MaterialComponents_Badge
        }
    }

    // A color attribute that also takes a reference (android:background) may name a drawable,
    // which has no single color.
    private fun readStyleColorOrNull(
        @StyleRes styleRes: Int,
        @AttrRes attr: Int,
    ): Int? =
        readStyleAttr(styleRes, attr) {
            val resourceId = it.getResourceId(0, 0)
            when {
                it.getType(0) in TypedValue.TYPE_FIRST_COLOR_INT..TypedValue.TYPE_LAST_COLOR_INT -> it.getColor(0, 0)
                resourceId != 0 && context.resources.getResourceTypeName(resourceId) == "color" -> it.getColorStateList(0)?.defaultColor
                else -> null
            }
        }

    // obtainStyledAttributes needs a sorted array, and Material attr ids are not compile-time
    // constants, so each read takes a single attribute.
    private inline fun <T> readStyleAttr(
        @StyleRes styleRes: Int,
        @AttrRes attr: Int,
        read: (TypedArray) -> T,
    ): T = context.obtainStyledAttributes(styleRes, intArrayOf(attr)).use(read)
}

/** The Material colors of one item state; mirrors [ItemStateAppearance]. */
internal class ItemStateAppearanceDefaults(
    val iconColor: Int,
    val titleFontColor: Int,
)
