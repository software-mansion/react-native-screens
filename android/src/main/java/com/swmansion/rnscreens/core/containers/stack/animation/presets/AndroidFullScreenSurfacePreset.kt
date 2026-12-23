package com.swmansion.rnscreens.core.containers.stack.animation.presets

import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.EasingName
import com.swmansion.rnscreens.core.containers.stack.animation.model.StackTransitionKind
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.AnimationTimeline
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.TransitionTimeline

// The scales, the fade threshold and the back gesture's easing are the "Full screen surfaces" values of
// https://developer.android.com/design/ui/mobile/guides/patterns/predictive-back.
private const val SCALE_SMALL = 0.9f
private const val SCALE_LARGE = 1.1f
private const val FADE_THRESHOLD = 0.35f
internal val FULL_SCREEN_SURFACE_BACK_GESTURE_EASING: Easing = Easing.Bezier(0.1f, 0.1f, 0f, 1f)

// The guide has no duration. These are the defaults of Material's `MaterialSharedAxis`.
private const val DURATION_MS = 450L
private val EASING = Easing.Named(EasingName.EMPHASIZED)

/**
 * The guide describes only the pop; the push mirrors it, like the Z axis of Material's shared axis.
 */
internal fun androidFullScreenSurfacePreset(): AnimationTimeline =
    AnimationTimeline(
        push =
            TransitionTimeline.of(
                StackTransitionKind.PUSH,
                enter = listOf(fadeIn(), scale(from = SCALE_SMALL, to = 1f)),
                exit = listOf(fadeOut(), scale(from = 1f, to = SCALE_LARGE)),
            ),
        pop =
            TransitionTimeline.of(
                StackTransitionKind.POP,
                enter = listOf(fadeIn(), scale(from = SCALE_LARGE, to = 1f)),
                exit = listOf(fadeOut(), scale(from = 1f, to = SCALE_SMALL)),
            ),
    )

// Both fades cross 0 at FADE_THRESHOLD of the eased progress, and `propertySetter` clamps the opacity below 0, so
// the screens are never visible together, whatever the easing.
private fun fadeOut() = opacityTrack(1f, 1f - 1f / FADE_THRESHOLD, DURATION_MS, EASING)

private fun fadeIn() = opacityTrack(-FADE_THRESHOLD / (1f - FADE_THRESHOLD), 1f, DURATION_MS, EASING)

private fun scale(
    from: Float,
    to: Float,
) = scaleTrack(from, to, DURATION_MS, EASING)
