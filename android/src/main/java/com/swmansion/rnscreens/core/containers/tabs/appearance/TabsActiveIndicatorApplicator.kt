package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.view.View
import com.google.android.material.R
import com.google.android.material.navigation.NavigationBarItemView
import com.swmansion.rnscreens.core.containers.tabs.container.TabsBottomNavigationView
import com.swmansion.rnscreens.core.utils.RNSLog

/** Applies to the views of the tab bar's active indicators what Material's bar-wide API cannot. */
internal class TabsActiveIndicatorApplicator(
    private val bottomNavigationView: TabsBottomNavigationView,
) {
    /**
     * Pushes the parts of [geometry] that differ from [applied], the geometry the menu item's view holds.
     *
     * @return `false` when the menu item's view doesn't exist yet, so nothing could be applied.
     */
    @SuppressLint("RestrictedApi")
    internal fun applyGeometry(
        menuItemId: Int,
        geometry: TabsActiveIndicatorGeometry,
        applied: TabsActiveIndicatorGeometry,
    ): Boolean {
        // NavigationBarItemView is restricted Material API. Without it, Material only offers one active
        // indicator size for the whole tab bar (BottomNavigationView.itemActiveIndicator*).
        val itemView = bottomNavigationView.findItemView(menuItemId) ?: return false
        if (geometry == applied) {
            return true
        }
        // Each setter re-lays the item out, so only the changed ones run.
        if (geometry.widthPx != applied.widthPx) {
            itemView.setActiveIndicatorWidth(geometry.widthPx)
        }
        if (geometry.heightPx != applied.heightPx) {
            itemView.setActiveIndicatorHeight(geometry.heightPx)
        }
        return true
    }

    // The pill view's background drawable is also the item ripple's mask, which the ripple sizes to the icon
    // box. After a ripple, a redraw without a new layout (rotation, screen off and on) draws the pill at that
    // size, so the pill view gets its own copy. Material does not document this sharing, read in 1.14.0.
    @SuppressLint("RestrictedApi")
    internal fun separateFromRipples() {
        for (itemView in bottomNavigationView.itemViews) {
            val indicatorView = itemView.activeIndicatorView
            if (indicatorView == null) {
                RNSLog.e(TAG, "[RNScreens] Missing the active indicator view of tab bar item ${itemView.id}")
                continue
            }
            val drawable = indicatorView.background ?: continue
            // A drawable notifies one callback, and a ripple built around it takes that role from the pill view.
            if (drawable.callback !== indicatorView) {
                indicatorView.background = drawable.constantState?.newDrawable()?.mutate() ?: continue
            }
        }
    }

    companion object {
        private const val TAG = "TabsActiveIndicatorApplicator"
    }
}

@get:SuppressLint("RestrictedApi", "PrivateResource") // NavigationBarItemView; the pill view has no public id.
private val NavigationBarItemView.activeIndicatorView: View?
    get() = findViewById(R.id.navigation_bar_item_active_indicator_view)
