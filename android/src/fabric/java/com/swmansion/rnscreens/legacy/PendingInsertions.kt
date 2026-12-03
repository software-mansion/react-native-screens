package com.swmansion.rnscreens.legacy

import com.facebook.react.bridge.UiThreadUtil
import java.util.concurrent.ConcurrentLinkedQueue
import java.util.concurrent.CopyOnWriteArrayList

/**
 * The views inserted by mounting transactions that may not be mounted yet.
 *
 * A removal transition must not hold such a view in a view transition: the view would keep its
 * old parent, and the pending transaction could not insert it ("The specified child already has a
 * parent"). This covers a view the transaction moves, and a view it creates again with the tag of
 * one a previous transaction deleted, which Fabric can mount as the same view.
 *
 * A transaction's insertions are dropped once it is certain that the transaction has been mounted.
 * In the push model, a transaction is pulled on the JS thread (React commits) or on the UI thread
 * (synchronous commits), and either of the two threads adds it to its React instance's mount
 * queue: the one that pulled it, or the other one if that one renders the pending transactions
 * first. Each of them adds it before it finishes the task it is running. So once the instance's
 * JS thread, and after it the UI thread, have run a task posted after the pull, the transaction
 * is in the mount queue (or mounted). An attempt to dispatch mount items takes the whole queue,
 * and none is running while a posted task runs, so the transaction is mounted once the next
 * attempt of that instance has finished.
 */
internal object PendingInsertions {
    private class Insertions(
        val surfaceId: Int,
        val tags: IntArray,
    ) {
        // The proxy of the React instance that owns the surface.
        @Volatile
        var owner: NativeProxy? = null

        // The owner's dispatch attempt after which the transaction is certainly mounted.
        // UI thread only.
        var mountedByAttempt = Long.MAX_VALUE
    }

    private val pending = ConcurrentLinkedQueue<Insertions>()
    private val proxies = CopyOnWriteArrayList<NativeProxy>()

    fun register(proxy: NativeProxy) {
        proxies.add(proxy)
    }

    fun unregister(proxy: NativeProxy) {
        proxies.remove(proxy)
        pending.removeIf { it.owner === proxy }
    }

    /** Called on the thread that pulled the transaction. */
    fun add(
        surfaceId: Int,
        tags: IntArray,
    ) {
        val pulled = Insertions(surfaceId, tags)
        pending.add(pulled)
        UiThreadUtil.runOnUiThread { waitUntilQueued(pulled) }
    }

    private fun waitUntilQueued(pulled: Insertions) {
        val owner = proxies.firstOrNull { it.hasSurface(pulled.surfaceId) }
        if (owner == null) {
            // The surface is stopped or not attached yet: none of its views is mounted.
            pending.remove(pulled)
            return
        }
        pulled.owner = owner
        // If the JS thread is gone, the insertions stay until the proxy is invalidated.
        owner.runOnJSQueueThread {
            UiThreadUtil.runOnUiThread {
                pulled.mountedByAttempt = owner.finishedDispatchAttempts + 1
            }
        }
    }

    /** The views that transactions which may not be mounted yet insert. UI thread only. */
    fun tags(): Set<Int> {
        if (pending.isEmpty()) {
            return emptySet()
        }
        return pending.flatMapTo(HashSet()) { it.tags.asIterable() }
    }

    /** Called on the UI thread when [owner]'s dispatch attempt number [attempt] has finished. */
    fun dropMounted(
        owner: NativeProxy,
        attempt: Long,
    ) {
        if (pending.isEmpty()) {
            return
        }
        pending.removeIf { it.owner === owner && it.mountedByAttempt <= attempt }
    }
}
