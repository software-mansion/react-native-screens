package com.swmansion.rnscreens.core.containers.stack.animation.engine.binding

import android.graphics.RenderEffect
import android.graphics.RuntimeShader
import android.os.Build
import android.view.View
import android.view.ViewGroup
import android.view.ViewTreeObserver
import androidx.annotation.RequiresApi

// The colors come from 15 px inside the edge to skip a scrollbar, as in SurfaceFlinger's
// `EdgeExtensionShaderFactory.cpp`. The half pixel is the center of a pixel.
private const val EDGE_EXTENSION_SHADER = """
    uniform shader content;
    uniform float width;

    half4 main(float2 xy) {
        if (xy.x < 0.0) return content.eval(float2(15.5, xy.y));
        if (xy.x > width) return content.eval(float2(width - 15.5, xy.y));
        return content.eval(xy);
    }
"""

/**
 * Fills the space beside the view with the colors of its left and right edges.
 */
@RequiresApi(Build.VERSION_CODES.TIRAMISU)
internal class EdgeExtensionBinding(
    private val view: View,
    private val container: View,
) : TrackBinding,
    ViewTreeObserver.OnPreDrawListener {
    private val shader = RuntimeShader(EDGE_EXTENSION_SHADER)
    private var effect: RenderEffect? = null
    private var width = 0
    private var parent: ViewGroup? = null
    private var observer: ViewTreeObserver? = null

    override fun apply(
        timeMs: Float,
        eased: Boolean,
    ) {
        // Not in `onStart`, see CornerRadiusBinding.
        if (observer != null) return
        observer = container.viewTreeObserver.also { it.addOnPreDrawListener(this) }
        onPreDraw()
    }

    // Set again before every draw: bindings can share a view or a parent, and another one's `restore` resets both.
    override fun onPreDraw(): Boolean {
        extendOutsideBounds(view.parent as? ViewGroup)
        // A change inside the view redraws only the changed area, without the extension. A new effect redraws it all.
        if (width != view.width || view.isDirty) {
            width = view.width
            shader.setFloatUniform("width", width.toFloat())
            effect = RenderEffect.createRuntimeShaderEffect(shader, "content")
        }
        view.setRenderEffect(effect)
        return true
    }

    override fun restore() {
        if (observer == null) return
        removePreDrawListener()
        extendOutsideBounds(null)
        view.setRenderEffect(null)
    }

    // Attaching a view to a window replaces its observer and moves the listeners to the new one.
    private fun removePreDrawListener() {
        val currentObserver = observer?.takeIf { it.isAlive } ?: container.viewTreeObserver
        currentObserver.removeOnPreDrawListener(this)
        observer = null
    }

    // The effect draws outside the view when the parent does not clip its children (Android does not document
    // this). The parent is the container or an overlay, and both clip at rest.
    private fun extendOutsideBounds(newParent: ViewGroup?) {
        if (parent !== newParent) parent?.clipChildren = true
        parent = newParent
        newParent?.clipChildren = false
    }
}
