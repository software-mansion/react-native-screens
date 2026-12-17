package com.swmansion.rnscreens.legacy

import android.content.Context
import android.content.res.ColorStateList
import android.graphics.drawable.Drawable
import android.text.Spanned
import android.text.style.ImageSpan
import android.view.ContextThemeWrapper
import android.view.View
import android.widget.EditText
import android.widget.ImageView
import androidx.appcompat.R
import androidx.appcompat.content.res.AppCompatResources
import androidx.appcompat.widget.SearchView
import androidx.core.content.res.use

class SearchViewFormatter(
    var searchView: SearchView,
) {
    private var defaultTextColor: Int? = null
    private var defaultTintBackground: Drawable? = null

    // Hint icon tint resolved by the last `applyThemeDefaults`; null until the theme first changes.
    private var hintIconColors: ColorStateList? = null

    private val searchEditText
        get() = searchView.findViewById<View>(R.id.search_src_text) as? EditText
    private val searchTextPlate
        get() = searchView.findViewById<View>(R.id.search_plate)
    private val searchIcon
        get() = searchView.findViewById<ImageView>(R.id.search_button)
    private val searchCloseIcon
        get() = searchView.findViewById<ImageView>(R.id.search_close_btn)

    /**
     * Re-resolves the colors and drawables SearchView takes from the theme when it is made, for the
     * theme as it is now. Call it after a light/dark switch, then apply the explicit props again:
     * they win over what is set here.
     */
    fun applyThemeDefaults() {
        val context = searchView.context

        // Resolve the same style SearchView's constructor reads, and load its drawables through
        // AppCompatResources the way TintTypedArray does, so AppCompat tints them as it did then.
        // AppCompat caches the tint lists it applies per Context and keeps them across `uiMode`
        // changes (e.g. the query background's), so load through a new Context with the same theme.
        val drawableContext = ContextThemeWrapper(context, context.theme)
        context.obtainStyledAttributes(null, R.styleable.SearchView, R.attr.searchViewStyle, 0).use { attrs ->
            fun drawable(index: Int): Drawable? {
                val resId = attrs.getResourceId(index, 0)
                return if (resId != 0) AppCompatResources.getDrawable(drawableContext, resId) else attrs.getDrawable(index)
            }

            // The `headerIconColor` color filter is cleared too; the explicit props are applied after.
            drawable(R.styleable.SearchView_searchIcon)?.let { searchIcon.setImageDrawable(it) }
            drawable(R.styleable.SearchView_closeIcon)?.let { searchCloseIcon.setImageDrawable(it) }
            searchIcon.clearColorFilter()
            searchCloseIcon.clearColorFilter()
            drawable(R.styleable.SearchView_queryBackground)?.let { queryBackground ->
                searchTextPlate.background = queryBackground
                // `setTintColor(null)` restores this one, so it must follow the theme too.
                if (defaultTintBackground != null) {
                    defaultTintBackground = queryBackground
                }
            }
        }

        val (textColors, hintColors) = resolveQueryTextColors(context)
        textColors?.let {
            searchEditText?.setTextColor(it)
            // `setTextColor(null)` restores this one, so it must follow the theme too.
            if (defaultTextColor != null) {
                defaultTextColor = it.defaultColor
            }
        }
        hintColors?.let { searchEditText?.setHintTextColor(it) }

        // The hint icon is a private, final field of SearchView, reachable only through the span it
        // decorates the hint with, so it cannot be replaced like the icons above. AppCompat's default
        // one is a vector tinted with `?attr/colorControlNormal`, resolved once on inflation: re-tint
        // it in place instead.
        context.obtainStyledAttributes(intArrayOf(R.attr.colorControlNormal)).use { attrs ->
            hintIconColors = attrs.getColorStateList(0)
        }
        tintHintIcon()
    }

    /**
     * The query field is a SearchAutoComplete styled by `autoCompleteTextViewStyle`. Resolves its text
     * and hint colors the way TextView does: from the style chain (or the theme), else from the
     * text appearance the style points to.
     */
    private fun resolveQueryTextColors(context: Context): Pair<ColorStateList?, ColorStateList?> {
        val colorAttrs = intArrayOf(android.R.attr.textColor, android.R.attr.textColorHint)
        // The attributes must stay in ascending order.
        val styleAttrs = intArrayOf(android.R.attr.textAppearance, *colorAttrs)
        return context.obtainStyledAttributes(null, styleAttrs, R.attr.autoCompleteTextViewStyle, 0).use { attrs ->
            val textColors = attrs.getColorStateList(1)
            val hintColors = attrs.getColorStateList(2)
            val appearanceResId = attrs.getResourceId(0, 0)
            if ((textColors != null && hintColors != null) || appearanceResId == 0) {
                textColors to hintColors
            } else {
                context.obtainStyledAttributes(appearanceResId, colorAttrs).use { appearance ->
                    (textColors ?: appearance.getColorStateList(0)) to (hintColors ?: appearance.getColorStateList(1))
                }
            }
        }
    }

    private fun tintHintIcon() {
        val iconColors = hintIconColors ?: return
        val hint = searchEditText?.hint as? Spanned ?: return
        hint.getSpans(0, hint.length, ImageSpan::class.java).forEach { span ->
            // The drawable shares its state with other drawables loaded from the same resource.
            span.drawable.mutate().setTintList(iconColors)
        }
    }

    fun setTextColor(textColor: Int?) {
        val currentDefaultTextColor = defaultTextColor
        if (textColor != null) {
            if (defaultTextColor == null) {
                defaultTextColor = searchEditText?.textColors?.defaultColor
            }
            searchEditText?.setTextColor(textColor)
        } else if (currentDefaultTextColor != null) {
            searchEditText?.setTextColor(currentDefaultTextColor)
        }
    }

    fun setTintColor(tintColor: Int?) {
        val currentDefaultTintColor = defaultTintBackground
        if (tintColor != null) {
            if (defaultTintBackground == null) {
                defaultTintBackground = searchTextPlate.background
            }
            searchTextPlate.setBackgroundColor(tintColor)
        } else if (currentDefaultTintColor != null) {
            searchTextPlate.background = currentDefaultTintColor
        }
    }

    fun setHeaderIconColor(headerIconColor: Int?) {
        headerIconColor?.let {
            searchIcon.setColorFilter(it)
            searchCloseIcon.setColorFilter(it)
        }
    }

    fun setHintTextColor(hintTextColor: Int?) {
        hintTextColor?.let {
            searchEditText?.setHintTextColor(it)
        }
    }

    fun setPlaceholder(
        placeholder: String,
        shouldShowHintSearchIcon: Boolean,
    ) {
        if (shouldShowHintSearchIcon) {
            searchView.queryHint = placeholder
            // The hint may not have carried the icon when the theme last changed.
            tintHintIcon()
        } else {
            searchEditText?.hint = placeholder
        }
    }
}
