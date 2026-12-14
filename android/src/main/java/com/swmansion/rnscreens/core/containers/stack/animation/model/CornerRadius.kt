package com.swmansion.rnscreens.core.containers.stack.animation.model

/**
 * The radius of a screen's corners during a transition, resolved to pixels by the engine.
 */
internal sealed interface CornerRadius {
    data class Dp(
        val value: Float,
    ) : CornerRadius {
        init {
            require(value.isFinite() && value >= 0f) { "[RNScreens] cornerRadius must be a finite number, 0 or larger." }
        }
    }

    /**
     * The radius the system gives a window's corners, on the corners where the stack reaches its window's corners.
     */
    data object System : CornerRadius
}
