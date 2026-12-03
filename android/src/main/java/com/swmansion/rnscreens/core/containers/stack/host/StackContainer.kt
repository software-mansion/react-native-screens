package com.swmansion.rnscreens.core.containers.stack.host

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.Configuration
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.fragment.app.Fragment
import androidx.fragment.app.FragmentManager
import androidx.transition.Transition
import com.swmansion.rnscreens.core.common.colorscheme.ColorScheme
import com.swmansion.rnscreens.core.common.colorscheme.ColorSchemeCoordinator
import com.swmansion.rnscreens.core.common.colorscheme.ColorSchemeListener
import com.swmansion.rnscreens.core.common.colorscheme.ColorSchemeProviding
import com.swmansion.rnscreens.core.containers.common.Container
import com.swmansion.rnscreens.core.containers.common.ContainerItem
import com.swmansion.rnscreens.core.containers.common.ParentContainerItemRegistry
import com.swmansion.rnscreens.core.containers.stack.animation.ScreenTransitionProviding
import com.swmansion.rnscreens.core.containers.stack.animation.StackTransitionContext
import com.swmansion.rnscreens.core.containers.stack.animation.StackTransitionKind
import com.swmansion.rnscreens.core.containers.stack.animation.engine.TransitionSlot
import com.swmansion.rnscreens.core.containers.stack.animation.engine.UnderlayProviding
import com.swmansion.rnscreens.core.containers.stack.animation.resolveStackTransition
import com.swmansion.rnscreens.core.containers.stack.header.StackHeaderBackPressHandler
import com.swmansion.rnscreens.core.containers.stack.screen.StackContainerItem
import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment
import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragmentDelegate
import com.swmansion.rnscreens.core.utils.RNSLog
import com.swmansion.rnscreens.core.utils.ViewIdProviding
import com.swmansion.rnscreens.core.utils.isMeasured
import java.lang.ref.WeakReference

