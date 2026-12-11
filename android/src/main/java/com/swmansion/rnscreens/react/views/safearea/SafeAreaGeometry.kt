package com.swmansion.rnscreens.react.views.safearea

import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.PositionInAncestor
import com.swmansion.rnscreens.core.common.safearea.overlapping

internal data class SafeAreaGeometry(
    val providerInterfaceInsets: EdgeInsets,
    val windowSystemInsets: EdgeInsets,
    val positionInProvider: PositionInAncestor?,
    val positionInBoundary: PositionInAncestor?,
    val positionInRoot: PositionInAncestor?,
) {
    fun overlappingInterfaceInsets(): EdgeInsets =
        positionInProvider?.let { providerInterfaceInsets.overlapping(it) } ?: providerInterfaceInsets

    fun overlappingSystemInsets(): EdgeInsets {
        val insetsFromWindow =
            positionInRoot?.let { windowSystemInsets.overlapping(it) } ?: windowSystemInsets
        val positionInBoundary = positionInBoundary ?: return insetsFromWindow

        // The boundary can end outside the window. Then the insets are measured from its edges.
        return EdgeInsets.min(insetsFromWindow, windowSystemInsets.overlapping(positionInBoundary))
    }
}
