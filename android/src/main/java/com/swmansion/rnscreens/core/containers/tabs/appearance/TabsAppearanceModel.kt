package com.swmansion.rnscreens.core.containers.tabs.appearance

data class TabsAppearance(
    val tabBarBackgroundColor: Int? = null,
    val tabBarItemRippleColor: Int? = null,
    val tabBarItemLabelVisibilityMode: String? = null,
    val normal: ItemStateAppearance? = null,
    val selected: ItemStateAppearance? = null,
    val focused: ItemStateAppearance? = null,
    val disabled: ItemStateAppearance? = null,
    val tabBarItemIconSize: Float? = null,
    val tabBarItemActiveIndicatorColor: Int? = null,
    val tabBarItemActiveIndicatorEnabled: Boolean? = null,
    val tabBarItemActiveIndicatorWidth: Float? = null,
    val tabBarItemActiveIndicatorHeight: Float? = null,
    val tabBarItemActiveIndicatorExpandedWidth: TabsActiveIndicatorExpandedWidth? = null,
    val tabBarItemActiveIndicatorExpandedHeight: Float? = null,
    val tabBarItemActiveIndicatorExpandedMarginHorizontal: Float? = null,
    val tabBarItemActiveIndicatorExpandedPaddingStart: Float? = null,
    val tabBarItemActiveIndicatorExpandedPaddingEnd: Float? = null,
    val tabBarItemActiveIndicatorExpandedPaddingTop: Float? = null,
    val tabBarItemActiveIndicatorExpandedPaddingBottom: Float? = null,
    val tabBarItemTitleFontFamily: String? = null,
    val tabBarItemTitleSmallLabelFontSize: Float? = null,
    val tabBarItemTitleLargeLabelFontSize: Float? = null,
    val tabBarItemTitleFontWeight: Int? = null,
    val tabBarItemTitleFontItalic: Boolean? = null,
    val tabBarItemBadgeBackgroundColor: Int? = null,
    val tabBarItemBadgeTextColor: Int? = null,
)

data class ItemStateAppearance(
    val tabBarItemIconColor: Int? = null,
    val tabBarItemTitleFontColor: Int? = null,
)

/** Width of the active indicator in the start icon gravity; mirrors Material's `expandedWidth`. */
sealed interface TabsActiveIndicatorExpandedWidth {
    data object WrapContent : TabsActiveIndicatorExpandedWidth

    data object MatchParent : TabsActiveIndicatorExpandedWidth

    data class Fixed(
        val dp: Float,
    ) : TabsActiveIndicatorExpandedWidth
}
