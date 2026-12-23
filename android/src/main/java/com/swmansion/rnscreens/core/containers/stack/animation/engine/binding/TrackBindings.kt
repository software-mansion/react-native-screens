package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.os.Build
import android.view.View
import android.view.ViewGroup
import com.swmansion.rnscreens.core.containers.stack.animation.engine.CornerRadii
import com.swmansion.rnscreens.core.containers.stack.animation.engine.LayoutMetrics
import com.swmansion.rnscreens.core.containers.stack.animation.model.CornerRadius
import com.swmansion.rnscreens.core.containers.stack.animation.model.Length
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Axis
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Track
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.ViewProperty

internal fun bindTrack(
    track: Track,
    view: View,
    container: View,
    metrics: LayoutMetrics,
): TrackBinding =
    when (track) {
        is Track.Translate ->
            ViewPropertyBinding(
                view,
                set = translationSetter(track.axis),
                keyframes = ResolvedKeyframes.of(track.keyframes, view.context) { metrics.toPx(it, track.axis) },
                restValue = metrics.toPx(Length.ZERO, track.axis),
            )
        is Track.Property ->
            ViewPropertyBinding(
                view,
                set = propertySetter(track.property),
                keyframes = ResolvedKeyframes.of(track.keyframes, view.context) { it },
                restValue = track.property.restValue,
            )
        is Track.Dim ->
            ScrimBinding(
                host = checkNotNull(view as? ViewGroup) { "[RNScreens] A dimmed screen root must be a ViewGroup" },
                color = track.color,
                keyframes = ResolvedKeyframes.of(track.keyframes, view.context) { it },
            )
        is Track.CornerRadius ->
            CornerRadiusBinding(view, cornerRadii(track.to, container, metrics.density))
        Track.EdgeExtension ->
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                EdgeExtensionBinding(view, container)
            } else {
                error("[RNScreens] Edges can be extended only on API 33+")
            }
    }

private fun cornerRadii(
    radius: CornerRadius,
    container: View,
    density: Float,
): CornerRadii =
    when (radius) {
        is CornerRadius.Dp -> CornerRadii.uniform(radius.value * density)
        CornerRadius.System -> CornerRadii.system(container)
    }

private fun translationSetter(axis: Axis): View.(Float) -> Unit =
    when (axis) {
        Axis.X, Axis.LOGICAL_X -> View::setTranslationX
        Axis.Y -> View::setTranslationY
    }

private fun propertySetter(property: ViewProperty): View.(Float) -> Unit =
    when (property) {
        // An easing can leave 0..1 and a preset can fade over a part of its track; `setAlpha` takes only 0..1.
        ViewProperty.OPACITY -> { value -> alpha = value.coerceIn(0f, 1f) }
        ViewProperty.SCALE -> { value ->
            scaleX = value
            scaleY = value
        }
        ViewProperty.SCALE_X -> View::setScaleX
        ViewProperty.SCALE_Y -> View::setScaleY
        ViewProperty.ROTATE -> View::setRotation
    }
