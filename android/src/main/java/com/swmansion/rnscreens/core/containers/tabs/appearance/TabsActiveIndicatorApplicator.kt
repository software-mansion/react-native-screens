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
