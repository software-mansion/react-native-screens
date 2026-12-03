package com.swmansion.rnscreens.core.common.text

import android.graphics.Typeface

/**
 * Applies font overrides on top of a base typeface the way the host resolves its own text (e.g.
 * custom fonts registered with the host). A `null` override keeps the base's value; [base] is
 * returned unchanged when nothing is overridden. Same contract as [TextAppearance.resolveTypeface],
 * for callers that hold the overrides as plain values rather than as a [TextAppearance].
 */
internal interface FontResolver {
    fun resolveTypeface(
        base: Typeface,
        family: String?,
        weight: Int?,
        isItalic: Boolean?,
    ): Typeface
}
