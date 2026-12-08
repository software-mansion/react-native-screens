package com.swmansion.rnscreens.core.common.safearea

/**
 * A view whose edges replace the edges of the window for its descendants: the window insets
 * they get are measured from the edges of this view.
 *
 * Such a view can end outside the window. Then the inset on that edge also covers the part
 * outside the window.
 */
internal interface WindowInsetsBoundary
