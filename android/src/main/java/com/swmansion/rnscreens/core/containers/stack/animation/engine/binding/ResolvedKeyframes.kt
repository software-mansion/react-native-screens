package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.content.Context
import android.view.animation.Interpolator
import com.swmansion.rnscreens.core.containers.stack.animation.engine.Interpolators
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Keyframes
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.segmentAt
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.segmentProgress

/**
 * A track's keyframes with the values the view takes; [interpolators] holds one curve per segment.
 */
internal class ResolvedKeyframes private constructor(
    private val timesMs: LongArray,
    private val values: FloatArray,
    private val interpolators: Array<Interpolator>,
) {
    internal val firstValue: Float
        get() = values[0]

    internal fun valueAt(
        timeMs: Float,
        eased: Boolean,
    ): Float {
        val segment = segmentAt(timesMs, timeMs)
        val progress = segmentProgress(timesMs, segment, timeMs)
        val from = values[segment]
        val to = values[segment + 1]
        return from + (to - from) * if (eased) interpolators[segment].getInterpolation(progress) else progress
    }

    companion object {
        internal fun <V> of(
            keyframes: Keyframes<V>,
            context: Context,
            resolve: (V) -> Float,
        ): ResolvedKeyframes {
            val list = keyframes.list
            return ResolvedKeyframes(
                timesMs = LongArray(list.size) { list[it].timeMs },
                values = FloatArray(list.size) { resolve(list[it].value) },
                interpolators = Array(list.size - 1) { Interpolators.of(list[it + 1].easing, context) },
            )
        }
    }
}
