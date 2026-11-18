package com.swmansion.rnscreens.core.containers.tabs.appearance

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
 * [heightPx] only in the top icon gravity and [widthPx] in the start one only as the minimum width of
 * a wrap-content pill.
 */
internal data class TabsActiveIndicatorGeometry(
    val widthPx: Int,
    val heightPx: Int,
) {
    companion object {
        // A fresh item view holds the style's values: NavigationBarView reads them from
        // itemActiveIndicatorStyle and NavigationBarMenuView.createMenuItem pushes them to every new item
        // view. This holds while nothing calls NavigationBarView's bar-wide active indicator size setters.
        fun fromStyle(defaults: TabsAppearanceDefaults): TabsActiveIndicatorGeometry =
            TabsActiveIndicatorGeometry(
                widthPx = defaults.activeIndicatorWidthPx,
                heightPx = defaults.activeIndicatorHeightPx,
            )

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
