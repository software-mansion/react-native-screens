package com.swmansion.rnscreens.legacy

import android.annotation.SuppressLint
import android.content.Context
import android.os.Build
import android.view.Choreographer
import android.view.WindowInsets
import android.view.WindowManager
import androidx.appcompat.widget.Toolbar
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.modules.core.ReactChoreographer
import com.facebook.react.uimanager.ThemedReactContext
import com.swmansion.rnscreens.legacy.utils.InsetsCompat
import com.swmansion.rnscreens.legacy.utils.getDecorViewTopInset
import com.swmansion.rnscreens.legacy.utils.resolveInsetsOrZero
import kotlin.math.max

/**
 * Main toolbar class representing the native header.
 *
 * This class is used to store config closer to search bar.
 * It also handles inset/padding related logic in coordination with header config.
 */
@SuppressLint("ViewConstructor") // Only we construct this view, it is never inflated.
open class CustomToolbar(
    context: Context,
    val config: ScreenStackHeaderConfig,
) : Toolbar(context) {
    // Due to edge-to-edge enforcement starting from Android SDK 35, isTopInsetEnabled prop has been
    // removed. Previously, shouldAvoidDisplayCutout, shouldApplyTopInset would directly return the
    // value of isTopInsetEnabled. Now, the values of shouldAvoidDisplayCutout, shouldApplyTopInse
    // are hard-coded to true (which was the value used previously for isTopInsetEnabled when
    // edge-to-edge was enabled: https://github.com/software-mansion/react-native-screens/pull/2464/files#diff-bd1164595b04f44490738b8183f84a625c0e7552a4ae70bfefcdf3bca4d37fc7R34).
    private val shouldAvoidDisplayCutout = true

    private val shouldApplyTopInset = true

    private var lastInsets = InsetsCompat.NONE

    private var isForceShadowStateUpdateOnLayoutRequested = false

    private var isLayoutEnqueued = false

    private var insetsAppliedFromListener = false

    init {
        // Ensure ActionMenuView is initialized as soon as the Toolbar is created.
        //
        // Android measures Toolbar height based on the tallest child view.
        // During the first measurement:
        // 1. The Toolbar is created but not yet added to the action bar via `activity.setSupportActionBar(toolbar)`
        //    (typically called in `onUpdate` method from `ScreenStackHeaderConfig`).
        // 2. At this moment, the title view may exist, but ActionMenuView (which may be taller) hasn't been added yet.
        // 3. This causes the initial height calculation to be based on the title view, potentially too small.
        // 4. When ActionMenuView is eventually attached, the Toolbar might need to re-layout due to the size change.
        //
        // By referencing the menu here, we trigger `ensureMenu`, which creates and attaches ActionMenuView early.
        // This guarantees that all size-dependent children are present during the first layout pass,
        // resulting in correct height determination from the beginning.
        menu
    }

    private val layoutCallback: Choreographer.FrameCallback =
        object : Choreographer.FrameCallback {
            override fun doFrame(frameTimeNanos: Long) {
                isLayoutEnqueued = false
                // The following measure specs are selected to work only with Android APIs <= 29.
                // See https://github.com/software-mansion/react-native-screens/pull/2439
                measure(
                    MeasureSpec.makeMeasureSpec(width, MeasureSpec.AT_MOST),
                    MeasureSpec.makeMeasureSpec(height, MeasureSpec.AT_MOST),
                )
                layout(left, top, right, bottom)
            }
        }

    override fun requestLayout() {
        super.requestLayout()

        val softInputMode =
            (context as ThemedReactContext)
                .currentActivity
                ?.window
                ?.attributes
                ?.softInputMode
        if (Build.VERSION.SDK_INT <= Build.VERSION_CODES.Q && softInputMode == WindowManager.LayoutParams.SOFT_INPUT_ADJUST_PAN) {
            // Below Android API 29, layout is not being requested when subviews are being added to the layout,
            // leading to having their subviews in position 0,0 of the toolbar (as Android don't calculate
            // the position of each subview, even if Yoga has correctly set their width and height).
            // This is mostly the issue, when windowSoftInputMode is set to adjustPan in AndroidManifest.
            // Thus, we're manually calling the layout **after** the current layout.
            @Suppress("SENSELESS_COMPARISON") // mLayoutCallback can be null here since this method can be called in init
            if (!isLayoutEnqueued && layoutCallback != null) {
                isLayoutEnqueued = true
                // we use NATIVE_ANIMATED_MODULE choreographer queue because it allows us to catch the current
                // looper loop instead of enqueueing the update in the next loop causing a one frame delay.
                ReactChoreographer
                    .getInstance()
                    .postFrameCallback(
                        ReactChoreographer.CallbackType.NATIVE_ANIMATED_MODULE,
                        layoutCallback,
                    )
            }
        }
    }

    override fun onAttachedToWindow() {
        super.onAttachedToWindow()

        applyDecorViewTopInsetIfNeeded()
    }

    override fun onDetachedFromWindow() {
        super.onDetachedFromWindow()

        resetInsetsState()
        clearPaddingIfNeeded()
    }

    private fun applyDecorViewTopInsetIfNeeded() {
        if (config.legacyTopInsetBehavior || !config.consumeTopInset || insetsAppliedFromListener) return

        val activity = (context as? ThemedReactContext)?.currentActivity ?: return
        val decorView = activity.window.decorView
        val topInset = getDecorViewTopInset(decorView)

        if (topInset > 0) {
            applyExactPadding(paddingLeft, topInset, paddingRight, paddingBottom)
        }
    }

    override fun onApplyWindowInsets(insets: WindowInsets?): WindowInsets? {
        insetsAppliedFromListener = true

        val unhandledInsets = super.onApplyWindowInsets(insets)

        // There are few UI modes we could be running in
        //
        // 1. legacy non edge-to-edge mode,
        // 2. edge-to-edge with gesture navigation,
        // 3. edge-to-edge with translucent navigation buttons bar.
        //
        // Additionally we need to gracefully handle possible display cutouts.
        val cutoutInsets =
            resolveInsetsOrZero(WindowInsetsCompat.Type.displayCutout(), unhandledInsets)
        val systemBarInsets =
            resolveInsetsOrZero(WindowInsetsCompat.Type.systemBars(), unhandledInsets)

        val shouldHandleTopInset = if (config.legacyTopInsetBehavior) true else config.consumeTopInset
        val shouldHandleLeftInset = config.consumeLeftInset
        val shouldHandleRightInset = config.consumeRightInset
        val shouldHandleBottomInset = config.consumeBottomInset

        // The top inset is coordinated across nested headers and anchored to the decor view,
        // while left/right/bottom are applied per-header from the incoming WindowInsets. See
        // https://github.com/software-mansion/react-native-screens/pull/4220 for the rationale.

        // Each edge is controlled independently. If no edge should be handled, we reset
        // everything and bail out early.
        if (!shouldHandleTopInset && !shouldHandleLeftInset && !shouldHandleRightInset && !shouldHandleBottomInset) {
            resetInsetsState()
            clearPaddingIfNeeded()
            return unhandledInsets
        }

        // This seems to work fine in all tested configurations, because cutout & system bars overlap
        // only in portrait mode & top inset is controlled separately, therefore we don't count
        // any insets twice.
        val leftInset = if (shouldHandleLeftInset) cutoutInsets.left + systemBarInsets.left else 0
        val rightInset = if (shouldHandleRightInset) cutoutInsets.right + systemBarInsets.right else 0
        val horizontalInsets = InsetsCompat.of(leftInset, 0, rightInset, 0)

        // We want to handle display cutout, no matter the HeaderConfig prop values, as long as the
        // respective edge is not opted out. If there are no cutout displays, we want to apply the
        // additional top padding to respect the status bar. Top and bottom are controlled
        // independently so that disabling one does not silently drop the other.
        val dispatchedTopInset = max(cutoutInsets.top, if (shouldApplyTopInset) systemBarInsets.top else 0)
        val topInset =
            when {
                !shouldHandleTopInset -> 0
                // Before API 30 a parent passes each child the insets returned by its previous
                // sibling. The screen is added before the AppBarLayout, so content that returns
                // the insets with a reduced top would leave this header under the status bar.
                // Anchor the top to the decor view, as `applyDecorViewTopInsetIfNeeded` does.
                !config.legacyTopInsetBehavior && Build.VERSION.SDK_INT < Build.VERSION_CODES.R ->
                    max(dispatchedTopInset, resolveDecorViewTopInset())
                else -> dispatchedTopInset
            }
        val bottomInset = if (shouldHandleBottomInset) cutoutInsets.bottom else 0
        val verticalInsets = InsetsCompat.of(0, topInset, 0, bottomInset)

        val newInsets = InsetsCompat.add(horizontalInsets, verticalInsets)

        if (lastInsets != newInsets) {
            lastInsets = newInsets
            applyExactPadding(
                lastInsets.left,
                lastInsets.top,
                lastInsets.right,
                lastInsets.bottom,
            )
        }

        return unhandledInsets
    }

    override fun onLayout(
        hasSizeChanged: Boolean,
        l: Int,
        t: Int,
        r: Int,
        b: Int,
    ) {
        super.onLayout(hasSizeChanged, l, t, r, b)

        config.onNativeToolbarLayout(
            this,
            hasSizeChanged || isForceShadowStateUpdateOnLayoutRequested,
        )
        isForceShadowStateUpdateOnLayoutRequested = false
    }

    fun updateContentInsets() {
        contentInsetStartWithNavigation = config.preferredContentInsetStartWithNavigation
        setContentInsetsRelative(config.preferredContentInsetStart, config.preferredContentInsetEnd)
    }

    private fun applyExactPadding(
        left: Int,
        top: Int,
        right: Int,
        bottom: Int,
    ) {
        requestForceShadowStateUpdateOnLayout()
        setPadding(left, top, right, bottom)
    }

    private fun resolveDecorViewTopInset(): Int {
        val activity = (context as? ThemedReactContext)?.currentActivity ?: return 0
        return getDecorViewTopInset(activity.window.decorView)
    }

    private fun resetInsetsState() {
        insetsAppliedFromListener = false
        lastInsets = InsetsCompat.NONE
    }

    private fun clearPaddingIfNeeded() {
        if (paddingTop != 0 || paddingBottom != 0 || paddingLeft != 0 || paddingRight != 0) {
            applyExactPadding(0, 0, 0, 0)
        }
    }

    private fun requestForceShadowStateUpdateOnLayout() {
        isForceShadowStateUpdateOnLayoutRequested = shouldAvoidDisplayCutout
    }
}
