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
    // The pill view's background drawable is also the item ripple's mask, which the ripple sizes to the icon
    // box. After a ripple, a redraw without a new layout (rotation, screen off and on) draws the pill at that
    // size, so the pill view gets its own copy. Material does not document this sharing.
    @SuppressLint("RestrictedApi")
    internal fun separateFromRipples() {
        for (itemView in bottomNavigationView.itemViews) {
            val drawable = itemView.activeIndicatorDrawable ?: continue
            val indicatorView = itemView.activeIndicatorView?.takeIf { it.background === drawable } ?: continue
            // A drawable notifies one callback, and a ripple built around it takes that role from the pill view.
            if (drawable.callback !== indicatorView) {
                indicatorView.background = drawable.constantState?.newDrawable()?.mutate() ?: continue
            }
        }
    }
}

@get:SuppressLint("RestrictedApi", "PrivateResource") // NavigationBarItemView; the pill view has no public id.
private val NavigationBarItemView.activeIndicatorView: View?
    get() = findViewById(R.id.navigation_bar_item_active_indicator_view)
