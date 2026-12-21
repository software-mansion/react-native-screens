package com.swmansion.rnscreens.core.containers.stack.animation.timeline

import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.StackTransitionKind
import kotlin.math.roundToLong

// Taken from the legacy implementation's `rns_no_animation_20.xml`. A 0 ms transition would
// complete a predictive-back pop at gesture start, before FragmentManager commits it.
private const val NONE_DURATION_MS = 20L

// Scaling rounds each track on its own, so a short transition can round every track to 0 ms;
// the transition itself must stay positive, see NONE_DURATION_MS for why.
private const val MIN_DURATION_MS = 1L

/**
 * What both screens of one transition do: [enter] is the motion of the screen whose view appears,
 * [exit] of the screen whose view disappears, drawn in [exitZOrder] relative to the other.
 */
internal data class TransitionTimeline(
    val enter: MotionTimeline,
    val exit: MotionTimeline,
    val exitZOrder: ZOrder,
) {
    internal val durationMs: Long
        get() = maxOf(enter.durationMs, exit.durationMs)

    init {
        require(durationMs >= MIN_DURATION_MS) { "[RNScreens] A transition must have a positive duration." }
    }

    /**
     * Both motions re-spanned to the scaled duration, which is re-derived from the scaled tracks
     * so that rounding can never leave a track past the end. A timeline without tracks has
     * nothing to re-derive it from, so its span is scaled directly.
     */
    internal fun scaled(factor: Float): TransitionTimeline =
        if (enter.tracks.isEmpty() && exit.tracks.isEmpty()) {
            val staticDurationMs = (durationMs * factor).roundToLong().coerceAtLeast(MIN_DURATION_MS)
            TransitionTimeline(MotionTimeline.static(staticDurationMs), MotionTimeline.static(staticDurationMs), exitZOrder)
        } else {
            of(enter.tracks.scaled(factor), exit.tracks.scaled(factor), exitZOrder)
        }

    /**
     * Both motions scaled so the transition lasts [durationMs].
     */
    internal fun retimed(durationMs: Long): TransitionTimeline = scaled(durationMs.toFloat() / this.durationMs)

    internal fun withEasing(easing: Easing): TransitionTimeline = copy(enter = enter.withEasing(easing), exit = exit.withEasing(easing))

    companion object {
        /**
         * On a push the covered screen is drawn under the entering one; on a pop the popped screen
         * stays on top.
         */
        internal fun of(
            kind: StackTransitionKind,
            enter: List<Track>,
            exit: List<Track>,
        ): TransitionTimeline =
            of(
                enter,
                exit,
                when (kind) {
                    StackTransitionKind.PUSH -> ZOrder.UNDER
                    StackTransitionKind.POP -> ZOrder.OVER
                },
            )

        private fun of(
            enterTracks: List<Track>,
            exitTracks: List<Track>,
            exitZOrder: ZOrder,
        ): TransitionTimeline {
            // These do not move a screen, so they do not lengthen a transition without motion.
            val tracks = (enterTracks + exitTracks).filterNot { it is Track.CornerRadius || it is Track.EdgeExtension }
            val durationMs = if (tracks.isEmpty()) NONE_DURATION_MS else tracks.endMs.coerceAtLeast(MIN_DURATION_MS)
            return TransitionTimeline(
                enter = MotionTimeline.spanning(enterTracks, durationMs),
                exit = MotionTimeline.spanning(exitTracks, durationMs),
                exitZOrder = exitZOrder,
            )
        }
    }
}
