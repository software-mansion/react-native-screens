package com.swmansion.rnscreens.react.views.safearea.event

import com.facebook.react.bridge.Arguments
import com.facebook.react.uimanager.events.Event
import com.swmansion.rnscreens.react.common.event.NamingAwareEventType
import com.swmansion.rnscreens.react.views.safearea.SafeAreaViewInsets

internal class SafeAreaViewInsetsChangeEvent(
    surfaceId: Int,
    viewTag: Int,
    private val total: SafeAreaViewInsets,
) : Event<SafeAreaViewInsetsChangeEvent>(surfaceId, viewTag),
    NamingAwareEventType {
    override fun getEventName() = EVENT_NAME

    override fun getEventRegistrationName() = EVENT_REGISTRATION_NAME

    override fun canCoalesce(): Boolean = false

    override fun getEventData() =
        Arguments.createMap().apply {
            putMap(
                EK_TOTAL,
                Arguments.createMap().apply {
                    putDouble(EK_TOP, total.top.toDouble())
                    putDouble(EK_BOTTOM, total.bottom.toDouble())
                    putDouble(EK_START, total.start.toDouble())
                    putDouble(EK_END, total.end.toDouble())
                },
            )
        }

    companion object : NamingAwareEventType {
        const val EVENT_NAME = "topInsetsChange"
        const val EVENT_REGISTRATION_NAME = "onInsetsChange"

        private const val EK_TOTAL = "total"
        private const val EK_TOP = "top"
        private const val EK_BOTTOM = "bottom"
        private const val EK_START = "start"
        private const val EK_END = "end"

        override fun getEventName() = EVENT_NAME

        override fun getEventRegistrationName() = EVENT_REGISTRATION_NAME
    }
}
