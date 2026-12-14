package com.swmansion.rnscreens.core.containers.stack.host

import android.annotation.SuppressLint
import android.content.Context
import android.content.res.Configuration
import android.os.Handler
import android.os.Looper
import android.os.SystemClock
import android.util.Log
import android.view.View
import android.view.ViewGroup
import android.widget.FrameLayout
import androidx.activity.BackEventCompat
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.OnBackPressedDispatcher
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
     * The last request submitted to the container that was not handled yet.
     */
    private var pendingNavigationStateRequest: StackNavigationStateUpdateRequest? = null

    private val observerRegistry = StackNavigationStateObserverRegistry()

    private val mainHandler = Handler(Looper.getMainLooper())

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
     * Hands a new navigation state request to the container. Every call is a new request, even with a payload equal
     * to an earlier one. A newer request supersedes one that was not handled yet.
     */
    internal fun submitNavigationStateRequest(request: StackNavigationStateUpdateRequest) {
        pendingNavigationStateRequest = request
    }

    /**
     * Makes [item] available to be put in the stack. Adding an item does not change the stack.
     */
    internal fun addItem(item: StackContainerItem) {
        check(navigationStateManager.addItem(item)) { "[RNScreens] Item ${item.itemKey} was already added" }
    }

    /**
     * Makes [item] unavailable to be put in the stack. Removing an item that is in the stack is not handled yet.
     */
    internal fun removeItem(item: StackContainerItem) {
        check(navigationStateManager.removeItem(item)) { "[RNScreens] Item ${item.itemKey} was not added" }
    }

    internal fun removeAllItems() {
        navigationStateManager.removeAllItems()
    }

    /**
     * Evaluates the pending request against the current state, rejects it or accepts it, and drops it.
     *
     * Runs once the update batch has ended, so that every item added in the batch that delivered the request is
     * available.
     */
    private fun handlePendingNavigationStateRequest() {
        val request = pendingNavigationStateRequest ?: return

        // A request that would be rejected is rejected right away. One that would be accepted may have to wait; it
        // stays pending then, is evaluated again when it is applied, and a newer request supersedes it.
        if (navigationStateManager.evaluateRequest(request, rejectStaleNavigationStateUpdates) == null) {
            if (isPredictiveBackHeld && cancelHeldPredictiveBack()) {
                return
            }
            if (!canApplyStackChangeNow(request.stack)) {
                RNSLog.d(TAG, "StackContainer [$id] waits for the running transition to apply $request")
                return
            }
        }

        pendingNavigationStateRequest = null
        applyNavigationStateRequest(request, requireFragmentManager())
    }

    // region Running transition

    /**
     * The screen that left the top in the latest transition of this stack, until FragmentManager has destroyed its
     * view, which it does once the screen's exit transition has ended, whether the screen was popped, removed or
     * covered. `null` while no transition of this stack runs.
     */
    private var runningTransitionOutgoing: StackScreenFragment? = null

    private fun startTrackingRunningTransition() {
        transitionContext?.let {
            runningTransitionOutgoing = it.outgoing
            runningTransitionStartUptimeMs = SystemClock.uptimeMillis()
        }
        updateBackInterceptor()
    }

    override fun onFragmentViewDestroyed(fragment: StackScreenFragment) {
        if (fragment === runningTransitionOutgoing) {
            endTrackingRunningTransition()
        }
    }

    private fun endTrackingRunningTransition() {
        runningTransitionOutgoing = null
        updateBackInterceptor()
        if (pendingNavigationStateRequest != null) {
            // Never from inside FragmentManager.
            mainHandler.post(performContainerUpdateRunnable)
        }
    }

    /**
     * Whether a change of the stack to [targetStack] can be applied now, or has to wait for the running transition
     * to end. The one place that decides it, so custom transitions can extend it.
     *
     * While a transition of this stack runs, only a push of one screen and a pop to the screen directly below are
     * applied at once, as on iOS. Any other change would cut the running transition short, so it waits.
     */
    private fun canApplyStackChangeNow(targetStack: List<String>): Boolean {
        if (runningTransitionOutgoing == null) {
            return true
        }
        val currentStack = navigationState.stack
        val isPushOfOne = targetStack.size == currentStack.size + 1 && targetStack.subList(0, currentStack.size) == currentStack
        val isPopToBelow = currentStack.size > 1 && targetStack == currentStack.subList(0, currentStack.size - 1)
        return isPushOfOne || isPopToBelow
    }

    // endregion

    // region System back during a change

    /**
     * Whether a batch of this stack was handed to FragmentManager and hasn't run yet.
     */
    private var isBatchPending = false

    private var runningTransitionStartUptimeMs = 0L

    /**
     * Takes system back, and predictive back gestures, away from FragmentManager while a batch of this stack is
     * pending or a transition of this stack runs, and ignores them, as UIKit ignores a back swipe during a
     * transition.
     *
     * FragmentManager handles a back by running every pending transaction together with its own pop, and a
     * predictive back start cancels the running transition's operations first. With this stack's transactions,
     * that crashes ("The specified child already has a parent"), breaks the top-fragment invariant, or ends a removed
     * screen's view lifecycle early, so the screen is never released.
     */
    private val backInterceptor =
        object : OnBackPressedCallback(false) {
            override fun handleOnBackStarted(backEvent: BackEventCompat) {
                isBackInterceptorHoldingGesture = true
            }

            override fun handleOnBackCancelled() {
                isBackInterceptorHoldingGesture = false
            }

            override fun handleOnBackPressed() {
                isBackInterceptorHoldingGesture = false
                if (runningTransitionOutgoing != null &&
                    SystemClock.uptimeMillis() - runningTransitionStartUptimeMs > RUNNING_TRANSITION_TIMEOUT_MS
                ) {
                    // The end of the transition was missed. Back must not stay blocked: stop tracking it and hand
                    // the back over.
                    RNSLog.w(TAG, "[RNScreens] StackContainer [$id] stops waiting for a transition that didn't end")
                    endTrackingRunningTransition()
                    onBackPressedDispatcherOrNull()?.onBackPressed()
                    return
                }
                RNSLog.d(TAG, "StackContainer [$id] ignores a back during a change")
            }
        }

    /**
     * Whether a predictive back gesture started on [backInterceptor] and hasn't been released yet.
     */
    private var isBackInterceptorHoldingGesture = false

    /**
     * Enables [backInterceptor] while a batch is pending or a transition runs. It is added last when enabled, so it
     * comes before FragmentManager and the screens' callbacks.
     *
     * A gesture that started during the change is ignored as a whole: if the change ends while the finger is still
     * down, the dispatcher would hand the rest of the gesture to FragmentManager, whose release would pop, so the
     * release goes to the swallower instead.
     */
    private fun updateBackInterceptor() {
        val shouldIntercept = isBatchPending || runningTransitionOutgoing != null
        if (shouldIntercept == backInterceptor.isEnabled) {
            return
        }
        val isHoldingGesture = isBackInterceptorHoldingGesture
        backInterceptor.remove()
        isBackInterceptorHoldingGesture = false
        if (!shouldIntercept && isHoldingGesture) {
            onBackPressedDispatcherOrNull()?.let { installHeldBackReleaseSwallower(it) }
        }
        backInterceptor.isEnabled = shouldIntercept
        if (shouldIntercept) {
            onBackPressedDispatcherOrNull()?.addCallback(backInterceptor)
            // The release of a cancelled gesture still goes to the swallower.
            reinstallHeldBackReleaseSwallowerIfNeeded()
        }
    }

    // endregion

    // region Held predictive back

    /**
     * Whether a predictive back gesture of this container is held: true between FragmentManager's
     * `onBackStackChangeStarted` for a pop of a fragment in the stack and the matching `onBackStackChangeCommitted` or
     * `onBackStackChangeCancelled`. Any other pop gets those callbacks back to back, within one execution, so a
     * request never sees it set for one.
     */
    private var isPredictiveBackHeld = false

    /**
     * Swallows the release of a held gesture this container cancelled, see [cancelHeldPredictiveBack].
     */
    private var heldBackReleaseSwallower: HeldBackReleaseSwallower? = null

    /**
     * Makes room for an accepted request while a predictive back gesture is held. A rejected request leaves the
     * gesture alone, and is rejected as usual.
     *
     * The recipe of the R2 spike:
     * 1. the dispatcher cancels the gesture: FragmentManager reverses the popped record synchronously, without
     *    animation, and the dispatcher drops it as its in-progress callback;
     * 2. a one-shot callback, added last so it comes first, swallows the release that comes when the finger lifts,
     *    which would otherwise pop whatever is on top by then. The system keeps showing its back arrow until then;
     * 3. the request is applied on the next main-loop turn, never from inside the dispatcher call.
     *
     * @return whether the gesture was cancelled and the request has to wait for the next turn.
     */
    private fun cancelHeldPredictiveBack(): Boolean {
        val dispatcher = onBackPressedDispatcherOrNull()
        if (dispatcher == null) {
            RNSLog.w(TAG, "[RNScreens] StackContainer [$id] can't cancel the held back gesture: no dispatcher")
            return false
        }

        RNSLog.d(TAG, "StackContainer [$id] cancels the held back gesture")
        // Public, but annotated @VisibleForTesting. The alternative, removing FragmentManager's private in-progress
        // callback, needs a handle on it.
        @Suppress("VisibleForTests")
        dispatcher.dispatchOnBackCancelled()
        isPredictiveBackHeld = false
        installHeldBackReleaseSwallower(dispatcher)
        mainHandler.post(performContainerUpdateRunnable)
        return true
    }

    private val performContainerUpdateRunnable = Runnable { performContainerUpdateIfNeeded() }

    /**
     * The activity's dispatcher, found through a fragment of the stack that is attached: a fragment the pending batch
     * adds isn't yet.
     */
    private fun onBackPressedDispatcherOrNull(): OnBackPressedDispatcher? =
        stack.firstNotNullOfOrNull { it.activity as? ComponentActivity }?.onBackPressedDispatcher

    private fun installHeldBackReleaseSwallower(dispatcher: OnBackPressedDispatcher) {
        heldBackReleaseSwallower?.remove()
        heldBackReleaseSwallower = HeldBackReleaseSwallower().also { dispatcher.addCallback(it) }
    }

    /**
     * Callbacks added after the swallower, such as the dismiss-prevention callback of a fragment the request added,
     * take precedence over it, so it is moved back on top.
     */
    private fun reinstallHeldBackReleaseSwallowerIfNeeded() {
        if (heldBackReleaseSwallower == null) {
            return
        }
        onBackPressedDispatcherOrNull()?.let { installHeldBackReleaseSwallower(it) }
    }

    private inner class HeldBackReleaseSwallower : OnBackPressedCallback(true) {
        override fun handleOnBackStarted(backEvent: BackEventCompat) {
            // A new gesture started before the release of the cancelled one arrived. It is swallowed as a whole.
            RNSLog.w(TAG, "[RNScreens] StackContainer [$id] swallows a back gesture started before a release")
        }

        override fun handleOnBackPressed() {
            RNSLog.d(TAG, "StackContainer [$id] swallowed the release (commit) of the cancelled back gesture")
            dispose()
        }

        override fun handleOnBackCancelled() {
            RNSLog.d(TAG, "StackContainer [$id] swallowed the release (cancel) of the cancelled back gesture")
            dispose()
        }

        private fun dispose() {
            remove()
            if (heldBackReleaseSwallower === this) {
                heldBackReleaseSwallower = null
            }
        }
    }

    // endregion

    /**
     * Commits [request], if it is accepted, as a transition of the request's origin and applies it as one
     * FragmentManager batch.
     *
     * FragmentManager's back stack holds one record per screen above the root, named by its screen key; the root has
     * none. Each record adds its fragment, detaches the one below and makes itself the primary navigation fragment.
     * The batch keeps it that way:
     * 1. the records above the longest common prefix of the current and the requested stack are popped; if the root
     *    changes, it is removed as well;
     * 2. the remaining screens of the requested stack are added, each with its own record.
     *
     * A screen that stays in the stack but sits above the common prefix is popped and added again as the same
     * fragment. FragmentManager executes the batch with reordering allowed, so the removal and the addition cancel
     * out: the fragment keeps its view and state.
     */
    private fun applyNavigationStateRequest(
        request: StackNavigationStateUpdateRequest,
        fragmentManager: FragmentManager,
    ) {
        val isFirstRequest = navigationState.isEmpty()
        val stackBefore = stack
        val result =
            navigationStateManager.commitRequest(request, rejectStaleNavigationStateUpdates) { item, index ->
                createFragmentForItem(item, canNavigateBack = index > 0)
            }

        val accepted =
            when (result) {
                is StackNavigationStateRequestCommitResult.Rejected -> {
                    rejectNavigationStateRequest(request, result.rejection)
                    return
                }

                is StackNavigationStateRequestCommitResult.Accepted -> result
            }

        if (isFirstRequest && request.baseProvenance != StackNavigationState.INITIAL_PROVENANCE) {
            RNSLog.w(
                TAG,
                "[RNScreens] The first navigation state request should be based on the initial provenance, " +
                    "got ${request.baseProvenance}",
            )
        }

        val nextStack = stack

        var commonPrefixSize = 0
        while (commonPrefixSize < minOf(stackBefore.size, nextStack.size) &&
            stackBefore[commonPrefixSize] === nextStack[commonPrefixSize]
        ) {
            commonPrefixSize++
        }

        fragmentOps.clear()

        // Top fragment is the primary navigation fragment, so it changes with the stack.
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
                {
                    isBatchPending = false
                    updateBackInterceptor()
                    updateTopFragment()
                    reinstallHeldBackReleaseSwallowerIfNeeded()
                },
                allowStateLoss = true,
                flushSync = false,
            ),
        )

        if (commonPrefixSize < stackBefore.size) {
            if (commonPrefixSize > 0) {
                fragmentOps.add(PopBackStackOp(stackBefore[commonPrefixSize]))
            } else {
                // The root changes: pop every record, then remove the root, which has none.
                if (stackBefore.size > 1) {
                    fragmentOps.add(PopBackStackOp(stackBefore[1]))
                }
                fragmentOps.add(RemoveOp(stackBefore[0]))
            }
        }

        for (index in commonPrefixSize until nextStack.size) {
            fragmentOps.add(
                AddAndSetAsPrimaryOp(
                    nextStack[index],
                    containerViewId = this.id,
                    addToBackStack = index > 0,
                    coveredFragment = nextStack.getOrNull(index - 1),
                ),
            )
        }

        // A screen can reach or leave the root position without being added or removed, e.g. when the root is
        // removed or a screen is inserted below it.
        nextStack.forEachIndexed { index, fragment -> fragment.canNavigateBack = index > 0 }

        writeTransitionContext(stackBefore)
        startTrackingRunningTransition()
        notifyNavigationStateTransition(accepted.navigationState, accepted.actionOrigin)

        isBatchPending = true
        updateBackInterceptor()
        fragmentOpExecutor.executeOperations(fragmentManager, fragmentOps, flushSync = false)
        dumpStackModel()
    }

    private fun rejectNavigationStateRequest(
        request: StackNavigationStateUpdateRequest,
        rejection: StackNavigationStateRequestRejection,
    ) {
        val message =
            "StackContainer [$id] rejected navigation state request $request as ${rejection.reason}: $rejection"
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
        // A detached container runs no transitions; a request waiting for one is applied on the next attach.
        runningTransitionOutgoing = null
        isBatchPending = false
        updateBackInterceptor()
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
     * Handles the pending navigation state request and then applies pending header updates of the
     * screens in the stack.
     */
    internal fun performContainerUpdateIfNeeded() {
        // If container update is requested before container is attached to window, we ignore
        // the call because we don't have valid fragmentManager yet.
        // Update will be eventually executed in onAttachedToWindow().
        if (!isAttachedToWindow) {
            return
        }
        // A request is evaluated only between batches: a batch that is still running may add more items.
        if (!isUpdatePending) {
            handlePendingNavigationStateRequest()
        }
        stack.forEach { it.flushPendingHeaderUpdates() }
    }

    // region Transition provision

    /**
     * The operation FragmentManager is about to execute, read by [transitionFor]. Written right
     * before FragmentManager calls the transition getters: by [writeTransitionContext] for a batch and
     * for a header back pop, by [onBackStackChangeStarted] for a pop FragmentManager starts itself
     * (system back and predictive back).
     *
     * Cleared in [onBackStackChanged], which follows the getter calls in every path
     * (`onBackStackChangeCommitted` comes before them). So a predictive back gesture start clears it
     * too: neither the commit nor the cancel (the record re-executed forward) resolves a transition.
     */
    private var transitionContext: StackTransitionContext? = null

    /**
     * Writes the transition of a batch that changed the stack from [stackBeforeBatch] to [stack]. Its kind is decided
     * by the tops of the two stacks only; every change below the top is applied without animation, as part of the
     * same transition:
     * - the top did not change: no transition, e.g. a removal from the middle;
     * - the new top was in the stack before: pop, e.g. a pop, multi-pop or pop-to;
     * - the old top stays in the stack: push, e.g. a push or multi-push;
     * - neither: replace, e.g. a replace or reset.
     *
     * A batch computed while an earlier one is still pending in FragmentManager executes together
     * with it, so the outgoing screen stays the one the pending context names. FragmentManager's
     * fragments are not used: the activity's FragmentManager also holds other containers' fragments
     * (a sibling stack, a stack left over from a JS reload).
     */
    private fun writeTransitionContext(stackBeforeBatch: List<StackScreenFragment>) {
        val incoming = stack.last()
        val outgoing = transitionContext?.outgoing ?: stackBeforeBatch.lastOrNull()
        val kind =
            when {
                // The first state: there is nothing to transition from.
                outgoing == null -> null
                outgoing === incoming -> null
                stackBeforeBatch.contains(incoming) -> StackTransitionKind.POP
                stack.contains(outgoing) -> StackTransitionKind.PUSH
                else -> StackTransitionKind.REPLACE
            }
        transitionContext = kind?.let { StackTransitionContext(it, checkNotNull(outgoing), incoming) }
    }

    override fun transitionFor(
        fragment: StackScreenFragment,
        slot: TransitionSlot,
    ): Transition? = resolveStackTransition(fragment, slot, transitionContext)

    // endregion

    /**
     * Commits a pop FragmentManager started itself: system back or a committed predictive back gesture. Called from
     * [onBackStackChangeCommitted], before FragmentManager runs the pop's transition. The header back button commits
     * its pop before FragmentManager runs it, see [handleHeaderBackButtonPress].
     */
    private fun onNativeFragmentPop(fragment: StackScreenFragment) {
        require(stack.contains(fragment)) { "[RNScreens] onNativeFragmentPop must be called with the fragment present in the stack" }
        check(stack.size > 1) { "[RNScreens] Stack should not be empty after a native pop" }

        // System back and a committed predictive back gesture are user actions.
        val navState = navigationStateManager.commitStack(stack - fragment, StackActionOrigin.USER)
        // onBackStackChangeStarted wrote the pop's context.
        startTrackingRunningTransition()

        // The primary navigation fragment should be updated when popping backstack by FragmentManager
        // reversing the back stack record. At this point we need to just update the top fragment.
        check(requireFragmentManager().primaryNavigationFragment !== fragment) {
            "[RNScreens] Primary navigation fragment not updated by native pop"
        }
        updateTopFragment()

        notifyNavigationStateTransition(navState, StackActionOrigin.USER)
    }

    // region Release

    /**
     * Retiring fragments destroyed since the last [releaseDestroyedFragments].
     */
    private val destroyedRetiringFragments: MutableList<StackScreenFragment> = arrayListOf()

    private val releaseDestroyedFragmentsRunnable = Runnable { releaseDestroyedFragments() }

    /**
     * A screen that left the stack is released once FragmentManager destroys its fragment: after the transition that
     * removed it was committed and reported, and, if the screen was visible, after its exit transition and
     * `onDidDisappear`. A fragment in a running transition is not destroyed, so it is never released mid-transition.
     *
     * The release is posted, so that the screens FragmentManager destroys while executing one batch are reported
     * together, and so that no event is emitted from inside FragmentManager.
     */
    override fun onFragmentDestroyed(fragment: StackScreenFragment) {
        // Its view is destroyed first, but the fragment may never have had one.
        if (fragment === runningTransitionOutgoing) {
            endTrackingRunningTransition()
        }
        if (!navigationStateManager.isRetiring(fragment)) {
            // A fragment still in the stack, e.g. one destroyed together with its activity.
            return
        }
        if (destroyedRetiringFragments.isEmpty()) {
            mainHandler.post(releaseDestroyedFragmentsRunnable)
        }
        destroyedRetiringFragments.add(fragment)
    }

    private fun releaseDestroyedFragments() {
        val releasedKeys = navigationStateManager.releaseFragments(destroyedRetiringFragments)
        destroyedRetiringFragments.clear()
        if (releasedKeys.isEmpty()) {
            return
        }
        RNSLog.d(TAG, "StackContainer [$id] released $releasedKeys")
        observerRegistry.emitOnScreensReleased(releasedKeys)
    }

    // endregion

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

        if (pop) {
            isPredictiveBackHeld = true
        }

        // A pop FragmentManager starts itself (system back, predictive back) has no context yet.
        // The model changes only in `onBackStackChangeCommitted`, so its top is still the popped
        // fragment.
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
    override fun onBackStackChangeCancelled() {
        isPredictiveBackHeld = false
    }

    override fun onBackStackChangeCommitted(
        fragment: Fragment,
        pop: Boolean,
    ) {
        isPredictiveBackHeld = false

        if (fragment !is StackScreenFragment) {
            Log.w(TAG, "[RNScreens] Unexpected type of fragment: ${fragment.javaClass.simpleName}")
            return
        }

        // This callback is called for every fragment involved in the back stack change, even
        // if its not added or removed, but e.g. set as a primary navigation fragment, hence
        // we need to check whether the fragment is actually being removed.
        // I avoid using `pop` parameter here, because transaction might not be classified as `pop`
        // and still include fragment removal operations.
        if (fragment.isRemoving && stack.contains(fragment)) {
            onNativeFragmentPop(fragment)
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

        // The pop is a user transition, committed and reported before FragmentManager runs it, like a request. The
        // popped fragment is then no longer in the stack, so onBackStackChangeCommitted doesn't commit it again, and
        // onBackStackChangeStarted doesn't write a context: it is written here.
        val stackBefore = stack
        val navState = navigationStateManager.commitStack(stackBefore.dropLast(1), StackActionOrigin.USER)
        writeTransitionContext(stackBefore)
        startTrackingRunningTransition()
        notifyNavigationStateTransition(navState, StackActionOrigin.USER)

        // Mirrors FragmentManager's internal OnBackPressedCallback, which also runs popBackStackImmediate.
        fragmentManager.popBackStackImmediate(
            // key MUST BE present, otherwise the navigation action will be delegated to child primary navigation
            // fragment.
            checkNotNull(pressedItem.itemKey) { "[RNScreens] Screen key is required" },
            FragmentManager.POP_BACK_STACK_INCLUSIVE,
        )
        // The record's reversal has made the screen below the primary navigation fragment.
        updateTopFragment()
    }

    // endregion

    companion object {
        const val TAG = "StackContainer"

        /**
         * Longer than any stack transition. If the end of a transition hasn't been seen by then, it was missed.
         */
        private const val RUNNING_TRANSITION_TIMEOUT_MS = 2000L
    }
}
