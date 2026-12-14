package com.swmansion.rnscreens.core.containers.stack.host

/**
 * Outcome of [StackNavigationStateManager.commitRequest]: either the request was rejected and the state stays
 * unchanged, or the requested stack was committed.
 */
internal sealed interface StackNavigationStateRequestCommitResult {
    /**
     * The request broke [rejection]'s rule. Nothing was committed.
     */
    data class Rejected(
        val rejection: StackNavigationStateRequestRejection,
    ) : StackNavigationStateRequestCommitResult

    /**
     * The requested stack was committed as a transition of [actionOrigin], which led to [navigationState]. The
     * container reports both to its observers.
     */
    data class Accepted(
        val navigationState: StackNavigationState,
        val actionOrigin: StackActionOrigin,
    ) : StackNavigationStateRequestCommitResult
}
