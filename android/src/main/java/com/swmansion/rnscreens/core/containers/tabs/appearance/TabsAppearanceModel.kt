package com.swmansion.rnscreens.core.containers.tabs.appearance

data class TabsAppearance(
    val tabBarBackgroundColor: Int? = null,
    val tabBarItemRippleColor: Int? = null,
    val tabBarItemLabelVisibilityMode: String? = null,
    val normal: ItemStateAppearance? = null,
    val selected: ItemStateAppearance? = null,
    val focused: ItemStateAppearance? = null,
    val tabBarItemIconSize: Float? = null,
    val tabBarItemActiveIndicatorColor: Int? = null,
    val tabBarItemActiveIndicatorEnabled: Boolean? = null,
    val tabBarItemActiveIndicatorWidth: Float? = null,
    val tabBarItemActiveIndicatorHeight: Float? = null,
    val tabBarItemTitleFontFamily: String? = null,
    val tabBarItemTitleSmallLabelFontSize: Float? = null,
    val tabBarItemTitleLargeLabelFontSize: Float? = null,
    val tabBarItemTitleFontWeight: Int? = null,
    val tabBarItemTitleFontItalic: Boolean? = null,
    val tabBarItemBadgeBackgroundColor: Int? = null,
    val tabBarItemBadgeTextColor: Int? = null,
    val tabBarItemBadgeFontFamily: String? = null,
    val tabBarItemBadgeFontSize: Float? = null,
    val tabBarItemBadgeFontWeight: Int? = null,
)

data class ItemStateAppearance(
    val tabBarItemIconColor: Int? = null,
    val tabBarItemTitleFontColor: Int? = null,
)
