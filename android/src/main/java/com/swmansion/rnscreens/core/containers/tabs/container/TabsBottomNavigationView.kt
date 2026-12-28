package com.swmansion.rnscreens.core.containers.tabs.container

import android.annotation.SuppressLint
import android.content.Context
import android.os.Build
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

    internal fun menuItemStateOrNull(menuItemId: Int): TabsMenuItemState? = menuItemStates[menuItemId]

    internal fun menuItemState(menuItemId: Int): TabsMenuItemState =
        menuItemStateOrNull(menuItemId) ?: TabsMenuItemState().also { menuItemStates[menuItemId] = it }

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
     * descendants must take. The tab bar sets them and measures its items again. After an item resize Material
     * posts its own active indicator height, so one more layout pass follows, which sets these heights again.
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
            markAncestorsForLayout(view)
        }
        super.onMeasure(widthMeasureSpec, heightMeasureSpec)
    }

    // requestLayout stops at the first ancestor that already requested layout, and View.measure can reuse
    // that ancestor's cached size even for a forced layout (enableUseMeasureCacheDuringForceLayout), so
    // the tab bar would keep its old height.
    private fun markAncestorsForLayout(view: View) {
        var ancestor = view.parent as? View
        while (ancestor != null && ancestor !== this) {
            ancestor.forceLayout()
            ancestor = ancestor.parent as? View
        }
    }

    // endregion

    // region Layout requests

    private var layoutRanSinceLastCheck = false

    private val layoutSuppressionTracker: TabsLayoutSuppressionTracker =
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            TabsLayoutSuppressionTracker.Platform()
        } else {
            TabsLayoutSuppressionTracker.Remembered()
        }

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
     * Re-raises the layout requests the bar's subtree lost during a pass run outside ViewRootImpl's
     * traversal, when the bar was laid out since the previous call. A request made during an
     * ancestor's layout, such as Material resizing the active indicator from an OnLayoutChangeListener,
     * stops at that ancestor, whose flag `View.layout` clears afterwards. The request never reaches this view,
     * and `View.isInLayout` is false outside ViewRootImpl's pass, so lost requests are found by their flags.
     *
     * @return whether a request was re-raised; the caller must run its pass again, then call
     * [onSecondLayoutPassFinished].
     */
    internal fun reraiseLayoutRequestsLostDuringLayout(): Boolean {
        if (!layoutRanSinceLastCheck) {
            return false
        }
        layoutRanSinceLastCheck = false
        layoutSuppressionTracker.onReraiseStarted()
        return reraiseLostLayoutRequests(this)
    }

    internal fun onSecondLayoutPassFinished() {
        layoutSuppressionTracker.onSecondLayoutPassFinished()
    }

    // Layout never enters a GONE view or a suppressed view group, so the requests in them stay pending by
    // design and re-raising them would schedule a pass every frame. getValidLayoutRequesters skips GONE views too.
    private fun reraiseLostLayoutRequests(view: View): Boolean {
        if (view.visibility == GONE || (view is ViewGroup && layoutSuppressionTracker.isSuppressed(view))) {
            return false
        }
        var isReraised = false
        if (view.isLayoutRequested && (view.parent as? View)?.isLayoutRequested == false) {
            view.requestLayout()
            layoutSuppressionTracker.onReraised(view)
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
