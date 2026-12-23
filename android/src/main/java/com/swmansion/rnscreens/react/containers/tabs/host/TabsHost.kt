package com.swmansion.rnscreens.react.containers.tabs.host

import android.annotation.SuppressLint
import android.view.ViewTreeObserver
import android.widget.FrameLayout
import androidx.core.graphics.drawable.toDrawable
import androidx.fragment.app.FragmentManager
import com.facebook.react.bridge.UIManager
import com.facebook.react.bridge.UIManagerListener
import com.facebook.react.common.annotations.UnstableReactNativeAPI
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.UIManagerHelper
import com.swmansion.rnscreens.core.common.colorscheme.ColorScheme
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsItemGravity
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsItemIconGravity
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsItemSpacingOverrides
import com.swmansion.rnscreens.core.containers.tabs.container.TabsActionOrigin
import com.swmansion.rnscreens.core.containers.tabs.container.TabsContainer
import com.swmansion.rnscreens.core.containers.tabs.container.TabsContainerDelegate
import com.swmansion.rnscreens.core.containers.tabs.container.TabsNavigationState
import com.swmansion.rnscreens.core.containers.tabs.container.TabsNavigationStateObserver
import com.swmansion.rnscreens.core.containers.tabs.container.TabsNavigationStateRejectionReason
import com.swmansion.rnscreens.core.containers.tabs.container.TabsNavigationStateUpdateRequest
import com.swmansion.rnscreens.core.utils.RNSLog
import com.swmansion.rnscreens.react.common.text.ReactFontResolver
import com.swmansion.rnscreens.react.containers.tabs.screen.TabsScreen
import com.swmansion.rnscreens.react.utils.FragmentManagerHelper
import com.swmansion.rnscreens.react.utils.ViewIdGenerator
import com.swmansion.rnscreens.react.utils.getFabricUIManagerNotNull
import com.swmansion.rnscreens.react.utils.verifyReactTagSchemeInDebug
import java.lang.ref.WeakReference
import kotlin.properties.Delegates

