package com.swmansion.rnscreens.core.containers.stack.animation.timeline

import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.EasingName
import com.swmansion.rnscreens.core.containers.stack.animation.model.Length
import com.swmansion.rnscreens.core.containers.stack.animation.model.CornerRadius as CornerRadiusValue

/**
 * What a transition does to a screen: a value interpolated on the screen's timeline, or an effect that lasts for the
 * whole transition.
 */
internal sealed interface Track {
    val timing: Timing

    fun withTiming(timing: Timing): Track

    data class Translate(
        val axis: Axis,
        val from: Length,
        val to: Length,
        override val timing: Timing,
    ) : Track {
        override fun withTiming(timing: Timing): Track = copy(timing = timing)
    }

    data class Property(
        val property: ViewProperty,
        val from: Float,
        val to: Float,
        override val timing: Timing,
    ) : Track {
        override fun withTiming(timing: Timing): Track = copy(timing = timing)
    }

    /**
     * A scrim of [color] over the screen, its alpha interpolated from [from] to [to].
     */
    data class Dim(
        val color: Int,
        val from: Float,
        val to: Float,
        override val timing: Timing,
    ) : Track {
        override fun withTiming(timing: Timing): Track = copy(timing = timing)
    }

    /**
     * The radius of the screen's corners, which clips the screen while the track's transition runs.
     */
    data class CornerRadius(
        val from: CornerRadiusValue,
        val to: CornerRadiusValue,
        override val timing: Timing,
    ) : Track {
        override fun withTiming(timing: Timing): Track = copy(timing = timing)
    }

    /**
     * Continues the screen's left and right edges beside it for the whole transition.
     */
    data object EdgeExtension : Track {
        override val timing = Timing(startMs = 0L, durationMs = 0L, Easing.Named(EasingName.LINEAR))

        override fun withTiming(timing: Timing): Track = this
    }
}

internal fun List<Track>.scaled(factor: Float): List<Track> = map { it.withTiming(it.timing.scaled(factor)) }

internal fun List<Track>.withEasing(easing: Easing): List<Track> = map { it.withTiming(it.timing.withEasing(easing)) }

/**
 * Every track scaled so the last one ends at [durationMs].
 */
internal fun List<Track>.retimed(durationMs: Long): List<Track> = if (endMs == 0L) this else scaled(durationMs.toFloat() / endMs)

internal val List<Track>.endMs: Long
    get() = maxOfOrNull { it.timing.endMs } ?: 0L
