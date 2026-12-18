package com.swmansion.rnscreens.core.containers.tabs.container

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.Configuration
import android.view.Gravity
import android.view.MenuItem
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.widget.FrameLayout
import android.widget.ScrollView
import androidx.appcompat.view.ContextThemeWrapper
import androidx.coordinatorlayout.widget.CoordinatorLayout
import androidx.core.graphics.Insets
import androidx.core.view.NestedScrollingChildHelper
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.children
import androidx.core.view.isVisible
import androidx.core.view.size
import androidx.core.widget.NestedScrollView
import androidx.fragment.app.FragmentManager
import com.google.android.material.R
import com.google.android.material.behavior.HideViewOnScrollBehavior
import com.swmansion.rnscreens.core.common.colorscheme.ColorScheme
import com.swmansion.rnscreens.core.common.colorscheme.ColorSchemeCoordinator
import com.swmansion.rnscreens.core.common.colorscheme.ColorSchemeListener
import com.swmansion.rnscreens.core.common.colorscheme.ColorSchemeProviding
import com.swmansion.rnscreens.core.common.safearea.EdgeInsets
import com.swmansion.rnscreens.core.common.safearea.InheritedInterfaceInsetsController
import com.swmansion.rnscreens.core.common.safearea.OnInterfaceInsetsChangeListener
import com.swmansion.rnscreens.core.common.safearea.SafeAreaProvider
import com.swmansion.rnscreens.core.common.text.FontResolver
import com.swmansion.rnscreens.core.containers.common.Container
import com.swmansion.rnscreens.core.containers.common.ContainerItem
import com.swmansion.rnscreens.core.containers.common.ContainerUpdateScheduler
import com.swmansion.rnscreens.core.containers.common.ParentContainerItemRegistry
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsAppearance
import com.swmansion.rnscreens.core.containers.tabs.appearance.TabsAppearanceCoordinator
import com.swmansion.rnscreens.core.containers.tabs.item.TabsContainerItem
import com.swmansion.rnscreens.core.containers.tabs.item.TabsContainerItemDelegate
import com.swmansion.rnscreens.core.containers.tabs.item.TabsItemInvalidationFlags
import com.swmansion.rnscreens.core.containers.tabs.item.TabsScreenFragment
import com.swmansion.rnscreens.core.containers.tabs.item.TabsScreenFragmentDelegate
import com.swmansion.rnscreens.core.utils.RNSLog
import com.swmansion.rnscreens.core.utils.ViewIdProviding
import com.swmansion.rnscreens.core.utils.createTransactionWithReordering
import java.lang.ref.WeakReference
import kotlin.properties.Delegates

/**
 * View that hosts the bottom navigation bar and the currently selected tab's content.
 *
 * Public API surface (the only contract third-party native consumers should rely on) is
 * grouped under the `Public API` region below. Members in `Host-internal API` and other
 * regions are implementation detail — the host (`TabsHost`) is the only intended caller
 * and these can change without notice.
 */
