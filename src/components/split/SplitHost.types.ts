import type { ViewProps } from 'react-native';
import type {
  SplitHostCommandsIOS,
  SplitHostPropsIOS,
} from './SplitHost.ios.types';

/**
 * Commands of {@link Split.Host}, available through its `ref`.
 *
 * @experimental
 */
export interface SplitHostCommands {
  /**
   * iOS-specific commands.
   *
   * @platform ios
   */
  ios?: SplitHostCommandsIOS | undefined;
}

/**
 * Cross-platform props for {@link Split.Host}.
 *
 * @experimental
 */
export interface SplitHostPropsBase extends ViewProps {
  /**
   * Columns of the Split, declared with {@link Split.Column} and
   * {@link Split.Inspector}.
   *
   * @platform ios
   */
  children: NonNullable<React.ReactNode>;
}

/**
 * Props for {@link Split.Host}.
 *
 * @experimental
 */
export interface SplitHostProps extends SplitHostPropsBase {
  /**
   * iOS-specific props.
   *
   * @platform ios
   */
  ios?: SplitHostPropsIOS | undefined;
  /**
   * Ref to the {@link SplitHostCommands | commands} of the Split.
   *
   * @platform ios
   */
  ref?: React.Ref<SplitHostCommands> | undefined;
}
