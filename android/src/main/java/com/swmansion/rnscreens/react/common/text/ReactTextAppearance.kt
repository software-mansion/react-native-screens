package com.swmansion.rnscreens.react.common.text

import android.graphics.Typeface
import com.swmansion.rnscreens.core.common.text.FontResolver
import com.swmansion.rnscreens.core.common.text.TextAppearance
import kotlin.properties.Delegates
import kotlin.properties.ReadWriteProperty

/**
 * [TextAppearance] driven by React props. Font family, weight and style are kept as the raw
 * React values and turned into a [Typeface] by [fontResolver]. [onChanged] is invoked whenever a
 * property actually changes value.
 */
internal class ReactTextAppearance(
    private val fontResolver: FontResolver,
    onChanged: () -> Unit,
) : TextAppearance {
    override var color: Int? by changeNotifying(onChanged)
    override var fontSize: Float? by changeNotifying(onChanged)
    internal var fontFamily: String? by changeNotifying(onChanged)
    internal var fontWeight: String? by changeNotifying(onChanged)
    internal var fontStyle: String? by changeNotifying(onChanged)

    override fun resolveTypeface(base: Typeface): Typeface =
        fontResolver.resolveTypeface(
            base,
            fontFamily,
            parseFontWeightOrNull(fontWeight),
            parseFontItalicOrNull(fontStyle),
        )
}

private fun <T> changeNotifying(onChanged: () -> Unit): ReadWriteProperty<Any?, T?> =
    Delegates.observable(null) { _, old, new -> if (old != new) onChanged() }
