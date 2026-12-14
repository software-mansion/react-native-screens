package com.swmansion.rnscreens.core.containers.stack.host

import com.swmansion.rnscreens.core.containers.stack.screen.StackContainerItem
import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment

/**
 * Owns the navigation state of a [StackContainer]: the items available to the container, the screens in the stack, the
 * screens that left it and haven't been released yet, the provenance of the state and the series of transitions of the
 * same origin that led to it.
 *
 * It never touches FragmentManager and never notifies anyone: the container runs the fragment operations and reports
 * the states its commits return to its observers. The container keeps no copy of this state.
 *
 * A request reaches the stack only through [commitRequest], which validates it before it commits. [commitStack] is for
 * transitions that don't come from a request.
 */
internal class StackNavigationStateManager {
    /**
     * The items the container may put in the stack, whether they are in the stack or not. Their order carries no
     * meaning.
     */
    private val items: MutableSet<StackContainerItem> = hashSetOf()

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
     * A screen that left the stack and hasn't been released yet, with the key it had in the stack. The key is captured
     * when the screen leaves, as the item may lose it before the screen is released.
     */
    private class RetiringEntry(
        val fragment: StackScreenFragment,
        val screenKey: String,
    )

    /**
     * The screens that left the stack and haven't been released yet ("retiring"), in the order they left it. Every
     * screen that leaves the stack is retiring until the container releases it, exactly once, with
     * [releaseFragments].
     */
    private val retiringEntries: MutableList<RetiringEntry> = arrayListOf()

    /**
     * Whether [fragment] left the stack and hasn't been released yet.
     */
    fun isRetiring(fragment: StackScreenFragment): Boolean = retiringEntries.any { it.fragment === fragment }

    /**
     * Releases [fragments]. Fragments that are not retiring are ignored.
     *
     * @return the screen keys of the released fragments, as they were in the stack when they left it, in the order
     *   they left it.
     */
    fun releaseFragments(fragments: Collection<StackScreenFragment>): List<String> {
        val released = retiringEntries.filter { entry -> fragments.any { it === entry.fragment } }
        retiringEntries.removeAll(released)
        return released.map { it.screenKey }
    }

    private fun isScreenKeyRetiring(screenKey: String): Boolean = retiringEntries.any { it.screenKey == screenKey }

    /**
     * The screens of the current stack that are not in [nextStack] become retiring. A request can't put a retiring
     * screen back in the stack, so no screen in [nextStack] is retiring.
     */
    private fun retireScreensLeavingFor(nextStack: List<StackScreenFragment>) {
        stack.forEachIndexed { index, fragment ->
            if (nextStack.none { it === fragment }) {
                retiringEntries.add(RetiringEntry(fragment, navigationState.stack[index]))
            }
        }
        check(nextStack.none { isRetiring(it) }) { "[RNScreens] A retiring screen must not return to the stack" }
    }

    /**
     * The current navigation state. [StackNavigationState.EMPTY] until the first commit.
     *
     * [stack] is the source of truth; the screen keys in this state are derived from it once per commit and kept in
     * sync, because they are read on every commit (to report it) and on every request evaluation.
     */
    var navigationState: StackNavigationState = StackNavigationState.EMPTY
        private set

    /**
     * Origin of the current series: the transitions of one origin committed since the last transition of another
     * origin. `null` until the first commit.
     */
    private var seriesOrigin: StackActionOrigin? = null

    /**
     * Provenance of the state the current series started from, i.e. the provenance before its first transition.
     * [StackNavigationState.INITIAL_PROVENANCE] when the series started with the first commit.
     */
    private var seriesStartProvenance: Int = StackNavigationState.INITIAL_PROVENANCE

