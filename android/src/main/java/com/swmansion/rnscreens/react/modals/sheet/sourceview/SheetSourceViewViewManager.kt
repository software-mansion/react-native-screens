package com.swmansion.rnscreens.react.modals.sheet.sourceview

import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSSheetSourceViewManagerDelegate
import com.facebook.react.viewmanagers.RNSSheetSourceViewManagerInterface
import com.facebook.react.views.view.ReactViewGroup

// Sheets anchor to a source view only on iOS; here the source view is a plain view.
@ReactModule(name = SheetSourceViewViewManager.REACT_CLASS)
class SheetSourceViewViewManager :
    ViewGroupManager<ReactViewGroup>(),
    RNSSheetSourceViewManagerInterface<ReactViewGroup> {
    private val delegate: ViewManagerDelegate<ReactViewGroup> =
        RNSSheetSourceViewManagerDelegate<ReactViewGroup, SheetSourceViewViewManager>(this)

    override fun getDelegate(): ViewManagerDelegate<ReactViewGroup> = delegate

    override fun getName(): String = REACT_CLASS

    override fun createViewInstance(reactContext: ThemedReactContext) = ReactViewGroup(reactContext)

    // iOS only
    override fun setSourceViewId(
        view: ReactViewGroup,
        value: String?,
    ) = Unit

    companion object {
        const val REACT_CLASS = "RNSSheetSourceView"
    }
}
