package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.view.View
import android.view.ViewGroup

/**
 * A scrim over one screen, hosted in that screen's own overlay so it draws above the screen's
 * content and below its siblings. It is added and removed exactly when the animator starts,
 * pauses, resumes, ends or is canceled, which mirrors androidx `Visibility.OverlayListener`.
 */
internal class ScrimBinding(
    private val host: ViewGroup,
    color: Int,
    private val keyframes: ResolvedKeyframes,
) : TrackBinding {
    private val scrim =
        View(host.context).apply {
            setBackgroundColor(color)
            alpha = keyframes.firstValue
        }

    override fun apply(
        timeMs: Float,
        eased: Boolean,
    ) {
        scrim.alpha = keyframes.valueAt(timeMs, eased)
    }

    override fun onStart() {
        scrim.layout(0, 0, host.width, host.height)
        host.overlay.add(scrim)
    }

    override fun onPause() = restore()

    override fun restore() {
        host.overlay.remove(scrim)
    }
}
