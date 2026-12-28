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

    private val density: Float
        get() = bottomNavigationView.resources.displayMetrics.density

    init {
        // The pill height depends on the measured label, so the bar asks for it during its measure.
        bottomNavigationView.afterItemsMeasured = {
            activeIndicatorApplicator.resolveExpandedHeights { menuItemId ->
                bottomNavigationView.menuItemStateOrNull(menuItemId)?.appliedActiveIndicator
            }
        }
    }

    // Icon box is bar-wide: the largest effective size across tabs.
    internal fun resolveIconBoxDp(
        defaults: TabsAppearanceDefaults,
        layout: TabsItemLayout,
    ): Float {
        if (tabsScreenFragments.isEmpty()) {
            return defaultIconSizeDp(defaults, density)
        }
        var largestIconDp = 0f
        var tallestIndicatorDp = 0f
        var shortestIndicatorDp = Float.MAX_VALUE
        tabsScreenFragments.forEach {
            largestIconDp = maxOf(largestIconDp, effectiveIconSizeDp(it.item.appearance, defaults, density))
            val indicatorHeightDp = effectiveIndicatorHeightDp(it.item.appearance, defaults, density)
            tallestIndicatorDp = maxOf(tallestIndicatorDp, indicatorHeightDp)
            shortestIndicatorDp = minOf(shortestIndicatorDp, indicatorHeightDp)
        }
        // Only the top icon gravity takes the pill heights, see TabsActiveIndicatorGeometry.
        val unevenIndicatorsOutgrowIcons =
            layout.iconGravity == TabsItemIconGravity.TOP &&
                tallestIndicatorDp > largestIconDp &&
                tallestIndicatorDp != shortestIndicatorDp
        return if (unevenIndicatorsOutgrowIcons) tallestIndicatorDp else largestIconDp
    }

    /**
     * Applies the bar-wide appearance and returns the icon box the menu items are sized in. Invalidates
     * the parts of the menu items that depend on a bar-wide value that changed.
     */
    internal fun updateBarAppearance(
        appearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
        layout: TabsItemLayout,
        itemSpacing: TabsItemSpacingOverrides,
        isTabBarHidden: Boolean,
    ): Float {
        if (appearanceApplicator.applyItemLayout(layout)) {
            // Material keeps each item's pill width across a gravity change, and the width differs per gravity.
            bottomNavigationView.invalidateAllMenuItems(TabsItemInvalidationFlags.ACTIVE_INDICATOR_SIZE)
        }
        val iconBoxDp = resolveIconBoxDp(defaults, layout)
        if (iconBoxDp != appliedIconBoxDp) {
            appliedIconBoxDp = iconBoxDp
            bottomNavigationView.invalidateAllMenuItems(
                TabsItemInvalidationFlags.ICON or TabsItemInvalidationFlags.ACTIVE_INDICATOR_SIZE,
            )
        }
        appearanceApplicator.applyIconBox(iconBoxDp)
        appearanceApplicator.applyItemSpacing(itemSpacing, defaults)
        // After the icon box and the item spacing, whose setters write the same margins.
        appearanceApplicator.applyIconLabelMargins()
        appearanceApplicator.updateSharedAppearance(appearance, defaults, isTabBarHidden)
        // After every setter that builds new item ripples (NavigationBarItemView.refreshItemBackground), which a
        // changed icon gravity or shared color does, like a menu rebuild. A new ripple shares the pill's drawable
        // again, even a copy from an earlier pass.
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
        layout: TabsItemLayout,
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
            val geometry = TabsActiveIndicatorGeometry.resolve(item.appearance, defaults, layout, iconBoxDp, density)
            val applied = state.appliedActiveIndicator ?: TabsActiveIndicatorGeometry.fromStyle(defaults)
            if (activeIndicatorApplicator.applyGeometry(menuItem.itemId, geometry, applied, layout)) {
                // Also when nothing was pushed: the state then holds what the view holds, the style's values included.
                state.appliedActiveIndicator = geometry
            } else {
                // The menu item's view doesn't exist yet; keep it pending for the menu item's next update.
                bottomNavigationView.invalidateMenuItem(menuItem.itemId, TabsItemInvalidationFlags.ACTIVE_INDICATOR_SIZE)
            }
        }

        if (flags.containsAny(TabsItemInvalidationFlags.BADGE)) {
            appearanceApplicator.updateBadgeAppearance(menuItem, item, appearance, defaults)
        }
    }
}
