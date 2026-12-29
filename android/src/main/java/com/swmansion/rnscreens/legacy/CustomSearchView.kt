package com.swmansion.rnscreens.legacy

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.Configuration
import androidx.activity.OnBackPressedCallback
import androidx.appcompat.widget.SearchView
import androidx.fragment.app.Fragment

@SuppressLint("ViewConstructor") // Only we construct this view, it is never inflated.
class CustomSearchView(
    context: Context,
    fragment: Fragment,
) : SearchView(context) {
    /*
        CustomSearchView uses some variables from SearchView. They are listed below with links to documentation
        isIconified - https://developer.android.com/reference/android/widget/SearchView#setIconified(boolean)
        maxWidth - https://developer.android.com/reference/android/widget/SearchView#setMaxWidth(int)
        setOnSearchClickListener - https://developer.android.com/reference/android/widget/SearchView#setOnSearchClickListener(android.view.View.OnClickListener)
        setOnCloseListener - https://developer.android.com/reference/android/widget/SearchView#setOnCloseListener(android.widget.SearchView.OnCloseListener)
     */
    private var onCloseListener: OnCloseListener? = null
    private var onSearchClickedListener: OnClickListener? = null

    private var onBackPressedCallback: OnBackPressedCallback =
        object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                isIconified = true
            }
        }

    private val backPressOverrider = FragmentBackPressOverrider(fragment, onBackPressedCallback)

    // The Activity handles `uiMode` changes itself, so a light/dark switch recreates neither it nor
    // this view, and the colors SearchView took from the theme when it was made would stay. Track the
    // night mode they were resolved for, so the owner can re-resolve them after a switch.
    private var resolvedUiNightMode = currentUiNightMode()

    /**
     * Called from [checkUiNightMode] when the night mode differs from the one this view's theme
     * colors were resolved for.
     */
    var onUiNightModeChange: (() -> Unit)? = null

    var overrideBackAction: Boolean
        set(value) {
            backPressOverrider.overrideBackAction = value
        }
        get() = backPressOverrider.overrideBackAction

    fun focus() {
        isIconified = false
        requestFocusFromTouch()
    }

    fun clearText() = setQuery("", false)

    fun setText(text: String) = setQuery(text, false)

    fun cancelSearch() {
        clearText()
        setIconified(true)
    }

    override fun setOnCloseListener(listener: OnCloseListener?) {
        onCloseListener = listener
    }

    override fun setOnSearchClickListener(listener: OnClickListener?) {
        onSearchClickedListener = listener
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()
        if (!isIconified) {
            backPressOverrider.maybeAddBackCallback()
        }
        // A view detached during the switch (e.g. on a covered screen) catches up here.
        checkUiNightMode()
    }

    private fun currentUiNightMode() = context.resources.configuration.uiMode and Configuration.UI_MODE_NIGHT_MASK

    /**
     * Calls [onUiNightModeChange] if the night mode changed since this view's theme colors were
     * resolved. The owning fragment calls it from `onConfigurationChanged`: that reaches it on a
     * system switch and on `AppCompatDelegate.setDefaultNightMode` (`Appearance.setColorScheme`)
     * alike, while the latter never dispatches the change to views.
     */
    fun checkUiNightMode() {
        val uiNightMode = currentUiNightMode()
        if (uiNightMode == resolvedUiNightMode) {
            return
        }
        resolvedUiNightMode = uiNightMode
        onUiNightModeChange?.invoke()
    }

    override fun onDetachedFromWindow() {
        super.onDetachedFromWindow()
        backPressOverrider.removeBackCallbackIfAdded()
    }

    init {
        super.setOnSearchClickListener { v ->
            onSearchClickedListener?.onClick(v)
            backPressOverrider.maybeAddBackCallback()
        }

        super.setOnCloseListener {
            val result = onCloseListener?.onClose() ?: false
            backPressOverrider.removeBackCallbackIfAdded()
            result
        }

        maxWidth = Integer.MAX_VALUE
    }
}
