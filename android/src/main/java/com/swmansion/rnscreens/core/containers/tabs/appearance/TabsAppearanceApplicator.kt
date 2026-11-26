package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.content.res.ColorStateList
import android.graphics.Typeface
import android.graphics.drawable.Drawable
import android.graphics.drawable.InsetDrawable
import android.graphics.drawable.StateListDrawable
import android.util.TypedValue
import android.view.MenuItem
import android.view.View
import android.view.ViewGroup
import android.widget.TextView
import androidx.core.view.children
import androidx.core.view.isVisible
import com.google.android.material.R
import com.google.android.material.bottomnavigation.BottomNavigationView
import com.google.android.material.navigation.NavigationBarItemView
import com.google.android.material.navigation.NavigationBarView
import com.swmansion.rnscreens.core.common.text.FontResolver
import com.swmansion.rnscreens.core.common.text.TextAppearanceDefaults
import com.swmansion.rnscreens.core.containers.tabs.container.TabsMenuItemState
import com.swmansion.rnscreens.core.containers.tabs.item.TabsContainerItem
import com.swmansion.rnscreens.core.utils.dpToPx
import com.swmansion.rnscreens.core.utils.pxToDp
import com.swmansion.rnscreens.core.utils.spToPx

internal class TabsAppearanceApplicator(
    private val bottomNavigationView: BottomNavigationView,
    private val titleFontResolver: FontResolver,
) {
    internal fun defaultIconSizeDp(defaults: TabsAppearanceDefaults): Float = bottomNavigationView.pxToDp(defaults.iconSizePx)

    internal fun effectiveIconSizeDp(
        item: TabsContainerItem,
        defaults: TabsAppearanceDefaults,
    ): Float = item.appearance?.tabBarItemIconSize?.takeIf { it > 0f } ?: defaultIconSizeDp(defaults)

    @get:SuppressLint("RestrictedApi")
    private val itemViews: Sequence<NavigationBarItemView>
        get() = bottomNavigationView.menuViewGroup.children.filterIsInstance<NavigationBarItemView>()

    // Material allows only one icon size for all items; iconBoxDp is the largest effective per-tab size.
    internal fun applyIconBox(iconBoxDp: Float) {
        val iconBoxPx = bottomNavigationView.dpToPx(iconBoxDp).toInt()
        if (bottomNavigationView.itemIconSize != iconBoxPx) {
            bottomNavigationView.itemIconSize = iconBoxPx
        }
    }

    // Auto-scale preserves the themed default padding around the icon: default indicator minus default icon size.
    private fun autoIndicatorHorizontalPaddingDp(defaults: TabsAppearanceDefaults): Float =
        bottomNavigationView.pxToDp(defaults.activeIndicatorWidthPx.toFloat()) - defaultIconSizeDp(defaults)

    private fun autoIndicatorVerticalPaddingDp(defaults: TabsAppearanceDefaults): Float =
        bottomNavigationView.pxToDp(defaults.activeIndicatorHeightPx.toFloat()) - defaultIconSizeDp(defaults)

    internal fun effectiveIndicatorWidthDp(
        item: TabsContainerItem,
        defaults: TabsAppearanceDefaults,
    ): Float =
        item.appearance?.tabBarItemActiveIndicatorWidth?.takeIf { it > 0f }
            ?: (effectiveIconSizeDp(item, defaults) + autoIndicatorHorizontalPaddingDp(defaults))

    internal fun effectiveIndicatorHeightDp(
        item: TabsContainerItem,
        defaults: TabsAppearanceDefaults,
    ): Float =
        item.appearance?.tabBarItemActiveIndicatorHeight?.takeIf { it > 0f }
            ?: (effectiveIconSizeDp(item, defaults) + autoIndicatorVerticalPaddingDp(defaults))

    /**
     * @return `false` when the menu item's view doesn't exist yet, so nothing could be applied.
     */
    @SuppressLint("RestrictedApi")
    internal fun applyActiveIndicatorSize(
        menuItem: MenuItem,
        item: TabsContainerItem,
        state: TabsMenuItemState,
        defaults: TabsAppearanceDefaults,
    ): Boolean {
        val widthPx = bottomNavigationView.dpToPx(effectiveIndicatorWidthDp(item, defaults)).toInt()
        val heightPx = bottomNavigationView.dpToPx(effectiveIndicatorHeightDp(item, defaults)).toInt()
        // A fresh item view holds the style's size: NavigationBarView reads it from
        // itemActiveIndicatorStyle and the menu view pushes it to every new item view.
        val isAlreadyApplied =
            widthPx == (state.appliedActiveIndicatorWidthPx ?: defaults.activeIndicatorWidthPx) &&
                heightPx == (state.appliedActiveIndicatorHeightPx ?: defaults.activeIndicatorHeightPx)
        if (isAlreadyApplied) {
            return true
        }
        val itemView =
            bottomNavigationView.menuViewGroup.children.firstOrNull { it.id == menuItem.itemId } as? NavigationBarItemView
                ?: return false
        // NavigationBarItemView is restricted Material API. Without it, Material only offers one active
        // indicator size for the whole tab bar (BottomNavigationView.itemActiveIndicatorWidth/Height).
        itemView.setActiveIndicatorWidth(widthPx)
        itemView.setActiveIndicatorHeight(heightPx)

        state.appliedActiveIndicatorWidthPx = widthPx
        state.appliedActiveIndicatorHeightPx = heightPx

        return true
    }

    // Inset the icon so it renders at effectiveDp, centered within iconBoxDp.
    // Intrinsic-relative on purpose: Material FIT_CENTER-scales the drawable to the icon box,
    // so the intrinsic factor cancels and the glyph lands at effectiveDp/iconBoxDp of the box.
    private fun sizeIcon(
        icon: Drawable?,
        effectiveDp: Float,
        iconBoxDp: Float,
    ): Drawable? {
        if (icon == null || effectiveDp >= iconBoxDp) return icon
        val larger = maxOf(icon.intrinsicWidth, icon.intrinsicHeight)
        if (larger <= 0) return icon
        val insetPx = (larger * (iconBoxDp - effectiveDp) / (2f * effectiveDp)).toInt()
        return if (insetPx > 0) InsetDrawable(icon, insetPx) else icon
    }

    private val states =
        arrayOf(
            intArrayOf(-android.R.attr.state_enabled), // disabled
            intArrayOf(android.R.attr.state_selected), // selected
            intArrayOf(android.R.attr.state_focused), // focused
            intArrayOf(), // normal
        )

    internal fun updateSharedAppearance(
        tabBarAppearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
        isTabBarHidden: Boolean,
    ) {
        bottomNavigationView.isVisible = !isTabBarHidden
        // A plain color in place of Material's MaterialShapeDrawable draws a prop color as is, without the
        // elevation overlay Material adds to colorSurface; the M3 container shape has no corners to lose.
        bottomNavigationView.setBackgroundColor(tabBarAppearance?.tabBarBackgroundColor ?: defaults.backgroundColor)

        val fontColors =
            intArrayOf(
                tabBarAppearance?.disabled?.tabBarItemTitleFontColor ?: defaults.disabled.titleFontColor,
                tabBarAppearance?.selected?.tabBarItemTitleFontColor ?: defaults.selected.titleFontColor,
                tabBarAppearance?.focused?.tabBarItemTitleFontColor ?: defaults.focused.titleFontColor,
                tabBarAppearance?.normal?.tabBarItemTitleFontColor ?: defaults.normal.titleFontColor,
            )
        bottomNavigationView.itemTextColor = ColorStateList(states, fontColors)

        val iconColors =
            intArrayOf(
                tabBarAppearance?.disabled?.tabBarItemIconColor ?: defaults.disabled.iconColor,
                tabBarAppearance?.selected?.tabBarItemIconColor ?: defaults.selected.iconColor,
                tabBarAppearance?.focused?.tabBarItemIconColor ?: defaults.focused.iconColor,
                tabBarAppearance?.normal?.tabBarItemIconColor ?: defaults.normal.iconColor,
            )
        bottomNavigationView.itemIconTintList = ColorStateList(states, iconColors)

        // LabelVisibilityMode
        // From docs: can be one of LABEL_VISIBILITY_AUTO, LABEL_VISIBILITY_SELECTED, LABEL_VISIBILITY_LABELED, or LABEL_VISIBILITY_UNLABELED

        val visibilityMode =
            when (tabBarAppearance?.tabBarItemLabelVisibilityMode) {
                "selected" -> NavigationBarView.LABEL_VISIBILITY_SELECTED
                "labeled" -> NavigationBarView.LABEL_VISIBILITY_LABELED
                "unlabeled" -> NavigationBarView.LABEL_VISIBILITY_UNLABELED
                else -> NavigationBarView.LABEL_VISIBILITY_AUTO
            }

        bottomNavigationView.labelVisibilityMode = visibilityMode

        // Ripple color
        bottomNavigationView.itemRippleColor =
            tabBarAppearance?.tabBarItemRippleColor?.let(ColorStateList::valueOf)
                ?: defaults.rippleColor

        // Active Indicator
        bottomNavigationView.isItemActiveIndicatorEnabled =
            tabBarAppearance?.tabBarItemActiveIndicatorEnabled ?: true
        bottomNavigationView.itemActiveIndicatorColor =
            tabBarAppearance?.tabBarItemActiveIndicatorColor?.let(ColorStateList::valueOf)
                ?: defaults.activeIndicatorColor
    }

    // Material gives each pill's drawable two owners: the pill view draws it as its background and the item's
    // ripple uses it as its mask. The drawable has one size, set by both: the pill view to the pill, the ripple
    // to the icon box. After a ripple, a redraw without a new layout (rotation, screen off and on) draws the
    // pill at the icon box's size, so the pill view gets its own copy (undocumented, Material 1.14.0).
    @SuppressLint("RestrictedApi", "PrivateResource") // NavigationBarItemView; the pill view has no public id.
    internal fun separateActiveIndicatorsFromRipples() {
        for (itemView in itemViews) {
            val drawable = itemView.activeIndicatorDrawable ?: continue
            val indicatorView =
                itemView
                    .findViewById<View>(R.id.navigation_bar_item_active_indicator_view)
                    ?.takeIf { it.background === drawable } ?: continue
            // A drawable notifies one callback, and a ripple built around it takes that role from the pill view.
            // A pill view that already holds its own copy stays the callback and is skipped.
            if (drawable.callback !== indicatorView) {
                indicatorView.background = drawable.constantState?.newDrawable()?.mutate() ?: continue
            }
        }
    }

    @SuppressLint("PrivateResource") // The label views have no public ids.
    internal fun updateFontStyles(
        tabBarAppearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
    ) {
        val inactiveTypeface = resolveTitleTypeface(tabBarAppearance, defaults.inactiveLabel)
        val activeTypeface = resolveTitleTypeface(tabBarAppearance, defaults.activeLabel)
        val inactiveSizePx = resolveTitleSizePx(tabBarAppearance?.tabBarItemTitleSmallLabelFontSize, defaults.inactiveLabel)
        val activeSizePx = resolveTitleSizePx(tabBarAppearance?.tabBarItemTitleLargeLabelFontSize, defaults.activeLabel)

        val bottomNavigationMenuView = bottomNavigationView.getChildAt(0) as ViewGroup
        // Both sizes are px; TextView.setTextSize defaults to sp, so the unit is passed explicitly.
        for (itemView in bottomNavigationMenuView.children) {
            itemView.findViewById<TextView>(R.id.navigation_bar_item_small_label_view).apply {
                setTextSize(TypedValue.COMPLEX_UNIT_PX, inactiveSizePx)
                typeface = inactiveTypeface
            }
            itemView.findViewById<TextView>(R.id.navigation_bar_item_large_label_view).apply {
                setTextSize(TypedValue.COMPLEX_UNIT_PX, activeSizePx)
                typeface = activeTypeface
            }
        }
    }

    private fun resolveTitleTypeface(
        tabBarAppearance: TabsAppearance?,
        label: TextAppearanceDefaults,
    ): Typeface =
        titleFontResolver.resolveTypeface(
            label.typeface,
            tabBarAppearance?.tabBarItemTitleFontFamily,
            tabBarAppearance?.tabBarItemTitleFontWeight,
            tabBarAppearance?.tabBarItemTitleFontItalic,
        )

    private fun resolveTitleSizePx(
        sizeSp: Float?,
        label: TextAppearanceDefaults,
    ): Float = sizeSp?.takeIf { it > 0 }?.let(bottomNavigationView::spToPx) ?: label.textSizePx

    internal fun applyTitle(
        menuItem: MenuItem,
        item: TabsContainerItem,
    ) {
        menuItem.title = item.tabTitle
    }

    internal fun applyIcon(
        menuItem: MenuItem,
        item: TabsContainerItem,
        defaults: TabsAppearanceDefaults,
        iconBoxDp: Float,
    ) {
        // Sized per slot: a StateListDrawable's intrinsic size follows its current state, so a
        // single inset computed from one child would mis-size the other when their resolutions differ.
        val effectiveDp = effectiveIconSizeDp(item, defaults)
        val iconDrawable = sizeIcon(item.iconDrawable, effectiveDp, iconBoxDp)
        val selectedIconDrawable = sizeIcon(item.selectedIconDrawable, effectiveDp, iconBoxDp)
        menuItem.icon =
            if (selectedIconDrawable != null && iconDrawable != null) {
                StateListDrawable().apply {
                    addState(intArrayOf(android.R.attr.state_checked), selectedIconDrawable.mutate())
                    addState(intArrayOf(), iconDrawable.mutate())
                }
            } else {
                iconDrawable
            }
    }

    internal fun updateBadgeAppearance(
        menuItem: MenuItem,
        item: TabsContainerItem,
        appearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
    ) {
        val menuItemId = menuItem.itemId
        val badgeValue = item.badgeValue

        if (badgeValue == null) {
            val badge = bottomNavigationView.getBadge(menuItemId)
            badge?.isVisible = false

            return
        }

        val badgeValueNumber = badgeValue.toIntOrNull()

        val badge = bottomNavigationView.getOrCreateBadge(menuItemId)
        badge.isVisible = true

        badge.clearText()
        badge.clearNumber()

        if (badgeValueNumber != null) {
            badge.number = badgeValueNumber
        } else if (badgeValue != "") {
            badge.text = badgeValue
        }

        // Styling
        badge.badgeTextColor = appearance?.tabBarItemBadgeTextColor ?: defaults.badgeTextColor
        badge.backgroundColor = appearance?.tabBarItemBadgeBackgroundColor ?: defaults.badgeBackgroundColor
    }

    companion object {
        const val TAG = "TabsAppearanceApplicator"
    }
}
