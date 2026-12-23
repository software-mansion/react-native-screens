import type { ReactElement, Ref } from 'react';
import type { StackHeaderConfigCommandsAndroid } from './StackHeaderConfig.android.types';
import { StackHeaderConfigPropsAndroid } from './StackHeaderConfig.android.types';
import type { StackHeaderConfigCommandsIOS } from './StackHeaderConfig.ios.types';
import { StackHeaderConfigPropsIOS } from './StackHeaderConfig.ios.types';

/**
 * Function that returns the element rendered in a custom part of the header.
 *
 * @returns The element to render.
 */
export type StackHeaderConfigElementFactory = () => ReactElement;

/**
 * Function called when a header item or a menu item is pressed.
 */
export type StackHeaderConfigPressHandler = () => void;

/**
 * Function called when the selected items of a header menu change.
 *
 * @param selectedMenuElementIDs - The IDs of the currently selected menu items.
 */
export type StackHeaderConfigMenuSelectionHandler = (
  selectedMenuElementIDs: string[],
) => void;

/**
 * Cross-platform props for {@link Stack.HeaderConfig}.
 */
export interface StackHeaderConfigPropsBase {
  /**
   * Title displayed in the header.
   *
   * @platform android, ios
   */
  title?: string | undefined;
  /**
   * Subtitle displayed in the header.
   *
   * @platform android, ios >= 26
   */
  subtitle?: string | undefined;
  /**
   * Specifies if the header should be visible.
   *
   * @defaultValue `true`
   * @platform android, ios
   */
  isVisible?: boolean | undefined;
  /**
   * Specifies if the back button should be visible.
   *
   * @remarks
   * This prop does not apply to the root screen of the stack for which the back
   * button is always hidden.
   *
   * @defaultValue `true`
   * @platform android
   */
  backButtonVisible?: boolean | undefined;
}

/**
 * Props for {@link Stack.HeaderConfig}.
 */
export interface StackHeaderConfigProps extends StackHeaderConfigPropsBase {
  /**
   * Android-specific props.
   *
   * @platform android
   */
  android?: StackHeaderConfigPropsAndroid | undefined;
  /**
   * iOS-specific props.
   *
   * @platform ios
   */
  ios?: StackHeaderConfigPropsIOS | undefined;
  /**
   * Ref to the {@link StackHeaderConfigCommands | commands} of the header.
   *
   * @platform android, ios
   */
  ref?: Ref<StackHeaderConfigCommands> | undefined;
}

/**
 * Commands of {@link Stack.HeaderConfig}, available through its `ref`.
 */
export interface StackHeaderConfigCommands {
  /**
   * Android-specific commands.
   *
   * @platform android
   */
  android?: StackHeaderConfigCommandsAndroid | undefined;
  /**
   * iOS-specific commands.
   *
   * @platform ios
   */
  ios?: StackHeaderConfigCommandsIOS | undefined;
}
