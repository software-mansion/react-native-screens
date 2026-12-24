package com.swmansion.rnscreens.core.containers.stack.header.config

import android.graphics.drawable.Drawable
import com.swmansion.rnscreens.core.common.text.TextAppearance
import com.swmansion.rnscreens.core.containers.stack.header.subview.StackHeaderSubviewProviding
import com.swmansion.rnscreens.core.containers.stack.header.toolbar.StackHeaderToolbarMenuController

internal interface StackHeaderConfigurationProviding {
    val type: StackHeaderType
    val layoutMode: StackHeaderLayoutMode
    val title: String
    val subtitle: String
    val maxLines: Int
    val hidden: Boolean
    val backButtonHidden: Boolean
    val backButtonTintColorNormal: Int?
    val backButtonTintColorPressed: Int?
    val backButtonTintColorFocused: Int?
    val backButtonIcon: Drawable?
    val overflowIconTintColorNormal: Int?
    val overflowIconTintColorPressed: Int?
    val overflowIconTintColorFocused: Int?
    val overflowIcon: Drawable?
    val scrollFlagScroll: Boolean
    val scrollFlagEnterAlways: Boolean
    val scrollFlagEnterAlwaysCollapsed: Boolean
    val scrollFlagExitUntilCollapsed: Boolean
    val scrollFlagSnap: Boolean
    val liftOnScroll: Boolean
    val backgroundColor: Int?
    val scrolledBackgroundColor: Int?
    val statusBarScrimColor: Int?
    val leadingSubview: StackHeaderSubviewProviding?
    val centerSubview: StackHeaderSubviewProviding?
    val trailingSubview: StackHeaderSubviewProviding?
    val backgroundSubview: StackHeaderSubviewProviding?
    val toolbarClipsSubviews: Boolean
    val toolbarMenuController: StackHeaderToolbarMenuController

    val titleCentered: Boolean
    val subtitleCentered: Boolean
    val expandedTitleHorizontalGravity: Int
    val expandedTitleVerticalGravity: Int
    val collapsedTitleHorizontalGravity: Int
    val collapsedTitleVerticalGravity: Int
    val collapsedTitleGravityMode: StackHeaderCollapsedTitleGravityMode

    val contentInsetStart: Float?
    val contentInsetEnd: Float?

    val titleAppearance: TextAppearance
    val subtitleAppearance: TextAppearance

    val expandedTitleAppearance: TextAppearance
    val collapsedTitleAppearance: TextAppearance
    val expandedSubtitleAppearance: TextAppearance
    val collapsedSubtitleAppearance: TextAppearance

    fun setConfigurationObserver(observer: StackHeaderConfigurationObserver?)
}