@SuppressLint("ViewConstructor") // Created only by us. Should never be restored.
class TabsContainer internal constructor(
    private val context: Context,
    private val delegate: WeakReference<TabsContainerDelegate>,
    private val viewIdProvider: ViewIdProviding,
    titleFontResolver: FontResolver,
    bottomNavigationViewFactory: (Context) -> TabsBottomNavigationView = ::TabsBottomNavigationView,
) : CoordinatorLayout(context),
    Container,
    ColorSchemeProviding,
    TabsContainerItemDelegate,
    TabsScreenFragmentDelegate,
    SafeAreaProvider {
    init {
        id = viewIdProvider.generateViewId()
    }

    private inner class SpecialEffectsHandler {
        fun handleRepeatedTabSelection(): Boolean {
            val selectedItem = this@TabsContainer.selectedTab.item

            if (selectedItem.shouldUseRepeatedTabSelectionPopToRootSpecialEffect) {
                if (selectedItem.resolveNestedContainer()?.requestPopToRoot() == true) {
                    return true
                }
            }
            if (selectedItem.shouldUseRepeatedTabSelectionScrollToTopSpecialEffect) {
                val scrollView = selectedItem.findContentScrollView()
                scrollView?.let { return trySmoothScrollToTop(it) }
            }
            return false
        }

        /**
         * Attempts to scroll to top if the passed view is a `ScrollView` or `NestedScrollView`
         */
        private fun trySmoothScrollToTop(maybeScrollView: ViewGroup): Boolean {
            if (maybeScrollView.scrollY <= 0) return false
            when (maybeScrollView) {
                is ScrollView -> maybeScrollView.smoothScrollTo(maybeScrollView.scrollX, 0)
                is NestedScrollView -> maybeScrollView.smoothScrollTo(maybeScrollView.scrollX, 0)
                else -> return false
            }
            return true
        }
    }

    private var navState: TabsNavigationState = TabsNavigationState.EMPTY
    private var lastUINavState: TabsNavigationState = TabsNavigationState.EMPTY
    private val tabsModel: MutableList<TabsScreenFragment> = arrayListOf()

    private val parentContainerRegistry = ParentContainerItemRegistry()

    internal var rejectStaleNavigationStateUpdates: Boolean = false

    internal val selectedTab: TabsScreenFragment
        get() =
            checkNotNull(getFragmentForScreenKey(navState.selectedScreenKey)) { "[RNScreens] No selected tab present" }

    internal val invalidationFlags = TabsContainerInvalidationFlags()

    private var pendingStateUpdateRequest: TabsNavigationStateUpdateRequest? = null

    private fun requirePendingStateUpdateRequest(): TabsNavigationStateUpdateRequest =
        checkNotNull(pendingStateUpdateRequest) { "[RNScreens] Attempt to require nullish pendingStateUpdateRequest" }

    /**
     * Denotes whether container is currently performing update triggered by the `pendingStateUpdateRequest`.
     */
    private var isInExternalOperationContext: Boolean = false

    private var fragmentManager: FragmentManager? = null
    private val requireFragmentManager: FragmentManager
        get() = checkNotNull(fragmentManager) { "[RNScreens] Attempt to use nullish FragmentManager" }

    private val themedContext =
        ContextThemeWrapper(
            context,
            R.style.Theme_Material3_DayNight_NoActionBar,
        )

    internal val bottomNavigationView: TabsBottomNavigationView =
        bottomNavigationViewFactory(themedContext).apply {
            layoutParams =
                LayoutParams(
                    LayoutParams.MATCH_PARENT,
                    LayoutParams.WRAP_CONTENT,
                ).apply { gravity = Gravity.BOTTOM }
        }

    private val specialEffectsHandler = SpecialEffectsHandler()
    private val colorSchemeCoordinator = ColorSchemeCoordinator()

    private val observerRegistry = TabsNavigationStateObserverRegistry()

    internal var colorScheme: ColorScheme by colorSchemeCoordinator::colorScheme
    internal var tabBarRespectsIMEInsets: Boolean = false

    private val contentView: FrameLayout =
        FrameLayout(context).apply {
            layoutParams =
                LayoutParams(
                    LayoutParams.MATCH_PARENT,
                    LayoutParams.MATCH_PARENT,
                )
            id = viewIdProvider.generateViewId()
        }

    private val appearanceCoordinator =
        TabsAppearanceCoordinator(bottomNavigationView, tabsModel, titleFontResolver)

    private val a11yCoordinator = TabsHostA11yCoordinator(bottomNavigationView)

    private val interfaceInsetsChangeListeners = mutableListOf<OnInterfaceInsetsChangeListener>()

    private val inheritedInterfaceInsetsController =
        InheritedInterfaceInsetsController(this, ::updateInterfaceInsets)

    // Measured from the edges of this view.
    private var interfaceInsets = EdgeInsets.ZERO

    private var dispatchedSystemInsets = EdgeInsets.ZERO

    internal var tabBarHidden: Boolean by Delegates.observable(false) { _, oldValue, newValue ->
        if (newValue != oldValue) {
            invalidationFlags.isNavigationMenuAppearanceInvalidated = true
            updateScheduler.requestUpdate()
        }
    }

    private val hideOnScrollBehavior =
        HideViewOnScrollBehavior<TabsBottomNavigationView>(HideViewOnScrollBehavior.EDGE_BOTTOM)

    internal var tabBarHideOnScroll: Boolean by Delegates.observable(false) { _, oldValue, newValue ->
        if (newValue != oldValue) {
            // Without the behavior nothing brings back a tab bar that it moved out.
            hideOnScrollBehavior.slideIn(bottomNavigationView, false)

            val params = bottomNavigationView.layoutParams as LayoutParams
            params.behavior = if (newValue) hideOnScrollBehavior else null
            bottomNavigationView.layoutParams = params
        }
    }

    init {
        addView(contentView)
        addView(bottomNavigationView)

        bottomNavigationView.setOnItemSelectedListener(this::onMenuItemSelected)
        invalidationFlags.invalidateAll()
    }

    // region Public API (third-party stable)

    /**
     * Current navigation state of the container.
     * Returns [TabsNavigationState.EMPTY] before the first tab is selected.
     */
    val navigationState: TabsNavigationState
        get() = navState

    /**
     * Queue a navigation state update. The container applies it with its next scheduled update;
     * call [flushPendingUpdates] to apply it right away.
     */
    fun submitSelectionOfTabsScreenWithKey(screenKey: String) {
        setPendingNavigationStateUpdate(
            TabsNavigationStateUpdateRequest(
                screenKey,
                navigationState.provenance,
                TabsActionOrigin.PROGRAMMATIC_NATIVE,
            ),
        )
    }

    /**
     * Apply any pending invalidations and state updates in a single coordinated pass, right away
     * instead of with the next scheduled update. No-op when nothing is dirty or the view is detached.
     */
    fun flushPendingUpdates() = updateScheduler.flush()

    fun addNavigationStateObserver(observer: TabsNavigationStateObserver): Boolean = observerRegistry.add(observer)

    fun removeNavigationStateObserver(observer: TabsNavigationStateObserver): Boolean = observerRegistry.remove(observer)

    // endregion

    // region Host-internal API

    /**
     * Queue a navigation state update. The container applies it with its next scheduled update;
     * call [flushPendingUpdates] to apply it right away.
     */
    internal fun setPendingNavigationStateUpdate(request: TabsNavigationStateUpdateRequest?) {
        pendingStateUpdateRequest = request
        invalidationFlags.isSelectedTabInvalidated = request != null
        if (request != null) {
            updateScheduler.requestUpdate()
        }
    }

    internal fun addItemAt(
        index: Int,
        item: TabsContainerItem,
    ) {
        tabsModel.add(index, TabsScreenFragment(item, viewIdProvider.generateViewId(), WeakReference(this)))
        item.setConfigurationObserver { flags -> onItemInvalidated(item, flags) }
        invalidationFlags.invalidateAll()
        updateScheduler.requestUpdate()
    }

    internal fun removeItemAt(index: Int): TabsContainerItem? =
        tabsModel.removeAt(index).item.also {
            it.setConfigurationObserver(null)
            invalidationFlags.invalidateAll()
            updateScheduler.requestUpdate()
        }

    internal fun removeItem(item: TabsContainerItem): Boolean =
        tabsModel.removeIf { it.item === item }.also { isRemoved ->
            if (isRemoved) {
                item.setConfigurationObserver(null)
                invalidationFlags.invalidateAll()
                updateScheduler.requestUpdate()
            }
        }

    internal fun removeAllItems() {
        tabsModel.forEach { it.item.setConfigurationObserver(null) }
        tabsModel.clear()
        invalidationFlags.invalidateAll()
        updateScheduler.requestUpdate()
    }

    internal fun setupFragmentManager() {
        fragmentManager =
            checkNotNull(delegate.get()) {
                "[RNScreens] TabsContainer has no delegate to resolve the fragment manager from"
            }.resolveFragmentManager()
    }

    internal fun teardownFragmentManager() {
        fragmentManager = null
    }

    /**
     * Idempotent teardown. Releases observer references and clears any pending operation.
     * Called by the host on view lifecycle end. Note: named `tearDown` (not `invalidate`) to avoid
     * shadowing [android.view.View.invalidate].
     */
    internal fun tearDown() {
        observerRegistry.clear()
        setPendingNavigationStateUpdate(null)
        updateScheduler.cancel()
    }

    // endregion

    // region View lifecycle / insets / appearance

    override fun onAttachedToWindow() {
        RNSLog.d(TAG, "TabsContainer [$id] attached to window")

        super.onAttachedToWindow()

        parentContainerRegistry.attach(this)
        setupFragmentManager()

        // When TabsContainer is reattached to window, it might find new fragment manager (other
        // than previous instance, e.g. in Stack v4 when screen is pushed & popped over screen with
        // Tabs). In such case, we need to re-add currently selected tab screen fragment. As there
        // might be another operation pending, we need to make sure that the state is restored
        // before flushPendingUpdates is called. That's why inside restoreNavigationStateIfNeeded
        // we're committing the transaction synchronously. This might lead to a crash if another
        // transaction is currently being committed. If this happens to be problematic, we might need
        // to reevaluate our approach. See #4035.
        if (navState.isNotEmpty()) {
            restoreNavigationStateIfNeeded()
        }

        flushPendingUpdates()

        colorSchemeCoordinator.setup(this) { uiNightMode ->
            applyDayNightUiMode(uiNightMode)
        }

        inheritedInterfaceInsetsController.onViewAttachedToWindow()
    }

    override fun onDetachedFromWindow() {
        inheritedInterfaceInsetsController.onViewDetachedFromWindow()
        super.onDetachedFromWindow()
        teardownFragmentManager()
        parentContainerRegistry.detach(this)
        colorSchemeCoordinator.teardown()
    }

    override fun onConfigurationChanged(newConfig: Configuration?) {
        super.onConfigurationChanged(newConfig)
        colorSchemeCoordinator.onConfigurationChanged(newConfig)
    }

    override fun dispatchApplyWindowInsets(insets: WindowInsets?): WindowInsets? {
        // On Android versions prior to R, insets dispatch is broken.
        // In order to mitigate this, we override dispatchApplyWindowInsets with
        // correct implementation. To simplify it, we skip the call to TabsHost's
        // onApplyWindowInsets. We also use this method to dispatch different insets to
        // BottomNavigationView so that IME inset can be controlled via prop.
        if (insets?.isConsumed ?: true) {
            return insets
        }

        dispatchedSystemInsets =
            EdgeInsets.fromSystemBarsAndDisplayCutout(WindowInsetsCompat.toWindowInsetsCompat(insets, this))

        for (child in children) {
            if (child === bottomNavigationView) {
                val insetsForBottomNavigationView = getInsetsForBottomNavigationView(insets)
                child.dispatchApplyWindowInsets(insetsForBottomNavigationView)
            } else {
                child.dispatchApplyWindowInsets(insets)
            }
        }

        return insets
    }

    override fun addOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener) {
        interfaceInsetsChangeListeners.add(listener)
    }

    override fun removeOnInterfaceInsetsChangeListener(listener: OnInterfaceInsetsChangeListener) {
        interfaceInsetsChangeListeners.remove(listener)
    }

    override fun getInterfaceInsets(): EdgeInsets = interfaceInsets

    override fun getDispatchedSystemInsets(): EdgeInsets = dispatchedSystemInsets

    private fun updateInterfaceInsets() {
        val newInterfaceInsets = resolveInterfaceInsets()
        if (newInterfaceInsets != interfaceInsets) {
            interfaceInsets = newInterfaceInsets
            interfaceInsetsChangeListeners.forEach { it.onInterfaceInsetsChange(newInterfaceInsets) }
        }
    }

    override fun getResolvedUiNightMode() = colorSchemeCoordinator.getResolvedUiNightMode()

    override fun addColorSchemeListener(listener: ColorSchemeListener) = colorSchemeCoordinator.addColorSchemeListener(listener)

    override fun removeColorSchemeListener(listener: ColorSchemeListener) = colorSchemeCoordinator.removeColorSchemeListener(listener)

    // endregion

    // region Nested scrolling

    // A coordinator layout that takes a nested scroll does not pass it to its ancestors. This one
    // passes it on. The tab bar takes nothing of a scroll, so the ancestors get the same values.
    private val nestedScrollingChildHelper =
        NestedScrollingChildHelper(this).apply { isNestedScrollingEnabled = true }

    override fun onStartNestedScroll(
        child: View,
        target: View,
        axes: Int,
        type: Int,
    ): Boolean {
        val isAccepted = super.onStartNestedScroll(child, target, axes, type)
        if (isAccepted) {
            nestedScrollingChildHelper.startNestedScroll(axes, type)
        }
        return isAccepted
    }

    override fun onNestedPreScroll(
        target: View,
        dx: Int,
        dy: Int,
        consumed: IntArray,
        type: Int,
    ) {
        super.onNestedPreScroll(target, dx, dy, consumed, type)
        nestedScrollingChildHelper.dispatchNestedPreScroll(dx, dy, consumed, null, type)
    }

    override fun onNestedScroll(
        target: View,
        dxConsumed: Int,
        dyConsumed: Int,
        dxUnconsumed: Int,
        dyUnconsumed: Int,
        type: Int,
        consumed: IntArray,
    ) {
        super.onNestedScroll(target, dxConsumed, dyConsumed, dxUnconsumed, dyUnconsumed, type, consumed)
        nestedScrollingChildHelper.dispatchNestedScroll(
            dxConsumed,
            dyConsumed,
            dxUnconsumed,
            dyUnconsumed,
            null,
            type,
            consumed,
        )
    }

    override fun onStopNestedScroll(
        target: View,
        type: Int,
    ) {
        super.onStopNestedScroll(target, type)
        nestedScrollingChildHelper.stopNestedScroll(type)
    }

    // endregion

    // region Update scheduling

    /**
     * Every invalidation requests an update; the scheduler coalesces the requests into a single
     * [performContainerUpdateIfNeeded]. Outside a batch (e.g. an icon loaded asynchronously) the
     * update is posted to the main thread's message queue.
     */
    private val updateScheduler = ContainerUpdateScheduler(::performContainerUpdateIfNeeded)

    /**
     * Announces that the host is applying a batch of updates (e.g. a React transaction). Updates
     * requested until [endUpdateBatch] are applied together, once, when the batch ends.
     */
    internal fun beginUpdateBatch() = updateScheduler.beginBatch()

    internal fun endUpdateBatch() = updateScheduler.endBatch()

    // endregion

    // region Tab configuration changes

    /**
     * Maps a tab's fine-grained [flags] to tab bar updates: the menu item records them, so its next
     * update ([applyPendingMenuItemChanges]) re-applies only the invalidated parts, and the container
     * decides what to run (bar-wide changes such as `APPEARANCE` go through the whole-bar update).
     */
    private fun onItemInvalidated(
        item: TabsContainerItem,
        flags: TabsItemInvalidationFlags,
    ) {
        val fragment = getFragmentForItem(item) ?: return
        bottomNavigationView.invalidateMenuItem(fragment.menuItemId, flags)

        if (flags.containsAny(TabsItemInvalidationFlags.ICON_SIZE or TabsItemInvalidationFlags.ACTIVE_INDICATOR_SIZE)) {
            // Icon box is bar-wide, so this must run even when the changed tab is not selected.
            // Skip when detached; reattachment reapplies the full appearance anyway.
            if (isAttachedToWindow) {
                invalidationFlags.isNavigationMenuAppearanceInvalidated = true
            }
        } else if (flags.containsAny(TabsItemInvalidationFlags.APPEARANCE)) {
            if (isAttachedToWindow && selectedTab.item === item) {
                invalidationFlags.isNavigationMenuAppearanceInvalidated = true
            }
        }

        if (flags.containsAny(TabsItemInvalidationFlags.MENU_ITEM_ATTRIBUTES)) {
            invalidationFlags.isMenuItemsInvalidated = true
        }

        if (invalidationFlags.any()) {
            updateScheduler.requestUpdate()
        }
    }

    private fun updateMenuItem(item: TabsContainerItem) {
        getMenuItemForItem(item)?.let { menuItem ->
            applyPendingMenuItemChanges(menuItem, item, selectedTab.item.appearance, appearanceCoordinator.resolveIconBoxDp())
        }
    }

    /**
     * The only consumer of a menu item's pending flags: takes them off the menu item's state, then
     * each coordinator applies the parts it owns.
     */
    private fun applyPendingMenuItemChanges(
        menuItem: MenuItem,
        item: TabsContainerItem,
        appearance: TabsAppearance?,
        iconBoxDp: Float,
    ) {
        val flags = bottomNavigationView.menuItemState(menuItem.itemId).consumePendingFlags()
        appearanceCoordinator.updateMenuItemAppearance(themedContext, menuItem, item, appearance, iconBoxDp, flags)
        if (flags.containsAny(TabsItemInvalidationFlags.ACCESSIBILITY)) {
            if (!a11yCoordinator.setA11yPropertiesToTabItem(menuItem, item)) {
                // The menu item's view doesn't exist yet; keep it pending for the menu item's next update.
                bottomNavigationView.invalidateMenuItem(menuItem.itemId, TabsItemInvalidationFlags.ACCESSIBILITY)
            }
        }
    }

    // endregion

    // region TabsContainerItemDelegate impl

    override fun getFragmentForItem(item: TabsContainerItem): TabsScreenFragment? = tabsModel.find { it.item === item }

    // endregion

    // region TabsScreenFragmentDelegate impl

    override fun onFragmentConfigurationChanged(config: Configuration) = onConfigurationChanged(config)

    // endregion

    // region Private helpers

    /**
     * The update the [updateScheduler] runs. Skipped while detached: [onAttachedToWindow] flushes.
     */
    private fun performContainerUpdateIfNeeded() {
        if (invalidationFlags.any() && isAttachedToWindow) {
            performContainerUpdate()
        }
    }

    /**
     * This is where programmatic update flow starts.
     * This includes any JS-triggered action (navigation state update, prop update, etc.)
     * and native programmatic actions - tab change.
     *
     * This method is supposed to perform all the necessary steps, satisfying all invalidation
     * signals in a coordinated manner.
     *
     * The update actions are split into three phases: pre-, selection change, and post-.
     * Pre-selection actions are run only here, in programmatic flow. This is not a hard requirement,
     * it is just not needed now.
     *
     * Post-selection actions are performed here, or in [onMenuItemSelected] for user selections.
     *
     * The selected tab update takes place here only for programmatic changes.
     * User triggered changes have separate entry-point: [onMenuItemSelected].
     */
    private fun performContainerUpdate() {
        performPreSelectedTabUpdateActions()
        performSelectedTabUpdateIfNeeded()
        performPostSelectedTabUpdateActions()
    }

    private fun performPreSelectedTabUpdateActions() {
        updateNavigationMenuStructureIfNeeded()
    }

    private fun performPostSelectedTabUpdateActions() {
        updateBottomNavigationViewAppearanceIfNeeded()
        updateMenuItemsIfNeeded()
    }

    /**
     * Applies the menu items' pending per-item changes. Runs after the whole-bar appearance update,
     * which already consumed the pending flags of every menu item it updated.
     */
    private fun updateMenuItemsIfNeeded() {
        // Nothing is selected yet; the appearance update that follows the first selection applies them.
        if (!invalidationFlags.isMenuItemsInvalidated || navState.isEmpty()) {
            return
        }
        invalidationFlags.isMenuItemsInvalidated = false
        tabsModel.forEach { updateMenuItem(it.item) }
    }

    private fun updateNavigationMenuStructureIfNeeded() {
        if (invalidationFlags.isNavigationMenuStructureInvalidated) {
            invalidationFlags.isNavigationMenuStructureInvalidated = false
            updateNavigationMenuStructure()
        }
    }

    private fun performSelectedTabUpdateIfNeeded() {
        if (invalidationFlags.isSelectedTabInvalidated) {
            invalidationFlags.isSelectedTabInvalidated = false
            performSelectedTabUpdate()
        }
    }

    private fun updateBottomNavigationViewAppearanceIfNeeded() {
        if (invalidationFlags.isNavigationMenuAppearanceInvalidated) {
            invalidationFlags.isNavigationMenuAppearanceInvalidated = false
            // Accessibility is re-applied to every tab together with the bar's appearance.
            bottomNavigationView.invalidateAllMenuItems(TabsItemInvalidationFlags.ACCESSIBILITY)
            updateBottomNavigationViewAppearance()
        }
    }

    private fun performSelectedTabUpdate() {
        if (pendingStateUpdateRequest == null) {
            RNSLog.w(
                TAG,
                "TabsContainer::performSelectedTabUpdate called w/o pending operation; skipping update",
            )
            return
        }

        val stateUpdateRequest = requirePendingStateUpdateRequest()

        val nextSelectedMenuItemId =
            checkNotNull(getMenuItemIdForFragment(requireFragmentForScreenKey(stateUpdateRequest.selectedScreenKey))) {
                "[RNScreens] Failed to find Menu Item for screenKey: ${stateUpdateRequest.selectedScreenKey}"
            }

        if (rejectStaleNavigationStateUpdates && isNavigationStateStale(stateUpdateRequest)) {
            observerRegistry.emitOnNavigationStateUpdateRejected(
                navState,
                stateUpdateRequest,
                TabsNavigationStateRejectionReason.STALE,
            )
            pendingStateUpdateRequest = null
            return
        }

        if (bottomNavigationView.selectedItemId != nextSelectedMenuItemId || navState.isEmpty()) {
            isInExternalOperationContext = true
            // This triggers [onMenuItemSelected], where we perform the actual update with the request's
            // action origin.
            bottomNavigationView.selectedItemId = nextSelectedMenuItemId
            isInExternalOperationContext = false
        } else {
            observerRegistry.emitOnNavigationStateUpdateRejected(
                navState,
                stateUpdateRequest,
                TabsNavigationStateRejectionReason.REPEATED,
            )
        }

        pendingStateUpdateRequest = null
    }

    private fun updateNavigationMenuStructure() {
        val menu = bottomNavigationView.menu
        val isMenuInSync =
            menu.size == tabsModel.size &&
                tabsModel.withIndex().all { (index, fragment) ->
                    menu.getItem(index).itemId == fragment.menuItemId
                }

        if (isMenuInSync) {
            return
        }
        menu.clear()
        tabsModel.forEach { fragment ->
            menu.getOrCreateMenuItemForFragment(fragment)
        }
        bottomNavigationView.resetMenuItemStates()
    }

    private fun updateBottomNavigationViewAppearance() {
        RNSLog.d(TAG, "updateBottomNavigationViewAppearance")

        updateTabBarAppearance()

        post {
            requestLayout()
        }
    }

    private fun updateNavigationStateAndSelectedFragment(
        nextSelectedFragment: TabsScreenFragment,
        actionOrigin: TabsActionOrigin,
    ): Boolean {
        if (navState.isEmpty()) {
            check(isInExternalOperationContext && pendingStateUpdateRequest != null)
            initNavigationState(nextSelectedFragment.requireItemKey)
            applyInitialStateToFragmentManagerSync(nextSelectedFragment)
            return true
        }

        val currentSelectedFragment = selectedTab

        if (nextSelectedFragment === currentSelectedFragment) {
            progressNavigationState(navState.selectedScreenKey, actionOrigin)
            return true
        }

        progressNavigationState(nextSelectedFragment.requireItemKey, actionOrigin)
        applyNextSelectedFragmentToFragmentManagerSync(
            currentSelectedFragment,
            nextSelectedFragment,
        )
        // The content of the new tab may not scroll, so nothing else brings back a tab bar that
        // moved out.
        hideOnScrollBehavior.slideIn(bottomNavigationView)
        return true
    }

    private fun applyInitialStateToFragmentManagerSync(nextSelectedFragment: TabsScreenFragment) {
        requireFragmentManager
            .createTransactionWithReordering()
            .let {
                tabsModel.forEach { fragment ->
                    it.add(contentView.id, fragment)
                    it.detach(fragment)
                }
                it.attach(nextSelectedFragment)
            }.commitNowAllowingStateLoss()
    }

    private fun applyNextSelectedFragmentToFragmentManagerSync(
        currSelectedFragment: TabsScreenFragment,
        nextSelectedFragment: TabsScreenFragment,
    ) {
        requireFragmentManager
            .createTransactionWithReordering()
            .let {
                it.detach(currSelectedFragment)
                it.attach(nextSelectedFragment)
            }.commitNowAllowingStateLoss()
    }

    private fun initNavigationState(selectedScreenKey: String) {
        check(navState.isEmpty()) { "[RNScreens] Navigation state is already initialized!" }
        navState = TabsNavigationState(selectedScreenKey, 0)
    }

    private fun progressNavigationState(
        selectedScreenKey: String,
        actionOrigin: TabsActionOrigin,
    ) {
        navState = TabsNavigationState(selectedScreenKey, navState.provenance + 1)
        if (actionOrigin != TabsActionOrigin.PROGRAMMATIC_JS) {
            lastUINavState = navState
        }
    }

    private fun onMenuItemSelected(item: MenuItem): Boolean {
        RNSLog.d(TAG, "Item selected $item")

        val currSelectedFragment = if (navState.isNotEmpty()) selectedTab else null
        val nextSelectedFragment =
            checkNotNull(getFragmentForMenuItemId(item.itemId)) {
                "[RNScreens] Can not select item with id: ${item.itemId} - associated fragment does not exist"
            }

        val isRepeated = nextSelectedFragment === currSelectedFragment

        val actionOrigin =
            if (isInExternalOperationContext) {
                requirePendingStateUpdateRequest().actionOrigin
            } else {
                TabsActionOrigin.USER
            }

        // If this is user action we test whether it should be prevented before we progress the state.
        if (!isRepeated && actionOrigin == TabsActionOrigin.USER && nextSelectedFragment.isPreventNativeSelectionEnabled) {
            observerRegistry.emitOnNavigationStateUpdatePrevented(
                navState,
                nextSelectedFragment.requireItemKey,
            )
            return false
        }

        val stateChanged =
            updateNavigationStateAndSelectedFragment(nextSelectedFragment, actionOrigin)

        val hasTriggeredSpecialEffect =
            if (isRepeated) specialEffectsHandler.handleRepeatedTabSelection() else false

        if (stateChanged && !isRepeated) {
            // If we've effectively changed the tab, we need to raise appropriate flags. Programmatic
            // changes apply them in [performContainerUpdate], right after this listener returns.
            invalidationFlags.invalidateOnSelectedTabChanged()
            if (actionOrigin == TabsActionOrigin.USER) {
                applySelectedTabChangeOnUserSelection()
            }
        }

        if (stateChanged) {
            observerRegistry.emitOnNavigationStateUpdate(
                navState,
                isRepeated = isRepeated,
                hasTriggeredSpecialEffect = hasTriggeredSpecialEffect,
                actionOrigin = actionOrigin,
            )
        }

        // Block other callbacks
        return true
    }

    /**
     * A user selection (a tap, or a direct `selectedItemId` assignment) has no container update of its
     * own. Apply the new tab's appearance right away, so that the frame showing the new selection shows
     * its appearance too.
     *
     * We're inside Material's `performItemAction`, before it checks the selected item, so only the
     * post-selection actions may run here: a menu rebuild would leave Material checking an item that's
     * no longer in the menu. No rebuild is pending at tap time today, since structure changes are
     * applied at the end of the React transaction that raised them and taps never happen inside one.
     * Should one be pending, the whole update is left to the scheduler.
     */
    private fun applySelectedTabChangeOnUserSelection() {
        if (invalidationFlags.isNavigationMenuStructureInvalidated) {
            updateScheduler.requestUpdate()
            return
        }
        performPostSelectedTabUpdateActions()
    }

    /**
     * When Tabs are reattached to window, they might find new fragment manager. In this case we
     * need to restore navigation state. We're committing the transaction synchronously so that any
     * following operations have valid restored state before their execution.
     *
     * This function is a no-op if navigation state is empty.
     */
    private fun restoreNavigationStateIfNeeded() {
        if (navState.isEmpty()) {
            return
        }

        val currentFragments =
            requireFragmentManager.fragments
                .filterIsInstance<TabsScreenFragment>()
                .filter { it in tabsModel }
                .toList()

        // We expect at most a single fragment added (detached fragments are not returned from
        // FragmentManager.getFragments call) and it being the currently selected tab.
        val isInUpToDateState =
            currentFragments.size == 1 && currentFragments.first() === selectedTab
        if (isInUpToDateState) {
            return
        } else if (currentFragments.isEmpty()) {
            applyInitialStateToFragmentManagerSync(selectedTab)
        } else {
            error("[RNScreens] Unexpected fragment manager state.")
        }
    }

    private fun applyDayNightUiMode(uiMode: Int) {
        // update the appearance when user toggles between dark/light mode
        when (uiMode) {
            Configuration.UI_MODE_NIGHT_YES -> {
                themedContext.setTheme(R.style.Theme_Material3_Dark_NoActionBar)
            }

            Configuration.UI_MODE_NIGHT_NO -> {
                themedContext.setTheme(R.style.Theme_Material3_Light_NoActionBar)
            }

            else -> {
                themedContext.setTheme(R.style.Theme_Material3_DayNight_NoActionBar)
            }
        }

        updateTabBarAppearance()
    }

    /**
     * Applies the selected tab's appearance to the whole bar, then every menu item's pending changes.
     */
    private fun updateTabBarAppearance() {
        val appearance = selectedTab.item.appearance
        val iconBoxDp = appearanceCoordinator.updateBarAppearance(themedContext, appearance, tabBarHidden)
        // Badge colours come from the selected tab's appearance.
        bottomNavigationView.invalidateAllMenuItems(TabsItemInvalidationFlags.BADGE)
        tabsModel.forEach { fragment ->
            applyPendingMenuItemChanges(
                bottomNavigationView.requireMenuItem(fragment.menuItemId),
                fragment.item,
                appearance,
                iconBoxDp,
            )
        }
        appearanceCoordinator.updateFontStyles(themedContext, appearance) // It needs to be updated after the menu items
    }

    private fun getFragmentForMenuItemId(itemId: Int): TabsScreenFragment? = tabsModel.find { it.menuItemId == itemId }

    private fun getMenuItemIdForFragment(tabsScreenFragment: TabsScreenFragment): Int? =
        tabsScreenFragment.menuItemId.takeIf { tabsModel.any { it === tabsScreenFragment } }

    private fun getSelectedTabsScreenFragmentId(): Int? =
        tabsModel
            .indexOfFirst { it.requireItemKey == navState.selectedScreenKey }
            .takeIf { it != -1 }

    private fun getMenuItemForItem(item: TabsContainerItem): MenuItem? =
        tabsModel
            .find { it.item === item }
            ?.let { fragment -> bottomNavigationView.findMenuItem(fragment.menuItemId) }

    private fun getFragmentForScreenKey(screenKey: String): TabsScreenFragment? = tabsModel.find { it.requireItemKey == screenKey }

    private fun requireFragmentForScreenKey(screenKey: String): TabsScreenFragment =
        checkNotNull(getFragmentForScreenKey(screenKey)) {
            "[RNScreens] Requested fragment for key: $screenKey does not exist"
        }

    // The height of the part of the tab bar that is above the bottom edge of this view. A hidden
    // tab bar is `GONE` and keeps its last frame.
    private fun visibleTabBarHeight(): Float =
        if (bottomNavigationView.isVisible) (height - bottomNavigationView.y).coerceAtLeast(0f) else 0f

    // On each edge the larger of the inherited inset and the tab bar.
    private fun resolveInterfaceInsets(): EdgeInsets =
        EdgeInsets.max(
            inheritedInterfaceInsetsController.insetsOverlapping(this),
            EdgeInsets(0.0f, 0.0f, 0.0f, visibleTabBarHeight()),
        )

    private fun getInsetsForBottomNavigationView(insets: WindowInsets): WindowInsets? {
        if (tabBarRespectsIMEInsets) {
            return insets
        }

        val compatInsets = WindowInsetsCompat.toWindowInsetsCompat(insets, this)

        return WindowInsetsCompat
            .Builder(compatInsets)
            .setInsets(WindowInsetsCompat.Type.ime(), Insets.NONE)
            .build()
            .toWindowInsets()
    }

    private fun isNavigationStateStale(request: TabsNavigationStateUpdateRequest): Boolean {
        if (navState.isEmpty() || lastUINavState.isEmpty()) return false
        return request.baseProvenance < lastUINavState.provenance
    }

    // endregion

    // region Container

    override fun resolveCurrentContentScrollView(): ViewGroup? {
        // We assume here that the selectedTab actually corresponds to whats in FragmentManager
        return selectedTab.item.findContentScrollView()
    }

    // Only the active item is consulted - a preventing screen inside an inactive tab
    // does not veto the dismissal.
    override fun wantsToPreventStackNativeDismiss(): ContainerItem? =
        if (navState.isNotEmpty()) {
            selectedTab.item.wantsToPreventStackNativeDismiss()
        } else {
            null
        }

    // Tabs have no stack of their own - the request goes to the selected tab's nested container.
    override fun requestPopToRoot(): Boolean =
        navState.isNotEmpty() && selectedTab.item.resolveNestedContainer()?.requestPopToRoot() == true

    // endregion

    companion object {
        const val TAG = "TabsContainer"
    }
}

internal class TabsContainerInvalidationFlags(
    var isSelectedTabInvalidated: Boolean = false,
    var isNavigationMenuAppearanceInvalidated: Boolean = false,
    var isNavigationMenuStructureInvalidated: Boolean = false,
    var isMenuItemsInvalidated: Boolean = false,
) {
    internal fun any(): Boolean =
        isSelectedTabInvalidated ||
            isNavigationMenuAppearanceInvalidated ||
            isNavigationMenuStructureInvalidated ||
            isMenuItemsInvalidated

    internal fun invalidateAll() {
        isSelectedTabInvalidated = true
        isNavigationMenuAppearanceInvalidated = true
        isNavigationMenuStructureInvalidated = true
        isMenuItemsInvalidated = true
    }

    internal fun invalidateOnSelectedTabChanged() {
        isNavigationMenuAppearanceInvalidated = true
    }
}
