package com.swmansion.rnscreens.core.containers.stack.host

import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment

/**
 * Owns the navigation state of a [StackContainer]: the screens in the stack, the provenance of the state and the
 * provenance of the last transition of an origin other than JS.
 *
 * It never touches FragmentManager and never notifies anyone: the container runs the fragment operations and reports
 * what [commitStack] returns to its observers. The container keeps no copy of this state.
 */
internal class StackNavigationStateManager {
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
     * @param isScreenRendered Whether a screen with the given key is available to the container.
     * @return `null` if the request is accepted, the rejection otherwise.
     */
    fun evaluateRequest(
        request: StackNavigationStateUpdateRequest,
        rejectStale: Boolean,
        isScreenRendered: (String) -> Boolean,
    ): StackNavigationStateRequestRejection? {
        require(request.actionOrigin == StackActionOrigin.PROGRAMMATIC_JS) {
            "[RNScreens] Only JS navigation state requests are supported"
        }

        findInvalidTargetViolation(request.stack, isScreenRendered)?.let {
            return StackNavigationStateRequestRejection(StackNavigationStateRejectionReason.INVALID, it)
        }

        if (navigationState.isEmpty()) {
            return null
        }

        if (!isKnownBaseProvenance(request.baseProvenance)) {
            return StackNavigationStateRequestRejection(
                StackNavigationStateRejectionReason.INVALID,
                "base provenance ${request.baseProvenance} is neither the initial provenance nor the provenance " +
                    "of a state of this stack",
            )
        }

        if (request.stack == navigationState.stack) {
            return StackNavigationStateRequestRejection(
                StackNavigationStateRejectionReason.REPEATED,
                "the requested stack is the current stack",
            )
        }

        if (rejectStale && isJsRequestBaseProvenanceStale(request.baseProvenance)) {
            return StackNavigationStateRequestRejection(
                StackNavigationStateRejectionReason.STALE,
                "base provenance ${request.baseProvenance} is older than the last transition of another origin " +
                    "($lastNonJsTransitionProvenance)",
            )
        }

        return null
    }

    /**
     * Checks whether [targetStack] is a valid target for the current state, i.e.:
     * 1. it is not empty,
     * 2. its keys are pairwise distinct,
     * 3. every key belongs to a screen that is rendered,
     * 4. keys present in both the current stack and [targetStack] keep their relative order.
     *
     * Screens that left the stack but are still running their exit transition are not tracked yet, so they are
     * not excluded here.
     *
     * @return a description of the first violated rule, or `null` if [targetStack] is valid.
     */
    private fun findInvalidTargetViolation(
        targetStack: List<String>,
        isScreenRendered: (String) -> Boolean,
    ): String? {
        if (targetStack.isEmpty()) {
            return "the requested stack is empty"
        }

        val seenKeys = HashSet<String>(targetStack.size)
        targetStack.firstOrNull { !seenKeys.add(it) }?.let {
            return "screen key \"$it\" appears more than once"
        }

        targetStack.firstOrNull { !isScreenRendered(it) }?.let {
            return "screen key \"$it\" does not belong to a rendered screen"
        }

        val currentStack = navigationState.stack
        val currentKeys = currentStack.toHashSet()
        val keptInTarget = targetStack.filter { it in currentKeys }
        val keptInCurrent = currentStack.filter { it in seenKeys }
        if (keptInTarget != keptInCurrent) {
            return "screens that stay in the stack change their order: $keptInCurrent -> $keptInTarget"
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
