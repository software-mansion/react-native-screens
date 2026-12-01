package com.swmansion.rnscreens.core.containers.stack.host

/**
 * Origin (actor) of a stack transition.
 *
 * - [USER] — a native UI action: the header back button, system back or a committed predictive back gesture.
 * - [PROGRAMMATIC_JS] — a change requested from JS, including removing a screen that is in the stack from the
 *   container.
 * - [PROGRAMMATIC_NATIVE] — a change requested by native code, e.g. by a downstream library integrating directly
 *   against [StackContainer].
 *
 * There is no implicit origin: the container does not change the stack on its own.
 */
enum class StackActionOrigin {
    USER,
    PROGRAMMATIC_JS,
    PROGRAMMATIC_NATIVE,
    ;

    override fun toString(): String =
        when (this) {
            USER -> "user"
            PROGRAMMATIC_JS -> "programmaticJs"
            PROGRAMMATIC_NATIVE -> "programmaticNative"
        }
}
