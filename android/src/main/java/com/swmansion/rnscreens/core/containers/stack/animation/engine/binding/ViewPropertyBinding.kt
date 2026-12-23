package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.view.View

internal class ViewPropertyBinding(
    private val view: View,
    private val set: View.(Float) -> Unit,
    private val keyframes: ResolvedKeyframes,
    private val restValue: Float,
) : TrackBinding {
    override fun apply(
        timeMs: Float,
        eased: Boolean,
    ) = view.set(keyframes.valueAt(timeMs, eased))

    override fun restore() = view.set(restValue)
}
