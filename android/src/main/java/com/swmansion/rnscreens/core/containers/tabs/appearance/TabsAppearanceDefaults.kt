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
import com.swmansion.rnscreens.core.common.text.TextAppearanceDefaults
import com.swmansion.rnscreens.core.utils.resolveColorAttr
import com.swmansion.rnscreens.core.utils.resolveStyleResAttr

/**
 * What the tab bar shows when a [TabsAppearance] field is unset. Not cached: resolved per
 * appearance pass, so an unset prop restores Material's value and a theme change is picked up.
 * The bar's own context holds a one-time copy of the theme (MaterialThemeOverlay), so the style is
 * read through a themed context, never from the widget.
 *
 * Sizes, label fonts, the ripple and the background, indicator and badge colors come from the style
 * behind `?attr/bottomNavigationStyle`, its `itemActiveIndicatorStyle` and the badge style, the way
 * Material reads them. Icon and label colors are theme tokens, after the M3 navigation bar spec
 * (https://m3.material.io/components/navigation-bar/specs), not the style's `itemTextColor` /
 * `itemIconTint` selectors: the props override single states and the selectors' states do not map
 * onto the four the model exposes.
 */
internal class TabsAppearanceDefaults(
    val backgroundColor: Int,
    // Null when the indicator style names no color, which Material draws as an unfilled pill.
    val activeIndicatorColor: ColorStateList?,
    // Null when the style defines no ripple, which Material treats as "no custom ripple".
    val rippleColor: ColorStateList?,
    val normal: ItemStateAppearanceDefaults,
    val selected: ItemStateAppearanceDefaults,
    val focused: ItemStateAppearanceDefaults,
    val disabled: ItemStateAppearanceDefaults,
    val badgeBackgroundColor: Int,
    val badgeTextColor: Int,
    val iconSizePx: Float,
    val activeIndicatorWidthPx: Int,
    val activeIndicatorHeightPx: Int,
    // The text appearances the bar style names for the two labels. Their `color` is unused by the
    // bar: the applicator sets the label colors from the four item states above as one state list.
    val inactiveLabel: TextAppearanceDefaults,
    val activeLabel: TextAppearanceDefaults,
) {
    companion object {
        @SuppressLint("PrivateResource")
        fun resolve(context: Context): TabsAppearanceDefaults {
            val barStyle = resolveStyleResAttr(context, R.attr.bottomNavigationStyle)
            val indicatorStyle = context.readStyleAttr(barStyle, R.attr.itemActiveIndicatorStyle) { it.getResourceId(0, 0) }
            require(indicatorStyle != 0) { "[RNScreens] Bottom navigation style defines no active indicator style." }
            val (indicatorHeightPx, indicatorWidthPx) =
                context.obtainStyledAttributes(indicatorStyle, INDICATOR_ATTRS).use {
                    it.getDimensionPixelSize(IDX_HEIGHT, 0) to it.getDimensionPixelSize(IDX_WIDTH, 0)
                }
            val onSurfaceVariant = resolveColorAttr(context, R.attr.colorOnSurfaceVariant)
            val badgeStyle = context.readBadgeStyle(barStyle)
            val normal =
                ItemStateAppearanceDefaults(
                    iconColor = onSurfaceVariant,
                    titleFontColor = resolveColorAttr(context, R.attr.colorSecondary),
                )
            val selected =
                ItemStateAppearanceDefaults(
                    iconColor = resolveColorAttr(context, R.attr.colorOnSecondaryContainer),
                    titleFontColor = resolveColorAttr(context, R.attr.colorOnSurface),
                )

            return TabsAppearanceDefaults(
                backgroundColor =
                    context.readStyleColorOrNull(barStyle, android.R.attr.background)
                        // When the bar style names a drawable instead of a color: the M3 navigation bar container color.
                        ?: resolveColorAttr(context, R.attr.colorSurfaceContainer),
                activeIndicatorColor = context.readStyleAttr(indicatorStyle, android.R.attr.color) { it.getColorStateList(0) },
                rippleColor = context.readStyleAttr(barStyle, R.attr.itemRippleColor) { it.getColorStateList(0) },
                normal = normal,
                selected = selected,
                // The selectors have no focused or disabled entry, so both states show the inactive colors.
                focused = ItemStateAppearanceDefaults(iconColor = onSurfaceVariant, titleFontColor = onSurfaceVariant),
                disabled = ItemStateAppearanceDefaults(iconColor = onSurfaceVariant, titleFontColor = onSurfaceVariant),
                badgeBackgroundColor =
                    context.readStyleColorOrNull(badgeStyle, R.attr.backgroundColor)
                        // Widget.MaterialComponents.Badge's value.
                        // https://github.com/material-components/material-components-android/blob/master/docs/getting-started.md#non-transitive-r-classes-referencing-library-resources-programmatically
                        ?: resolveColorAttr(context, androidx.appcompat.R.attr.colorError),
                badgeTextColor =
                    context.readStyleColorOrNull(badgeStyle, R.attr.badgeTextColor)
                        // BadgeState falls back to badgeTextAppearance's textColor; Material's badge styles all set badgeTextColor.
                        ?: resolveColorAttr(context, R.attr.colorOnError),
                iconSizePx =
                    context.readStyleAttr(barStyle, R.attr.itemIconSize) {
                        // Fallback as in NavigationBarView's constructor.
                        it.getDimension(0, context.resources.getDimension(R.dimen.mtrl_navigation_bar_item_default_icon_size))
                    },
                activeIndicatorWidthPx = indicatorWidthPx,
                activeIndicatorHeightPx = indicatorHeightPx,
                inactiveLabel = resolveLabelDefaults(context, barStyle, R.attr.itemTextAppearanceInactive, normal.titleFontColor),
                activeLabel = resolveLabelDefaults(context, barStyle, R.attr.itemTextAppearanceActive, selected.titleFontColor),
            )
        }

        // The text appearance the bar style names for a label is the one NavigationBarView applies to it.
        private fun resolveLabelDefaults(
            context: Context,
            @StyleRes barStyle: Int,
            @AttrRes textAppearanceAttr: Int,
            color: Int,
        ): TextAppearanceDefaults {
            val appearanceRes = context.readStyleAttr(barStyle, textAppearanceAttr) { it.getResourceId(0, 0) }
            require(appearanceRes != 0) { "[RNScreens] Bottom navigation style defines no label text appearance." }
            return TextAppearanceDefaults.resolveFromStyle(context, appearanceRes, color)
        }

        // BadgeDrawable.create resolves ?attr/badgeStyle through the bar's context, which layers the bar
        // style's materialThemeOverlay over the theme (MaterialThemeOverlay.wrap), so the overlay's value
        // wins. BadgeState falls back to Widget.MaterialComponents.Badge when neither names one.
        @StyleRes
        private fun Context.readBadgeStyle(
            @StyleRes barStyle: Int,
        ): Int {
            val overlay = readStyleAttr(barStyle, R.attr.materialThemeOverlay) { it.getResourceId(0, 0) }
            val fromOverlay = if (overlay != 0) readStyleAttr(overlay, R.attr.badgeStyle) { it.getResourceId(0, 0) } else 0
            if (fromOverlay != 0) {
                return fromOverlay
            }
            val fromTheme = TypedValue()
            return if (theme.resolveAttribute(R.attr.badgeStyle, fromTheme, true)) {
                fromTheme.resourceId
            } else {
                R.style.Widget_MaterialComponents_Badge
            }
        }

        // A color attribute that also takes a reference (android:background) may name a drawable,
        // which has no single color.
        private fun Context.readStyleColorOrNull(
            @StyleRes styleRes: Int,
            @AttrRes attr: Int,
        ): Int? =
            readStyleAttr(styleRes, attr) {
                val resourceId = it.getResourceId(0, 0)
                when {
                    it.getType(0) in TypedValue.TYPE_FIRST_COLOR_INT..TypedValue.TYPE_LAST_COLOR_INT -> it.getColor(0, 0)
                    resourceId != 0 && resources.getResourceTypeName(resourceId) == "color" -> it.getColorStateList(0)?.defaultColor
                    else -> null
                }
            }

        // Material attr ids are not compile-time constants, so a multi-attribute array could not be
        // kept sorted by hand (obtainStyledAttributes requirement); a single-attribute array needs no order.
        private inline fun <T> Context.readStyleAttr(
            @StyleRes styleRes: Int,
            @AttrRes attr: Int,
            read: (TypedArray) -> T,
        ): T = obtainStyledAttributes(styleRes, intArrayOf(attr)).use(read)

        // Framework attr ids are compile-time constants; the array must stay sorted ascending
        // (obtainStyledAttributes requirement).
        private val INDICATOR_ATTRS = intArrayOf(android.R.attr.height, android.R.attr.width)
        private const val IDX_HEIGHT = 0
        private const val IDX_WIDTH = 1
    }
}

/** The Material colors of one item state; mirrors [ItemStateAppearance]. */
internal class ItemStateAppearanceDefaults(
    val iconColor: Int,
    val titleFontColor: Int,
)
