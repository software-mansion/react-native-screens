package com.swmansion.rnscreens.core.utils

import android.view.View
import android.view.ViewGroup
import android.widget.HorizontalScrollView
import android.widget.ScrollView
import androidx.core.view.ScrollingView
import androidx.core.view.isNotEmpty
import androidx.core.widget.NestedScrollView

object ViewFinder {
    fun findScrollViewInFirstDescendantChain(view: View): ViewGroup? {
        var currentView: View? = view

        while (currentView != null) {
            if (currentView is ScrollView || currentView is NestedScrollView) {
                return currentView
            } else if (currentView is HorizontalScrollView || currentView is ScrollingView) {
                // A pager or a horizontal list. Each page can have its own scroll view, and the first
                // child is not always the visible page, so there is no correct one to choose here.
                // The user can choose it: a ScrollViewMarker registers its scroll view directly,
                // without this search.
                return null
            } else if (currentView is ViewGroup && currentView.isNotEmpty()) {
                currentView = currentView.getChildAt(0)
            } else {
                break
            }
        }

        return null
    }
}
