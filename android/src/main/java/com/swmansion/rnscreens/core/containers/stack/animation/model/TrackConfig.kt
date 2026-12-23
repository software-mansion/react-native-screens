package com.swmansion.rnscreens.core.containers.stack.animation.model

/**
 * A `null` [easing] is the default curve, see `customMotionTracks`. Until [delayMs] elapses the
 * property sits at the value the step starts from, not at rest.
 */
internal data class TrackTimingConfig(
    val durationMs: Long,
    val delayMs: Long = 0L,
    val easing: Easing? = null,
) {
    init {
        require(durationMs >= 1L) { "[RNScreens] duration must be at least 1 ms." }
        require(delayMs >= 0L) { "[RNScreens] delay cannot be negative." }
    }
}

/**
 * One step of a track. Its delay counts from the end of the previous step.
 */
internal data class TrackStepConfig<V>(
    val to: V?,
    val timing: TrackTimingConfig,
)

/**
 * A track plays its [steps] one after another. An omitted endpoint is the property's rest value;
 * with every endpoint omitted the track only lengthens the transition.
 */
internal sealed interface TrackConfig {
    sealed interface Numeric : TrackConfig {
        val from: Float?
        val steps: List<TrackStepConfig<Float>>
    }

    data class Scalar(
        override val from: Float?,
        override val steps: List<TrackStepConfig<Float>>,
    ) : Numeric {
        init {
            requireSteps(steps)
            requireFiniteEndpoints(from, steps)
        }
    }

    /**
     * A scalar in [0, 1].
     */
    data class Fraction(
        override val from: Float?,
        override val steps: List<TrackStepConfig<Float>>,
    ) : Numeric {
        init {
            requireSteps(steps)
            requireUnitEndpoints(from, steps)
        }
    }

    /**
     * An omitted endpoint is zero.
     */
    data class Translate(
        val from: Length?,
        val steps: List<TrackStepConfig<Length>>,
    ) : TrackConfig {
        init {
            requireSteps(steps)
        }
    }

    /**
     * A scrim over the screen; an omitted endpoint is alpha 0, a `null` [color] is `DIM_COLOR`.
     */
    data class Dim(
        val color: Int?,
        override val from: Float?,
        override val steps: List<TrackStepConfig<Float>>,
    ) : Numeric {
        init {
            requireSteps(steps)
            requireUnitEndpoints(from, steps)
        }
    }
}

private fun requireSteps(steps: List<TrackStepConfig<*>>) {
    require(steps.isNotEmpty()) { "[RNScreens] A track needs at least one step." }
}

private fun requireFiniteEndpoints(
    from: Float?,
    steps: List<TrackStepConfig<Float>>,
) = require(from?.isFinite() != false && steps.all { it.to?.isFinite() != false }) { "[RNScreens] A track needs finite endpoints." }

private fun requireUnitEndpoints(
    from: Float?,
    steps: List<TrackStepConfig<Float>>,
) = require(from?.let { it in 0f..1f } != false && steps.all { step -> step.to?.let { it in 0f..1f } != false }) {
    "[RNScreens] opacity and dim values must be in [0, 1]."
}
