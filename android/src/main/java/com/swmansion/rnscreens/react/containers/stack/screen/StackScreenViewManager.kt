package com.swmansion.rnscreens.react.containers.stack.screen

import android.util.Log
import android.view.View
import com.facebook.react.bridge.Dynamic
import com.facebook.react.bridge.JSApplicationCausedNativeException
import com.facebook.react.bridge.JSApplicationIllegalArgumentException
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.ReactStylesDiffMap
import com.facebook.react.uimanager.StateWrapper
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.ViewGroupManager
import com.facebook.react.uimanager.ViewManagerDelegate
import com.facebook.react.viewmanagers.RNSStackScreenAndroidManagerDelegate
import com.facebook.react.viewmanagers.RNSStackScreenAndroidManagerInterface
import com.swmansion.rnscreens.core.containers.stack.animation.model.StackAnimationConfig
import com.swmansion.rnscreens.core.containers.stack.animation.model.StackTransitionKind
import com.swmansion.rnscreens.react.containers.stack.animation.parseBackGestureAnimationConfig
import com.swmansion.rnscreens.react.containers.stack.animation.parseEasing
import com.swmansion.rnscreens.react.containers.stack.animation.parseStackAnimationConfig
import com.swmansion.rnscreens.react.containers.stack.header.config.StackHeaderConfig
import com.swmansion.rnscreens.react.containers.stack.screen.event.StackScreenDidAppearEvent
import com.swmansion.rnscreens.react.containers.stack.screen.event.StackScreenDidDisappearEvent
import com.swmansion.rnscreens.react.containers.stack.screen.event.StackScreenDismissEvent
import com.swmansion.rnscreens.react.containers.stack.screen.event.StackScreenNativeDismissPreventedEvent
import com.swmansion.rnscreens.react.containers.stack.screen.event.StackScreenWillAppearEvent
import com.swmansion.rnscreens.react.containers.stack.screen.event.StackScreenWillDisappearEvent
import com.swmansion.rnscreens.react.utils.makeEventRegistrationInfo

@ReactModule(name = StackScreenViewManager.REACT_CLASS)
internal class StackScreenViewManager :
    ViewGroupManager<StackScreen>(),
    RNSStackScreenAndroidManagerInterface<StackScreen> {
    private val delegate: ViewManagerDelegate<StackScreen> = RNSStackScreenAndroidManagerDelegate<StackScreen, StackScreenViewManager>(this)

    override fun getName() = REACT_CLASS

    override fun getDelegate() = delegate

    override fun createViewInstance(reactContext: ThemedReactContext) = StackScreen(reactContext)

    override fun addView(
        parent: StackScreen,
        child: View,
        index: Int,
    ) {
        // HeaderConfig is not added to native hierarchy & it must be the last child of StackScreen.
        if (child is StackHeaderConfig) {
            if (index < parent.childCount) {
                throw JSApplicationCausedNativeException(
                    "[RNScreens] StackHeaderConfig must be the last child of StackScreen. ",
                )
            }
            parent.attachHeaderConfig(child)
        } else {
            if (index > parent.childCount) {
                throw JSApplicationCausedNativeException(
                    "[RNScreens] StackHeaderConfig must be the last child of StackScreen. ",
                )
            }
            super.addView(parent, child, index)
        }
    }

    override fun removeView(
        parent: StackScreen,
        view: View,
    ) {
        if (view is StackHeaderConfig) {
            parent.detachHeaderConfig(view)
        } else {
            super.removeView(parent, view)
        }
    }

    override fun removeViewAt(
        parent: StackScreen,
        index: Int,
    ) {
        // HeaderConfig is not added to native hierarchy & it must be the last child of StackScreen.
        if (index == getChildCount(parent) - 1 && parent.headerConfig != null) {
            parent.headerConfig?.let { parent.detachHeaderConfig(it) }
        } else {
            super.removeViewAt(parent, index)
        }
    }

    override fun getChildCount(parent: StackScreen): Int = parent.childCount + if (parent.headerConfig != null) 1 else 0

    override fun getChildAt(
        parent: StackScreen,
        index: Int,
    ): View? {
        if (index == parent.childCount && parent.headerConfig != null) {
            return parent.headerConfig
        }
        return parent.getChildAt(index)
    }

    override fun addEventEmitters(
        reactContext: ThemedReactContext,
        view: StackScreen,
    ) {
        super.addEventEmitters(reactContext, view)
        view.onViewManagerAddEventEmitters()
    }

    override fun getExportedCustomDirectEventTypeConstants(): Map<String, Any> =
        mutableMapOf(
            makeEventRegistrationInfo(StackScreenWillAppearEvent),
            makeEventRegistrationInfo(StackScreenWillDisappearEvent),
            makeEventRegistrationInfo(StackScreenDidAppearEvent),
            makeEventRegistrationInfo(StackScreenDidDisappearEvent),
            makeEventRegistrationInfo(StackScreenDismissEvent),
            makeEventRegistrationInfo(StackScreenNativeDismissPreventedEvent),
        )

    override fun updateState(
        view: StackScreen,
        props: ReactStylesDiffMap?,
        stateWrapper: StateWrapper?,
    ): Any? {
        view.stateWrapper = stateWrapper
        return super.updateState(view, props, stateWrapper)
    }

    override fun setActivityMode(
        view: StackScreen,
        value: String?,
    ) {
        when (value) {
            "attached" -> view.activityMode = StackScreen.ActivityMode.ATTACHED
            null, "detached" -> view.activityMode = StackScreen.ActivityMode.DETACHED
            else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid activity mode: $value.")
        }
    }

    override fun setScreenKey(
        view: StackScreen,
        value: String?,
    ) {
        requireNotNull(value) {
            "[RNScreens] screenKey must not be null."
        }
        view.screenKey = value
    }

    override fun setPreventNativeDismiss(
        view: StackScreen,
        value: Boolean,
    ) {
        view.isPreventNativeDismissEnabled = value
    }

    override fun setAnimation(
        view: StackScreen,
        value: Dynamic,
    ) {
        view.animation =
            if (value.isNull) {
                StackAnimationConfig.DEFAULT
            } else {
                try {
                    parseStackAnimationConfig(value, view.context)
                } catch (e: IllegalArgumentException) {
                    Log.w(TAG, "${e.message} The prop falls back to its default.")
                    StackAnimationConfig.DEFAULT
                }
            }
    }

    override fun setBackGestureAnimation(
        view: StackScreen,
        value: Dynamic,
    ) {
        view.backGestureAnimation =
            if (value.isNull) {
                null
            } else {
                try {
                    parseBackGestureAnimationConfig(value, view.context)
                } catch (e: IllegalArgumentException) {
                    Log.w(TAG, "${e.message} The prop falls back to its default.")
                    null
                }
            }
    }

    override fun setBackGestureEasing(
        view: StackScreen,
        value: Dynamic,
    ) {
        view.backGestureEasing =
            if (value.isNull) {
                null
            } else {
                try {
                    parseEasing(value)
                } catch (e: IllegalArgumentException) {
                    Log.w(TAG, "${e.message} The prop falls back to its default.")
                    null
                }
            }
    }

    override fun setReplaceAnimation(
        view: StackScreen,
        value: String?,
    ) {
        view.replaceAnimation =
            when (value) {
                null, "pop" -> StackTransitionKind.POP
                "push" -> StackTransitionKind.PUSH
                else -> throw JSApplicationIllegalArgumentException("[RNScreens] Invalid replace animation: $value.")
            }
    }

    companion object {
        const val REACT_CLASS = "RNSStackScreenAndroid"
        private const val TAG = "StackScreenViewManager"
    }
}
