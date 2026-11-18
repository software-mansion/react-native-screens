package com.swmansion.rnscreens.react.containers.tabs.host

import android.view.View
import com.facebook.react.bridge.JSApplicationIllegalArgumentException
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSTabsHostAndroidManagerDelegate
import com.facebook.react.viewmanagers.RNSTabsHostAndroidManagerInterface
import com.swmansion.rnscreens.core.common.colorscheme.ColorScheme
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsItemGravity
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsItemIconGravity
import com.swmansion.rnscreens.core.containers.tabs.container.TabsActionOrigin
import com.swmansion.rnscreens.core.containers.tabs.container.TabsNavigationStateUpdateRequest
import com.swmansion.rnscreens.react.containers.tabs.host.event.TabsHostTabSelectedEvent
import com.swmansion.rnscreens.react.containers.tabs.host.event.TabsHostTabSelectionPreventedEvent
import com.swmansion.rnscreens.react.containers.tabs.host.event.TabsHostTabSelectionRejectedEvent
import com.swmansion.rnscreens.react.containers.tabs.screen.TabsScreen
import com.swmansion.rnscreens.react.utils.makeEventRegistrationInfo

@ReactModule(name = TabsHostViewManager.REACT_CLASS)
class TabsHostViewManager :
    ViewGroupManager<TabsHost>(),
    RNSTabsHostAndroidManagerInterface<TabsHost> {
    private val delegate: ViewManagerDelegate<TabsHost> = RNSTabsHostAndroidManagerDelegate<TabsHost, TabsHostViewManager>(this)

    override fun getName() = REACT_CLASS

    override fun createViewInstance(reactContext: ThemedReactContext) = TabsHost(reactContext)

    protected override fun getDelegate(): ViewManagerDelegate<TabsHost> = delegate

    override fun addView(
        parent: TabsHost,
        child: View,
        index: Int,
    ) {
        require(child is TabsScreen) { "[RNScreens] Attempt to attach child that is not of type ${TabsScreen::javaClass.name}" }
        parent.mountReactSubviewAt(child, index)
    }

    override fun removeView(
        parent: TabsHost,
        child: View,
    ) {
        require(child is TabsScreen) { "[RNScreens] Attempt to detach child that is not of type ${TabsScreen::javaClass.name}" }
        parent.unmountReactSubview(child)
    }

    override fun removeViewAt(
        parent: TabsHost,
        index: Int,
    ) {
        parent.unmountReactSubviewAt(index)
    }

    // TabsScreens are not real Android children of TabsHost (they live in its
    // container). Fabric's removeViewAt verifies the child via getChildAt before
    // removing; without these overrides it never finds the tab and skips removal.
    override fun getChildCount(parent: TabsHost): Int = parent.reactSubviewCount

    override fun getChildAt(
        parent: TabsHost,
        index: Int,
    ): View? = parent.getReactSubviewAt(index)

    override fun removeAllViews(parent: TabsHost) {
        parent.unmountAllReactSubviews()
    }

    override fun getExportedCustomDirectEventTypeConstants(): MutableMap<String, Any> =
        mutableMapOf(
            makeEventRegistrationInfo(TabsHostTabSelectedEvent),
            makeEventRegistrationInfo(TabsHostTabSelectionPreventedEvent),
            makeEventRegistrationInfo(TabsHostTabSelectionRejectedEvent),
        )

    override fun addEventEmitters(
        reactContext: ThemedReactContext,
        view: TabsHost,
    ) {
        super.addEventEmitters(reactContext, view)
        view.onViewManagerAddEventEmitters()
    }

    override fun onDropViewInstance(view: TabsHost) {
        view.tearDown()
        super.onDropViewInstance(view)
    }

    override fun setNavStateRequest(
        view: TabsHost,
        value: ReadableMap?,
    ) {
        val navStateRequestMap = requireNotNull(value) { "[RNScreens] navStateRequest must not be nullish" }
        val selectedScreenKey = requireNotNull(navStateRequestMap.getString("selectedScreenKey"))
        val baseProvenance = requireNotNull(navStateRequestMap.getInt("baseProvenance"))
        view.updateJSNavigationStateUpdateRequest(
            TabsNavigationStateUpdateRequest(
                selectedScreenKey = selectedScreenKey,
                baseProvenance = baseProvenance,
                actionOrigin = TabsActionOrigin.PROGRAMMATIC_JS,
            ),
        )
    }

    override fun setRejectStaleNavStateUpdates(
        view: TabsHost,
        value: Boolean,
    ) {
        view.rejectStaleNavigationStateUpdates = value
    }

    override fun setTabBarHidden(
        view: TabsHost,
        value: Boolean,
    ) {
        view.tabBarHidden = value
    }

    override fun setNativeContainerBackgroundColor(
        view: TabsHost,
        value: Int?,
    ) {
        view.nativeContainerBackgroundColor = value
    }

    override fun setTabBarRespectsIMEInsets(
        view: TabsHost,
        value: Boolean,
    ) {
        view.tabBarRespectsIMEInsets = value
    }

    override fun setColorScheme(
        view: TabsHost,
        value: String?,
    ) {
        when (value) {
            "inherit" -> view.colorScheme = ColorScheme.INHERIT
            "light" -> view.colorScheme = ColorScheme.LIGHT
            "dark" -> view.colorScheme = ColorScheme.DARK
            else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid color scheme: $value.")
        }
    }

    override fun setTabBarItemIconGravity(
        view: TabsHost,
        value: String?,
    ) {
        view.tabBarItemIconGravity =
            when (value) {
                null, "auto" -> null
                "top" -> TabsItemIconGravity.TOP
                "start" -> TabsItemIconGravity.START
                else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid tab bar item icon gravity: $value.")
            }
    }

    override fun setTabBarItemGravity(
        view: TabsHost,
        value: String?,
    ) {
        view.tabBarItemGravity =
            when (value) {
                null, "auto" -> null
                "topCenter" -> TabsItemGravity.TOP_CENTER
                "center" -> TabsItemGravity.CENTER
                "startCenter" -> TabsItemGravity.START_CENTER
                else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid tab bar item gravity: $value.")
            }
    }

    // A negative padding or a line limit below 1 is the codegen default for an unset prop. 0 is a valid
    // padding.
    override fun setTabBarItemPaddingTop(
        view: TabsHost,
        value: Float,
    ) {
        view.tabBarItemSpacing = view.tabBarItemSpacing.copy(itemPaddingTopDp = value.takeIf { it >= 0f })
    }

    override fun setTabBarItemPaddingBottom(
        view: TabsHost,
        value: Float,
    ) {
        view.tabBarItemSpacing = view.tabBarItemSpacing.copy(itemPaddingBottomDp = value.takeIf { it >= 0f })
    }

    override fun setTabBarItemActiveIndicatorLabelPadding(
        view: TabsHost,
        value: Float,
    ) {
        view.tabBarItemSpacing = view.tabBarItemSpacing.copy(activeIndicatorLabelPaddingDp = value.takeIf { it >= 0f })
    }

    override fun setTabBarItemIconLabelHorizontalSpacing(
        view: TabsHost,
        value: Float,
    ) {
        view.tabBarItemSpacing = view.tabBarItemSpacing.copy(iconLabelHorizontalSpacingDp = value.takeIf { it >= 0f })
    }

    override fun setTabBarItemLabelMaxLines(
        view: TabsHost,
        value: Int,
    ) {
        view.tabBarItemSpacing = view.tabBarItemSpacing.copy(labelMaxLines = value.takeIf { it >= 1 })
    }

    companion object {
        const val REACT_CLASS = "RNSTabsHostAndroid"
    }
}
