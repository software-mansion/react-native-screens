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
import com.google.android.material.navigation.NavigationBarView
import com.swmansion.rnscreens.core.common.text.FontDefaults
import com.swmansion.rnscreens.core.utils.resolveColorAttr
import com.swmansion.rnscreens.core.utils.resolveStyleResAttr

/**
 * What the tab bar shows when a [TabsAppearance] field is unset. Each access reads the theme again, so
 * an instance never holds a stale value.
 *
 * Values come from the bar style, read through a themed context, as the bar's own context holds a
 * one-time copy of the theme (MaterialThemeOverlay). Icon and label colors are the tokens the
 * Expressive style's selectors name (`m3expressive_bottom_nav_item_*_tint`), as the props override
 * single states.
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
                titleFontColor = onSurfaceVariant,
            )

    val selected: ItemStateAppearanceDefaults
        get() =
            ItemStateAppearanceDefaults(
                iconColor = resolveColorAttr(context, R.attr.colorOnSecondaryContainer),
                titleFontColor = resolveColorAttr(context, R.attr.colorSecondary),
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

    // The pill of the start icon gravity, with defaults as in NavigationBarView's constructor, which falls
    // back to the pill's width for the height (mirrored as is). The width is in Material's encoding: px, or
    // NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT / ACTIVE_INDICATOR_WIDTH_MATCH_PARENT.
    val activeIndicatorExpandedWidthPx: Int
        get() = readStyleAttr(indicatorStyle, R.attr.expandedWidth) { it.readExpandedWidth() }
    val activeIndicatorExpandedHeightPx: Int
        get() {
            val fallbackPx = activeIndicatorWidthPx
            return readStyleAttr(indicatorStyle, R.attr.expandedHeight) { it.getDimensionPixelSize(0, fallbackPx) }
        }
    val activeIndicatorExpandedMarginHorizontalPx: Int
        get() {
            val fallbackPx = readStyleAttr(indicatorStyle, R.attr.marginHorizontal) { it.getDimensionPixelOffset(0, 0) }
            return readStyleAttr(indicatorStyle, R.attr.expandedMarginHorizontal) { it.getDimensionPixelOffset(0, fallbackPx) }
        }

    val activeIndicatorExpandedPadding: TabsExpandedPaddingPx
        get() = readExpandedPadding()

    @get:StyleRes
    private val inactiveLabelRes: Int
        get() = readLabelAppearanceRes(R.attr.itemTextAppearanceInactive)

    @get:StyleRes
    private val activeLabelRes: Int
        get() = readLabelAppearanceRes(R.attr.itemTextAppearanceActive)

    // The text appearances the bar style names for the labels of the top and start icon gravities.
    val inactiveLabel: FontDefaults
        get() = FontDefaults.resolveFromStyle(context, inactiveLabelRes)
    val activeLabel: FontDefaults
        get() = FontDefaults.resolveFromStyle(context, activeLabelRes)
    val horizontalInactiveLabel: FontDefaults
        get() {
            val appearanceRes = readHorizontalLabelAppearanceRes(R.attr.horizontalItemTextAppearanceInactive, inactiveLabelRes)
            return FontDefaults.resolveFromStyle(context, appearanceRes)
        }
    val horizontalActiveLabel: FontDefaults
        get() {
            val appearanceRes = readHorizontalLabelAppearanceRes(R.attr.horizontalItemTextAppearanceActive, activeLabelRes)
            return FontDefaults.resolveFromStyle(context, appearanceRes)
        }

    // NavigationBarView reads these once, in its constructor, but the style's values can differ per
    // configuration: the Expressive style switches them at a window width of 600dp. Defaults as in
    // that constructor.
    val itemIconGravity: TabsItemIconGravity
        get() =
            TabsItemIconGravity.fromMaterial(
                readStyleAttr(barStyle, R.attr.itemIconGravity) { it.getInteger(0, NavigationBarView.ITEM_ICON_GRAVITY_TOP) },
            )
    val itemGravity: TabsItemGravity
        get() =
            TabsItemGravity.fromMaterial(
                readStyleAttr(barStyle, R.attr.itemGravity) { it.getInteger(0, NavigationBarView.ITEM_GRAVITY_TOP_CENTER) },
            )

    val itemSpacing: TabsItemSpacing
        get() = readItemSpacing()

    // Read the way NavigationBarView's constructor reads them. It skips an attribute the style omits, so
    // the fallback is the value BottomNavigationItemView holds from its construction (getItemDefaultMarginResId
    // and the labels group's paddingBottom in layout/design_bottom_navigation_item.xml).
    private fun readItemSpacing(): TabsItemSpacing =
        TabsItemSpacing(
            itemPaddingTopPx =
                readStyleAttr(barStyle, R.attr.itemPaddingTop) {
                    it.getDimensionPixelSize(0, context.resources.getDimensionPixelSize(R.dimen.design_bottom_navigation_margin))
                },
            itemPaddingBottomPx =
                readStyleAttr(barStyle, R.attr.itemPaddingBottom) {
                    it.getDimensionPixelSize(0, context.resources.getDimensionPixelSize(R.dimen.m3_bottom_nav_item_padding_bottom))
                },
            activeIndicatorLabelPaddingPx = readStyleAttr(barStyle, R.attr.activeIndicatorLabelPadding) { it.getDimensionPixelSize(0, 0) },
            iconLabelHorizontalSpacingPx = readStyleAttr(barStyle, R.attr.iconLabelHorizontalSpacing) { it.getDimensionPixelSize(0, 0) },
            labelMaxLines = readStyleAttr(barStyle, R.attr.labelMaxLines) { it.getInteger(0, 1) },
        )

    // Read the way NavigationBarView's constructor reads the expanded pill's padding.
    private fun readExpandedPadding(): TabsExpandedPaddingPx {
        val defaultStartEndPx = context.resources.getDimensionPixelSize(R.dimen.m3_navigation_item_leading_trailing_space)
        return TabsExpandedPaddingPx(
            startPx =
                readStyleAttr(indicatorStyle, R.attr.expandedActiveIndicatorPaddingStart) {
                    it.getDimensionPixelOffset(0, defaultStartEndPx)
                },
            topPx = readStyleAttr(indicatorStyle, R.attr.expandedActiveIndicatorPaddingTop) { it.getDimensionPixelOffset(0, 0) },
            endPx =
                readStyleAttr(indicatorStyle, R.attr.expandedActiveIndicatorPaddingEnd) {
                    it.getDimensionPixelOffset(0, defaultStartEndPx)
                },
            bottomPx = readStyleAttr(indicatorStyle, R.attr.expandedActiveIndicatorPaddingBottom) { it.getDimensionPixelOffset(0, 0) },
        )
    }

    // The text appearance the bar style names for a label is the one NavigationBarView applies to it. The
    // Expressive style's itemTextAppearanceActiveBoldEnabled (false) and labelFontScalingEnabled (true) are
    // not read: setting the typeface and an sp size directly gives the same.
    @StyleRes
    private fun readLabelAppearanceRes(
        @AttrRes textAppearanceAttr: Int,
    ): Int {
        val appearanceRes = readStyleAttr(barStyle, textAppearanceAttr) { it.getResourceId(0, 0) }
        require(appearanceRes != 0) { "[RNScreens] Bottom navigation style defines no label text appearance." }
        return appearanceRes
    }

    // NavigationBarItemView.setHorizontalTextAppearance* falls back to the vertical appearance when
    // the style names no horizontal one.
    @StyleRes
    private fun readHorizontalLabelAppearanceRes(
        @AttrRes textAppearanceAttr: Int,
        @StyleRes verticalAppearanceRes: Int,
    ): Int = readStyleAttr(barStyle, textAppearanceAttr) { it.getResourceId(0, verticalAppearanceRes) }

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

// The attribute is a dimension with two enum values; NavigationBarView reads it as a string first.
private fun TypedArray.readExpandedWidth(): Int =
    when (getString(0)) {
        null -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT
        NavigationBarView.ACTIVE_INDICATOR_WIDTH_MATCH_PARENT.toString() -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_MATCH_PARENT
        NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT.toString() -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT
        else -> getDimensionPixelSize(0, NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT)
    }

/** The Material colors of one item state; mirrors [ItemStateAppearance]. */
internal class ItemStateAppearanceDefaults(
    val iconColor: Int,
    val titleFontColor: Int,
)
