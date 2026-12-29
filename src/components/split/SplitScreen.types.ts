import type { ViewProps } from 'react-native';
import type {
  SplitColumnPropsIOS,
  SplitInspectorPropsIOS,
} from './SplitScreen.ios.types';

/**
 * Cross-platform props for {@link Split.Column}.
 *
 * @experimental
 */
export interface SplitColumnPropsBase extends ViewProps {
  /**
   * Content of the column.
   *
   * @platform ios
   */
  children?: React.ReactNode | undefined;
}

/**
 * Props for {@link Split.Column}.
 *
 * @experimental
 */
export interface SplitColumnProps extends SplitColumnPropsBase {
  /**
   * iOS-specific props.
   *
   * @platform ios
   */
  ios?: SplitColumnPropsIOS | undefined;
}

/**
 * Cross-platform props for {@link Split.Inspector}.
 *
 * @experimental
 */
export interface SplitInspectorPropsBase extends ViewProps {
  /**
   * Content of the inspector column.
   *
   * @platform ios >= 26
   */
  children?: React.ReactNode | undefined;
}

/**
 * Props for {@link Split.Inspector}.
 *
 * @experimental
 */
export interface SplitInspectorProps extends SplitInspectorPropsBase {
  /**
   * iOS-specific props.
   *
   * @platform ios >= 26
   */
  ios?: SplitInspectorPropsIOS | undefined;
}
