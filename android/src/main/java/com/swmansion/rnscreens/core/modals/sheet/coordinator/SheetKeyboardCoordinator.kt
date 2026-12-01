package com.swmansion.rnscreens.core.modals.sheet.coordinator

import android.widget.FrameLayout
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsAnimationCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.doOnLayout
import kotlin.math.roundToInt

internal class SheetKeyboardCoordinator(
    private val bottomSheetView: FrameLayout,
    private val sheetTranslation: SheetTranslation,
) {
    /**
     * Whether the sheet should track the keyboard animation. Kept `false` while an enter / exit
     * transition owns `translationY`. Tracking the keyboard (`true`) should be allowed only when
     * the sheet is in PRESENTED state.
     */
    internal var isTrackingEnabled: Boolean = false
        set(value) {
            field = value
            if (value) {
                // The enter animator has left the sheet at its resting position.
                sheetTranslation.keyboardOffset = 0f
            }
        }

    private val insetsAnimationCallback = KeyboardInsetsAnimationCallback()

    internal fun setup() {
        // BottomSheetBehavior registers an internal `WindowInsetsAnimationCallback` on the
        // sheet view during its first `onLayoutChild`. That callback drives `translationY` to track
        // animated inset changes, what interferes with our slide-in custom animation.
        //
        // We manage insets ourselves by setting a fixed height for SheetContainer, so we can
        // clear the Material's callback to remove the conflict entirely.
        //
        // This method must run after the first layout pass.
        bottomSheetView.doOnLayout {
            ViewCompat.setWindowInsetsAnimationCallback(it, insetsAnimationCallback)
        }
    }

    internal fun destroy() {
        ViewCompat.setWindowInsetsAnimationCallback(bottomSheetView, null)
    }

    private inner class KeyboardInsetsAnimationCallback : WindowInsetsAnimationCompat.Callback(DISPATCH_MODE_STOP) {
        private var drawnTop = 0
        private var startKeyboardOffset = 0f

        // Decided once per keyboard animation, in `onPrepare`. Tracking can't be picked up mid-animation
        // because of no start position to translate from.
        private var isTracking = false

        private val isActive: Boolean
            get() = isTracking && isTrackingEnabled

        override fun onPrepare(animation: WindowInsetsAnimationCompat) {
            if (!animation.isKeyboardAnimation() || !isTrackingEnabled) {
                return
            }

            // Saving the position the sheet is drawn at before applying keyboard insets.
            drawnTop = bottomSheetView.top + bottomSheetView.translationY.roundToInt()
            isTracking = true
        }

        override fun onStart(
            animation: WindowInsetsAnimationCompat,
            bounds: WindowInsetsAnimationCompat.BoundsCompat,
        ): WindowInsetsAnimationCompat.BoundsCompat {
            if (!animation.isKeyboardAnimation() || !isActive) {
                return bounds
            }

            // The end sheet position is known - move the sheet and let the animation progress
            // bring it to the new position.
            // A content resize animation in progress keeps its own offset on top of this one.
            startKeyboardOffset = (drawnTop - bottomSheetView.top).toFloat() - sheetTranslation.contentResizeOffset
            sheetTranslation.keyboardOffset = startKeyboardOffset
            return bounds
        }

        override fun onProgress(
            insets: WindowInsetsCompat,
            runningAnimations: List<WindowInsetsAnimationCompat>,
        ): WindowInsetsCompat {
            if (!isActive) {
                return insets
            }

            val keyboardAnimation = runningAnimations.firstOrNull { it.isKeyboardAnimation() } ?: return insets
            sheetTranslation.keyboardOffset = startKeyboardOffset * (1f - keyboardAnimation.interpolatedFraction)
            return insets
        }

        override fun onEnd(animation: WindowInsetsAnimationCompat) {
            if (!animation.isKeyboardAnimation()) {
                return
            }

            if (isActive) {
                sheetTranslation.keyboardOffset = 0f
            }
            isTracking = false
        }

        private fun WindowInsetsAnimationCompat.isKeyboardAnimation(): Boolean = typeMask and WindowInsetsCompat.Type.ime() != 0
    }
}
