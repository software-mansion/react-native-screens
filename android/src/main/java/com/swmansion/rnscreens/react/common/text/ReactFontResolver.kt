package com.swmansion.rnscreens.react.common.text

import android.content.res.AssetManager
import android.graphics.Typeface
import android.os.Build
import com.facebook.react.common.ReactConstants
import com.facebook.react.common.assets.ReactFontManager
import com.facebook.react.common.assets.ReactFontManager.TypefaceStyle
import com.facebook.react.views.text.ReactTypefaceUtils
import com.swmansion.rnscreens.core.common.text.FontResolver

/**
 * Resolves fonts like React Native resolves `Text` fonts, including custom fonts registered with
 * [ReactFontManager].
 */
internal class ReactFontResolver(
    private val assets: AssetManager,
) : FontResolver {
    override fun resolveTypeface(
        base: Typeface,
        family: String?,
        weight: Int?,
        isItalic: Boolean?,
    ): Typeface {
        if (family == null && weight == null && isItalic == null) {
            return base
        }

        // Below API 28 a typeface can only be made bold relative to its own weight, so on a
        // weighted base such as sans-serif-medium an explicit regular weight is ignored and bold
        // overshoots. An explicit weight goes on the default family there, as in React Native's Text.
        val weightBase =
            if (weight != null && Build.VERSION.SDK_INT < Build.VERSION_CODES.P) Typeface.DEFAULT else base

        // ReactFontManager.TypefaceStyle turns an unset weight into 400 and an unset style into
        // upright instead of deriving them from the base, which would drop the base's styling.
        // Resolve both up front so it never receives UNSET.
        return ReactTypefaceUtils.applyStyles(
            weightBase,
            isItalic?.let { if (it) Typeface.ITALIC else Typeface.NORMAL } ?: base.resolveStyle(),
            weight ?: base.resolveWeight(),
            family,
            assets,
        )
    }
}

/** React's `fontWeight` as a numeric weight; `null` when unset or not a value React accepts. */
internal fun parseFontWeightOrNull(fontWeight: String?): Int? =
    ReactTypefaceUtils.parseFontWeight(fontWeight).takeIf { it != ReactConstants.UNSET }

/** React's `fontStyle` as an italic flag; `null` when unset or not a value React accepts. */
internal fun parseFontItalicOrNull(fontStyle: String?): Boolean? =
    ReactTypefaceUtils.parseFontStyle(fontStyle).takeIf { it != ReactConstants.UNSET }?.let { it == Typeface.ITALIC }

/**
 * Numeric weight of this typeface. [Typeface.getWeight] requires API 28; below it only bold
 * can be told apart from regular.
 */
private fun Typeface.resolveWeight(): Int =
    when {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.P -> weight
        isBold -> TypefaceStyle.BOLD
        else -> TypefaceStyle.NORMAL
    }

private fun Typeface.resolveStyle(): Int = if (isItalic) Typeface.ITALIC else Typeface.NORMAL
