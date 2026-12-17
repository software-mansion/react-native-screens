package com.swmansion.rnscreens.react.common.safearea

import android.view.ViewGroup
import com.facebook.react.views.scroll.ReactScrollView
import com.swmansion.rnscreens.core.common.safearea.ScrollViewInsetsApplicator

internal object ReactScrollViewInsetsApplicator : ScrollViewInsetsApplicator {
    override fun applyInsets(
        scrollView: ViewGroup,
        top: Int,
        bottom: Int,
    ) {
        // The only scroll view of React Native with a public method for scroll-away padding.
        if (scrollView !is ReactScrollView) {
            return
        }

        // React Native flips an inverted list with a scale of -1, so its top edge is at the bottom.
        val isInverted = scrollView.scaleY < 0
        val paddingTop = if (isInverted) bottom else top
        val paddingBottom = if (isInverted) top else bottom

        // Called before each draw, so it returns early when the insets are already applied.
        // Scroll-away padding adds both insets to the bottom padding and moves the content view
        // down by the top inset. A content view that is added later is not moved yet.
        val contentView = scrollView.getChildAt(0) ?: return
        val isPaddingApplied =
            scrollView.reactScrollViewScrollState.scrollAwayPaddingTop == paddingTop &&
                scrollView.paddingBottom == paddingTop + paddingBottom
        // Without a top inset, the translation can come from the app.
        val isContentViewMoved = paddingTop == 0 || contentView.translationY == paddingTop.toFloat()
        if (isPaddingApplied && isContentViewMoved) {
            return
        }

        scrollView.setScrollAwayPaddingEnabledUnstable(paddingTop, paddingBottom)
        // The content stays visible in the padding.
        scrollView.clipToPadding = false
    }
}
