// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1
package com.swmansion.rnscreens.core.common.safearea

import androidx.core.graphics.Insets
import androidx.core.view.WindowInsetsCompat
import kotlin.math.max
import kotlin.math.min

data class EdgeInsets(
    val left: Float,
    val top: Float,
    val right: Float,
    val bottom: Float,
) {
    companion object {
        val ZERO: EdgeInsets = EdgeInsets(0.0f, 0.0f, 0.0f, 0.0f)

        fun fromInsets(insets: Insets) =
            EdgeInsets(
                insets.left.toFloat(),
                insets.top.toFloat(),
                insets.right.toFloat(),
                insets.bottom.toFloat(),
            )

        fun fromSystemBarsAndDisplayCutout(insets: WindowInsetsCompat) =
            fromInsets(
                insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()),
            )

        fun max(
            i1: EdgeInsets,
            i2: EdgeInsets,
        ) = EdgeInsets(
            max(i1.left, i2.left),
            max(i1.top, i2.top),
            max(i1.right, i2.right),
            max(i1.bottom, i2.bottom),
        )

        fun min(
            i1: EdgeInsets,
            i2: EdgeInsets,
        ) = EdgeInsets(
            min(i1.left, i2.left),
            min(i1.top, i2.top),
            min(i1.right, i2.right),
            min(i1.bottom, i2.bottom),
        )
    }
}
