package com.swmansion.rnscreens.core.containers.stack.animation.model

internal enum class EasingName(
    internal val stringName: String,
) {
    LINEAR("linear"),
    EASE("ease"),
    EASE_IN("easeIn"),
    EASE_OUT("easeOut"),
    EASE_IN_OUT("easeInOut"),
    STANDARD("standard"),
    STANDARD_ACCELERATE("standardAccelerate"),
    STANDARD_DECELERATE("standardDecelerate"),
    EMPHASIZED("emphasized"),
    EMPHASIZED_ACCELERATE("emphasizedAccelerate"),
    EMPHASIZED_DECELERATE("emphasizedDecelerate"),
    ACCELERATE_DECELERATE("accelerateDecelerate"),
    ACCELERATE_QUINT("accelerateQuint"),
    DECELERATE_QUINT("decelerateQuint"),
    ;

    companion object {
        internal fun fromString(value: String): EasingName =
            entries.firstOrNull { it.stringName == value }
                ?: throw IllegalArgumentException("[RNScreens] Unknown animation easing: $value.")
    }
}

internal sealed interface Easing {
    companion object {
        internal val LINEAR: Easing = Named(EasingName.LINEAR)
    }

    data class Named(
        val name: EasingName,
    ) : Easing

    /**
     * A cubic bezier with control points (x1, y1) and (x2, y2).
     */
    data class Bezier(
        val x1: Float,
        val y1: Float,
        val x2: Float,
        val y2: Float,
    ) : Easing {
        init {
            // A control point outside the unit interval on X makes the curve loop back on
            // itself, which `PathInterpolator` rejects at transition time, too late to fall back.
            require(x1 in 0f..1f && x2 in 0f..1f) { "[RNScreens] A bezier easing needs x1 and x2 in [0, 1]." }
            require(y1.isFinite() && y2.isFinite()) { "[RNScreens] A bezier easing needs finite control points." }
        }
    }
}
