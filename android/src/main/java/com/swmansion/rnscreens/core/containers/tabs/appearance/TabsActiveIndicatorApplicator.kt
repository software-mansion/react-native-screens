package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.view.View
import com.google.android.material.R
import com.google.android.material.navigation.NavigationBarItemView
import com.swmansion.rnscreens.core.containers.tabs.container.TabsBottomNavigationView

/** Applies to the views of the tab bar's active indicators what Material's bar-wide API cannot. */
internal class TabsActiveIndicatorApplicator(
    private val bottomNavigationView: TabsBottomNavigationView,
) {
    // Material gives each pill's drawable two owners: the pill view draws it as its background and the item's
    // ripple uses it as its mask. The drawable has one size, set by both: the pill view to the pill, the ripple
    // to the icon box. After a ripple, a redraw without a new layout (rotation, screen off and on) draws the
    // pill at the icon box's size, so the pill view gets its own copy (undocumented, Material 1.14.0).
    @SuppressLint("RestrictedApi")
    internal fun separateFromRipples() {
        for (itemView in bottomNavigationView.itemViews) {
            val drawable = itemView.activeIndicatorDrawable ?: continue
            val indicatorView = itemView.activeIndicatorView?.takeIf { it.background === drawable } ?: continue
            // A drawable notifies one callback, and a ripple built around it takes that role from the pill view.
            // A pill view that already holds its own copy stays the callback and is skipped.
            if (drawable.callback !== indicatorView) {
                indicatorView.background = drawable.constantState?.newDrawable()?.mutate() ?: continue
            }
        }
    }
}

@get:SuppressLint("RestrictedApi", "PrivateResource") // NavigationBarItemView; the pill view has no public id.
private val NavigationBarItemView.activeIndicatorView: View?
    get() = findViewById(R.id.navigation_bar_item_active_indicator_view)
