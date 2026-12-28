package com.swmansion.rnscreens.legacy.events

import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.WritableMap
import com.facebook.react.uimanager.events.Event

class ScreenNativeDismissCancelledEvent(
    surfaceId: Int,
    viewId: Int,
) : Event<ScreenNativeDismissCancelledEvent>(surfaceId, viewId) {
    override fun getEventName() = EVENT_NAME

    // Every prevented dismissal is a separate user action.
    override fun canCoalesce(): Boolean = false

    override fun getEventData(): WritableMap? =
        Arguments.createMap().apply {
            putInt("dismissCount", 1)
        }

    companion object {
        const val EVENT_NAME = "topNativeDismissCancelled"
    }
}
