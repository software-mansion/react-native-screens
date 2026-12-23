package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.graphics.Outline
import android.graphics.Path
import android.os.Build
import android.view.View
import android.view.ViewOutlineProvider
import com.swmansion.rnscreens.core.containers.stack.animation.engine.CornerRadii

/**
 * Clips the view to an outline with [radii].
 */
internal class CornerRadiusBinding(
    private val view: View,
    private val radii: CornerRadii,
) : TrackBinding {
    private val path = Path()

    private val outlineProvider =
        object : ViewOutlineProvider() {
            override fun getOutline(
                view: View,
                outline: Outline,
            ) {
                when {
                    radii.isUniform -> outline.setRoundRect(0, 0, view.width, view.height, radii.topLeft)
                    // Before Android 13 an outline clips a view only as a rectangle with one radius.
                    Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU ->
                        outline.setRoundRect(0, 0, view.width, view.height, radii.smallest)
                    else -> {
                        path.rewind()
                        path.addRoundRect(0f, 0f, view.width.toFloat(), view.height.toFloat(), radii.toPathRadii(), Path.Direction.CW)
                        outline.setPath(path)
                    }
                }
            }
        }

    override fun apply(
        timeMs: Float,
        eased: Boolean,
    ) {
        // Installed here and not in `onStart`: an animator driven by a seek controller is never started.
        if (view.outlineProvider !== outlineProvider) {
            view.outlineProvider = outlineProvider
            view.clipToOutline = true
        }
    }

    // A transition that starts before this one's end has been delivered may already have installed its own outline.
    override fun restore() {
        if (view.outlineProvider !== outlineProvider) return
        // The screen root sets no outline of its own, so the View defaults are what it had before.
        view.clipToOutline = false
        view.outlineProvider = ViewOutlineProvider.BACKGROUND
    }
}
