package com.swmansion.rnscreens.core.containers.stack.screen

import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.PositionInAncestor
import com.swmansion.rnscreens.core.common.safearea.overlapping

internal data class ContentScrollViewGeometry(
    val interfaceInsets: EdgeInsets,
    val systemInsets: EdgeInsets,
    val positionInWrapper: PositionInAncestor,
    val positionInRoot: PositionInAncestor,
    val collapseHeight: Int,
) {
    // An inline app bar collapses before the scroll view reaches its end, and the scroll view moves
    // up by this height. Thus the bottom insets are calculated for that position.
    fun overlappingInsets(): EdgeInsets {
        val collapsedInterfaceInsets = interfaceInsets.copy(bottom = interfaceInsets.bottom - collapseHeight)
        val collapsedPositionInRoot = positionInRoot.copy(fromBottom = positionInRoot.fromBottom + collapseHeight)

        return EdgeInsets.max(
            collapsedInterfaceInsets.overlapping(positionInWrapper),
            systemInsets.overlapping(collapsedPositionInRoot),
        )
    }
}