@SuppressLint("ViewConstructor") // Only created by us. Should never be restored
@OptIn(UnstableReactNativeAPI::class)
class TabsHost(
    val reactContext: ThemedReactContext,
) : FrameLayout(reactContext),
    TabsNavigationStateObserver,
    ViewTreeObserver.OnPreDrawListener,
    UIManagerListener,
    TabsContainerDelegate {
    private val renderedScreens: ArrayList<TabsScreen> = arrayListOf()
    private var jsNavStateRequest: TabsNavigationStateUpdateRequest? = null
    private val layoutCoordinator: TabsHostLayoutCoordinator =
        TabsHostLayoutCoordinator(this, ::forceSubtreeMeasureAndLayoutPass)

    private var hasFirstLayoutWithInsets: Boolean = false

    private val container: TabsContainer =
        TabsContainer(
            reactContext,
            WeakReference(this),
            ViewIdGenerator,
            ReactFontResolver(reactContext.assets),
            ::ReactTabsBottomNavigationView,
        ).apply {
            layoutParams =
                LayoutParams(
                    LayoutParams.MATCH_PARENT,
                    LayoutParams.MATCH_PARENT,
                )
        }

    internal var rejectStaleNavigationStateUpdates: Boolean by container::rejectStaleNavigationStateUpdates

    internal lateinit var eventEmitter: TabsHostEventEmitter

    var tabBarHidden: Boolean by container::tabBarHidden

    var nativeContainerBackgroundColor: Int? by Delegates.observable(null) { _, oldValue, newValue ->
        if (newValue != oldValue) {
            container.background = newValue?.toDrawable()
        }
    }

    internal var colorScheme: ColorScheme by container::colorScheme
    var tabBarRespectsIMEInsets: Boolean by container::tabBarRespectsIMEInsets
    internal var tabBarItemIconGravity: TabsItemIconGravity? by container::tabBarItemIconGravity
    internal var tabBarItemGravity: TabsItemGravity? by container::tabBarItemGravity
    internal var tabBarItemSpacing: TabsItemSpacingOverrides by container::tabBarItemSpacing

    init {
        addView(container)
        check(container.addNavigationStateObserver(this)) {
            "[RNScreens] Failed to register TabsHost as navigation state observer"
        }
        UIManagerHelper
            .getFabricUIManagerNotNull(reactContext)
            .addUIManagerEventListener(this)
    }

    override fun onAttachedToWindow() {
        RNSLog.i(TAG, "TabsHost [$id] attached to window")
        viewTreeObserver.addOnPreDrawListener(this)
        super.onAttachedToWindow()
        verifyReactTagSchemeInDebug(this)
    }

    override fun onDetachedFromWindow() {
        viewTreeObserver.removeOnPreDrawListener(this)
        hasFirstLayoutWithInsets = false
        super.onDetachedFromWindow()
    }

    override fun resolveFragmentManager(): FragmentManager =
        checkNotNull(FragmentManagerHelper.findFragmentManagerForView(this)) {
            "[RNScreens] Nullish fragment manager - can't run container operations"
        }

    internal val reactSubviewCount: Int
        get() = renderedScreens.size

    internal fun getReactSubviewAt(index: Int): TabsScreen? = renderedScreens.getOrNull(index)

    internal fun mountReactSubviewAt(
        tabsScreen: TabsScreen,
        index: Int,
    ) {
        val bottomNavigationViewMaxItemCount = container.bottomNavigationView.maxItemCount
        require(index < bottomNavigationViewMaxItemCount) {
            "[RNScreens] Attempt to insert TabsScreen at index $index; BottomNavigationView supports at most $bottomNavigationViewMaxItemCount items"
        }

        renderedScreens.add(index, tabsScreen)
        tabsScreen.setContainerItemDelegate(container)

        container.addItemAt(index, tabsScreen)
    }

    internal fun unmountReactSubviewAt(index: Int) {
        renderedScreens.removeAt(index).also { tabsScreen ->
            container.removeItemAt(index)
            tabsScreen.setContainerItemDelegate(null)
        }
    }

    internal fun unmountReactSubview(reactSubview: TabsScreen) {
        if (renderedScreens.removeIf { it === reactSubview }) {
            assert(container.removeItem(reactSubview))
            reactSubview.setContainerItemDelegate(null)
        }
    }

    internal fun unmountAllReactSubviews() {
        renderedScreens.forEach { it.setContainerItemDelegate(null) }
        renderedScreens.clear()

        container.removeAllItems()
    }

    internal fun updateJSNavigationStateUpdateRequest(navStateRequest: TabsNavigationStateUpdateRequest) {
        jsNavStateRequest = navStateRequest
        container.setPendingNavigationStateUpdate(navStateRequest.copy())
    }

    /*
     * Forces a measure/layout pass across this subtree, ensuring the layout reaches native views embedded deep
     * within the React hierarchy (React views blocks layout because they have empty overrides for native layout logic).
     *
     * Scheduling is hybrid: `Handler.post` until the view tree is first laid out with insets applied (see
     * [onPreDraw]), then `ReactChoreographer` afterwards. This is required to avoid an inset jump on the initial
     * mount while preserving the Material BottomNavigationView tab-switch (ChangeBounds) animation. Rationale and
     * the full TransitionManager interaction are documented in the PR:
     * https://github.com/software-mansion/react-native-screens/pull/4161
     */
    private fun refreshLayout() {
        @Suppress("SENSELESS_COMPARISON") // layoutCoordinator can be null here since this method can be called in init
        if (layoutCoordinator != null) {
            if (!hasFirstLayoutWithInsets) {
                layoutCoordinator.postLayoutToMessageQueue()
            } else {
                layoutCoordinator.postLayoutToReactChoreographer()
            }
        }
    }

    /**
     * Marks that the view tree has been laid out with window insets already applied.
     *
     * `onPreDraw` is a reliable signal for this: within a single `ViewRootImpl.performTraversals()` insets are
     * dispatched and layout runs before `dispatchOnPreDraw()`, so by the time this fires the frame's insets have
     * been applied. See https://github.com/software-mansion/react-native-screens/pull/4161 for details.
     */
    override fun onPreDraw(): Boolean {
        hasFirstLayoutWithInsets = true
        return true
    }

    override fun requestLayout() {
        super.requestLayout()
        refreshLayout()
    }

    // On window configuration changes ViewRootImpl calls forceLayout() recursively on every view
    // in the hierarchy, bypassing requestLayout(). React views never lay out their children during
    // framework traversals, so nothing would clear the force-layout flags in our subtree — and once
    // they are set, any subsequent requestLayout() from a descendant short-circuits before reaching
    // the override above, permanently disabling the manual pass. Schedule it from here as well.
    override fun forceLayout() {
        super.forceLayout()
        refreshLayout()
    }

    private fun forceSubtreeMeasureAndLayoutPass() {
        measureAndLayoutSubtree()
        // A pass that lays out the bar loses the requests its items make meanwhile; see
        // TabsBottomNavigationView.reraiseLayoutRequestsLostDuringLayout. A request the second pass loses is
        // caught by the next frame's pass, which the re-raise schedules.
        if (container.bottomNavigationView.reraiseLayoutRequestsLostDuringLayout()) {
            measureAndLayoutSubtree()
            container.bottomNavigationView.onSecondLayoutPassFinished()
        }
    }

    private fun measureAndLayoutSubtree() {
        measure(
            MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
            MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY),
        )

        layout(left, top, right, bottom)
    }

    internal fun onViewManagerAddEventEmitters() {
        // When this is called from View Manager the view tag is already set
        check(id != NO_ID) { "[RNScreens] TabsHost must have its tag set when registering event emitters" }
        eventEmitter = TabsHostEventEmitter(reactContext, id)
    }

    override fun onNavigationStateUpdate(
        navState: TabsNavigationState,
        isRepeated: Boolean,
        hasTriggeredSpecialEffect: Boolean,
        actionOrigin: TabsActionOrigin,
    ) {
        eventEmitter.emitOnTabSelectedEvent(
            navState.selectedScreenKey,
            navState.provenance,
            isRepeated,
            hasTriggeredSpecialEffect,
            actionOrigin,
        )
    }

    override fun onNavigationStateUpdateRejected(
        currentNavState: TabsNavigationState,
        rejectedRequest: TabsNavigationStateUpdateRequest,
        reason: TabsNavigationStateRejectionReason,
    ) {
        eventEmitter.emitOnTabSelectionRejectedEvent(
            currentNavState,
            rejectedRequest,
            reason,
        )
    }

    override fun onNavigationStateUpdatePrevented(
        currentNavState: TabsNavigationState,
        preventedScreenKey: String,
    ) {
        eventEmitter.emitOnTabSelectionPreventedEvent(currentNavState, preventedScreenKey)
    }

    override fun didMountItems(uiManager: UIManager) {
        container.endUpdateBatch()
    }

    /**
     * Called by [TabsHostViewManager.onDropViewInstance] when this view is recycled.
     * Idempotent: safe to call multiple times.
     */
    internal fun tearDown() {
        container.removeNavigationStateObserver(this)
        container.tearDown()
        UIManagerHelper
            .getFabricUIManagerNotNull(reactContext)
            .removeUIManagerEventListener(this)
    }

    override fun willDispatchViewUpdates(uiManager: UIManager) = Unit

    override fun willMountItems(uiManager: UIManager) {
        container.beginUpdateBatch()
    }

    override fun didDispatchMountItems(uiManager: UIManager) = Unit

    override fun didScheduleMountItems(uiManager: UIManager) = Unit

    companion object {
        const val TAG = "TabsHost"
    }
}
