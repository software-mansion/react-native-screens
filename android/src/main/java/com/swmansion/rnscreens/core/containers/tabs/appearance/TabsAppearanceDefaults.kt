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
import com.swmansion.rnscreens.core.common.text.TextAppearanceDefaults
import com.swmansion.rnscreens.core.utils.resolveColorAttr
import com.swmansion.rnscreens.core.utils.resolveStyleResAttr

/**
 * What the tab bar shows when a [TabsAppearance] field is unset. Not cached: resolved per
 * appearance pass, so an unset prop restores Material's value and a theme change is picked up.
 * The bar's own context holds a one-time copy of the theme (MaterialThemeOverlay), so the style is
 * read through a themed context, never from the widget.
 *
 * Sizes, label fonts, the item layout, the item spacing, the ripple and the background, indicator and
 * badge colors come from the style behind `?attr/bottomNavigationStyle`, its `itemActiveIndicatorStyle`
 * and the badge style, the way Material reads them. Icon and label colors are the tokens the Expressive
 * style's label and icon selectors name (`m3expressive_bottom_nav_item_*_tint`), read as tokens rather
 * than as the selectors because the props override single states.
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
    // The pill of the start icon gravity. The width is in Material's encoding: px, or
    // NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT / ACTIVE_INDICATOR_WIDTH_MATCH_PARENT.
    val activeIndicatorExpandedWidthPx: Int,
    val activeIndicatorExpandedHeightPx: Int,
    val activeIndicatorExpandedMarginHorizontalPx: Int,
    val activeIndicatorExpandedPadding: TabsExpandedPaddingPx,
    // The text appearances the bar style names for the labels of the top and start icon gravities.
    // Their `color` is unused by the bar: the applicator sets the label colors from the four item
    // states above as one state list.
    val inactiveLabel: TextAppearanceDefaults,
    val activeLabel: TextAppearanceDefaults,
    val horizontalInactiveLabel: TextAppearanceDefaults,
    val horizontalActiveLabel: TextAppearanceDefaults,
    // NavigationBarView reads these once, in its constructor, but the style's values can differ per
    // configuration: the Expressive style switches them at a window width of 600dp.
    val itemIconGravity: TabsItemIconGravity,
    val itemGravity: TabsItemGravity,
    val itemSpacing: TabsItemSpacing,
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
            val indicatorMarginHorizontalPx =
                context.readStyleAttr(indicatorStyle, R.attr.marginHorizontal) { it.getDimensionPixelOffset(0, 0) }
            val onSurfaceVariant = resolveColorAttr(context, R.attr.colorOnSurfaceVariant)
            val badgeStyle = context.readBadgeStyle(barStyle)
            val normal =
                ItemStateAppearanceDefaults(
                    iconColor = onSurfaceVariant,
                    titleFontColor = onSurfaceVariant,
                )
            val selected =
                ItemStateAppearanceDefaults(
                    iconColor = resolveColorAttr(context, R.attr.colorOnSecondaryContainer),
                    titleFontColor = resolveColorAttr(context, R.attr.colorSecondary),
                )
            val inactiveLabelRes = context.readLabelAppearanceRes(barStyle, R.attr.itemTextAppearanceInactive)
            val activeLabelRes = context.readLabelAppearanceRes(barStyle, R.attr.itemTextAppearanceActive)
            val horizontalInactiveLabelRes =
                context.readHorizontalLabelAppearanceRes(barStyle, R.attr.horizontalItemTextAppearanceInactive, inactiveLabelRes)
            val horizontalActiveLabelRes =
                context.readHorizontalLabelAppearanceRes(barStyle, R.attr.horizontalItemTextAppearanceActive, activeLabelRes)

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
                // Defaults as in NavigationBarView's constructor.
                activeIndicatorExpandedWidthPx = context.readStyleAttr(indicatorStyle, R.attr.expandedWidth) { it.readExpandedWidth() },
                // NavigationBarView's constructor falls back to the pill's width here, not its height (Material
                // 1.14.0); mirrored as is.
                activeIndicatorExpandedHeightPx =
                    context.readStyleAttr(indicatorStyle, R.attr.expandedHeight) { it.getDimensionPixelSize(0, indicatorWidthPx) },
                activeIndicatorExpandedMarginHorizontalPx =
                    context.readStyleAttr(indicatorStyle, R.attr.expandedMarginHorizontal) {
                        it.getDimensionPixelOffset(0, indicatorMarginHorizontalPx)
                    },
                activeIndicatorExpandedPadding = context.readExpandedPadding(indicatorStyle),
                inactiveLabel = TextAppearanceDefaults.resolveFromStyle(context, inactiveLabelRes, normal.titleFontColor),
                activeLabel = TextAppearanceDefaults.resolveFromStyle(context, activeLabelRes, selected.titleFontColor),
                horizontalInactiveLabel =
                    TextAppearanceDefaults.resolveFromStyle(context, horizontalInactiveLabelRes, normal.titleFontColor),
                horizontalActiveLabel =
                    TextAppearanceDefaults.resolveFromStyle(context, horizontalActiveLabelRes, selected.titleFontColor),
                // Defaults as in NavigationBarView's constructor.
                itemIconGravity =
                    TabsItemIconGravity.fromMaterial(
                        context.readStyleAttr(barStyle, R.attr.itemIconGravity) {
                            it.getInteger(0, NavigationBarView.ITEM_ICON_GRAVITY_TOP)
                        },
                    ),
                itemGravity =
                    TabsItemGravity.fromMaterial(
                        context.readStyleAttr(barStyle, R.attr.itemGravity) {
                            it.getInteger(0, NavigationBarView.ITEM_GRAVITY_TOP_CENTER)
                        },
                    ),
                itemSpacing = context.readItemSpacing(barStyle),
            )
        }

        // Read the way NavigationBarView's constructor reads them. It skips an attribute the style omits, so
        // the fallback is the value BottomNavigationItemView holds from its construction (getItemDefaultMarginResId
        // and the labels group's paddingBottom in layout/design_bottom_navigation_item.xml).
        @SuppressLint("PrivateResource")
        private fun Context.readItemSpacing(
            @StyleRes barStyle: Int,
        ): TabsItemSpacing =
            TabsItemSpacing(
                itemPaddingTopPx =
                    readStyleAttr(barStyle, R.attr.itemPaddingTop) {
                        it.getDimensionPixelSize(0, resources.getDimensionPixelSize(R.dimen.design_bottom_navigation_margin))
                    },
                itemPaddingBottomPx =
                    readStyleAttr(barStyle, R.attr.itemPaddingBottom) {
                        it.getDimensionPixelSize(0, resources.getDimensionPixelSize(R.dimen.m3_bottom_nav_item_padding_bottom))
                    },
                activeIndicatorLabelPaddingPx =
                    readStyleAttr(
                        barStyle,
                        R.attr.activeIndicatorLabelPadding,
                    ) { it.getDimensionPixelSize(0, 0) },
                iconLabelHorizontalSpacingPx =
                    readStyleAttr(
                        barStyle,
                        R.attr.iconLabelHorizontalSpacing,
                    ) { it.getDimensionPixelSize(0, 0) },
                labelMaxLines = readStyleAttr(barStyle, R.attr.labelMaxLines) { it.getInteger(0, 1) },
            )

        // Read the way NavigationBarView's constructor reads the expanded pill's padding.
        @SuppressLint("PrivateResource")
        private fun Context.readExpandedPadding(
            @StyleRes indicatorStyle: Int,
        ): TabsExpandedPaddingPx {
            val defaultStartEndPx = resources.getDimensionPixelSize(R.dimen.m3_navigation_item_leading_trailing_space)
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

        // The attribute is a dimension with two enum values; NavigationBarView reads it as a string first.
        private fun TypedArray.readExpandedWidth(): Int =
            when (getString(0)) {
                null -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT
                NavigationBarView.ACTIVE_INDICATOR_WIDTH_MATCH_PARENT.toString() -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_MATCH_PARENT
                NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT.toString() -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT
                else -> getDimensionPixelSize(0, NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT)
            }

        // The text appearance the bar style names for a label is the one NavigationBarView applies to it. The
        // style's itemTextAppearanceActiveBoldEnabled and labelFontScalingEnabled are not read: the Expressive
        // style sets them to false and true, which is what setting the typeface and an sp size directly gives.
        @StyleRes
        private fun Context.readLabelAppearanceRes(
            @StyleRes barStyle: Int,
            @AttrRes textAppearanceAttr: Int,
        ): Int {
            val appearanceRes = readStyleAttr(barStyle, textAppearanceAttr) { it.getResourceId(0, 0) }
            require(appearanceRes != 0) { "[RNScreens] Bottom navigation style defines no label text appearance." }
            return appearanceRes
        }

        // NavigationBarItemView.setHorizontalTextAppearance* falls back to the vertical appearance when
        // the style names no horizontal one.
        @StyleRes
        private fun Context.readHorizontalLabelAppearanceRes(
            @StyleRes barStyle: Int,
            @AttrRes textAppearanceAttr: Int,
            @StyleRes verticalAppearanceRes: Int,
        ): Int = readStyleAttr(barStyle, textAppearanceAttr) { it.getResourceId(0, verticalAppearanceRes) }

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
