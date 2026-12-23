package com.swmansion.rnscreens.core.containers.stack.animation.model

/**
 * A `null` [easing] is `DEFAULT_EASING`. Until [delayMs] elapses the property sits at the track's
 * `from` value, not at rest.
 */
internal data class TrackTimingConfig(
    val durationMs: Long,
    val delayMs: Long = 0L,
    val easing: Easing? = null,
) {
    init {
        require(durationMs >= 1L) { "[RNScreens] A track duration must be at least 1 ms." }
        require(delayMs >= 0L) { "[RNScreens] A track cannot start before the transition." }
    }
}

/**
 * An omitted endpoint is the property's rest value; with both omitted the track only lengthens the
 * transition.
 */
internal sealed interface TrackConfig {
    val timing: TrackTimingConfig

    sealed interface Numeric : TrackConfig {
        val from: Float?
        val to: Float?
    }

    data class Scalar(
        override val from: Float?,
        override val to: Float?,
        override val timing: TrackTimingConfig,
    ) : Numeric {
        init {
            requireFiniteEndpoints(from, to)
        }
    }

    /**
     * A scalar in [0, 1].
     */
    data class Fraction(
        override val from: Float?,
        override val to: Float?,
        override val timing: TrackTimingConfig,
    ) : Numeric {
        init {
            requireUnitEndpoints(from, to)
        }
    }

    /**
     * An omitted endpoint is zero.
     */
    data class Translate(
        val from: Length?,
        val to: Length?,
        override val timing: TrackTimingConfig,
    ) : TrackConfig

    /**
     * A scrim over the screen; an omitted endpoint is alpha 0, a `null` [color] is `DIM_COLOR`.
     */
    data class Dim(
        val color: Int?,
        override val from: Float?,
        override val to: Float?,
        override val timing: TrackTimingConfig,
    ) : Numeric {
        init {
            requireUnitEndpoints(from, to)
        }
    }
}

private fun requireFiniteEndpoints(
    from: Float?,
    to: Float?,
) = require(from?.isFinite() != false && to?.isFinite() != false) { "[RNScreens] A track needs finite endpoints." }

private fun requireUnitEndpoints(
    from: Float?,
    to: Float?,
) = require(from?.let { it in 0f..1f } != false && to?.let { it in 0f..1f } != false) {
    "[RNScreens] opacity and dim values must be in [0, 1]."
}
