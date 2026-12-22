package com.swmansion.rnscreens.core.containers.stack.animation.timeline

import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.Length
import com.swmansion.rnscreens.core.containers.stack.animation.model.CornerRadius as CornerRadiusValue

/**
 * What a transition does to a screen: a value interpolated on the screen's timeline, or an effect that lasts for the
 * whole transition.
 */
internal sealed interface Track {
    val endMs: Long

    fun scaled(factor: Float): Track

    fun withEasing(easing: Easing): Track

    sealed interface Interpolated<V> : Track {
        val keyframes: Keyframes<V>

        fun withKeyframes(keyframes: Keyframes<V>): Track

        override val endMs: Long
            get() = keyframes.endMs

        override fun scaled(factor: Float): Track = withKeyframes(keyframes.scaled(factor))

        override fun withEasing(easing: Easing): Track = withKeyframes(keyframes.withEasing(easing))
    }

    data class Translate(
        val axis: Axis,
        override val keyframes: Keyframes<Length>,
    ) : Interpolated<Length> {
        override fun withKeyframes(keyframes: Keyframes<Length>): Track = copy(keyframes = keyframes)
    }

    data class Property(
        val property: ViewProperty,
        override val keyframes: Keyframes<Float>,
    ) : Interpolated<Float> {
        override fun withKeyframes(keyframes: Keyframes<Float>): Track = copy(keyframes = keyframes)
    }

    /**
     * A scrim of [color] over the screen, its alpha interpolated through [keyframes].
     */
    data class Dim(
        val color: Int,
        override val keyframes: Keyframes<Float>,
    ) : Interpolated<Float> {
        override fun withKeyframes(keyframes: Keyframes<Float>): Track = copy(keyframes = keyframes)
    }

    /**
     * The radius of the screen's corners, which clips the screen while the track's transition runs.
     */
    data class CornerRadius(
        val from: CornerRadiusValue,
        val to: CornerRadiusValue,
    ) : Track {
        override val endMs: Long = 0L

        override fun scaled(factor: Float): Track = this

        override fun withEasing(easing: Easing): Track = this
    }

    /**
     * Continues the screen's left and right edges beside it for the whole transition.
     */
    data object EdgeExtension : Track {
        override val endMs: Long = 0L

        override fun scaled(factor: Float): Track = this

        override fun withEasing(easing: Easing): Track = this
    }
}

internal fun List<Track>.scaled(factor: Float): List<Track> = map { it.scaled(factor) }

internal fun List<Track>.withEasing(easing: Easing): List<Track> = map { it.withEasing(easing) }

/**
 * Every track scaled so the last one ends at [durationMs].
 */
internal fun List<Track>.retimed(durationMs: Long): List<Track> = if (endMs == 0L) this else scaled(durationMs.toFloat() / endMs)

internal val List<Track>.endMs: Long
    get() = maxOfOrNull { it.endMs } ?: 0L
