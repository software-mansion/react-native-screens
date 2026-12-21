package com.swmansion.rnscreens.core.containers.stack.animation.presets

import android.os.Build
import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.EasingName
import com.swmansion.rnscreens.core.containers.stack.animation.model.Length
import com.swmansion.rnscreens.core.containers.stack.animation.model.StackTransitionKind
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.AnimationTimeline
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.Track
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.TransitionTimeline

// Every value below is taken from AOSP's `core/res/res/anim/activity_{open,close}_{enter,exit}.xml`:
// the zoom from Android 10 to 12, the slide from Android 13 on.

private const val ZOOM_DURATION_MS = 400L

private const val ZOOM_OPEN_ENTER_SCALE = 0.85f
private const val ZOOM_OPEN_ENTER_FADE_START_MS = 50L
private const val ZOOM_OPEN_ENTER_FADE_DURATION_MS = 50L

// `activity_open_exit.xml` fades the screen to 0.4 over black. A black scrim of 0.6 looks the same and
// does not depend on what is behind the screen.
private const val ZOOM_OPEN_EXIT_SCALE = 1.05f
private const val ZOOM_OPEN_EXIT_DIM = 0.6f
private const val ZOOM_OPEN_EXIT_DIM_START_MS = 83L
private const val ZOOM_OPEN_EXIT_DIM_DURATION_MS = 167L

private const val ZOOM_CLOSE_ENTER_SCALE = 1.1f

private const val ZOOM_CLOSE_EXIT_SCALE = 0.9f
private const val ZOOM_CLOSE_EXIT_FADE_START_MS = 33L
private const val ZOOM_CLOSE_EXIT_FADE_DURATION_MS = 50L

private const val SLIDE_DURATION_MS = 450L
private const val SLIDE_FADE_DURATION_MS = 83L
private const val SLIDE_OPEN_FADE_START_MS = 50L
private const val SLIDE_CLOSE_FADE_START_MS = 35L

// Early builds of Android 14 still slide by 10 %; the API level does not tell them apart.
private val SLIDE_DISTANCE =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.UPSIDE_DOWN_CAKE) Length.Dp(96f) else Length.Percent(0.1f)

// AOSP's `fast_out_extra_slow_in`, see Interpolators.
private val EASING_MOVE = Easing.Named(EasingName.EMPHASIZED)
private val EASING_FADE = Easing.Named(EasingName.LINEAR)

/**
 * The system's activity transition. Below Android 10, where the system's own differs, it is the zoom of
 * Android 10.
 */
internal fun androidActivityPreset(): AnimationTimeline =
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) activitySlide() else activityZoom()

private fun activityZoom() =
    AnimationTimeline(
        push =
            TransitionTimeline.of(
                StackTransitionKind.PUSH,
                enter =
                    listOf(
                        opacityTrack(0f, 1f, ZOOM_OPEN_ENTER_FADE_DURATION_MS, EASING_FADE, startMs = ZOOM_OPEN_ENTER_FADE_START_MS),
                        zoom(from = ZOOM_OPEN_ENTER_SCALE, to = 1f),
                    ),
                exit =
                    listOf(
                        dimTrack(
                            0f,
                            ZOOM_OPEN_EXIT_DIM,
                            ZOOM_OPEN_EXIT_DIM_DURATION_MS,
                            EASING_FADE,
                            startMs = ZOOM_OPEN_EXIT_DIM_START_MS,
                        ),
                        zoom(from = 1f, to = ZOOM_OPEN_EXIT_SCALE),
                    ),
            ),
        pop =
            TransitionTimeline.of(
                StackTransitionKind.POP,
                enter = listOf(zoom(from = ZOOM_CLOSE_ENTER_SCALE, to = 1f)),
                exit =
                    listOf(
                        opacityTrack(1f, 0f, ZOOM_CLOSE_EXIT_FADE_DURATION_MS, EASING_FADE, startMs = ZOOM_CLOSE_EXIT_FADE_START_MS),
                        zoom(from = 1f, to = ZOOM_CLOSE_EXIT_SCALE),
                    ),
            ),
    )

private fun zoom(
    from: Float,
    to: Float,
) = scaleTrack(from, to, ZOOM_DURATION_MS, EASING_MOVE)

private fun activitySlide() =
    AnimationTimeline(
        push =
            TransitionTimeline.of(
                StackTransitionKind.PUSH,
                enter =
                    listOf(
                        opacityTrack(0f, 1f, SLIDE_FADE_DURATION_MS, EASING_FADE, startMs = SLIDE_OPEN_FADE_START_MS),
                        slide(Edge.END, isAppearing = true),
                        Track.EdgeExtension,
                    ),
                exit = listOf(slide(Edge.END, isAppearing = false), Track.EdgeExtension),
            ),
        pop =
            TransitionTimeline.of(
                StackTransitionKind.POP,
                enter = listOf(slide(Edge.START, isAppearing = true), Track.EdgeExtension),
                exit =
                    listOf(
                        opacityTrack(1f, 0f, SLIDE_FADE_DURATION_MS, EASING_FADE, startMs = SLIDE_CLOSE_FADE_START_MS),
                        slide(Edge.START, isAppearing = false),
                        Track.EdgeExtension,
                    ),
            ),
    )

private fun slide(
    edge: Edge,
    isAppearing: Boolean,
) = translationTrack(edge, SLIDE_DISTANCE, isAppearing, SLIDE_DURATION_MS, EASING_MOVE)
