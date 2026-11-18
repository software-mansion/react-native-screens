package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.view.View
import android.view.ViewGroup
import com.google.android.material.R
import com.google.android.material.navigation.NavigationBarItemView
import com.google.android.material.navigation.NavigationBarView
import com.swmansion.rnscreens.core.containers.tabs.container.TabsBottomNavigationView
import com.swmansion.rnscreens.core.utils.setRelativeMargins

/** Applies to the views of the tab bar's active indicators what Material's bar-wide API cannot. */
internal class TabsActiveIndicatorApplicator(
    private val bottomNavigationView: TabsBottomNavigationView,
) {
    /**
     * Pushes the parts of [geometry] that differ from [applied], the geometry the menu item's view holds.
     * The start and end padding is written on every call, which is idempotent, see [applyExpandedPadding].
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
        // Before the early return: a gravity change rewrites the margins and can leave the geometry equal.
        applyExpandedPadding(itemView, layout, geometry.expandedPadding)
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
        if (geometry.expandedPadding != applied.expandedPadding) {
            // In the top icon gravity the padding is unused; Material copies the stored Rect into the
            // margins when the item switches to the start one.
            itemView.setActiveIndicatorExpandedPadding(geometry.expandedPadding.toRect())
            val isVerticalPaddingChanged =
                geometry.expandedPadding.topPx != applied.expandedPadding.topPx ||
                    geometry.expandedPadding.bottomPx != applied.expandedPadding.bottomPx
            if (layout.iconGravity == TabsItemIconGravity.START && isVerticalPaddingChanged) {
                // Material copies the Rect's top and bottom into the margins only on a gravity switch or in
                // setChecked. The pill height follows at the next measure, see resolveExpandedHeights.
                itemView.setChecked(itemView.itemData?.isChecked == true)
            }
        }
        return true
    }

    // Material implements the expanded padding as margins of the inner content container, and sets the start
    // and end ones only on a gravity change (NavigationBarItemView.updateItemIconGravity, Material 1.14.0).
    @SuppressLint("RestrictedApi")
    private fun applyExpandedPadding(
        itemView: NavigationBarItemView,
        layout: TabsItemLayout,
        padding: TabsExpandedPaddingPx,
    ) {
        val innerContentContainer = itemView.innerContentContainer ?: return
        when (layout.iconGravity) {
            // Material clears only the left and right margins; our start and end would come back at the next
            // direction resolution.
            TabsItemIconGravity.TOP -> innerContentContainer.setRelativeMargins(0, 0)
            TabsItemIconGravity.START -> innerContentContainer.setRelativeMargins(padding.startPx, padding.endPx)
        }
    }

    // Material 1.14.0 leaves the expanded padding (the inner content container's top and bottom margins) out of a
    // wrap-content pill's height in updateActiveIndicatorLayoutParams, and its layout listener only raises the height
    // (it writes the width both ways). Without this the pill loses its padding height after a resize or a selection,
    // or keeps its old height when its content gets shorter, and the tab bar keeps it too. Returns only the pills
    // whose height must change, with that height in px; the tab bar applies them, see
    // TabsBottomNavigationView.afterItemsMeasured.
    @SuppressLint("RestrictedApi")
    internal fun resolveExpandedHeights(appliedGeometry: (menuItemId: Int) -> TabsActiveIndicatorGeometry?): Map<View, Int> {
        if (bottomNavigationView.itemIconGravity != NavigationBarView.ITEM_ICON_GRAVITY_START) {
            return emptyMap()
        }
        var heights: MutableMap<View, Int>? = null
        for (itemView in bottomNavigationView.itemViews) {
            // Null before the item's first appearance update; the pill keeps Material's height until then.
            val geometry = appliedGeometry(itemView.id) ?: continue
            // Material's listener acts only on a wrap-content pill.
            if (geometry.expandedWidthPx != NavigationBarView.ACTIVE_INDICATOR_WIDTH_WRAP_CONTENT) {
                continue
            }
            val innerContentContainer = itemView.innerContentContainer ?: continue
            val margins = innerContentContainer.layoutParams as? ViewGroup.MarginLayoutParams ?: continue
            val pill = itemView.activeIndicatorView ?: continue
            // A GONE pill takes no part in measure. Material requests layout when it shows the pill, and that measure
            // fits it.
            if (pill.visibility == View.GONE) {
                continue
            }
            val heightPx =
                maxOf(
                    geometry.expandedHeightPx,
                    innerContentContainer.measuredHeight + margins.topMargin + margins.bottomMargin,
                )
            if (pill.layoutParams.height != heightPx) {
                // Allocated only when a pill must change: this runs in every measure of the tab bar.
                heights = (heights ?: LinkedHashMap()).also { it[pill] = heightPx }
            }
        }
        return heights ?: emptyMap()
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

@get:SuppressLint("RestrictedApi", "PrivateResource") // NavigationBarItemView; the container has no public id.
private val NavigationBarItemView.innerContentContainer: View?
    get() = findViewById(R.id.navigation_bar_item_inner_content_container)
