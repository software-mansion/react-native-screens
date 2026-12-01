package com.swmansion.rnscreens.core.containers.stack.host

import com.swmansion.rnscreens.core.containers.stack.screen.StackScreenFragment

/**
 * Owns the navigation state of a [StackContainer]: the screens in the stack (K), the provenance of the state and the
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

    companion object {
        private const val FIRST_PROVENANCE = 0
    }
}
