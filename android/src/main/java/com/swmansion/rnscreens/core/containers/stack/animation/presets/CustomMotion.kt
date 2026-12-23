package com.swmansion.rnscreens.core.containers.stack.animation.presets

import com.swmansion.rnscreens.core.containers.stack.animation.model.CornerRadius
import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.EasingName
import com.swmansion.rnscreens.core.containers.stack.animation.model.Length
import com.swmansion.rnscreens.core.containers.stack.animation.model.MotionConfig
import com.swmansion.rnscreens.core.containers.stack.animation.model.TrackConfig
import com.swmansion.rnscreens.core.containers.stack.animation.model.TrackStepConfig
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Axis
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Keyframe
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Keyframes
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Track
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.ViewProperty

// A track without an `easing` plays linearly: the one curve that means the same on every
// platform.
private val DEFAULT_EASING = Easing.Named(EasingName.LINEAR)

private const val DIM_REST_ALPHA = 0f

/**
 * `translateX` is physical: it never mirrors in a right-to-left container.
 */
internal fun customMotionTracks(config: MotionConfig.Custom): List<Track> =
    buildList {
        config.translateX?.let { add(translateTrack(it, Axis.X)) }
        config.translateY?.let { add(translateTrack(it, Axis.Y)) }
        config.opacity?.let { add(propertyTrack(it, ViewProperty.OPACITY)) }
        addAll(scaleTracks(config.scale, config.scaleX, config.scaleY))
        config.rotate?.let { add(propertyTrack(it, ViewProperty.ROTATE)) }
        config.dim?.let { add(dimTrack(it)) }
        config.cornerRadius?.let { add(cornerRadiusTrack(it)) }
    }

private fun scaleTracks(
    scale: TrackConfig.Scalar?,
    scaleX: TrackConfig.Scalar?,
    scaleY: TrackConfig.Scalar?,
): List<Track> =
    when {
        scale == null ->
            listOfNotNull(
                scaleX?.let { propertyTrack(it, ViewProperty.SCALE_X) },
                scaleY?.let { propertyTrack(it, ViewProperty.SCALE_Y) },
            )
        scaleX == null && scaleY == null -> listOf(propertyTrack(scale, ViewProperty.SCALE))
        else -> listOf(propertyTrack(scaleX ?: scale, ViewProperty.SCALE_X), propertyTrack(scaleY ?: scale, ViewProperty.SCALE_Y))
    }

private fun translateTrack(
    config: TrackConfig.Translate,
    axis: Axis,
): Track = Track.Translate(axis, keyframesOf(config.from, config.steps, Length.ZERO))

private fun propertyTrack(
    config: TrackConfig.Numeric,
    property: ViewProperty,
): Track = Track.Property(property, keyframesOf(config.from, config.steps, property.restValue))

private fun dimTrack(config: TrackConfig.Dim): Track =
    Track.Dim(config.color ?: DIM_COLOR, keyframesOf(config.from, config.steps, DIM_REST_ALPHA))

private fun cornerRadiusTrack(radius: CornerRadius): Track = Track.CornerRadius(from = radius, to = radius)

private fun <V> keyframesOf(
    from: V?,
    steps: List<TrackStepConfig<V>>,
    restValue: V,
): Keyframes<V> {
    var timeMs = 0L
    var value = from ?: restValue
    return Keyframes(
        buildList {
            steps.forEachIndexed { index, step ->
                val easing = step.timing.easing ?: DEFAULT_EASING
                timeMs += step.timing.delayMs
                when {
                    index == 0 -> add(Keyframe(timeMs, value, easing))
                    // A later step without a delay starts on the keyframe the previous step ended on.
                    step.timing.delayMs > 0L -> add(Keyframe(timeMs, value, DEFAULT_EASING))
                }
                timeMs += step.timing.durationMs
                value = step.to ?: restValue
                add(Keyframe(timeMs, value, easing))
            }
        },
    )
}
