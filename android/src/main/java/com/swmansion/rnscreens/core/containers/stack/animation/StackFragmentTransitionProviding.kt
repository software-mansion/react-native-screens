package com.swmansion.rnscreens.core.containers.stack.animation

import androidx.transition.Transition
import com.swmansion.rnscreens.core.containers.stack.animation.engine.StackFragmentTransitionSlot
import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment

/**
 * Answers a fragment's transition getters; `null` is no transition and no seeking for the batch.
 */
internal fun interface StackFragmentTransitionProviding {
    fun fragmentTransitionFor(
        fragment: StackScreenFragment,
        slot: StackFragmentTransitionSlot,
    ): Transition?
}
