// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1
package com.swmansion.rnscreens.react.views.safearea

import com.facebook.react.bridge.ReadableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ReactStylesDiffMap
import com.facebook.react.uimanager.StateWrapper
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSSafeAreaViewManagerDelegate
import com.facebook.react.viewmanagers.RNSSafeAreaViewManagerInterface
import com.swmansion.rnscreens.react.utils.makeEventRegistrationInfo
import com.swmansion.rnscreens.react.views.safearea.event.SafeAreaViewInsetsChangeEvent

@ReactModule(name = SafeAreaViewManager.REACT_CLASS)
class SafeAreaViewManager :
    ViewGroupManager<SafeAreaView>(),
    RNSSafeAreaViewManagerInterface<SafeAreaView> {
    private val delegate: ViewManagerDelegate<SafeAreaView> = RNSSafeAreaViewManagerDelegate<SafeAreaView, SafeAreaViewManager>(this)

    override fun getName() = REACT_CLASS

    override fun createViewInstance(reactContext: ThemedReactContext): SafeAreaView = SafeAreaView(reactContext)

    override fun getDelegate() = delegate

    override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> =
        mutableMapOf(
            makeEventRegistrationInfo(SafeAreaViewInsetsChangeEvent),
        )

    override fun addEventEmitters(
        reactContext: ThemedReactContext,
        view: SafeAreaView,
    ) {
        super.addEventEmitters(reactContext, view)
        view.onViewManagerAddEventEmitters()
    }

    override fun setEdges(
        view: SafeAreaView,
        value: ReadableMap?,
    ) {
        SafeAreaViewEdges.fromProp(value)?.let {
            view.setEdges(it)
        }
    }

    override fun setProviderId(
        view: SafeAreaView,
        value: String?,
    ) {
        view.setProviderId(value)
    }

    override fun setRespondsToOnInsetsChange(
        view: SafeAreaView,
        value: Boolean,
    ) {
        view.setRespondsToOnInsetsChange(value)
    }

    override fun updateState(
        view: SafeAreaView,
        props: ReactStylesDiffMap?,
        stateWrapper: StateWrapper?,
    ): Any? {
        view.setStateWrapper(stateWrapper)
        return super.updateState(view, props, stateWrapper)
    }

    companion object {
        const val REACT_CLASS = "RNSSafeAreaView"
    }
}
