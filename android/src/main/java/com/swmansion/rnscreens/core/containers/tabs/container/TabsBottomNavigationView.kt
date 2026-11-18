package com.swmansion.rnscreens.core.containers.tabs.container

import android.annotation.SuppressLint
import android.content.Context
import android.view.MenuItem
import android.view.View
import android.view.ViewGroup
import androidx.core.view.children
import com.google.android.material.bottomnavigation.BottomNavigationView
import com.google.android.material.navigation.NavigationBarItemView
import com.swmansion.rnscreens.core.containers.tabs.item.TabsItemInvalidationFlags

/**
 * The tab bar of [TabsContainer]. Hosts may subclass it to integrate with their view system;
 * the container creates it through the factory it is given.
 */
open class TabsBottomNavigationView(
    context: Context,
) : BottomNavigationView(context) {
    internal fun findMenuItem(menuItemId: Int): MenuItem? = menu.findItem(menuItemId)

    internal fun requireMenuItem(menuItemId: Int): MenuItem =
        checkNotNull(findMenuItem(menuItemId)) { "[RNScreens] Missing MenuItem for id: $menuItemId" }

    // region Menu item state

    private val menuItemStates = HashMap<Int, TabsMenuItemState>()

    internal fun menuItemState(menuItemId: Int): TabsMenuItemState = menuItemStates.getOrPut(menuItemId) { TabsMenuItemState() }

    internal fun findMenuItemState(menuItemId: Int): TabsMenuItemState? = menuItemStates[menuItemId]

    internal fun invalidateMenuItem(
        menuItemId: Int,
        flags: TabsItemInvalidationFlags,
    ) {
        val state = menuItemState(menuItemId)
        state.pendingFlags = state.pendingFlags or flags
    }

    internal fun invalidateAllMenuItems(flags: TabsItemInvalidationFlags) {
        menuItemStates.values.forEach { it.pendingFlags = it.pendingFlags or flags }
    }

    /**
     * Rebuilt menu items have nothing applied, so their fresh states are fully dirty. This also drops
     * the states of removed tabs.
     */
    internal fun resetMenuItemStates() {
        menuItemStates.clear()
    }

    // endregion

    // region Item views

    @get:SuppressLint("RestrictedApi")
    internal val itemViews: Sequence<NavigationBarItemView>
        get() = menuViewGroup.children.filterIsInstance<NavigationBarItemView>()

    @SuppressLint("RestrictedApi")
    internal fun findItemView(menuItemId: Int): NavigationBarItemView? = itemViews.firstOrNull { it.id == menuItemId }

    // endregion

    // region Measure

    /**
     * Asked in every `onMeasure` of the tab bar, after its items are measured, for the heights that
     * descendants must take. The tab bar sets them and measures its items again.
     */
    internal var afterItemsMeasured: (() -> Map<View, Int>)? = null

    override fun onMeasure(
        widthMeasureSpec: Int,
        heightMeasureSpec: Int,
    ) {
        super.onMeasure(widthMeasureSpec, heightMeasureSpec)
        val heights = afterItemsMeasured?.invoke()
        if (heights.isNullOrEmpty()) {
            return
        }
        for ((view, heightPx) in heights) {
            view.layoutParams = view.layoutParams.apply { height = heightPx }
            forceLayoutUpToSelf(view)
        }
        super.onMeasure(widthMeasureSpec, heightMeasureSpec)
    }

    // Without this the second measure can reuse the ancestors' sizes from the first one and the tab bar
    // keeps its old height: requestLayout stops at the first ancestor that already requested layout and
    // keeps its measure cache, which View.measure reads even for a forced layout when the
    // enableUseMeasureCacheDuringForceLayout flag is on (AOSP View.java).
    private fun forceLayoutUpToSelf(view: View) {
        var ancestor = view.parent as? View
        while (ancestor != null && ancestor !== this) {
            ancestor.forceLayout()
            ancestor = ancestor.parent as? View
        }
    }

    // endregion

    // region Layout requests

    private var layoutRanSinceLastCheck = false

    override fun onLayout(
        changed: Boolean,
        left: Int,
        top: Int,
        right: Int,
        bottom: Int,
    ) {
        super.onLayout(changed, left, top, right, bottom)
        layoutRanSinceLastCheck = true
    }

    /**
     * Re-raises the layout requests the bar's subtree lost during a `measure` + `layout` pass run outside
     * ViewRootImpl's traversal, when the bar was laid out since the previous call. Material resizes the
     * active indicator from an OnLayoutChangeListener (NavigationBarItemView's constructor), and a request
     * made while an ancestor is being laid out stops there: `View.layout` clears the ancestor's flag only
     * after the listeners ran (AOSP View.java), so the next pass never reaches the requester.
     * ViewRootImpl runs a second pass for such requests (`performLayout`, `getValidLayoutRequesters`).
     *
     * @return whether a request was re-raised; the caller must run its pass again.
     */
    internal fun reraiseLayoutRequestsLostDuringLayout(): Boolean {
        if (!layoutRanSinceLastCheck) {
            return false
        }
        layoutRanSinceLastCheck = false
        return reraiseLostLayoutRequests(this)
    }

    // Layout never visits GONE views, so their requests stay pending by design; re-raising them would
    // schedule a pass every frame. getValidLayoutRequesters skips them too.
    private fun reraiseLostLayoutRequests(view: View): Boolean {
        if (view.visibility == GONE) {
            return false
        }
        var isReraised = false
        if (view.isLayoutRequested && (view.parent as? View)?.isLayoutRequested == false) {
            view.requestLayout()
            isReraised = true
        }
        if (view is ViewGroup) {
            for (i in 0 until view.childCount) {
                isReraised = reraiseLostLayoutRequests(view.getChildAt(i)) || isReraised
            }
        }
        return isReraised
    }

    // endregion
}
