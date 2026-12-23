package com.swmansion.rnscreens.legacy.stack.views

import android.view.View
import com.swmansion.rnscreens.legacy.ScreenStack
import java.util.Collections

internal abstract class ChildrenDrawingOrderStrategyBase(
    var enabled: Boolean = false,
) : ChildrenDrawingOrderStrategy {
    override fun enable() {
        enabled = true
    }

    override fun disable() {
        enabled = false
    }

    override fun isEnabled() = enabled
}

internal class ReverseFromIndex(
    val startIndex: Int,
) : ChildrenDrawingOrderStrategyBase() {
    override fun apply(drawingOperations: MutableList<ScreenStack.DrawingOp>) {
        if (!isEnabled()) {
            return
        }

        var currentLeftIndex = startIndex
        var currentRightIndex = drawingOperations.lastIndex

        while (currentLeftIndex < currentRightIndex) {
            Collections.swap(drawingOperations, currentLeftIndex, currentRightIndex)
            currentLeftIndex += 1
            currentRightIndex -= 1
        }
    }
}

internal class ReverseOrder : ChildrenDrawingOrderStrategyBase() {
    override fun apply(drawingOperations: MutableList<ScreenStack.DrawingOp>) {
        if (!isEnabled()) {
            return
        }

        drawingOperations.reverse()
    }
}

/**
 * Draws the disappearing children below all other children. The order of the other children
 * does not change.
 *
 * `ViewGroup` draws the disappearing children (removed views with a running animation) after all
 * other children, in the reverse order of their removal. This strategy moves them to the start
 * of the list and draws them in the order of their removal.
 */
internal class DrawDisappearingFirst(
    private val disappearingChildren: List<View>,
) : ChildrenDrawingOrderStrategyBase() {
    override fun apply(drawingOperations: MutableList<ScreenStack.DrawingOp>) {
        if (!isEnabled()) {
            return
        }

        val disappearingCount = drawingOperations.takeLastWhile { it.child in disappearingChildren }.size
        if (disappearingCount == 0) {
            return
        }

        drawingOperations.reverse()
        drawingOperations.subList(disappearingCount, drawingOperations.size).reverse()
    }
}
