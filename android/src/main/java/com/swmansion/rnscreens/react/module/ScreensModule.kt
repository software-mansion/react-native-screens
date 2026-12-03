package com.swmansion.rnscreens.react.module

import android.util.Log
import com.facebook.proguard.annotations.DoNotStrip
import com.facebook.react.bridge.LifecycleEventListener
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.common.annotations.UnstableReactNativeAPI
import com.facebook.react.fabric.FabricUIManager
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.common.UIManagerType
import com.facebook.soloader.SoLoader
import com.swmansion.rnscreens.NativeScreensModuleSpec
import com.swmansion.rnscreens.legacy.NativeProxy // legacy-compat: v4 stack mounting listener (Fabric)
import com.swmansion.rnscreens.legacy.ScreenFragment // legacy-compat: v4 manual transition progress
import com.swmansion.rnscreens.legacy.ScreenStack // legacy-compat: v4 manual transition progress
import com.swmansion.rnscreens.legacy.events.ScreenTransitionProgressEvent // legacy-compat: v4 manual transition progress
import java.util.concurrent.atomic.AtomicBoolean

@OptIn(UnstableReactNativeAPI::class)
@ReactModule(name = ScreensModule.NAME)
class ScreensModule(
    private val reactContext: ReactApplicationContext,
) : NativeScreensModuleSpec(reactContext),
    LifecycleEventListener {
    private var topScreenId: Int = -1
    private val isActiveTransition = AtomicBoolean(false)
    private var proxy: NativeProxy? = null

    init {
        val jsContext = reactApplicationContext.javaScriptContextHolder
        if (jsContext != null) {
            nativeInstall(jsContext.get())
        } else {
            Log.e("[RNScreens]", "Could not install JSI bindings.")
        }
    }

    private external fun nativeInstall(jsiPtr: Long)

    private external fun nativeUninstall()

    override fun invalidate() {
        super.invalidate()
        proxy?.invalidate()
        proxy = null
        reactContext.removeLifecycleEventListener(this)
        nativeUninstall()
    }

    override fun initialize() {
        super.initialize()
        proxy = NativeProxy(reactContext)
        reactContext.addLifecycleEventListener(this)
        setupFabric()
    }

    private fun setupFabric() {
        // Null when the host has no live ReactInstance. In bridgeless mode this happens only while
        // the instance owning this module is being torn down (reload / destroy): ReactHostImpl
        // drops its instance reference before it stops the JS thread, so JS can still create this
        // module. There is nothing to set up then, the module gets invalidated right after.
        // See https://github.com/software-mansion/react-native-screens/issues/4699
        val uiManager = UIManagerHelper.getUIManager(reactContext, UIManagerType.FABRIC) ?: return
        proxy?.apply {
            nativeAddMutationsListener(uiManager as FabricUIManager)
            // setupFabric runs again on every host resume, so the listener is removed before it is added.
            uiManager.removeUIManagerEventListener(this)
            uiManager.addUIManagerEventListener(this)
        }
    }

    override fun getName(): String = NAME

    @DoNotStrip
    private fun startTransition(reactTag: Int?): IntArray {
        UiThreadUtil.assertOnUiThread()
        if (isActiveTransition.get() || reactTag == null) {
            return intArrayOf(-1, -1)
        }
        topScreenId = -1
        val result = intArrayOf(-1, -1)
        val uiManager = UIManagerHelper.getUIManagerForReactTag(reactContext, reactTag)
        val stack = uiManager?.resolveView(reactTag)
        if (stack is ScreenStack) {
            val fragments = stack.fragments
            val screensCount = fragments.size
            if (screensCount > 1) {
                isActiveTransition.set(true)
                stack.attachBelowTop()
                topScreenId = fragments[screensCount - 1].screen.id
                result[0] = topScreenId
                result[1] = fragments[screensCount - 2].screen.id
            }
        }
        return result
    }

    @DoNotStrip
    private fun updateTransition(progress: Double) {
        UiThreadUtil.assertOnUiThread()
        if (topScreenId == -1) {
            return
        }
        val progressFloat = progress.toFloat()
        val coalescingKey = ScreenFragment.getCoalescingKey(progressFloat)
        UIManagerHelper
            .getEventDispatcherForReactTag(reactContext, topScreenId)
            ?.dispatchEvent(
                ScreenTransitionProgressEvent(
                    UIManagerHelper.getSurfaceId(reactContext),
                    topScreenId,
                    progressFloat,
                    true,
                    true,
                    coalescingKey,
                ),
            )
    }

    @DoNotStrip
    private fun finishTransition(
        reactTag: Int?,
        canceled: Boolean,
    ) {
        UiThreadUtil.assertOnUiThread()
        if (!isActiveTransition.get() || reactTag == null) {
            Log.e(
                "[RNScreens]",
                "Unable to call `finishTransition` method before transition start.",
            )
            return
        }
        val uiManager = UIManagerHelper.getUIManagerForReactTag(reactContext, reactTag)
        val stack = uiManager?.resolveView(reactTag)
        if (stack is ScreenStack) {
            if (canceled) {
                stack.detachBelowTop()
            } else {
                stack.notifyTopDetached()
            }
            isActiveTransition.set(false)
        }
        topScreenId = -1
    }

    // LifecycleEventListener

    override fun onHostResume() {
        setupFabric()
    }

    override fun onHostPause() = Unit

    override fun onHostDestroy() {
        proxy?.apply {
            cleanupExpiredMountingCoordinators()
        }
    }

    companion object {
        const val NAME = "RNSModule"

        init {
            // Not System.loadLibrary: it can resolve to an install directory that a split install
            // has replaced and deleted without killing the process. SoLoader recovers from that.
            // See https://github.com/software-mansion/react-native-screens/issues/5117
            SoLoader.loadLibrary("rnscreens")
        }
    }
}
