// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1
package com.swmansion.rnscreens.react.views.safearea

import android.annotation.SuppressLint
import android.os.Build
import android.util.Log
import android.view.View
import android.view.ViewParent
import android.view.ViewTreeObserver
import androidx.core.graphics.Insets
import androidx.core.view.OnApplyWindowInsetsListener
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import com.facebook.react.bridge.Arguments
import com.facebook.react.common.annotations.UnstableReactNativeAPI
import com.facebook.react.uimanager.StateWrapper
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.views.view.ReactViewGroup
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.OnInterfaceInsetsChangeListener
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.WindowInsetsBoundary
import com.swmansion.rnscreens.core.common.safearea.findAncestorSafeAreaProvider
import com.swmansion.rnscreens.core.common.safearea.positionIn
import com.swmansion.rnscreens.core.utils.pxToDp
import java.lang.ref.WeakReference

@SuppressLint("ViewConstructor") // Should never be recreated
@OptIn(UnstableReactNativeAPI::class)
class SafeAreaView(
    private val reactContext: ThemedReactContext,
) : ReactViewGroup(reactContext),
    OnApplyWindowInsetsListener,
    ViewTreeObserver.OnPreDrawListener,
    OnInterfaceInsetsChangeListener,
    SafeAreaProvider {
    private var provider = WeakReference<SafeAreaProvider>(null)

    // Whether provider is the one that the ancestor with providerId gives that id to.
    private var isProviderFoundById = false
    private var windowInsetsBoundary = WeakReference<View>(null)
    private val interfaceInsetsChangeListeners = mutableListOf<OnInterfaceInsetsChangeListener>()

    // Measured from the edges of the provider.
    private var providerInterfaceInsets: EdgeInsets = EdgeInsets.ZERO

    // Measured from the edges of the window.
    private var windowSystemInsets: EdgeInsets = EdgeInsets.ZERO

    // What this view dispatches to its children: windowSystemInsets with 0 on the selected edges.
    private var dispatchedSystemInsets: EdgeInsets = EdgeInsets.ZERO

    // The part of providerInterfaceInsets that overlaps this view.
    private var overlappingInterfaceInsets: EdgeInsets = EdgeInsets.ZERO

    // The larger of the interface and the system insets that overlap this view.
    private var shadowStateInsets: EdgeInsets = EdgeInsets.ZERO

    // What shadowStateInsets was last calculated from.
    private var lastSafeAreaGeometry: SafeAreaGeometry? = null

    private var needsStateUpdate = false
    private var stateWrapper: StateWrapper? = null
    private var edges: SafeAreaViewEdges? = null
    private var providerId: String? = null
    private var respondsToOnInsetsChange = false
    private var lastEmittedInsets: SafeAreaViewInsets? = null
    private lateinit var eventEmitter: SafeAreaViewEventEmitter
    private var resolvedLayoutDirection = LAYOUT_DIRECTION_LTR

    private val isRtl: Boolean
        get() = resolvedLayoutDirection == LAYOUT_DIRECTION_RTL

    fun getStateWrapper(): StateWrapper? = stateWrapper

    fun setStateWrapper(stateWrapper: StateWrapper?) {
        this.stateWrapper = stateWrapper
    }

    init {
        ViewCompat.setOnApplyWindowInsetsListener(this, this)
    }

    override fun onAttachedToWindow() {
        viewTreeObserver.addOnPreDrawListener(this)

        // The initial props are set before the view is attached, so the requests from
        // the prop setters cause no dispatch of the insets.
        requestApplyInsets()

        updateProvider()

        super.onAttachedToWindow()
    }

    private fun updateProvider() {
        provider.get()?.removeOnInterfaceInsetsChangeListener(this)

        val providerWithId = providerId?.let { findAncestorSafeAreaProvider(it) }
        if (providerId != null && providerWithId == null) {
            Log.e(
                TAG,
                "[RNScreens] SafeAreaView found no ancestor with the safeAreaProviderId \"$providerId\". " +
                    "It gets its insets from the nearest provider.",
            )
        }
        val newProvider = providerWithId ?: findAncestorSafeAreaProvider()

        newProvider?.addOnInterfaceInsetsChangeListener(this)
        provider = WeakReference(newProvider)
        isProviderFoundById = providerWithId != null
        providerInterfaceInsets = newProvider?.getInterfaceInsets() ?: EdgeInsets.ZERO

        // The system insets of a provider found by id are measured from the boundary it is in.
        val nearestPossibleBoundary = providerWithId as? ViewParent ?: parent
        windowInsetsBoundary = WeakReference(findWindowInsetsBoundary(nearestPossibleBoundary))
    }

    override fun onDetachedFromWindow() {
        provider.get()?.removeOnInterfaceInsetsChangeListener(this)
        provider.clear()
        providerInterfaceInsets = EdgeInsets.ZERO
        windowInsetsBoundary.clear()

        viewTreeObserver.removeOnPreDrawListener(this)
        super.onDetachedFromWindow()
    }

    override fun onRtlPropertiesChanged(layoutDirection: Int) {
        super.onRtlPropertiesChanged(layoutDirection)

        if (layoutDirection != resolvedLayoutDirection) {
            resolvedLayoutDirection = layoutDirection

            requestApplyInsets()
            needsStateUpdate = true
            notifyInterfaceInsetsChangeListeners()
        }
    }

    override fun onInterfaceInsetsChange(newInterfaceInsets: EdgeInsets) {
        // The provider can call this before or during a layout, so the position of this view can be
        // out of date here. The listeners need the insets measured from the edges of this view.
        // So updateStateIfNeeded calculates them before the next draw and notifies the listeners.
        providerInterfaceInsets = newInterfaceInsets
    }

    override fun addOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener) {
        interfaceInsetsChangeListeners.add(listener)
    }

    override fun removeOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener) {
        interfaceInsetsChangeListeners.remove(listener)
    }

    override fun getInterfaceInsets(): EdgeInsets {
        val isLeftSelected = (if (isRtl) edges?.end else edges?.start) ?: false
        val isRightSelected = (if (isRtl) edges?.start else edges?.end) ?: false

        return EdgeInsets(
            if (isLeftSelected) 0.0f else overlappingInterfaceInsets.left,
            if (edges?.top ?: false) 0.0f else overlappingInterfaceInsets.top,
            if (isRightSelected) 0.0f else overlappingInterfaceInsets.right,
            if (edges?.bottom ?: false) 0.0f else overlappingInterfaceInsets.bottom,
        )
    }

    override fun getDispatchedSystemInsets(): EdgeInsets = dispatchedSystemInsets

    private fun notifyInterfaceInsetsChangeListeners() {
        val interfaceInsets = getInterfaceInsets()
        interfaceInsetsChangeListeners.forEach { it.onInterfaceInsetsChange(interfaceInsets) }
    }

    override fun onApplyWindowInsets(
        view: View,
        insets: WindowInsetsCompat,
    ): WindowInsetsCompat {
        windowSystemInsets =
            EdgeInsets.fromInsets(
                insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.displayCutout()),
            )

        val consumedSystemBarsInsets =
            getConsumedInsetsFromSelectedEdges(insets.getInsets(WindowInsetsCompat.Type.systemBars()))
        val consumedDisplayCutoutInsets =
            getConsumedInsetsFromSelectedEdges(insets.getInsets(WindowInsetsCompat.Type.displayCutout()))
        val shouldConsumeDisplayCutout = consumedDisplayCutoutInsets == Insets.NONE

        var consumedInsets =
            WindowInsetsCompat
                .Builder(insets)
                .setInsets(WindowInsetsCompat.Type.systemBars(), consumedSystemBarsInsets)
                .setInsets(WindowInsetsCompat.Type.displayCutout(), consumedDisplayCutoutInsets)
                .build()

        // On Android versions prior to R, setInsets(WindowInsetsCompat.Type.displayCutout(), ...)
        // does not work. We need to use previous API.
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.R && shouldConsumeDisplayCutout) {
            consumedInsets = consumedInsets.consumeDisplayCutout()
        }

        dispatchedSystemInsets = EdgeInsets.fromSystemBarsAndDisplayCutout(consumedInsets)

        return consumedInsets
    }

    private fun updateStateIfNeeded(): Boolean {
        if (getStateWrapper() == null) {
            return false
        }

        val geometry = readSafeAreaGeometry()
        if (geometry == lastSafeAreaGeometry && !needsStateUpdate) {
            return false
        }
        lastSafeAreaGeometry = geometry

        val interfaceInsets = geometry.overlappingInterfaceInsets()
        if (interfaceInsets != overlappingInterfaceInsets) {
            overlappingInterfaceInsets = interfaceInsets
            notifyInterfaceInsetsChangeListeners()
        }

        val systemInsets = geometry.overlappingSystemInsets()
        val insets = EdgeInsets.max(interfaceInsets, systemInsets)

        if (insets == shadowStateInsets && !needsStateUpdate) {
            return false
        }
        needsStateUpdate = false
        shadowStateInsets = insets
        updateState(insets)
        return true
    }

    private fun readSafeAreaGeometry(): SafeAreaGeometry {
        val provider = provider.get()
        val providerView = provider as? View
        val positionInProvider = providerView?.let { positionIn(it) }
        val boundary = windowInsetsBoundary.get()

        if (provider == null || !isProviderFoundById) {
            return SafeAreaGeometry.Nearest(
                providerInterfaceInsets,
                windowSystemInsets,
                positionInProvider = positionInProvider,
                positionInBoundary = boundary?.let { positionIn(it) },
                positionInRoot = positionIn(rootView),
            )
        }

        return SafeAreaGeometry.Named(
            providerInterfaceInsets,
            // The views between this one and the provider can consume a part of the insets that
            // the dispatch brings to this view.
            providerSystemInsets = provider.getDispatchedSystemInsets(),
            positionInProvider = positionInProvider,
            providerPositionInBoundary = boundary?.let { providerView?.positionIn(it) },
            providerPositionInRoot = providerView?.positionIn(rootView),
        )
    }

    private fun findWindowInsetsBoundary(start: ViewParent?): View? {
        var current = start
        while (current != null && current !is WindowInsetsBoundary) {
            current = current.parent
        }
        return current as? View
    }

    private fun updateState(safeAreaInsets: EdgeInsets) {
        val stateWrapper = getStateWrapper()
        if (stateWrapper != null) {
            val insets = Arguments.createMap()
            val startInset = if (isRtl) safeAreaInsets.right else safeAreaInsets.left
            val endInset = if (isRtl) safeAreaInsets.left else safeAreaInsets.right

            insets.putDouble("top", pxToDp(safeAreaInsets.top).toDouble())
            insets.putDouble("bottom", pxToDp(safeAreaInsets.bottom).toDouble())
            insets.putDouble("start", pxToDp(startInset).toDouble())
            insets.putDouble("end", pxToDp(endInset).toDouble())

            val newState = Arguments.createMap()
            newState.putMap("insets", insets)
            newState.putBoolean("isRTL", isRtl)

            stateWrapper.updateState(newState, StateWrapper.UpdateMode.unstable_Immediate)
        }
    }

    private fun getConsumedInsetsFromSelectedEdges(insets: Insets): Insets {
        val isLeftSelected = (if (isRtl) edges?.end else edges?.start) ?: false
        val isRightSelected = (if (isRtl) edges?.start else edges?.end) ?: false

        return Insets.of(
            if (isLeftSelected) 0 else insets.left,
            if (edges?.top ?: false) 0 else insets.top,
            if (isRightSelected) 0 else insets.right,
            if (edges?.bottom ?: false) 0 else insets.bottom,
        )
    }

    fun setEdges(edges: SafeAreaViewEdges) {
        this.edges = edges
        requestApplyInsets()

        // We don't want to call updateStateIfNeeded here because system insets don't arrive
        // immediately after requestApplyInsets. We just set the flag to true to make sure the
        // update is eventually executed.
        needsStateUpdate = true
        notifyInterfaceInsetsChangeListeners()
    }

    fun setProviderId(providerId: String?) {
        val newProviderId = providerId?.takeIf { it.isNotEmpty() }
        if (newProviderId == this.providerId) {
            return
        }

        this.providerId = newProviderId
        if (isAttachedToWindow) {
            updateProvider()
            // Trigger a draw to recalculate insets.
            invalidate()
        }
    }

    fun setRespondsToOnInsetsChange(respondsToOnInsetsChange: Boolean) {
        if (respondsToOnInsetsChange == this.respondsToOnInsetsChange) {
            return
        }

        this.respondsToOnInsetsChange = respondsToOnInsetsChange
        if (respondsToOnInsetsChange) {
            lastEmittedInsets = null
            // Trigger a draw to emit the current insets.
            invalidate()
        }
    }

    internal fun onViewManagerAddEventEmitters() {
        check(id != NO_ID) { "[RNScreens] SafeAreaView must have its tag set when registering event emitters" }
        eventEmitter = SafeAreaViewEventEmitter(reactContext, id)
    }

    private fun emitOnInsetsChangeIfNeeded() {
        if (!respondsToOnInsetsChange || lastSafeAreaGeometry == null) {
            return
        }

        val insets =
            SafeAreaViewInsets(
                top = pxToDp(shadowStateInsets.top),
                bottom = pxToDp(shadowStateInsets.bottom),
                start = pxToDp(if (isRtl) shadowStateInsets.right else shadowStateInsets.left),
                end = pxToDp(if (isRtl) shadowStateInsets.left else shadowStateInsets.right),
            )
        if (insets == lastEmittedInsets) {
            return
        }

        lastEmittedInsets = insets
        eventEmitter.emitOnInsetsChange(insets)
    }

    override fun onPreDraw(): Boolean {
        // A view between this one and the provider can move without a change of this view's frame,
        // so the position is read before each draw.
        updateStateUntilInsetsSettle()
        emitOnInsetsChangeIfNeeded()
        return true
    }

    // The padding can make this view larger, and then a larger part of the inset overlaps it.
    // The calculation is repeated until the insets do not change, so the steps are not drawn.
    private fun updateStateUntilInsetsSettle() {
        repeat(MAX_INSETS_UPDATES_PER_DRAW) {
            if (!updateStateIfNeeded()) {
                return
            }
        }
    }

    companion object {
        const val TAG = "SafeAreaView"

        // For a layout in which the insets never settle. The next draw continues.
        private const val MAX_INSETS_UPDATES_PER_DRAW = 10
    }
}
