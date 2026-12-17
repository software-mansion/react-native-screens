package com.swmansion.rnscreens.core.common.safearea

import android.view.ViewGroup

internal fun interface ScrollViewInsetsApplicator {
    /**
     * Sets how far, in pixels, the content of [scrollView] starts below its top edge and ends
     * above its bottom edge.
     */
    fun applyInsets(
        scrollView: ViewGroup,
        top: Int,
        bottom: Int,
    )
}
