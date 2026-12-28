// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/tree/v5.6.1
package com.swmansion.rnscreens.legacy.safearea

import com.facebook.react.bridge.JSApplicationIllegalArgumentException
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ReactStylesDiffMap
import com.facebook.react.uimanager.StateWrapper
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSLegacySafeAreaViewManagerDelegate
import com.facebook.react.viewmanagers.RNSLegacySafeAreaViewManagerInterface

@ReactModule(name = LegacySafeAreaViewManager.REACT_CLASS)
class LegacySafeAreaViewManager :
    ViewGroupManager<LegacySafeAreaView>(),
    RNSLegacySafeAreaViewManagerInterface<LegacySafeAreaView> {
    private val delegate: ViewManagerDelegate<LegacySafeAreaView> =
        RNSLegacySafeAreaViewManagerDelegate<LegacySafeAreaView, LegacySafeAreaViewManager>(this)

    override fun getName() = REACT_CLASS

    override fun createViewInstance(reactContext: ThemedReactContext): LegacySafeAreaView = LegacySafeAreaView(reactContext)

    override fun getDelegate() = delegate

    override fun setEdges(
        view: LegacySafeAreaView,
        value: ReadableMap?,
    ) {
        LegacySafeAreaViewEdges.fromProp(value)?.let {
            view.setEdges(it)
        }
    }

    override fun setInsetType(
        view: LegacySafeAreaView,
        value: String?,
    ) {
        val insetType =
            when (value) {
                null, "all" -> InsetType.ALL
                "system" -> InsetType.SYSTEM
                "interface" -> InsetType.INTERFACE
                else -> throw JSApplicationIllegalArgumentException("Unknown inset type $value")
            }

        view.setInsetType(insetType)
    }

    override fun updateState(
        view: LegacySafeAreaView,
        props: ReactStylesDiffMap?,
        stateWrapper: StateWrapper?,
    ): Any? {
        view.setStateWrapper(stateWrapper)
        return super.updateState(view, props, stateWrapper)
    }

    companion object {
        const val REACT_CLASS = "RNSLegacySafeAreaView"
    }
}
