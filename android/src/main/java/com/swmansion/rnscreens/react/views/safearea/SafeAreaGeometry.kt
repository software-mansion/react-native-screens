package com.swmansion.rnscreens.react.views.safearea

import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.PositionInAncestor
import com.swmansion.rnscreens.core.common.safearea.overlapping

internal sealed interface SafeAreaGeometry {
    fun overlappingInterfaceInsets(): EdgeInsets

    fun overlappingSystemInsets(): EdgeInsets

    /**
     * The interface insets come from the nearest provider, the system insets from the dispatch
     * to the view.
     */
    data class Nearest(
        val providerInterfaceInsets: EdgeInsets,
        val windowSystemInsets: EdgeInsets,
        val positionInProvider: PositionInAncestor?,
        val positionInBoundary: PositionInAncestor?,
        val positionInRoot: PositionInAncestor?,
    ) : SafeAreaGeometry {
        override fun overlappingInterfaceInsets(): EdgeInsets =
            positionInProvider?.let { providerInterfaceInsets.overlapping(it) } ?: providerInterfaceInsets

        override fun overlappingSystemInsets(): EdgeInsets = windowSystemInsets.overlappingFromWindow(positionInRoot, positionInBoundary)
    }

    /**
     * Both kinds of insets come from the provider that the view names.
     */
    data class Named(
        val providerInterfaceInsets: EdgeInsets,
        // As the provider dispatches them: measured from the edges of the window.
        val providerSystemInsets: EdgeInsets,
        val positionInProvider: PositionInAncestor?,
        val providerPositionInBoundary: PositionInAncestor?,
        val providerPositionInRoot: PositionInAncestor?,
    ) : SafeAreaGeometry {
        override fun overlappingInterfaceInsets(): EdgeInsets =
            positionInProvider?.let { providerInterfaceInsets.overlapping(it) } ?: providerInterfaceInsets

        // As for the interface insets: the insets that overlap the provider, then the part of
        // them that overlaps the view.
        override fun overlappingSystemInsets(): EdgeInsets {
            val insetsOverlappingProvider =
                providerSystemInsets.overlappingFromWindow(providerPositionInRoot, providerPositionInBoundary)
            return positionInProvider?.let { insetsOverlappingProvider.overlapping(it) } ?: insetsOverlappingProvider
        }
    }
}

/**
 * The part of these insets that overlaps a view.
 *
 * @receiver insets measured from the edges of the window
 * @param positionInRoot the position of the view in the root view
 * @param positionInBoundary the position of the view in the nearest
 * [com.swmansion.rnscreens.core.common.safearea.WindowInsetsBoundary] above it, null when there
 * is none
 */
internal fun EdgeInsets.overlappingFromWindow(
    positionInRoot: PositionInAncestor?,
    positionInBoundary: PositionInAncestor?,
): EdgeInsets {
    val insetsFromWindow = positionInRoot?.let { overlapping(it) } ?: this
    positionInBoundary ?: return insetsFromWindow

    // The boundary can end outside the window. Then the insets are measured from its edges.
    return EdgeInsets.min(insetsFromWindow, overlapping(positionInBoundary))
}
