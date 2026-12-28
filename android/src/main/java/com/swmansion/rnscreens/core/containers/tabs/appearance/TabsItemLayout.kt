package com.swmansion.rnscreens.core.containers.tabs.appearance

import com.google.android.material.navigation.NavigationBarView

internal enum class TabsItemIconGravity(
    val materialValue: Int,
) {
    TOP(NavigationBarView.ITEM_ICON_GRAVITY_TOP),
    START(NavigationBarView.ITEM_ICON_GRAVITY_START),
    ;

    companion object {
        fun fromMaterial(value: Int): TabsItemIconGravity =
            checkNotNull(entries.firstOrNull { it.materialValue == value }) {
                "[RNScreens] Unknown Material item icon gravity: $value"
            }
    }
}

internal enum class TabsItemGravity(
    val materialValue: Int,
) {
    TOP_CENTER(NavigationBarView.ITEM_GRAVITY_TOP_CENTER),
    CENTER(NavigationBarView.ITEM_GRAVITY_CENTER),
    START_CENTER(NavigationBarView.ITEM_GRAVITY_START_CENTER),
    ;

    companion object {
        fun fromMaterial(value: Int): TabsItemGravity =
            checkNotNull(entries.firstOrNull { it.materialValue == value }) {
                "[RNScreens] Unknown Material item gravity: $value"
            }
    }
}

/**
 * The item layout of the bar: the pair NavigationBarView reads from its style in the constructor
 * (start icon gravity at a window width of 600dp and more under the Expressive style). The bar
 * applies it again on every whole-bar appearance pass, re-resolved for the current configuration.
 */
internal data class TabsItemLayout(
    val iconGravity: TabsItemIconGravity,
    val itemGravity: TabsItemGravity,
) {
    companion object {
        fun current(bar: NavigationBarView): TabsItemLayout =
            TabsItemLayout(
                TabsItemIconGravity.fromMaterial(bar.itemIconGravity),
                TabsItemGravity.fromMaterial(bar.itemGravity),
            )

        /**
         * Null means auto. An auto [itemGravity] follows a set [iconGravity], paired as in the Material style; with
         * both auto, the layout is the style's.
         */
        fun resolve(
            iconGravity: TabsItemIconGravity?,
            itemGravity: TabsItemGravity?,
            defaults: TabsAppearanceDefaults,
        ): TabsItemLayout {
            val autoItemGravity =
                when (iconGravity) {
                    TabsItemIconGravity.TOP -> TabsItemGravity.TOP_CENTER
                    TabsItemIconGravity.START -> TabsItemGravity.CENTER
                    null -> defaults.itemGravity
                }
            return TabsItemLayout(
                iconGravity ?: defaults.itemIconGravity,
                itemGravity ?: autoItemGravity,
            )
        }
    }
}
