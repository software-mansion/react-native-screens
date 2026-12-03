package com.swmansion.rnscreens.core.containers.tabs.appearance

import android.annotation.SuppressLint
import android.content.res.ColorStateList
import android.graphics.Typeface
import android.graphics.drawable.Drawable
import android.graphics.drawable.InsetDrawable
import android.graphics.drawable.StateListDrawable
import android.util.TypedValue
import android.view.MenuItem
import android.widget.TextView
import androidx.core.view.isVisible
import com.google.android.material.R
import com.google.android.material.badge.BadgeDrawable
import com.google.android.material.navigation.NavigationBarView
import com.swmansion.rnscreens.core.common.text.FontResolver
import com.swmansion.rnscreens.core.common.text.TextAppearanceDefaults
import com.swmansion.rnscreens.core.containers.tabs.container.TabsBottomNavigationView
import com.swmansion.rnscreens.core.containers.tabs.item.TabsContainerItem
import com.swmansion.rnscreens.core.utils.setRelativeMargins
import com.swmansion.rnscreens.core.utils.spToPx

internal class TabsAppearanceApplicator(
    private val bottomNavigationView: TabsBottomNavigationView,
    private val titleFontResolver: FontResolver,
) {
    private val density: Float
        get() = bottomNavigationView.resources.displayMetrics.density

    // Material allows only one icon size for all items; iconBoxDp is the largest effective per-tab size.
    internal fun applyIconBox(iconBoxDp: Float) {
        val iconBoxPx = dpToPxRounded(iconBoxDp, density)
        if (bottomNavigationView.itemIconSize != iconBoxPx) {
            bottomNavigationView.itemIconSize = iconBoxPx
        }
    }

    /**
     * The setters forward to every item view and re-lay it out. Only the changed ones run: Material's
     * setLabelMaxLines has no equality check and discards the text layout of every label, and the
     * padding setters re-run setChecked on every item.
     */
    @SuppressLint("RestrictedApi")
    internal fun applyItemSpacing(
        overrides: TabsItemSpacingOverrides,
        defaults: TabsAppearanceDefaults,
    ) {
        val spacing = TabsItemSpacing.resolve(overrides, defaults, density)
        val applied = TabsItemSpacing.current(bottomNavigationView)
        if (spacing == applied) {
            return
        }
        if (spacing.itemPaddingTopPx != applied.itemPaddingTopPx) {
            bottomNavigationView.itemPaddingTop = spacing.itemPaddingTopPx
        }
        if (spacing.itemPaddingBottomPx != applied.itemPaddingBottomPx) {
            bottomNavigationView.itemPaddingBottom = spacing.itemPaddingBottomPx
        }
        if (spacing.iconLabelHorizontalSpacingPx != applied.iconLabelHorizontalSpacingPx) {
            bottomNavigationView.iconLabelHorizontalSpacing = spacing.iconLabelHorizontalSpacingPx
        }
        if (spacing.activeIndicatorLabelPaddingPx != applied.activeIndicatorLabelPaddingPx) {
            bottomNavigationView.activeIndicatorLabelPadding = spacing.activeIndicatorLabelPaddingPx
            // NavigationBarItemView's setter writes the margin of the label below the icon and requests at
            // most a layout of the item view, which does not re-measure the label's container (Material 1.14.0).
            for (itemView in bottomNavigationView.itemViews) {
                itemView.labelGroup.requestLayout()
            }
        }
        if (spacing.labelMaxLines != applied.labelMaxLines) {
            bottomNavigationView.setLabelMaxLines(spacing.labelMaxLines)
        }
    }

    /**
     * @return whether the bar's layout changed. The setters update every item view in place:
     * NavigationBarMenuView.updateMenuView rebuilds item views only when the menu structure differs
     * and starts a transition only when the selected item changed.
     */
    internal fun applyItemLayout(layout: TabsItemLayout): Boolean {
        val appliedLayout = TabsItemLayout.current(bottomNavigationView)
        if (layout == appliedLayout) {
            return false
        }
        bottomNavigationView.itemIconGravity = layout.iconGravity.materialValue
        bottomNavigationView.itemGravity = layout.itemGravity.materialValue
        if (layout.iconGravity != appliedLayout.iconGravity) {
            applyBadgeFixedEdge(layout.iconGravity)
        }
        return true
    }

    // Material passes the fixed edge to a badge only in NavigationBarItemView.setBadge, as it expects
    // the activity to be recreated on a configuration change. Without this, an existing badge keeps
    // the edge of the previous icon gravity and lands off the icon. The mapping is the one of
    // NavigationBarItemView.updateItemIconGravity (Material 1.14.0); the badge re-anchors when the
    // item lays out.
    private fun applyBadgeFixedEdge(iconGravity: TabsItemIconGravity) {
        val fixedEdge =
            when (iconGravity) {
                TabsItemIconGravity.TOP -> BadgeDrawable.BADGE_FIXED_EDGE_START
                TabsItemIconGravity.START -> BadgeDrawable.BADGE_FIXED_EDGE_END
            }
        val menu = bottomNavigationView.menu
        for (index in 0 until menu.size()) {
            bottomNavigationView.getBadge(menu.getItem(index).itemId)?.setBadgeFixedEdge(fixedEdge)
        }
    }

    // The spacing between icon and label in the start icon gravity. Material writes these margins as left and
    // right (NavigationBarItemView.setExpandedLabelGroupMargins, Material 1.14.0), and not again when the
    // direction resolves, so an item built in that gravity on an RTL bar has the spacing on the other side of
    // the label. The expanded label group has no margin params before the first switch to the start gravity.
    @SuppressLint("RestrictedApi")
    internal fun applyIconLabelMargins() {
        // As in setExpandedLabelGroupMargins: no spacing without an icon.
        val spacingPx = if (bottomNavigationView.itemIconSize > 0) bottomNavigationView.iconLabelHorizontalSpacing else 0
        for (itemView in bottomNavigationView.itemViews) {
            itemView.expandedLabelGroup.setRelativeMargins(spacingPx, 0)
        }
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

        // Material's setters below have no equality check: each one rebuilds the ripple of every item
        // view, which ends a running ripple, and lays every item view out again. Only the changed ones run.
        val rippleColor = tabBarAppearance?.tabBarItemRippleColor?.let(ColorStateList::valueOf) ?: defaults.rippleColor
        if (!bottomNavigationView.itemRippleColor.isSameAs(rippleColor)) {
            bottomNavigationView.itemRippleColor = rippleColor
        }

        // True like Material's: NavigationBarView enables the indicator when the style names one, and
        // TabsAppearanceDefaults.resolve requires it.
        val isActiveIndicatorEnabled = tabBarAppearance?.tabBarItemActiveIndicatorEnabled ?: true
        if (bottomNavigationView.isItemActiveIndicatorEnabled != isActiveIndicatorEnabled) {
            bottomNavigationView.isItemActiveIndicatorEnabled = isActiveIndicatorEnabled
        }
        val activeIndicatorColor =
            tabBarAppearance?.tabBarItemActiveIndicatorColor?.let(ColorStateList::valueOf)
                ?: defaults.activeIndicatorColor
        if (!bottomNavigationView.itemActiveIndicatorColor.isSameAs(activeIndicatorColor)) {
            bottomNavigationView.itemActiveIndicatorColor = activeIndicatorColor
        }
    }

    // ColorStateList has no equals. Non-stateful lists compare by value, stateful ones by identity:
    // Resources returns the same instance for the style's list while the theme is unchanged
    // (undocumented), so a changed theme pushes again.
    private fun ColorStateList?.isSameAs(other: ColorStateList?): Boolean =
        this === other || (this != null && other != null && !isStateful && !other.isStateful && defaultColor == other.defaultColor)

    @SuppressLint("RestrictedApi", "PrivateResource") // NavigationBarItemView; the label views have no public ids.
    internal fun updateFontStyles(
        tabBarAppearance: TabsAppearance?,
        defaults: TabsAppearanceDefaults,
    ) {
        val smallSizeSp = tabBarAppearance?.tabBarItemTitleSmallLabelFontSize
        val largeSizeSp = tabBarAppearance?.tabBarItemTitleLargeLabelFontSize
        val inactive = resolveTitleStyle(tabBarAppearance, smallSizeSp, defaults.inactiveLabel)
        val active = resolveTitleStyle(tabBarAppearance, largeSizeSp, defaults.activeLabel)
        val horizontalInactive = resolveTitleStyle(tabBarAppearance, smallSizeSp, defaults.horizontalInactiveLabel)
        val horizontalActive = resolveTitleStyle(tabBarAppearance, largeSizeSp, defaults.horizontalActiveLabel)

        for (itemView in bottomNavigationView.itemViews) {
            inactive.applyTo(itemView.findViewById(R.id.navigation_bar_item_small_label_view))
            active.applyTo(itemView.findViewById(R.id.navigation_bar_item_large_label_view))
            // The labels of the start icon gravity have no ids. They exist from construction and are
            // attached on the first switch to that gravity, inactive first, active second
            // (NavigationBarItemView.initializeDefaultExpandedLabelGroupViews).
            horizontalInactive.applyTo(itemView.expandedLabelGroup.getChildAt(0) as TextView)
            horizontalActive.applyTo(itemView.expandedLabelGroup.getChildAt(1) as TextView)
        }
    }

    private fun resolveTitleStyle(
        tabBarAppearance: TabsAppearance?,
        sizeSp: Float?,
        label: TextAppearanceDefaults,
    ): TitleStyle =
        TitleStyle(
            sizePx = sizeSp?.takeIf { it > 0 }?.let(bottomNavigationView::spToPx) ?: label.textSizePx,
            typeface =
                titleFontResolver.resolveTypeface(
                    label.typeface,
                    tabBarAppearance?.tabBarItemTitleFontFamily,
                    tabBarAppearance?.tabBarItemTitleFontWeight,
                    tabBarAppearance?.tabBarItemTitleFontItalic,
                ),
        )

    private class TitleStyle(
        val sizePx: Float,
        val typeface: Typeface,
    ) {
        fun applyTo(label: TextView) {
            // The size is px; TextView.setTextSize defaults to sp.
            label.setTextSize(TypedValue.COMPLEX_UNIT_PX, sizePx)
            label.typeface = typeface
        }
    }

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
        val effectiveDp = effectiveIconSizeDp(item.appearance, defaults, density)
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
