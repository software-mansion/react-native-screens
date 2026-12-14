package com.swmansion.rnscreens.core.containers.stack.host

/**
 * Why a stack container rejected a navigation state request: the violated rule and the data that violates it. Each
 * rejection maps to the [reason] reported to the observers.
 */
internal sealed interface StackNavigationStateRequestRejection {
    val reason: StackNavigationStateRejectionReason

    /**
     * The requested stack is empty.
     */
    data object EmptyStack : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.INVALID
    }

    /**
     * [screenKey] appears more than once in the requested stack.
     */
    data class DuplicateScreenKey(
        val screenKey: String,
    ) : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.INVALID
    }

    /**
     * No item with [screenKey] is available to the container.
     */
    data class MissingScreen(
        val screenKey: String,
    ) : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.INVALID
    }

    /**
     * [screenKey] belongs to a screen that left the stack and hasn't been released yet.
     */
    data class RetiringScreen(
        val screenKey: String,
    ) : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.INVALID
    }

    /**
     * Screens that stay in the stack change their relative order, from [currentOrder] to [requestedOrder].
     */
    data class ReorderedScreens(
        val currentOrder: List<String>,
        val requestedOrder: List<String>,
    ) : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.INVALID
    }

    /**
     * [baseProvenance] is neither [StackNavigationState.INITIAL_PROVENANCE] nor the provenance of a state of the
     * container, whose current provenance is [currentProvenance].
     */
    data class UnknownBaseProvenance(
        val baseProvenance: Int,
        val currentProvenance: Int,
    ) : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.INVALID
    }

    /**
     * The requested stack is the current stack.
     */
    data object Repeated : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.REPEATED
    }

    /**
     * [baseProvenance] is older than [invalidatingProvenance], the provenance of the last state created by a
     * transition of an origin other than the request's.
     */
    data class Stale(
        val baseProvenance: Int,
        val invalidatingProvenance: Int,
    ) : StackNavigationStateRequestRejection {
        override val reason = StackNavigationStateRejectionReason.STALE
    }
}
