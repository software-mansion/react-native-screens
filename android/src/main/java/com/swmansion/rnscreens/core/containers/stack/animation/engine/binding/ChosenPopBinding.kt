package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.view.animation.Interpolator
import com.swmansion.rnscreens.core.containers.stack.animation.engine.PopAnimationChoice

/**
 * The tracks of a pop that is chosen after its animator was created: nothing is applied until [choice] is
 * made, then the chosen pop's tracks are.
 */
internal class ChosenPopBinding(
    private val choice: PopAnimationChoice,
    private val animationPop: Array<TrackBinding>,
    private val backGesturePop: Array<TrackBinding>,
    private val durationMs: Long,
    private val animationPopTimeScale: Float,
    private val backGestureInterpolator: Interpolator?,
) : TrackBinding {
    private var chosen: Array<TrackBinding> = emptyArray()
    private var isShowing = false
    private var timeMs = 0f
    private var eased = false

    private val onChosen = { isBackGestureAnimation: Boolean ->
        select(isBackGestureAnimation)
        if (isShowing) chosen.forEach { it.onStart() }
        // AndroidX does not document this order: FragmentManager seeks before it reports the progress that
        // chooses, so the tracks are applied at once; otherwise that frame draws the screens at rest.
        apply(timeMs, eased)
    }

    init {
        val isBackGestureAnimation = choice.isBackGestureAnimation
        if (isBackGestureAnimation != null) {
            select(isBackGestureAnimation)
        } else {
            choice.addListener(onChosen)
        }
    }

    override fun apply(
        timeMs: Float,
        eased: Boolean,
    ) {
        this.timeMs = timeMs
        this.eased = eased
        val chosenTimeMs = chosenTimeMs(timeMs)
        chosen.forEach { it.apply(chosenTimeMs, eased) }
    }

    override fun onStart() {
        isShowing = true
        chosen.forEach { it.onStart() }
    }

    override fun onPause() {
        isShowing = false
        chosen.forEach { it.onPause() }
    }

    // The transition can end or cancel before its pop is chosen, e.g. when a second back starts before the
    // first ended, or on state save; a later choice must not touch the views.
    override fun restore() {
        isShowing = false
        choice.removeListener(onChosen)
        chosen.forEach { it.restore() }
    }

    private fun select(isBackGestureAnimation: Boolean) {
        chosen = if (isBackGestureAnimation) backGesturePop else animationPop
    }

    private fun chosenTimeMs(timeMs: Float): Float =
        when {
            chosen !== backGesturePop -> timeMs * animationPopTimeScale
            backGestureInterpolator == null -> timeMs
            else -> backGestureInterpolator.getInterpolation(timeMs / durationMs) * durationMs
        }
}
