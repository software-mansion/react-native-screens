package com.swmansion.rnscreens.core.containers.stack.animation.engine

import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.MotionTimeline

/**
 * Which pop a pop started by FragmentManager plays: the back gesture's or the one of `animation`. A pop
 * prepared for the system back is not chosen yet when its transitions are created.
 */
internal class PopAnimationChoice {
    var isBackGestureAnimation: Boolean? = null
        private set

    private val listeners = ArrayList<(Boolean) -> Unit>()

    /**
     * The first call chooses; later calls are ignored.
     */
    fun choose(isBackGestureAnimation: Boolean) {
        if (this.isBackGestureAnimation != null) return
        this.isBackGestureAnimation = isBackGestureAnimation
        val toNotify = listeners.toList()
        listeners.clear()
        toNotify.forEach { it(isBackGestureAnimation) }
    }

    /**
     * The listener is called once, when chosen; it is never called if already chosen.
     */
    fun addListener(listener: (Boolean) -> Unit) {
        if (isBackGestureAnimation == null) listeners.add(listener)
    }

    fun removeListener(listener: (Boolean) -> Unit) {
        listeners.remove(listener)
    }
}

/**
 * The back gesture's pop of one screen, played instead of `animation`'s when [choice] says so. [easing] maps the
 * gesture's progress to the progress of [timeline].
 */
internal class BackGesturePop(
    internal val timeline: MotionTimeline,
    internal val easing: Easing,
    internal val choice: PopAnimationChoice,
)