@SuppressLint("ViewConstructor") // Only we construct this view, it is never inflated.
internal class StackContainer(
    context: Context,
    private val delegate: WeakReference<StackContainerDelegate>,
    viewIdProvider: ViewIdProviding,
) : FrameLayout(context),
    Container,
    FragmentManager.OnBackStackChangedListener,
    ColorSchemeProviding,
    StackHeaderBackPressHandler,
    StackScreenFragmentDelegate,
    StackUpdateBatchStateProviding,
    ScreenTransitionProviding,
    UnderlayProviding {
    private var fragmentManager: FragmentManager? = null

    private fun requireFragmentManager(): FragmentManager =
        checkNotNull(fragmentManager) { "[RNScreens] Attempt to use nullish FragmentManager" }

    /**
     * Will crash in case parent does not implement StackContainerParent interface.
     */
    private fun containerParentOrNull(): StackContainerParent? = this.parent as StackContainerParent?

    private val parentContainerRegistry = ParentContainerItemRegistry()

    // region Navigation state

    /**
     * Owns the navigation state. Its [StackNavigationStateManager.stack] is the only model of the stack in the
     * container. It is the most up-to-date view of the stack and might be different from the state kept by
     * FragmentManager, as it is committed immediately, while operations on FragmentManager are scheduled.
     *
     * Every change of the stack is a transition, committed through the manager and then reported with
     * [notifyNavigationStateTransition].
     */
    private val navigationStateManager = StackNavigationStateManager()

    /**
     * Whether requests based on an invalidated state are rejected as stale.
     */
    internal var rejectStaleNavigationStateUpdates: Boolean = true

    /**
     * The last request submitted to the container, handled or not. Only a request with a different
     * [StackNavigationStateUpdateRequest.requestId] is a new request.
     */
    private var lastSubmittedNavigationStateRequest: StackNavigationStateUpdateRequest? = null

    /**
     * The last request submitted to the container that was not handled yet.
     */
    private var pendingNavigationStateRequest: StackNavigationStateUpdateRequest? = null

    private val observerRegistry = StackNavigationStateObserverRegistry()

    /**
     * Current navigation state of the container.
     * Returns [StackNavigationState.EMPTY] before the first transition.
     */
    val navigationState: StackNavigationState
        get() = navigationStateManager.navigationState

    /**
     * The fragments of the screens in the stack, from the bottom (the root) to the top. Read from
     * [navigationStateManager], which replaces the list on every commit instead of mutating it.
     */
    private val stack: List<StackScreenFragment>
        get() = navigationStateManager.stack

    fun addNavigationStateObserver(observer: StackNavigationStateObserver): Boolean = observerRegistry.add(observer)

    fun removeNavigationStateObserver(observer: StackNavigationStateObserver): Boolean = observerRegistry.remove(observer)

    /**
     * Hands a navigation state request to the container. A newer request supersedes one that was not handled yet.
     *
     * Only a changed [StackNavigationStateUpdateRequest.requestId] makes a new request. Submitting the same request again
     * is a no-op, and a different payload under the same id is ignored with a warning.
     */
    internal fun submitNavigationStateRequest(request: StackNavigationStateUpdateRequest) {
        val lastRequest = lastSubmittedNavigationStateRequest
        if (lastRequest != null && lastRequest.requestId == request.requestId) {
            if (lastRequest != request) {
                RNSLog.w(
                    TAG,
                    "[RNScreens] Ignoring a changed navigation state request with the same requestId " +
                        "(${request.requestId}). Every new request needs a new requestId.",
                )
            }
            return
        }
        lastSubmittedNavigationStateRequest = request
        pendingNavigationStateRequest = request
    }

    /**
     * Evaluates the pending request against the current state, rejects it or accepts it, and drops it.
     *
     * Runs once the update batch has ended, so that every screen rendered in the batch that delivered the request is
     * available.
     */
    private fun handlePendingNavigationStateRequest() {
        val request = pendingNavigationStateRequest ?: return
        pendingNavigationStateRequest = null

        val containerDelegate =
            checkNotNull(delegate.get()) { "[RNScreens] StackContainer has no delegate to find screens with" }
        val rejection =
            navigationStateManager.evaluateRequest(request, rejectStaleNavigationStateUpdates) {
                containerDelegate.findRenderedItem(it) != null
            }

        if (rejection != null) {
            rejectNavigationStateRequest(request, rejection)
            return
        }

        if (navigationState.isEmpty()) {
            applyFirstNavigationStateRequest(request, containerDelegate)
            return
        }

        RNSLog.w(
            TAG,
            "[RNScreens] StackContainer [$id] accepted navigation state request ${request.requestId}, but applying " +
                "requests other than the first one is not supported yet",
        )
    }

    /**
     * Pushes the screens of the first request in a single batch, which commits the first state as a
     * [StackActionOrigin.PROGRAMMATIC_JS] transition. Nothing animates, as there is no screen to transition from.
     */
    private fun applyFirstNavigationStateRequest(
        request: StackNavigationStateUpdateRequest,
        containerDelegate: StackContainerDelegate,
    ) {
        if (request.baseProvenance != StackNavigationState.INITIAL_PROVENANCE) {
            RNSLog.w(
                TAG,
                "[RNScreens] The first navigation state request should be based on the initial provenance, " +
                    "got ${request.baseProvenance}",
            )
        }
        request.stack.forEach { screenKey ->
            enqueuePushOperation(
                checkNotNull(containerDelegate.findRenderedItem(screenKey)) {
                    "[RNScreens] No rendered screen for accepted screen key $screenKey"
                },
            )
        }
    }

    private fun rejectNavigationStateRequest(
        request: StackNavigationStateUpdateRequest,
        rejection: StackNavigationStateRequestRejection,
    ) {
        val message =
            "StackContainer [$id] rejected navigation state request ${request.requestId} as ${rejection.reason}: " +
                rejection.detail
        if (rejection.reason == StackNavigationStateRejectionReason.INVALID) {
            RNSLog.w(TAG, "[RNScreens] $message")
        } else {
            RNSLog.d(TAG, message)
        }
        observerRegistry.emitOnNavigationStateUpdateRejected(navigationState, request, rejection.reason)
    }

    /**
     * Reports a transition committed through [navigationStateManager] to the observers. Must be called exactly once
     * per commit.
     */
    private fun notifyNavigationStateTransition(
        navState: StackNavigationState,
        actionOrigin: StackActionOrigin,
    ) {
        RNSLog.d(TAG, "StackContainer [$id] transition ($actionOrigin): $navState")
        observerRegistry.emitOnNavigationStateUpdate(navState, actionOrigin)
    }

    // endregion

    private val pendingPopOperations: MutableList<PopOperation> = arrayListOf()
    private val pendingPushOperations: MutableList<PushOperation> = arrayListOf()
    private val hasPendingOperations: Boolean
        get() = pendingPushOperations.isNotEmpty() || pendingPopOperations.isNotEmpty()

    private val fragmentOpExecutor: FragmentOperationExecutor = FragmentOperationExecutor()
    private val fragmentOps: MutableList<FragmentOperation> = arrayListOf()

    // Added in `init`, kept at index 0 (checked in `onViewAdded`).
    override val underlay: FrameLayout = FrameLayout(context)

    override fun onViewAdded(child: View) {
        super.onViewAdded(child)
        check(getChildAt(0) === underlay) { "[RNScreens] underlay must stay at index 0" }
    }

    // region Color Scheme

    private val colorSchemeCoordinator = ColorSchemeCoordinator()

    internal var colorScheme: ColorScheme by colorSchemeCoordinator::colorScheme

    override fun getResolvedUiNightMode() = colorSchemeCoordinator.getResolvedUiNightMode()

    override fun addColorSchemeListener(listener: ColorSchemeListener) = colorSchemeCoordinator.addColorSchemeListener(listener)

    override fun removeColorSchemeListener(listener: ColorSchemeListener) = colorSchemeCoordinator.removeColorSchemeListener(listener)

    // endregion

    init {
        id = viewIdProvider.generateViewId()
        addView(underlay, 0, LayoutParams(LayoutParams.MATCH_PARENT, LayoutParams.MATCH_PARENT))
    }

    override fun onAttachedToWindow() {
        RNSLog.d(TAG, "StackContainer [$id] attached to window")
        super.onAttachedToWindow()

        parentContainerRegistry.attach(this)
        setupFragmentManager()

        // StackContainer only provides container-level color scheme configuration for its screens
        // but doesn't use any color scheme-dependent views, so we don't need the callback.
        colorSchemeCoordinator.setup(this, null)

        // Following line works with a couple of assumptions.
        // First, that this view is laid out by our parent view, which is a component view.
        // Component views on new architecture receive their first layout after the view hierarchy is
        // assembled and attached to window. Note, that in case of screen views & their subtrees
        // (including nested containers) this does not hold. The container is updated later, therefore
        // the views are attached to window much later ==> their isLaidOut returns false, breaking
        // transitions & animations.
        updateLaidOutFlagIfNeededAndPossible()

        // We run container update to handle any pending updates requested before container was
        // attached to window.
        performContainerUpdateIfNeeded()
    }

    override fun onDetachedFromWindow() {
        super.onDetachedFromWindow()
        requireFragmentManager().removeOnBackStackChangedListener(this)
        transitionContext = null
        fragmentManager = null
        parentContainerRegistry.detach(this)
        colorSchemeCoordinator.teardown()
    }

    override fun onConfigurationChanged(newConfig: Configuration?) {
        super.onConfigurationChanged(newConfig)
        colorSchemeCoordinator.onConfigurationChanged(newConfig)
    }

    override fun onFragmentConfigurationChanged(config: Configuration) = onConfigurationChanged(config)

    internal fun setupFragmentManager() {
        fragmentManager =
            checkNotNull(delegate.get()) {
                "[RNScreens] StackContainer has no delegate to resolve the fragment manager from"
            }.resolveFragmentManager().also {
                it.addOnBackStackChangedListener(this)
            }
    }

    // region Update batch

    override var isUpdatePending: Boolean = false
        private set

    /**
     * Announces that more updates are coming. Header updates raised until [endUpdateBatch]
     * are held and applied together with the navigation operations of the batch.
     */
    internal fun beginUpdateBatch() {
        isUpdatePending = true
    }

    internal fun endUpdateBatch() {
        isUpdatePending = false
        performContainerUpdateIfNeeded()
    }

    // endregion

    /**
     * Applies pending navigation operations and then pending header updates of the screens
     * remaining in the stack.
     */
    internal fun performContainerUpdateIfNeeded() {
        // If container update is requested before container is attached to window, we ignore
        // the call because we don't have valid fragmentManager yet.
        // Update will be eventually executed in onAttachedToWindow().
        if (!isAttachedToWindow) {
            return
        }
        // A request is evaluated only between batches: a batch that is still running may render more screens.
        if (!isUpdatePending) {
            handlePendingNavigationStateRequest()
        }
        if (hasPendingOperations) {
            performOperations(requireFragmentManager())
        }
        stack.forEach { it.flushPendingHeaderUpdates() }
    }

    internal fun enqueuePushOperation(item: StackContainerItem) {
        pendingPushOperations.add(PushOperation(item))
    }

    internal fun enqueuePopOperation(item: StackContainerItem) {
        pendingPopOperations.add(PopOperation(item))
    }

    private fun performOperations(fragmentManager: FragmentManager) {
        applyOperationsAndComputeFragmentManagerOperations()
        fragmentOpExecutor.executeOperations(fragmentManager, fragmentOps, flushSync = false)

        dumpStackModel()
    }

    private fun applyOperationsAndComputeFragmentManagerOperations() {
        fragmentOps.clear()

        // Handle pop operations first.
        // We don't care about pop/push duplicates, as long as we don't let the main loop progress
        // before we commit all the transactions, FragmentManager will handle that for us.

        if (hasPendingOperations) {
            // Top fragment is the primary navigation fragment. If we're going to change anything
            // in stack model, then we also should update top fragment.
            //
            // This is added before other operations, to make sure that they are correctly classified
            // as pop/non-pop by fragment manager.
            // This relies on Fragment Manager internal behavior obviously. It classifies
            // whole batch of transactions as "pop" (argument later passed to `onBackStackChange` commited)
            // when last operation of the batch is "pop". Empty commit with only onCommit callback
            // attached is not a "pop" commit, therefore JS-pop commits have not been properly
            // recognized.
            fragmentOps.add(
                OnCommitCallbackOp(
                    { updateTopFragment() },
                    allowStateLoss = true,
                    flushSync = false,
                ),
            )
        }

        val stackBeforeBatch = stack
        val nextStack = stackBeforeBatch.toMutableList()

        pendingPopOperations.forEach { operation ->
            val fragment =
                checkNotNull(nextStack.find { it.item === operation.item }) {
                    "[RNScreens] Unable to find a fragment to pop"
                }

            check(nextStack.size > 1) {
                "[RNScreens] Attempt to pop last screen from the stack"
            }

            fragmentOps.add(PopBackStackOp(fragment))

            check(nextStack.removeAt(nextStack.lastIndex) === fragment) {
                "[RNScreens] Attempt to pop non-top screen"
            }
        }

        pendingPushOperations.forEach { operation ->
            val newFragment =
                createFragmentForItem(operation.item, canNavigateBack = nextStack.isNotEmpty())

            fragmentOps.add(
                AddAndSetAsPrimaryOp(
                    newFragment,
                    containerViewId = this.id,
                    addToBackStack = nextStack.isNotEmpty(),
                    coveredFragment = nextStack.lastOrNull(),
                ),
            )
            nextStack.add(newFragment)
        }

        check(nextStack.isNotEmpty()) { "[RNScreens] Stack should never be empty after updates" }

        if (hasPendingOperations) {
            val navState = navigationStateManager.commitStack(nextStack, StackActionOrigin.PROGRAMMATIC_JS)
            writeTransitionContext(stackBeforeBatch)
            notifyNavigationStateTransition(navState, StackActionOrigin.PROGRAMMATIC_JS)
        }

        pendingPopOperations.clear()
        pendingPushOperations.clear()
    }

    // region Transition provision

    /**
     * The operation FragmentManager is about to execute, read by [transitionFor]. Written right
     * before FragmentManager calls the transition getters: by [writeTransitionContext] for a batch,
     * by [onBackStackChangeStarted] for a pop FragmentManager starts itself (predictive back included).
     *
     * Cleared in [onBackStackChanged], which follows the getter calls in every path
     * (`onBackStackChangeCommitted` comes before them). So a predictive back gesture start clears it
     * too: neither the commit nor the cancel (the record re-executed forward) resolves a transition.
     */
    private var transitionContext: StackTransitionContext? = null

    /**
     * A batch computed while an earlier one is still pending in FragmentManager executes together
     * with it, so the outgoing screen stays the one the pending context names. FragmentManager's
     * fragments are not used: the activity's FragmentManager also holds other containers' fragments
     * (a sibling stack, a stack left over from a JS reload).
     */
    private fun writeTransitionContext(modelBeforeBatch: List<StackScreenFragment>) {
        val incoming = stack.last()
        val outgoing = transitionContext?.outgoing ?: modelBeforeBatch.lastOrNull()
        val kind =
            when {
                // The first screen is not a back stack record; nothing animates.
                outgoing == null -> null
                // The top did not change, e.g. a screen pushed and popped before execution.
                outgoing === incoming -> null
                // Outgoing still in the model: it was covered. Incoming already in the model before
                // the batch: it was revealed. Neither: the top was replaced.
                stack.contains(outgoing) -> StackTransitionKind.PUSH
                modelBeforeBatch.contains(incoming) -> StackTransitionKind.POP
                else -> StackTransitionKind.REPLACE
            }
        transitionContext = kind?.let { StackTransitionContext(it, checkNotNull(outgoing), incoming) }
    }

    override fun transitionFor(
        fragment: StackScreenFragment,
        slot: TransitionSlot,
    ): Transition? = resolveStackTransition(fragment, slot, transitionContext)

    // endregion

    private fun onNativeFragmentPop(fragment: StackScreenFragment) {
        require(stack.contains(fragment)) { "[RNScreens] onNativeFragmentPop must be called with the fragment present in the stack" }
        check(stack.size > 1) { "[RNScreens] Stack should not be empty after a native pop" }

        // Header back, system back and a committed predictive back gesture are all user actions.
        val navState = navigationStateManager.commitStack(stack - fragment, StackActionOrigin.USER)

        // The primary navigation fragment should be updated when popping backstack by FragmentManager
        // reversing the back stack record. At this point we need to just update the top fragment.
        check(requireFragmentManager().primaryNavigationFragment !== fragment) {
            "[RNScreens] Primary navigation fragment not updated by native pop"
        }
        updateTopFragment()

        notifyNavigationStateTransition(navState, StackActionOrigin.USER)
    }

    private fun dumpStackModel() {
        RNSLog.d(TAG, "StackContainer [$id] MODEL BEGIN")
        stack.forEach {
            RNSLog.d(TAG, "${it.item.itemKey}")
        }
    }

    private fun createFragmentForItem(
        item: StackContainerItem,
        canNavigateBack: Boolean,
    ): StackScreenFragment =
        StackScreenFragment(
            item,
            canNavigateBack,
            WeakReference(this),
            backPressHandler = WeakReference(this),
            updateBatchStateProvider = WeakReference(this),
            colorSchemeProvider = WeakReference(this),
            transitionProvider = WeakReference(this),
        ).also {
            RNSLog.d(TAG, "Created Fragment $it for item ${item.itemKey}")
        }

    private fun updateTopFragment() {
        // Covered fragments are detached, so FragmentManager's added list holds only the top
        // fragment - the model is the only place all of them can be resigned from.
        check(stack.isNotEmpty()) { "[RNScreens] Empty stack model while attempting to update top fragment" }
        stack.forEach { it.onResignTopFragment() }
        stack.last().onBecomeTopFragment()

        // This assumes that the updateTopFragment is called already after primary nav frag. is updated.
        // If this needs to be changed in the future, just remove this assertion.
        check(requireFragmentManager().primaryNavigationFragment === stack.last()) {
            "[RNScreens] Top fragment different from primary navigation fragment"
        }
    }

    /**
     * Computes top fragment from FragmentManager's state.
     * This one does not query [navigationStateManager]!
     *
     * Might return `null` if the stack is empty.
     */
    private fun determineTopFragment(): StackScreenFragment? =
        requireFragmentManager()
            .fragments
            .filterIsInstance<StackScreenFragment>()
            .lastOrNull()

    /**
     * If this.isLaidOut == false, then SpecialEffectsController won't perform animations / transitions.
     * This function tries to ensure that the container is laid out if it already has layout information.
     */
    private fun updateLaidOutFlagIfNeededAndPossible() {
        if (isAttachedToWindow && isMeasured() && !isLaidOut && !isInLayout) {
            containerParentOrNull()?.layoutContainerNow()
        }
    }

    // This is called after special effects (animations) are dispatched
    override fun onBackStackChanged() {
        transitionContext = null
    }

    // Called before FragmentManager asks for transitions, for every fragment of the back stack record
    // (hence the model check).
    override fun onBackStackChangeStarted(
        fragment: Fragment,
        pop: Boolean,
    ) {
        if (fragment !is StackScreenFragment || !stack.contains(fragment)) {
            return
        }

        // A pop FragmentManager starts itself (header back, system back, predictive back) has no
        // context yet. The model changes only in `onBackStackChangeCommitted`, so its top is still
        // the popped fragment.
        // A JS push and pop executed together also gets here without a context, but FragmentManager
        // starts no transition for it, so this context is never read.
        if (pop && transitionContext == null && stack.size > 1) {
            transitionContext =
                StackTransitionContext(
                    StackTransitionKind.POP,
                    outgoing = stack.last(),
                    incoming = stack[stack.lastIndex - 1],
                )
        }
    }

    // This is called before the special effects (animations) are dispatched, however mid transaction!
    // Therefore make sure to not execute any action that might cause synchronous transaction synchronously
    // from this callback.
    override fun onBackStackChangeCommitted(
        fragment: Fragment,
        pop: Boolean,
    ) {
        if (fragment !is StackScreenFragment) {
            Log.w(TAG, "[RNScreens] Unexpected type of fragment: ${fragment.javaClass.simpleName}")
            return
        }

        // This callback is called for every fragment involved in the back stack change, even
        // if its not added or removed, but e.g. set as a primary navigation fragment, hence
        // we need to check whether the fragment is actually being removed.
        // I avoid using `pop` parameter here, because transaction might not be classified as `pop`
        // and still include fragment removal operations.
        if (fragment.isRemoving) {
            delegate.get()?.onItemDismissCommitted(fragment.item)
            if (stack.contains(fragment)) {
                onNativeFragmentPop(fragment)
            }
        }
    }

    internal fun forceSubtreeMeasureAndLayoutPass() {
        measure(
            MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
            MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY),
        )

        layout(left, top, right, bottom)
    }

    // region Container

    override fun resolveCurrentContentScrollView(): ViewGroup? =
        determineTopFragment()
            ?.item
            ?.findContentScrollView()

    // Asked when this container's whole subtree is about to be dismissed (the screen
    // hosting this container is popped) - every item gets a vote, back-to-front, so
    // the deepest preventing screen wins.
    override fun wantsToPreventStackNativeDismiss(): ContainerItem? =
        stack
            .asReversed()
            .firstNotNullOfOrNull { it.item.wantsToPreventStackNativeDismiss() }

    // Pop-to-root is not implemented for the v5 stack yet - the request is forwarded to the top screen's
    // nested container.
    override fun requestPopToRoot(): Boolean {
        RNSLog.w(TAG, "[RNScreens] Pop-to-root special effect is not implemented for v5 stack yet")
        return stack
            .lastOrNull()
            ?.item
            ?.resolveNestedContainer()
            ?.requestPopToRoot() == true
    }

    // endregion

    // region Header back button

    override fun handleHeaderBackButtonPress(pressedItem: StackContainerItem) {
        val fragmentManager = fragmentManager
        if (fragmentManager == null) {
            Log.w(TAG, "[RNScreens] Ignoring header back button press - container is detached")
            return
        }

        val topItem = stack.lastOrNull()?.item
        if (topItem !== pressedItem || stack.size <= 1) {
            Log.w(
                TAG,
                "[RNScreens] Ignoring header back button press for non-top screen ${pressedItem.itemKey}",
            )
            return
        }

        // This pop dismisses only the top screen (together with its subtree), therefore
        // only the top item is asked - screens below the top get no vote at this level.
        val vetoingItem = topItem.wantsToPreventStackNativeDismiss()
        if (vetoingItem != null) {
            // Only a StackScreen can veto - TabsScreen has no own flag and only forwards.
            val vetoingStackItem = vetoingItem as? StackContainerItem
            if (vetoingStackItem != null) {
                vetoingStackItem.onNativeDismissPrevented()
            } else {
                Log.w(
                    TAG,
                    "[RNScreens] Unexpected vetoing item type: ${vetoingItem.javaClass.simpleName}",
                )
            }
            return
        }

        // Mirrors FragmentManager's internal OnBackPressedCallback, which also runs
        // popBackStackImmediate. The synchronous pop makes the top-screen guard above
        // reliable against double taps: onBackStackChangeCommitted -> onNativeFragmentPop
        // commits the pop before this call returns.
        fragmentManager.popBackStackImmediate(
            // key MUST BE present, otherwise the navigation action will be delegated to child primary navigation
            // fragment.
            checkNotNull(pressedItem.itemKey) { "[RNScreens] Screen key is required" },
            FragmentManager.POP_BACK_STACK_INCLUSIVE,
        )
    }

    // endregion

    companion object {
        const val TAG = "StackContainer"
    }
}
