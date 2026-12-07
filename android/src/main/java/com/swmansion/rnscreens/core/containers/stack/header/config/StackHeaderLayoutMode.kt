package com.swmansion.rnscreens.core.containers.stack.header.config

internal enum class StackHeaderLayoutMode {
    INLINE,
    OVERLAY,
    ;

    fun isInline(): Boolean = this == INLINE

    fun isOverlay(): Boolean = this == OVERLAY
}
