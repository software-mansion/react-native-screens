package com.swmansion.rnscreens.core.containers.tabs.container

import android.os.Build
import android.view.View
import android.view.ViewGroup
import androidx.annotation.RequiresApi
import java.util.Collections
import java.util.WeakHashMap

/**
 * Tells which view groups ignore `layout()` because their layout is suppressed, as `ChangeBounds` does to the
 * parents of the views it animates. Such a view group keeps its force-layout flag. When the suppression ends it
 * requests layout itself only if its `layout()` was called meanwhile (`ViewGroup.suppressLayout`), which the bar's
 * own layout does.
 */
internal sealed interface TabsLayoutSuppressionTracker {
    /**
     * Called before each walk for lost layout requests.
     */
    fun onReraiseStarted()

    fun isSuppressed(view: ViewGroup): Boolean

    fun onReraised(view: View)

    /**
     * Called after the pass that follows a re-raise.
     */
    fun onSecondLayoutPassFinished()

    @RequiresApi(Build.VERSION_CODES.Q)
    class Platform : TabsLayoutSuppressionTracker {
        override fun onReraiseStarted() = Unit

        // The condition under which ViewGroup.layout returns without laying out.
        override fun isSuppressed(view: ViewGroup): Boolean = view.isLayoutSuppressed || view.layoutTransition?.isChangingLayout == true

        override fun onReraised(view: View) = Unit

        override fun onSecondLayoutPassFinished() = Unit
    }

    /**
     * Below API 29 suppression cannot be read, so a view group that is still flagged right after the pass that
     * followed its re-raise is taken as suppressed until its flag clears.
     */
    class Remembered : TabsLayoutSuppressionTracker {
        private val suppressedViewGroups: MutableSet<ViewGroup> = Collections.newSetFromMap(WeakHashMap())
        private val reraisedViewGroups = ArrayList<ViewGroup>()

        override fun onReraiseStarted() {
            suppressedViewGroups.removeAll { !it.isLayoutRequested }
        }

        override fun isSuppressed(view: ViewGroup): Boolean = view in suppressedViewGroups

        // Only a view group can be suppressed; a plain view that stays flagged, such as the active indicator,
        // lost its request again and must be re-raised by the next walk.
        override fun onReraised(view: View) {
            if (view is ViewGroup) {
                reraisedViewGroups.add(view)
            }
        }

        override fun onSecondLayoutPassFinished() {
            reraisedViewGroups.filterTo(suppressedViewGroups) { it.isLayoutRequested }
            reraisedViewGroups.clear()
        }
    }
}
