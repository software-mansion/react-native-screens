package com.swmansion.rnscreens.core.containers.tabs.appearance

import com.google.android.material.navigation.NavigationBarView

/** Overrides of the bar style's item spacing; null keeps the style's value. */
internal data class TabsItemSpacingOverrides(
    val itemPaddingTopDp: Float? = null,
    val itemPaddingBottomDp: Float? = null,
    val activeIndicatorLabelPaddingDp: Float? = null,
    val iconLabelHorizontalSpacingDp: Float? = null,
    val labelMaxLines: Int? = null,
)

/**
 * The item spacing of the bar in px: the attributes of its style that NavigationBarView applies to
 * every item through public bar-wide setters. [TabsAppearanceDefaults.itemSpacing] holds the style's
 * values; [resolve] produces the applied ones from the overrides per whole-bar appearance pass.
 */
internal data class TabsItemSpacing(
    val itemPaddingTopPx: Int,
    val itemPaddingBottomPx: Int,
    val activeIndicatorLabelPaddingPx: Int,
    val iconLabelHorizontalSpacingPx: Int,
    val labelMaxLines: Int,
) {
    companion object {
        fun current(bar: NavigationBarView): TabsItemSpacing =
            TabsItemSpacing(
                bar.itemPaddingTop,
                bar.itemPaddingBottom,
                bar.activeIndicatorLabelPadding,
                bar.iconLabelHorizontalSpacing,
                // Material's getter ignores its parameter.
                bar.getLabelMaxLines(0),
            )

        /** Each override replaces exactly one of the style's values; null keeps the style's. */
        fun resolve(
            overrides: TabsItemSpacingOverrides,
            defaults: TabsAppearanceDefaults,
            density: Float,
        ): TabsItemSpacing {
            val style = defaults.itemSpacing
            return TabsItemSpacing(
                overrides.itemPaddingTopDp?.let { dpToPxRounded(it, density) } ?: style.itemPaddingTopPx,
                overrides.itemPaddingBottomDp?.let { dpToPxRounded(it, density) } ?: style.itemPaddingBottomPx,
                overrides.activeIndicatorLabelPaddingDp?.let { dpToPxRounded(it, density) } ?: style.activeIndicatorLabelPaddingPx,
                overrides.iconLabelHorizontalSpacingDp?.let { dpToPxRounded(it, density) } ?: style.iconLabelHorizontalSpacingPx,
                overrides.labelMaxLines ?: style.labelMaxLines,
            )
        }
    }
}
