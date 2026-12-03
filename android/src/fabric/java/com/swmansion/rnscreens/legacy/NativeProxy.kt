package com.swmansion.rnscreens.legacy

import android.util.Log
import com.facebook.jni.HybridData
import com.facebook.proguard.annotations.DoNotStrip
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.UIManager
import com.facebook.react.bridge.UIManagerListener
import com.facebook.react.bridge.UiThreadUtil
import com.facebook.react.common.annotations.UnstableReactNativeAPI
import com.facebook.react.fabric.FabricUIManager
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.common.UIManagerType
import java.lang.ref.WeakReference
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.ConcurrentLinkedQueue

@OptIn(UnstableReactNativeAPI::class)
class NativeProxy(
    private val reactContext: ReactApplicationContext,
) : UIManagerListener {
    @DoNotStrip
    @Suppress("unused")
    private val mHybridData: HybridData

    // How many attempts to dispatch mount items this proxy's UIManager has finished, including
    // those that found nothing to dispatch. UI thread only.
    internal var finishedDispatchAttempts = 0L
        private set

    init {
        mHybridData = initHybrid()
        PendingInsertions.register(this)
    }

    private external fun initHybrid(): HybridData

    external fun nativeAddMutationsListener(fabricUIManager: FabricUIManager)

    external fun cleanupExpiredMountingCoordinators()

    private external fun invalidateNative()

    fun invalidate() {
        invalidateNative()
        PendingInsertions.unregister(this)
    }

    companion object {
        // we use ConcurrentHashMap here since it will be read on the JS thread,
        // and written to on the UI thread.
        private val viewsMap = ConcurrentHashMap<Int, WeakReference<Screen>>()

        // Added by the thread that pulled the transaction removing the screen, drained on the UI
        // thread before that transaction mounts. Shared by all proxies, because the native removal
        // listener notifies only the most recently installed one. Never cleared: invalidating one
        // React instance must not drop another instance's screens.
        private val screensPendingRemovalTransition = ConcurrentLinkedQueue<WeakReference<Screen>>()

        fun addScreenToMap(
            tag: Int,
            view: Screen,
        ) {
            viewsMap[tag] = WeakReference(view)
        }

        fun removeScreenFromMap(tag: Int) {
            viewsMap.remove(tag)
        }

        fun clearMapOnInvalidate() {
            viewsMap.clear()
        }
    }

    // Called from native, on the thread that pulls the mounting transaction: the JS thread in
    // the push model, the UI thread in the pull model or when rendering synchronously.
    @DoNotStrip
    public fun notifyTransactionPulled(
        surfaceId: Int,
        removedScreenTags: IntArray,
        insertedTags: IntArray,
    ) {
        if (insertedTags.isNotEmpty()) {
            PendingInsertions.add(surfaceId, insertedTags)
        }

        for (screenTag in removedScreenTags) {
            val screenRef = findStackScreen(screenTag) ?: continue
            // The transaction removes the screen's children before the screen, so the transition
            // must start before the transaction mounts. A transaction pulled on the UI thread can't
            // mount before the pull returns.
            if (UiThreadUtil.isOnUiThread()) {
                screenRef.get()?.startRemovalTransition(PendingInsertions.tags())
            } else {
                screensPendingRemovalTransition.add(screenRef)
            }
        }
    }

    private fun findStackScreen(screenTag: Int): WeakReference<Screen>? {
        // Since RN 0.78 the screenTag we receive as argument here might not belong to a screen
        // owned by native stack, but e.g. to one parented by plain ScreenContainer, for which we
        // currently do not want to start exiting transitions. Therefore is it left to caller to
        // ensure that NativeProxy.viewsMap is filled only with screens belonging to screen stacks.

        val weakScreeRef = viewsMap[screenTag]

        // `screenTag` belongs to not observed screen or screen with such tag no longer exists.
        if (weakScreeRef == null) {
            return null
        }

        if (weakScreeRef.get() == null) {
            Log.w("[RNScreens]", "Reference stored in NativeProxy for tag $screenTag no longer points to valid object.")
            return null
        }
        return weakScreeRef
    }

    // UI thread only.
    internal fun hasSurface(surfaceId: Int): Boolean {
        val uiManager = UIManagerHelper.getUIManager(reactContext, UIManagerType.FABRIC) ?: return false
        // Returns the surface's root view while the surface is running and attached.
        return runCatching { uiManager.resolveView(surfaceId) }.getOrNull() != null
    }

    internal fun runOnJSQueueThread(runnable: Runnable): Boolean = reactContext.runOnJSQueueThread(runnable)

    // Fabric calls it on the UI thread before each dispatch of queued mount items, after it has taken
    // those items.
    override fun willMountItems(uiManager: UIManager) {
        if (screensPendingRemovalTransition.isEmpty()) {
            return
        }
        val insertedTags = PendingInsertions.tags()
        generateSequence { screensPendingRemovalTransition.poll() }
            .forEach { it.get()?.startRemovalTransition(insertedTags) }
    }

    override fun didMountItems(uiManager: UIManager) = Unit

    // Fabric calls it on the UI thread at the end of every attempt to dispatch mount items, including
    // those that find nothing to dispatch.
    override fun didDispatchMountItems(uiManager: UIManager) {
        finishedDispatchAttempts++
        PendingInsertions.dropMounted(this, finishedDispatchAttempts)
    }

    override fun didScheduleMountItems(uiManager: UIManager) = Unit

    override fun willDispatchViewUpdates(uiManager: UIManager) = Unit
}
