package com.swmansion.rnscreens.react.views.safearea

import com.facebook.react.bridge.ReadableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSSafeAreaProviderManagerDelegate
import com.facebook.react.viewmanagers.RNSSafeAreaProviderManagerInterface

@ReactModule(name = SafeAreaProviderViewManager.REACT_CLASS)
class SafeAreaProviderViewManager :
    ViewGroupManager<SafeAreaProviderView>(),
    RNSSafeAreaProviderManagerInterface<SafeAreaProviderView> {
    private val delegate: ViewManagerDelegate<SafeAreaProviderView> =
        RNSSafeAreaProviderManagerDelegate<SafeAreaProviderView, SafeAreaProviderViewManager>(this)

    override fun getName() = REACT_CLASS

    override fun createViewInstance(reactContext: ThemedReactContext): SafeAreaProviderView = SafeAreaProviderView(reactContext)

    override fun getDelegate() = delegate

    override fun setSafeAreaProviderId(
        view: SafeAreaProviderView,
        value: String?,
    ) {
        view.safeAreaProviderId = value
    }

    override fun setAdditionalSafeAreaInsets(
        view: SafeAreaProviderView,
        value: ReadableMap?,
    ) {
        view.setAdditionalSafeAreaInsets(AdditionalSafeAreaInsets.fromProp(value))
    }

    override fun setAdditionalSafeAreaInsetsMode(
        view: SafeAreaProviderView,
        value: ReadableMap?,
    ) {
        view.setAdditionalSafeAreaInsetsMode(AdditionalSafeAreaInsetsMode.fromProp(value))
    }

    companion object {
        const val REACT_CLASS = "RNSSafeAreaProvider"
    }
}
