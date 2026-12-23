package com.swmansion.rnscreens.react.containers.stack.animation

import android.content.Context
import com.facebook.react.bridge.Dynamic
import com.facebook.react.bridge.ReadableMap
import com.facebook.react.bridge.ReadableType
import com.swmansion.rnscreens.core.containers.stack.animation.model.CornerRadius
import com.swmansion.rnscreens.core.containers.stack.animation.model.MotionConfig
import com.swmansion.rnscreens.core.containers.stack.animation.model.TrackConfig
import com.swmansion.rnscreens.core.containers.stack.animation.model.TrackStepConfig
import com.swmansion.rnscreens.core.containers.stack.animation.model.TrackTimingConfig
import com.swmansion.rnscreens.react.utils.isAbsent
import com.swmansion.rnscreens.react.utils.readOptionalColor
import kotlin.math.roundToLong

private const val KEY_TRANSLATE_X = "translateX"
private const val KEY_TRANSLATE_Y = "translateY"
private const val KEY_OPACITY = "opacity"
private const val KEY_SCALE = "scale"
private const val KEY_SCALE_X = "scaleX"
private const val KEY_SCALE_Y = "scaleY"
private const val KEY_ROTATE = "rotate"
private const val KEY_DIM = "dim"
private const val KEY_CORNER_RADIUS = "cornerRadius"
private const val KEY_FROM = "from"
private const val KEY_TO = "to"
private const val KEY_DURATION = "duration"
private const val KEY_DELAY = "delay"
private const val KEY_EASING = "easing"
private const val KEY_COLOR = "color"
private const val CORNER_RADIUS_SYSTEM = "system"
private val STEP_KEYS = arrayOf(KEY_TO, KEY_DURATION, KEY_DELAY, KEY_EASING)

internal fun parseCustomMotion(
    map: ReadableMap,
    context: Context,
): MotionConfig.Custom {
    map.requireOnlyKeys(
        KEY_TYPE,
        KEY_TRANSLATE_X,
        KEY_TRANSLATE_Y,
        KEY_OPACITY,
        KEY_SCALE,
        KEY_SCALE_X,
        KEY_SCALE_Y,
        KEY_ROTATE,
        KEY_DIM,
        KEY_CORNER_RADIUS,
    )
    return MotionConfig.Custom(
        translateX = parseTranslateTrack(map, KEY_TRANSLATE_X),
        translateY = parseTranslateTrack(map, KEY_TRANSLATE_Y),
        opacity = parseScalarTrack(map, KEY_OPACITY, TrackConfig::Fraction),
        scale = parseScalarTrack(map, KEY_SCALE, TrackConfig::Scalar),
        scaleX = parseScalarTrack(map, KEY_SCALE_X, TrackConfig::Scalar),
        scaleY = parseScalarTrack(map, KEY_SCALE_Y, TrackConfig::Scalar),
        rotate = parseScalarTrack(map, KEY_ROTATE, TrackConfig::Scalar),
        dim = parseDimTrack(map, context),
        cornerRadius = map.optional(KEY_CORNER_RADIUS, ::parseCornerRadius),
    )
}

private fun ReadableMap.trackSteps(key: String): List<ReadableMap>? {
    if (isAbsent(key)) return null
    return when (getType(key)) {
        ReadableType.Map -> listOf(checkNotNull(getMap(key)))
        ReadableType.Array -> {
            val array = checkNotNull(getArray(key))
            require(array.size() > 0) { "[RNScreens] $key needs at least one step." }
            List(array.size()) { index ->
                require(array.getType(index) == ReadableType.Map) { "[RNScreens] Every step of $key must be a track object." }
                checkNotNull(array.getMap(index))
            }
        }
        else -> throw IllegalArgumentException("[RNScreens] $key must be a track object or a list of track objects.")
    }
}

private fun List<ReadableMap>.requireStepKeys(
    key: String,
    vararg firstStepKeys: String,
) = forEachIndexed { index, step ->
    if (index == 0) {
        step.requireOnlyKeys(KEY_FROM, *firstStepKeys, *STEP_KEYS)
    } else {
        (listOf(KEY_FROM) + firstStepKeys).forEach { firstStepKey ->
            require(step.isAbsent(firstStepKey)) { "[RNScreens] Only the first step of $key can have $firstStepKey." }
        }
        step.requireOnlyKeys(*STEP_KEYS)
    }
}

private fun <V> List<ReadableMap>.parseSteps(parseValue: (Dynamic) -> V): List<TrackStepConfig<V>> =
    map { step -> TrackStepConfig(to = step.optional(KEY_TO, parseValue), timing = parseTiming(step)) }

private fun <T : TrackConfig> parseScalarTrack(
    map: ReadableMap,
    key: String,
    build: (from: Float?, steps: List<TrackStepConfig<Float>>) -> T,
): T? {
    val steps = map.trackSteps(key) ?: return null
    steps.requireStepKeys(key)
    return build(steps.first().optional(KEY_FROM, ::parseScalar), steps.parseSteps(::parseScalar))
}

private fun parseTranslateTrack(
    map: ReadableMap,
    key: String,
): TrackConfig.Translate? {
    val steps = map.trackSteps(key) ?: return null
    steps.requireStepKeys(key)
    return TrackConfig.Translate(
        from = steps.first().optional(KEY_FROM, ::parseLength),
        steps = steps.parseSteps(::parseLength),
    )
}

private fun parseDimTrack(
    map: ReadableMap,
    context: Context,
): TrackConfig.Dim? {
    val steps = map.trackSteps(KEY_DIM) ?: return null
    steps.requireStepKeys(KEY_DIM, KEY_COLOR)
    return TrackConfig.Dim(
        color = steps.first().readOptionalColor(context, KEY_COLOR),
        from = steps.first().optional(KEY_FROM, ::parseScalar),
        steps = steps.parseSteps(::parseScalar),
    )
}

private fun parseCornerRadius(value: Dynamic): CornerRadius =
    when {
        value.type == ReadableType.Number -> CornerRadius.Dp(value.asDouble().toFloat())
        value.type == ReadableType.String && value.asString() == CORNER_RADIUS_SYSTEM -> CornerRadius.System
        else -> throw IllegalArgumentException("[RNScreens] cornerRadius must be a number of dp or 'system'.")
    }

private fun parseTiming(map: ReadableMap): TrackTimingConfig {
    require(!map.isAbsent(KEY_DURATION)) { "[RNScreens] A track needs a duration." }
    return TrackTimingConfig(
        durationMs = parseDuration(map.getDynamic(KEY_DURATION)),
        delayMs = map.optional(KEY_DELAY, ::parseDelay) ?: 0L,
        easing = map.optional(KEY_EASING, ::parseEasing),
    )
}

private fun <T> ReadableMap.optional(
    key: String,
    parse: (Dynamic) -> T,
): T? = if (isAbsent(key)) null else parse(getDynamic(key))

private fun parseScalar(value: Dynamic): Float {
    require(value.type == ReadableType.Number) { "[RNScreens] A track endpoint must be a number." }
    return value.asDouble().toFloat()
}

private fun parseDelay(value: Dynamic): Long {
    val ms = if (value.type == ReadableType.Number) value.asDouble() else Double.NaN
    require(ms.isFinite()) { "[RNScreens] delay must be a finite number of milliseconds." }
    return ms.roundToLong()
}