    /**
     * Commits a transition that doesn't come from a request, such as a native pop: [stack] becomes the stack and the
     * provenance grows by one. The provenance of the first state is an implementation detail. The screens of the
     * previous stack that are not in [stack] become retiring. Nothing is validated: a request goes through
     * [commitRequest] instead.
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

        val previousProvenance = navigationState.provenance
        val provenance = if (navigationState.isEmpty()) FIRST_PROVENANCE else previousProvenance + 1

        if (actionOrigin != seriesOrigin) {
            seriesOrigin = actionOrigin
            seriesStartProvenance = previousProvenance
        }

        retireScreensLeavingFor(stack)
        this.stack = stack
        navigationState =
            StackNavigationState(
                this.stack.map { checkNotNull(it.item.itemKey) { "[RNScreens] Screen in the stack must have a screen key" } },
                provenance,
            )
        return navigationState
    }

    /**
     * Evaluates [request] as [evaluateRequest] does and, if it is accepted, commits the requested stack as a
     * transition of the request's origin, in one step.
     *
     * A screen that stays in the stack keeps its fragment. [createFragment] makes the fragment of a screen that
     * enters it, from its item and its index in the requested stack.
     *
     * @return the rejection, with the state unchanged, or the committed state.
     */
    fun commitRequest(
        request: StackNavigationStateUpdateRequest,
        rejectStale: Boolean,
        createFragment: (item: StackContainerItem, index: Int) -> StackScreenFragment,
    ): StackNavigationStateRequestCommitResult {
        evaluateRequest(request, rejectStale)?.let {
            return StackNavigationStateRequestCommitResult.Rejected(it)
        }

        val fragmentsByItem = stack.associateBy { it.item }
        val targetStack =
            request.stack.mapIndexed { index, screenKey ->
                val item = checkNotNull(findItem(screenKey)) { "[RNScreens] No item for accepted screen key $screenKey" }
                fragmentsByItem[item] ?: createFragment(item, index)
            }

        return StackNavigationStateRequestCommitResult.Accepted(
            commitStack(targetStack, request.actionOrigin),
            request.actionOrigin,
        )
    }

    /**
     * The provenance that a request of [actionOrigin] has to be based on, at least, not to be stale: the provenance
     * of the last state created by a transition of another origin.
     *
     * The requester knows about the transitions of its own origin, even if it has not been told about them yet, so
     * those do not invalidate its base. Every transition of another origin happened without its knowledge, so they
     * do. Within the current series that is the state the series started from, for a request of the series' origin,
     * and the current state for a request of any other origin.
     */
    private fun invalidatingProvenanceForOrigin(actionOrigin: StackActionOrigin): Int =
        if (actionOrigin == seriesOrigin) seriesStartProvenance else navigationState.provenance

    /**
     * Whether a request of [actionOrigin] based on [baseProvenance] is stale: a transition of another origin was
     * committed after the state with that provenance. Nothing is stale before the first commit.
     */
    fun isBaseProvenanceStaleForOrigin(
        baseProvenance: Int,
        actionOrigin: StackActionOrigin,
    ): Boolean = navigationState.isNotEmpty() && baseProvenance < invalidatingProvenanceForOrigin(actionOrigin)

    /**
     * Decides whether [request] can be applied to the current state, without changing it: whether [commitRequest]
     * would accept it now.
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
        findInvalidTargetViolation(request.stack)?.let { return it }

        if (navigationState.isEmpty()) {
            return null
        }

        if (!isKnownBaseProvenance(request.baseProvenance)) {
            return StackNavigationStateRequestRejection.UnknownBaseProvenance(
                request.baseProvenance,
                navigationState.provenance,
            )
        }

        if (request.stack == navigationState.stack) {
            return StackNavigationStateRequestRejection.Repeated
        }

        if (rejectStale && isBaseProvenanceStaleForOrigin(request.baseProvenance, request.actionOrigin)) {
            return StackNavigationStateRequestRejection.Stale(
                request.baseProvenance,
                invalidatingProvenanceForOrigin(request.actionOrigin),
            )
        }

        return null
    }

    /**
     * Checks whether [targetStack] is a valid target for the current state, i.e.:
     * 1. it is not empty,
     * 2. its keys are pairwise distinct,
     * 3. every key belongs to an available item,
     * 4. no key belongs to a screen that left the stack and hasn't been released yet,
     * 5. keys present in both the current stack and [targetStack] keep their relative order.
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

        targetStack.firstOrNull { isScreenKeyRetiring(it) }?.let {
            return StackNavigationStateRequestRejection.RetiringScreen(it)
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
