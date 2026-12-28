package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.view.MenuItem
import com.swmansion.rnscreens.core.common.text.FontResolver
import com.swmansion.rnscreens.core.containers.tabs.container.TabsBottomNavigationView
import com.swmansion.rnscreens.core.containers.tabs.item.TabsContainerItem
import com.swmansion.rnscreens.core.containers.tabs.item.TabsItemInvalidationFlags
import com.swmansion.rnscreens.core.containers.tabs.item.TabsScreenFragment

internal class TabsAppearanceCoordinator(
    private val bottomNavigationView: TabsBottomNavigationView,
    private val tabsScreenFragments: MutableList<TabsScreenFragment>,
    titleFontResolver: FontResolver,
) {
    private val appearanceApplicator = TabsAppearanceApplicator(bottomNavigationView, titleFontResolver)
    private val activeIndicatorApplicator = TabsActiveIndicatorApplicator(bottomNavigationView)

    private var appliedIconBoxDp: Float? = null

    // Icon box is bar-wide: the largest effective size across tabs.
    internal fun resolveIconBoxDp(defaults: TabsAppearanceDefaults): Float {
        if (tabsScreenFragments.isEmpty()) {
            return appearanceApplicator.defaultIconSizeDp(defaults)
        }
        var largestIconDp = 0f
        var tallestIndicatorDp = 0f
        var shortestIndicatorDp = Float.MAX_VALUE
        tabsScreenFragments.forEach {
            largestIconDp = maxOf(largestIconDp, appearanceApplicator.effectiveIconSizeDp(it.item, defaults))
            val indicatorHeightDp = appearanceApplicator.effectiveIndicatorHeightDp(it.item, defaults)
            tallestIndicatorDp = maxOf(tallestIndicatorDp, indicatorHeightDp)
            shortestIndicatorDp = minOf(shortestIndicatorDp, indicatorHeightDp)
        }
        val unevenIndicatorsOutgrowIcons = tallestIndicatorDp > largestIconDp && tallestIndicatorDp != shortestIndicatorDp
        return if (unevenIndicatorsOutgrowIcons) tallestIndicatorDp else largestIconDp
    }

    /**
     * Applies the bar-wide appearance and returns the icon box the menu items are sized in. Invalidates
     * the parts of the menu items that depend on a bar-wide value that changed.
     */
    internal fun updateBarAppearance(
        appearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
        isTabBarHidden: Boolean,
    ): Float {
        val iconBoxDp = resolveIconBoxDp(defaults)
        if (iconBoxDp != appliedIconBoxDp) {
            appliedIconBoxDp = iconBoxDp
            bottomNavigationView.invalidateAllMenuItems(TabsItemInvalidationFlags.ICON)
        }
        appearanceApplicator.applyIconBox(iconBoxDp)
        appearanceApplicator.updateSharedAppearance(appearance, defaults, isTabBarHidden)
        // After the shared colors: a changed color, like a menu rebuild, builds new item ripples
        // (NavigationBarItemView.refreshItemBackground). A new ripple shares the pill's drawable again, even a copy
        // from an earlier pass.
        activeIndicatorApplicator.separateFromRipples()
        return iconBoxDp
    }

    internal fun updateFontStyles(
        appearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
    ) {
        appearanceApplicator.updateFontStyles(appearance, defaults)
    }

    /**
     * Applies the parts of a single menu item's appearance that [flags] invalidate. The caller
     * consumed [flags] from the menu item's state.
     */
    internal fun updateMenuItemAppearance(
        menuItem: MenuItem,
        item: TabsContainerItem,
        appearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
        iconBoxDp: Float,
        flags: TabsItemInvalidationFlags,
    ) {
        if (flags.containsAny(TabsItemInvalidationFlags.TITLE)) {
            appearanceApplicator.applyTitle(menuItem, item)
        }

        if (flags.containsAny(TabsItemInvalidationFlags.ICON or TabsItemInvalidationFlags.ICON_SIZE)) {
            appearanceApplicator.applyIcon(menuItem, item, defaults, iconBoxDp)
        }

        if (flags.containsAny(TabsItemInvalidationFlags.ICON_SIZE or TabsItemInvalidationFlags.ACTIVE_INDICATOR_SIZE)) {
            val state = bottomNavigationView.menuItemState(menuItem.itemId)
            if (!appearanceApplicator.applyActiveIndicatorSize(menuItem, item, state, defaults)) {
                // The menu item's view doesn't exist yet; keep it pending for the menu item's next update.
                bottomNavigationView.invalidateMenuItem(menuItem.itemId, TabsItemInvalidationFlags.ACTIVE_INDICATOR_SIZE)
            }
        }

        if (flags.containsAny(TabsItemInvalidationFlags.BADGE)) {
            appearanceApplicator.updateBadgeAppearance(menuItem, item, appearance, defaults)
        }
    }
}
