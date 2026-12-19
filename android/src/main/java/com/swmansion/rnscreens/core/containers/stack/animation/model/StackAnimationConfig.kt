package com.swmansion.rnscreens.core.containers.stack.animation.model

/**
 * The `animation` prop: a push and a pop transition, each made of the entering and the exiting
 * screen's motion.
 */
internal sealed interface StackAnimationConfig {
    data class Preset(
        val preset: PresetConfig,
    ) : StackAnimationConfig {
        init {
            preset.requireAllowedAt(PresetLevel.ANIMATION)
        }
    }

    data class Custom(
        val push: TransitionConfig,
        val pop: TransitionConfig,
    ) : StackAnimationConfig

    companion object {
        internal val DEFAULT: StackAnimationConfig = Preset(PresetConfig(PresetName.DEFAULT))
    }
}
