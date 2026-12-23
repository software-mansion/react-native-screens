package com.swmansion.rnscreens.react.views.safearea

import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.PositionInAncestor
import com.swmansion.rnscreens.core.common.safearea.overlapping

internal sealed interface SafeAreaGeometry {
    fun overlappingInterfaceInsets(): EdgeInsets

    fun overlappingSystemInsets(): EdgeInsets

    /**
     * The part of the nearest provider's interface insets that overlaps the view. The view provides
     * them to its descendants.
     */
    fun inheritedInterfaceInsets(): EdgeInsets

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

        override fun inheritedInterfaceInsets(): EdgeInsets = overlappingInterfaceInsets()
    }

    /**
     * Both kinds of insets come from the provider that the view names. The insets that the view
     * provides still come from the nearest provider.
     */
    data class Named(
        val providerInterfaceInsets: EdgeInsets,
        // As the provider dispatches them: measured from the edges of the window.
        val providerSystemInsets: EdgeInsets,
        val positionInProvider: PositionInAncestor?,
        val providerPositionInBoundary: PositionInAncestor?,
        val providerPositionInRoot: PositionInAncestor?,
        val nearestProviderInterfaceInsets: EdgeInsets,
        val positionInNearestProvider: PositionInAncestor?,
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

        override fun inheritedInterfaceInsets(): EdgeInsets =
            positionInNearestProvider?.let { nearestProviderInterfaceInsets.overlapping(it) }
                ?: nearestProviderInterfaceInsets
    }
}

private fun EdgeInsets.overlappingFromWindow(
    positionInRoot: PositionInAncestor?,
    positionInBoundary: PositionInAncestor?,
): EdgeInsets {
    val insetsFromWindow = positionInRoot?.let { overlapping(it) } ?: this
    positionInBoundary ?: return insetsFromWindow

    // The boundary can end outside the window. Then the insets are measured from its edges.
    return EdgeInsets.min(insetsFromWindow, overlapping(positionInBoundary))
}
