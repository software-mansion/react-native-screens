package com.swmansion.rnscreens.core.common.text

import android.content.Context
import androidx.annotation.AttrRes
import com.swmansion.rnscreens.core.utils.resolveColorAttr
import com.swmansion.rnscreens.core.utils.resolveStyleResAttr

/**
 * Default text styling of a single title/subtitle slot, resolved from the M3 type-scale
 * style behind [textAppearanceAttr] and the color behind [textColorAttr].
 */
internal class TextAppearanceDefaults(
    val color: Int,
    val font: FontDefaults,
) {
    companion object {
        fun resolve(
            context: Context,
            @AttrRes textAppearanceAttr: Int,
            @AttrRes textColorAttr: Int,
        ): TextAppearanceDefaults =
            TextAppearanceDefaults(
                resolveColorAttr(context, textColorAttr),
                FontDefaults.resolveFromStyle(context, resolveStyleResAttr(context, textAppearanceAttr)),
            )
    }
}
