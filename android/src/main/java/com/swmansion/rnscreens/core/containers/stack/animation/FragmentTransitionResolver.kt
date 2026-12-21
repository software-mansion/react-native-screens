package com.swmansion.rnscreens.core.containers.stack.animation

import com.swmansion.rnscreens.core.containers.stack.animation.engine.BackGesturePop
import com.swmansion.rnscreens.core.containers.stack.animation.engine.MotionVisibility
import com.swmansion.rnscreens.core.containers.stack.animation.engine.StackFragmentTransitionSlot
import com.swmansion.rnscreens.core.containers.stack.animation.model.Easing
import com.swmansion.rnscreens.core.containers.stack.animation.model.StackTransitionKind
import com.swmansion.rnscreens.core.containers.stack.animation.presets.defaultBackGestureEasingOf
import com.swmansion.rnscreens.core.containers.stack.animation.presets.transitionTimelineOf
import com.swmansion.rnscreens.core.containers.stack.animation.timeline.TransitionTimeline
import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment
import com.swmansion.rnscreens.core.utils.RNSLog

private const val TAG = "FragmentTransitionResolver"

/**
 * `null` without a context (the first screen, a stack torn down with its FragmentManager) or for
 * a fragment outside its role in it.
 */
internal fun resolveFragmentTransition(
    fragment: StackScreenFragment,
    slot: StackFragmentTransitionSlot,
    context: StackOperationContext?,
): MotionVisibility? {
    if (context == null) {
        return null
    }
    val expectedFragment = if (slot.isAppearing) context.incoming else context.outgoing
    if (fragment !== expectedFragment) {
        RNSLog.d(TAG, "Transition requested for $fragment in $slot outside its role in the executing operation")
        return null
    }
    val timeline = timelineOf(context)
    return MotionVisibility(
        timeline.motionOf(slot),
        slot.isAppearing,
        timeline.exitZOrder,
        popAnimationChoice = context.popAnimationChoice,
        backGesturePop = backGesturePopOf(context, slot),
    )
}

private fun TransitionTimeline.motionOf(slot: StackFragmentTransitionSlot) = if (slot.isAppearing) enter else exit

// AndroidX does not document this order: FragmentManager commits every pop it starts before it asks for the
// transitions, except one prepared for the system back.
private fun backGesturePopOf(
    context: StackOperationContext,
    slot: StackFragmentTransitionSlot,
): BackGesturePop? {
    val choice = context.popAnimationChoice ?: return null
    if (choice.isBackGestureAnimation != null) return null
    val item = context.outgoing.item
    val config = item.backGestureAnimation ?: item.animation
    val easing = item.backGestureEasing ?: defaultBackGestureEasingOf(config)
    // With neither a `backGestureAnimation` nor a curve, the gesture plays the pop of `animation` as it is and needs
    // no tracks of its own.
    if (item.backGestureAnimation == null && easing == Easing.LINEAR) return null
    val timeline = transitionTimelineOf(config, StackTransitionKind.POP)
    return BackGesturePop(timeline.motionOf(slot), easing, choice)
}

private fun timelineOf(context: StackOperationContext): TransitionTimeline =
    when (context.kind) {
        StackOperationKind.PUSH -> transitionTimelineOf(context.incoming.item.animation, StackTransitionKind.PUSH)
        StackOperationKind.POP -> transitionTimelineOf(context.outgoing.item.animation, StackTransitionKind.POP)
        StackOperationKind.REPLACE ->
            when (context.incoming.item.replaceAnimation) {
                StackTransitionKind.PUSH -> transitionTimelineOf(context.incoming.item.animation, StackTransitionKind.PUSH)
                StackTransitionKind.POP -> transitionTimelineOf(context.outgoing.item.animation, StackTransitionKind.POP)
            }
    }
