package com.swmansion.rnscreens.core.containers.stack.animation.model

/**
 * A preset name with its options, at any level; the wrapping config states which and calls
 * [requireAllowedAt].
 */
internal data class PresetConfig(
    val name: PresetName,
    val options: PresetOptions = PresetOptions.NONE,
) {
    internal fun requireAllowedAt(level: PresetLevel) {
        require(level in name.levels) {
            "[RNScreens] Animation preset '${name.stringName}' cannot be ${level.position}."
        }
        val allowed = name.optionsAt(level)
        options.present.firstOrNull { it !in allowed }?.let {
            throw IllegalArgumentException(
                "[RNScreens] Option '${it.key}' is not supported by animation preset '${name.stringName}' as ${level.position}.",
            )
        }
    }
}
