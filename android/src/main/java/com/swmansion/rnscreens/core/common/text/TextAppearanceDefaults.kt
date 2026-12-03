package com.swmansion.rnscreens.core.common.text

import android.content.Context
import android.graphics.Typeface
import androidx.annotation.AttrRes
import androidx.annotation.StyleRes
import com.swmansion.rnscreens.core.utils.resolveColorAttr
import com.swmansion.rnscreens.core.utils.resolveStyleResAttr

/**
 * Default text styling of a single text slot (e.g. a header title or a tab label), resolved from
 * the M3 type-scale style the slot's widget applies.
 *
 * Resolved from the style rather than read back from the widget: Material resolves a slot's
 * default typeface asynchronously, so until that lands the widget reports [Typeface.DEFAULT].
 */
internal class TextAppearanceDefaults(
    val color: Int,
    val textSizePx: Float,
    val typeface: Typeface,
) {
    companion object {
        /** Resolves the style behind [textAppearanceAttr] and the color behind [textColorAttr]. */
        fun resolve(
            context: Context,
            @AttrRes textAppearanceAttr: Int,
            @AttrRes textColorAttr: Int,
        ): TextAppearanceDefaults =
            resolveFromStyle(
                context,
                resolveStyleResAttr(context, textAppearanceAttr),
                resolveColorAttr(context, textColorAttr),
            )

        /** [color] is the slot's default color; the M3 type-scale styles declare none themselves. */
        fun resolveFromStyle(
            context: Context,
            @StyleRes textAppearanceRes: Int,
            color: Int,
        ): TextAppearanceDefaults {
            val attrs = context.obtainStyledAttributes(textAppearanceRes, APPEARANCE_ATTRS)
            try {
                val textSizePx = attrs.getDimension(IDX_TEXT_SIZE, 0f)
                require(textSizePx > 0f) { "[RNScreens] Text appearance defines no text size." }

                // android:fontFamily is either a font resource (@font/…, resolvable only
                // asynchronously) or a family name. The M3 type scale always declares a family
                // name (@string/m3_ref_typeface_* — "sans-serif" / "sans-serif-medium"),
                // so we can unconditionally take the synchronous path (Material's own fallback and
                // AppCompatTextHelper do the same).
                val textStyle = attrs.getInt(IDX_TEXT_STYLE, Typeface.NORMAL)
                val typeface =
                    attrs.getString(IDX_FONT_FAMILY)?.let { Typeface.create(it, textStyle) }
                        ?: Typeface.defaultFromStyle(textStyle)

                return TextAppearanceDefaults(color, textSizePx, typeface)
            } finally {
                attrs.recycle()
            }
        }

        // Framework attr ids are compile-time constants; the array must stay sorted
        // ascending (obtainStyledAttributes requirement).
        private val APPEARANCE_ATTRS =
            intArrayOf(
                android.R.attr.textSize,
                android.R.attr.textStyle,
                android.R.attr.fontFamily,
            )
        private const val IDX_TEXT_SIZE = 0
        private const val IDX_TEXT_STYLE = 1
        private const val IDX_FONT_FAMILY = 2
    }
}
