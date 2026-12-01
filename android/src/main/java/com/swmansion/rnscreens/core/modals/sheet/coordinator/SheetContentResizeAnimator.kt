package com.swmansion.rnscreens.core.modals.sheet.coordinator

import android.animation.Animator
import android.animation.AnimatorListenerAdapter
import android.animation.ValueAnimator
import android.view.View
import android.widget.FrameLayout
import com.google.android.material.bottomsheet.BottomSheetBehavior

/**
 * Animates the height changes of a `fitToContents` sheet that follow its content.
 *
 * The sheet's layout has either the old or the new height and the animation only translates it:
 * - a growing sheet gets the new height right away, starts translated down by the height difference, so that it
 *   stays drawn where it was, and slides up to its resting position,
 * - a shrinking sheet keeps the old height, slides down by the height difference and gets the new height only
 *   after the part that is no longer needed has left the window. Laying it out first would leave a gap below
 *   the sheet for the time of the animation.
 */
internal class SheetContentResizeAnimator(
    private val bottomSheetView: FrameLayout,
    private val sheetTranslation: SheetTranslation,
) {
    internal var isAnimationEnabled: Boolean = true

    internal var isAnimationSuppressed: Boolean = true
        set(value) {
            field = value
            if (value) {
                cancelAnimations()
            } else {
                // The enter animator has left the sheet at its resting position.
                sheetTranslation.contentResizeOffset = 0f
            }
        }

    private var growTranslationAnimator: ValueAnimator? = null
    private var shrinkTranslationAnimator: ValueAnimator? = null

    private val bottomSheetCallback =
        object : BottomSheetBehavior.BottomSheetCallback() {
            override fun onStateChanged(
                bottomSheet: View,
                newState: Int,
            ) {
                if (newState == BottomSheetBehavior.STATE_EXPANDED) {
                    growTranslationAnimator?.resume()
                    shrinkTranslationAnimator?.resume()
                } else {
                    growTranslationAnimator?.pause()
                    shrinkTranslationAnimator?.pause()
                }
            }

            override fun onSlide(
                bottomSheet: View,
                slideOffset: Float,
            ) = Unit
        }

    init {
        BottomSheetBehavior.from(bottomSheetView).addBottomSheetCallback(bottomSheetCallback)
    }

    // A `fitToContents` sheet rests only in the expanded state. In any other one it is dragged, settling or hidden,
    // and the translations below do not apply.
    private val isSheetExpanded: Boolean
        get() = BottomSheetBehavior.from(bottomSheetView).state == BottomSheetBehavior.STATE_EXPANDED

    /**
     * Changes the height of the sheet by [sheetHeightChange]. [applyNewSheetHeight] gives the sheet its new height.
     */
    internal fun resizeSheet(
        sheetHeightChange: Int,
        applyNewSheetHeight: () -> Unit,
    ) {
        if (!isAnimationEnabled || isAnimationSuppressed || !isSheetExpanded) {
            resizeWithoutAnimation(applyNewSheetHeight)
            return
        }

        if (sheetHeightChange > 0) {
            resizeThenTranslate(sheetHeightChange, applyNewSheetHeight)
        } else {
            translateThenResize(-sheetHeightChange, applyNewSheetHeight)
        }
    }

    internal fun destroy() {
        BottomSheetBehavior.from(bottomSheetView).removeBottomSheetCallback(bottomSheetCallback)
        cancelAnimations()
    }

    private fun resizeWithoutAnimation(applyNewSheetHeight: () -> Unit) {
        growTranslationAnimator?.end()
        shrinkTranslationAnimator?.end()
        applyNewSheetHeight()
    }

    // Growing: the sheet gets the new height first, stays drawn where it was and slides up to its place.
    private fun resizeThenTranslate(
        sheetHeightDifference: Int,
        applyNewSheetHeight: () -> Unit,
    ) {
        cancelAnimations()
        applyNewSheetHeight()
        sheetTranslation.contentResizeOffset += sheetHeightDifference
        growTranslationAnimator =
            animateOffsetTo(0f) {
                growTranslationAnimator = null
            }
    }

    // Shrinking: the sheet slides down first and gets the new height once the part it loses has left the window.
    private fun translateThenResize(
        sheetHeightDifference: Int,
        applyNewSheetHeight: () -> Unit,
    ) {
        cancelAnimations()
        shrinkTranslationAnimator =
            animateOffsetTo(sheetHeightDifference.toFloat()) {
                shrinkTranslationAnimator = null
                applyNewSheetHeight()
                sheetTranslation.contentResizeOffset = 0f
            }
    }

    // Starts from the current offset, so interrupting a running animation is a plain retarget.
    private fun animateOffsetTo(
        targetOffset: Float,
        onEnd: () -> Unit,
    ): ValueAnimator? {
        if (sheetTranslation.contentResizeOffset == targetOffset) {
            onEnd()
            return null
        }

        return ValueAnimator.ofFloat(sheetTranslation.contentResizeOffset, targetOffset).apply {
            duration = ANIMATION_DURATION
            addUpdateListener { sheetTranslation.contentResizeOffset = it.animatedValue as Float }
            addListener(
                object : AnimatorListenerAdapter() {
                    override fun onAnimationEnd(animation: Animator) = onEnd()
                },
            )
            start()
        }
    }

    private fun cancelAnimations() {
        growTranslationAnimator?.cancelWithoutEnd()
        growTranslationAnimator = null
        shrinkTranslationAnimator?.cancelWithoutEnd()
        shrinkTranslationAnimator = null
    }

    private fun ValueAnimator.cancelWithoutEnd() {
        removeAllListeners()
        cancel()
    }

    companion object {
        // TODO: @t0maboro - the same as the enter / exit animations, see `SheetAnimatorFactory`, consider exposing as a prop.
        private const val ANIMATION_DURATION = 250L
    }
}
