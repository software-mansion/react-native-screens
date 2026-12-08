package com.swmansion.rnscreens.core.containers.stack.header

import android.content.Context
import android.widget.FrameLayout
import com.swmansion.rnscreens.core.common.safearea.WindowInsetsBoundary

/**
 * Holds the screen in [StackHeaderCoordinatorLayout].
 *
 * Below an expanded inline collapsing app bar this view ends below the bottom edge of the
 * window, and [StackHeaderCoordinatorLayout] adds that part to the bottom window inset of the
 * views in it. Thus that inset is measured from the bottom edge of this view.
 */
internal class StackScreenWrapper(
    context: Context,
) : FrameLayout(context),
    WindowInsetsBoundary
