package com.swmansion.rnscreens.core.modals.sheet.coordinator

import android.widget.FrameLayout

internal class SheetTranslation(
    private val bottomSheetView: FrameLayout,
) {
    internal var keyboardOffset: Float = 0f
        set(value) {
            field = value
            applyOffsets()
        }

    internal var contentResizeOffset: Float = 0f
        set(value) {
            field = value
            applyOffsets()
        }

    private fun applyOffsets() {
        bottomSheetView.translationY = keyboardOffset + contentResizeOffset
    }
}
