package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.view.View
import com.google.android.material.R
import com.google.android.material.navigation.NavigationBarItemView
import com.google.android.material.navigation.NavigationBarView
import com.swmansion.rnscreens.core.containers.tabs.container.TabsBottomNavigationView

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
        layout: TabsItemLayout,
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
        if (geometry.expandedWidthPx != applied.expandedWidthPx) {
            itemView.setActiveIndicatorExpandedWidth(geometry.expandedWidthPx)
            if (geometry.expandedWidthPx == NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT &&
                layout.iconGravity == TabsItemIconGravity.START
            ) {
                // Material shrinks a wrap-content pill only from the layout listener on the inner content container,
                // and the setter takes the content container's measured width, which includes the pill. A wider pill
                // keeps its width until the inner container is laid out again; the label group is in it.
                itemView.expandedLabelGroup.requestLayout()
            }
        }
        if (geometry.expandedHeightPx != applied.expandedHeightPx) {
            itemView.setActiveIndicatorExpandedHeight(geometry.expandedHeightPx)
        }
        if (geometry.expandedMarginHorizontalPx != applied.expandedMarginHorizontalPx) {
            itemView.setActiveIndicatorExpandedMarginHorizontal(geometry.expandedMarginHorizontalPx)
        }
        return true
    }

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
