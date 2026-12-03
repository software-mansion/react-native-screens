package com.swmansion.rnscreens.core.containers.tabs.appearance

import com.google.android.material.navigation.NavigationBarView
import com.swmansion.rnscreens.core.utils.pxToDp

/** The padding between the start icon gravity's pill and its content, start and end unresolved. */
internal data class TabsExpandedPaddingPx(
    val startPx: Int,
    val topPx: Int,
    val endPx: Int,
    val bottomPx: Int,
)

/**
 * The active indicator sizes of one NavigationBarItemView in px, one per setter. Material reads
 * [heightPx] only in the top icon gravity, [widthPx] in the start one only as the minimum width of a
 * wrap-content pill, and the expanded fields only in the start one. [expandedWidthPx] is encoded as
 * [TabsAppearanceDefaults.activeIndicatorExpandedWidthPx] is.
 */
internal data class TabsActiveIndicatorGeometry(
    val widthPx: Int,
    val heightPx: Int,
    val expandedWidthPx: Int,
    val expandedHeightPx: Int,
    val expandedMarginHorizontalPx: Int,
) {
    companion object {
        // A fresh item view holds the style's values: NavigationBarView reads them from
        // itemActiveIndicatorStyle and NavigationBarMenuView.createMenuItem pushes them to every new item
        // view. This holds while nothing calls NavigationBarView's bar-wide active indicator size setters.
        fun fromStyle(defaults: TabsAppearanceDefaults): TabsActiveIndicatorGeometry =
            TabsActiveIndicatorGeometry(
                widthPx = defaults.activeIndicatorWidthPx,
                heightPx = defaults.activeIndicatorHeightPx,
                expandedWidthPx = defaults.activeIndicatorExpandedWidthPx,
                expandedHeightPx = defaults.activeIndicatorExpandedHeightPx,
                expandedMarginHorizontalPx = defaults.activeIndicatorExpandedMarginHorizontalPx,
            )

        // A change of any prop read here must raise ICON_SIZE or ACTIVE_INDICATOR_SIZE, see
        // TabsScreen.resolveAppearanceInvalidationFlags.
        fun resolve(
            appearance: TabsAppearance?,
            defaults: TabsAppearanceDefaults,
            layout: TabsItemLayout,
            iconBoxDp: Float,
            density: Float,
        ): TabsActiveIndicatorGeometry {
            val expandedPadding = defaults.activeIndicatorExpandedPadding
            return TabsActiveIndicatorGeometry(
                widthPx =
                    when (layout.iconGravity) {
                        TabsItemIconGravity.TOP -> dpToPxRounded(effectiveIndicatorWidthDp(appearance, defaults, density), density)
                        // Material takes this width as the minimum of the pill that hugs icon and label, and requests
                        // layout on every pass while the minimum keeps the pill wider than its content. So it is an
                        // icon-only item's content, capped at the style's width.
                        TabsItemIconGravity.START ->
                            minOf(
                                defaults.activeIndicatorWidthPx,
                                dpToPxRounded(iconBoxDp, density) + expandedPadding.startPx + expandedPadding.endPx,
                            )
                    },
                heightPx = dpToPxRounded(effectiveIndicatorHeightDp(appearance, defaults, density), density),
                expandedWidthPx =
                    when (val width = appearance?.tabBarItemActiveIndicatorExpandedWidth) {
                        null -> defaults.activeIndicatorExpandedWidthPx
                        TabsActiveIndicatorExpandedWidth.WrapContent -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT
                        TabsActiveIndicatorExpandedWidth.MatchParent -> NavigationBarView.ACTIVE_INDICATOR_WIDTH_MATCH_PARENT
                        is TabsActiveIndicatorExpandedWidth.Fixed -> dpToPxRounded(width.dp, density)
                    },
                expandedHeightPx =
                    appearance?.tabBarItemActiveIndicatorExpandedHeight?.takeIf { it > 0f }?.let { dpToPxRounded(it, density) }
                        ?: defaults.activeIndicatorExpandedHeightPx,
                // 0 is a valid margin: the pill reaches the item's edges.
                expandedMarginHorizontalPx =
                    appearance?.tabBarItemActiveIndicatorExpandedMarginHorizontal?.takeIf { it >= 0f }?.let { dpToPxRounded(it, density) }
                        ?: defaults.activeIndicatorExpandedMarginHorizontalPx,
            )
        }
    }
}

// Auto-scale preserves the themed default padding around the icon: default indicator minus default icon size.
private fun autoIndicatorHorizontalPaddingDp(
    defaults: TabsAppearanceDefaults,
    density: Float,
): Float = pxToDp(defaults.activeIndicatorWidthPx.toFloat(), density) - defaultIconSizeDp(defaults, density)

private fun autoIndicatorVerticalPaddingDp(
    defaults: TabsAppearanceDefaults,
    density: Float,
): Float = pxToDp(defaults.activeIndicatorHeightPx.toFloat(), density) - defaultIconSizeDp(defaults, density)

private fun effectiveIndicatorWidthDp(
    appearance: TabsAppearance?,
    defaults: TabsAppearanceDefaults,
    density: Float,
): Float =
    appearance?.tabBarItemActiveIndicatorWidth?.takeIf { it > 0f }
        ?: (effectiveIconSizeDp(appearance, defaults, density) + autoIndicatorHorizontalPaddingDp(defaults, density))

internal fun effectiveIndicatorHeightDp(
    appearance: TabsAppearance?,
    defaults: TabsAppearanceDefaults,
    density: Float,
): Float =
    appearance?.tabBarItemActiveIndicatorHeight?.takeIf { it > 0f }
        ?: (effectiveIconSizeDp(appearance, defaults, density) + autoIndicatorVerticalPaddingDp(defaults, density))
