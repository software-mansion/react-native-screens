package com.swmansion.rnscreens.react.containers.stack.host

import android.view.View
import com.facebook.react.bridge.JSApplicationIllegalArgumentException
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSStackHostManagerDelegate
import com.facebook.react.viewmanagers.RNSStackHostManagerInterface
import com.swmansion.rnscreens.core.common.colorscheme.ColorScheme
import com.swmansion.rnscreens.core.containers.stack.host.StackActionOrigin
import com.swmansion.rnscreens.core.containers.stack.host.StackNavigationStateUpdateRequest
import com.swmansion.rnscreens.react.containers.stack.host.event.StackHostNativeDismissPreventedEvent
import com.swmansion.rnscreens.react.containers.stack.host.event.StackHostNavStateChangedEvent
import com.swmansion.rnscreens.react.containers.stack.host.event.StackHostNavStateRequestRejectedEvent
import com.swmansion.rnscreens.react.containers.stack.host.event.StackHostScreensReleasedEvent
import com.swmansion.rnscreens.react.containers.stack.screen.StackScreen
import com.swmansion.rnscreens.react.utils.makeEventRegistrationInfo

@ReactModule(name = StackHostViewManager.REACT_CLASS)
internal class StackHostViewManager :
    ViewGroupManager<StackHost>(),
    RNSStackHostManagerInterface<StackHost> {
    private val delegate: ViewManagerDelegate<StackHost> = RNSStackHostManagerDelegate<StackHost, StackHostViewManager>(this)

    override fun getName() = REACT_CLASS

    override fun getDelegate() = delegate

    override fun createViewInstance(reactContext: ThemedReactContext) = StackHost(reactContext)

    override fun addView(
        parent: StackHost,
        child: View,
        index: Int,
    ) {
        require(child is StackScreen) { "[RNScreens] Attempt to attach child that is not of type ${StackScreen::javaClass.name}" }
        parent.mountReactSubviewAt(child, index)
    }

    override fun removeView(
        parent: StackHost,
        view: View,
    ) {
        require(view is StackScreen) { "[RNScreens] Attempt to attach child that is not of type ${StackScreen::javaClass.name}" }
        parent.unmountReactSubview(view)
    }

    override fun removeViewAt(
        parent: StackHost,
        index: Int,
    ) {
        parent.unmountReactSubviewAt(index)
    }

    override fun removeAllViews(parent: StackHost) {
        parent.unmountAllReactSubviews()
    }

    override fun getChildAt(
        parent: StackHost,
        index: Int,
    ): View? = parent.renderedScreens.getOrNull(index)

    override fun getChildCount(parent: StackHost): Int = parent.renderedScreens.size

    override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> =
        mutableMapOf(
            makeEventRegistrationInfo(StackHostNavStateChangedEvent),
            makeEventRegistrationInfo(StackHostNavStateRequestRejectedEvent),
            makeEventRegistrationInfo(StackHostScreensReleasedEvent),
            makeEventRegistrationInfo(StackHostNativeDismissPreventedEvent),
        )

    override fun addEventEmitters(
        reactContext: ThemedReactContext,
        view: StackHost,
    ) {
        super.addEventEmitters(reactContext, view)
        view.onViewManagerAddEventEmitters()
    }

    override fun onDropViewInstance(view: StackHost) {
        view.tearDown()
        super.onDropViewInstance(view)
    }

    /**
     * StackScreens need to be positioned by **native** layout **initiated by** StackHost's layout
     * from Yoga but **not by using the dimensions provided to StackScreen by Yoga directly**.
     * Otherwise, we receive outdated layout from Yoga, e.g. after an orientation change.
     * If we set this flag to true, we receive incorrect measure but layout won't be called. Next
     * native layout traversal will remeasure the view and apply correct layout.
     */
    override fun needsCustomLayoutForChildren() = true

    override fun setNavStateRequest(
        view: StackHost,
        value: ReadableMap?,
    ) {
        val requestMap = requireNotNull(value) { "[RNScreens] navStateRequest must not be nullish" }
        val stackArray = requireNotNull(requestMap.getArray("stack")) { "[RNScreens] navStateRequest.stack is required" }
        val stack =
            List(stackArray.size()) { index ->
                requireNotNull(stackArray.getString(index)) { "[RNScreens] navStateRequest.stack must hold strings" }
            }
        view.updateJSNavigationStateRequest(
            requestId = requestMap.getInt("requestId"),
            request =
                StackNavigationStateUpdateRequest(
                    stack = stack,
                    baseProvenance = requestMap.getInt("baseProvenance"),
                    actionOrigin = StackActionOrigin.PROGRAMMATIC_JS,
                ),
        )
    }

    override fun setRejectStaleNavStateUpdates(
        view: StackHost,
        value: Boolean,
    ) {
        view.rejectStaleNavigationStateUpdates = value
    }

    override fun setColorScheme(
        view: StackHost,
        value: String?,
    ) {
        when (value) {
            null, "inherit" -> view.colorScheme = ColorScheme.INHERIT
            "light" -> view.colorScheme = ColorScheme.LIGHT
            "dark" -> view.colorScheme = ColorScheme.DARK
            else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid color scheme: $value.")
        }
    }

    override fun setHeadlessModeEnabled(
        view: StackHost,
        value: Boolean,
    ) {
        // iOS only.
    }

    companion object {
        const val REACT_CLASS = "RNSStackHost"
    }
}
