package com.swmansion.rnscreens.core.containers.stack.animation.timeline

import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import kotlin.math.roundToLong

/**
 * A value on the screen's timeline, in absolute milliseconds. [easing] is the curve of the segment
 * that ends at this keyframe, as in `android.animation.Keyframe`.
 */
internal data class Keyframe<V>(
    val timeMs: Long,
    val value: V,
    val easing: Easing,
)

internal data class Keyframes<V>(
    val list: List<Keyframe<V>>,
) {
    init {
        require(list.size >= 2) { "[RNScreens] A track needs at least two keyframes." }
        require(list.first().timeMs >= 0L && list.zipWithNext().all { (previous, next) -> previous.timeMs <= next.timeMs }) {
            "[RNScreens] Keyframes cannot be at a negative time or out of order."
        }
    }

    internal val endMs: Long
        get() = list.last().timeMs

    /**
     * The first keyframe's time and every segment's length are rounded on their own, so a segment
     * keeps its length wherever it starts.
     */
    internal fun scaled(factor: Float): Keyframes<V> {
        var previousMs = 0L
        var scaledMs = 0L
        return Keyframes(
            list.map { keyframe ->
                scaledMs += ((keyframe.timeMs - previousMs) * factor).roundToLong()
                previousMs = keyframe.timeMs
                keyframe.copy(timeMs = scaledMs)
            },
        )
    }

    internal fun withEasing(easing: Easing): Keyframes<V> = Keyframes(list.map { it.copy(easing = easing) })

    companion object {
        internal fun <V> between(
            from: V,
            to: V,
            startMs: Long,
            durationMs: Long,
            easing: Easing,
        ): Keyframes<V> = Keyframes(listOf(Keyframe(startMs, from, easing), Keyframe(startMs + durationMs, to, easing)))
    }
}

/**
 * The segment between two of [timesMs], a track's keyframe times, that plays at [timeMs]. Before
 * the first keyframe it is the first segment, after the last the last one.
 */
internal fun segmentAt(
    timesMs: LongArray,
    timeMs: Float,
): Int {
    var segment = 0
    while (segment < timesMs.size - 2 && timeMs >= timesMs[segment + 1]) segment++
    return segment
}

/**
 * The linear progress through [segment] of [timesMs] at [timeMs], from 0 to 1; a segment of 0 ms
 * is a jump.
 */
internal fun segmentProgress(
    timesMs: LongArray,
    segment: Int,
    timeMs: Float,
): Float {
    val startMs = timesMs[segment]
    val durationMs = timesMs[segment + 1] - startMs
    return if (durationMs == 0L) {
        if (timeMs < startMs) 0f else 1f
    } else {
        ((timeMs - startMs) / durationMs).coerceIn(0f, 1f)
    }
}
