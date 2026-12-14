package com.swmansion.rnscreens.react.views.safearea

import com.facebook.react.bridge.ReactContext
import com.swmansion.rnscreens.react.common.event.BaseEventEmitter
import com.swmansion.rnscreens.react.views.safearea.event.SafeAreaViewInsetsChangeEvent

internal class SafeAreaViewEventEmitter(
    reactContext: ReactContext,
    viewTag: Int,
) : BaseEventEmitter(reactContext, viewTag) {
    internal fun emitOnInsetsChange(total: SafeAreaViewInsets) {
        reactEventDispatcher.dispatchEvent(
            SafeAreaViewInsetsChangeEvent(surfaceId, viewTag, total),
        )
    }
}
