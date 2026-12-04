package com.swmansion.rnscreens.core.containers.stack.host

import com.swmansion.rnscreens.core.containers.stack.screen.StackContainerItem
import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment

/**
 * Owns the navigation state of a [StackContainer]: the items available to the container, the screens in the stack, the
 * provenance of the state and the provenance of the last transition of an origin other than JS.
 *
 * It never touches FragmentManager and never notifies anyone: the container runs the fragment operations and reports
 * what [commitStack] returns to its observers. The container keeps no copy of this state.
 */
internal class StackNavigationStateManager {
    /**
     * The items the container may put in the stack, whether they are in the stack or not. Their order carries no
     * meaning.
     */
    private val items: MutableSet<StackContainerItem> = linkedSetOf()

    fun addItem(item: StackContainerItem): Boolean = items.add(item)

    fun removeItem(item: StackContainerItem): Boolean = items.remove(item)

    fun removeAllItems() = items.clear()

    /**
     * @return the available item with [screenKey], or `null` if there is none.
     */
    fun findItem(screenKey: String): StackContainerItem? = items.find { it.itemKey == screenKey }

    /**
     * The fragments of the screens in the stack, from the bottom (the root) to the top. Empty until the first commit.
     * Replaced, never mutated, by each commit, so a reference obtained from here stays valid as a snapshot.
     */
    var stack: List<StackScreenFragment> = emptyList()
        private set

    /**
     * The current navigation state. [StackNavigationState.EMPTY] until the first commit.
     *
     * [stack] is the source of truth; the screen keys in this state are derived from it once per commit and kept in
     * sync, because they are read on every commit (to report it) and on every request evaluation.
     */
    var navigationState: StackNavigationState = StackNavigationState.EMPTY
        private set

    /**
     * Provenance of the state created by the last transition of an origin other than
     * [StackActionOrigin.PROGRAMMATIC_JS], or `null` if there has been none.
     */
    private var lastNonJsTransitionProvenance: Int? = null

    /**
     * Commits a transition: [stack] becomes the stack and the provenance grows by one. The provenance of the first
     * state is an implementation detail.
     *
     * [stack] must not be empty, must not contain duplicates, and must not be mutated by the caller afterwards: the
     * manager keeps the reference.
     *
     * @return the new navigation state, for the container to report.
     */
    fun commitStack(
        stack: List<StackScreenFragment>,
        actionOrigin: StackActionOrigin,
    ): StackNavigationState {
        check(stack.isNotEmpty()) { "[RNScreens] Attempt to commit an empty stack" }

        val provenance = if (navigationState.isEmpty()) FIRST_PROVENANCE else navigationState.provenance + 1

        this.stack = stack
        navigationState =
            StackNavigationState(
                this.stack.map { checkNotNull(it.item.itemKey) { "[RNScreens] Screen in the stack must have a screen key" } },
                provenance,
            )
        if (actionOrigin != StackActionOrigin.PROGRAMMATIC_JS) {
            lastNonJsTransitionProvenance = provenance
        }
        return navigationState
    }

    /**
     * Whether a JS request based on [baseProvenance] is stale: a transition of an origin other than JS happened
     * after the state with that provenance.
     */
    fun isJsRequestBaseProvenanceStale(baseProvenance: Int): Boolean {
        val lastNonJsTransitionProvenance = lastNonJsTransitionProvenance ?: return false
        return baseProvenance < lastNonJsTransitionProvenance
    }

    /**
     * Decides whether [request] can be applied to the current state.
     *
     * The checks run in this order, and the first one that fails is reported:
     * 1. [StackNavigationStateRejectionReason.INVALID]: the requested stack is not a valid target (see
     *    [findInvalidTargetViolation]), or the base provenance is neither [StackNavigationState.INITIAL_PROVENANCE]
     *    nor the provenance of a state this manager committed;
     * 2. [StackNavigationStateRejectionReason.REPEATED]: the requested stack equals the current one;
     * 3. [StackNavigationStateRejectionReason.STALE]: the request is stale and [rejectStale] is set.
     *
     * The first request is only checked for a valid target: there is no state yet that it could repeat or be stale
     * against, so its base provenance does not matter.
     *
     * @return `null` if the request is accepted, the rejection otherwise.
     */
    fun evaluateRequest(
        request: StackNavigationStateUpdateRequest,
        rejectStale: Boolean,
    ): StackNavigationStateRequestRejection? {
        require(request.actionOrigin == StackActionOrigin.PROGRAMMATIC_JS) {
            "[RNScreens] Only JS navigation state requests are supported"
        }

        findInvalidTargetViolation(request.stack)?.let { return it }

        if (navigationState.isEmpty()) {
            return null
        }

        if (!isKnownBaseProvenance(request.baseProvenance)) {
            return StackNavigationStateRequestRejection.UnknownBaseProvenance(request.baseProvenance)
        }

        if (request.stack == navigationState.stack) {
            return StackNavigationStateRequestRejection.Repeated
        }

        if (rejectStale && isJsRequestBaseProvenanceStale(request.baseProvenance)) {
            return StackNavigationStateRequestRejection.Stale(
                request.baseProvenance,
                checkNotNull(lastNonJsTransitionProvenance),
            )
        }

        return null
    }

    /**
     * Checks whether [targetStack] is a valid target for the current state, i.e.:
     * 1. it is not empty,
     * 2. its keys are pairwise distinct,
     * 3. every key belongs to an available item,
     * 4. keys present in both the current stack and [targetStack] keep their relative order.
     *
     * Screens that left the stack but are still running their exit transition are not tracked yet, so they are
     * not excluded here.
     *
     * @return the first violated rule, or `null` if [targetStack] is valid.
     */
    private fun findInvalidTargetViolation(targetStack: List<String>): StackNavigationStateRequestRejection? {
        if (targetStack.isEmpty()) {
            return StackNavigationStateRequestRejection.EmptyStack
        }

        val seenKeys = HashSet<String>(targetStack.size)
        targetStack.firstOrNull { !seenKeys.add(it) }?.let {
            return StackNavigationStateRequestRejection.DuplicateScreenKey(it)
        }

        targetStack.firstOrNull { findItem(it) == null }?.let {
            return StackNavigationStateRequestRejection.MissingScreen(it)
        }

        val currentStack = navigationState.stack
        val currentKeys = currentStack.toHashSet()
        val keptInTarget = targetStack.filter { it in currentKeys }
        val keptInCurrent = currentStack.filter { it in seenKeys }
        if (keptInTarget != keptInCurrent) {
            return StackNavigationStateRequestRejection.ReorderedScreens(keptInCurrent, keptInTarget)
        }

        return null
    }

    /**
     * Whether [baseProvenance] is [StackNavigationState.INITIAL_PROVENANCE] or the provenance of a state this
     * manager committed. Commits number the states consecutively, so those are exactly the provenances up to the
     * current one.
     */
    private fun isKnownBaseProvenance(baseProvenance: Int): Boolean =
        baseProvenance == StackNavigationState.INITIAL_PROVENANCE ||
            baseProvenance in FIRST_PROVENANCE..navigationState.provenance

    companion object {
        private const val FIRST_PROVENANCE = 0
    }
}
