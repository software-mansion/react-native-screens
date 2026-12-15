import type { ViewProps } from 'react-native';

/**
 * Props for {@link SheetSourceView}.
 */
export interface SheetSourceViewProps {
  /**
   * Identifier a sheet refers to in its `ios.sourceViewId` to anchor to this
   * view.
   *
   * @remarks
   * Keep it unique among the mounted source views. When several mounted source
   * views share it, the one mounted last is used.
   *
   * @platform ios
   */
  id: string;
  /**
   * Content of the source view. The sheet anchors to the view's frame, which
   * wraps its content.
   *
   * @platform android, ios
   */
  children?: ViewProps['children'] | undefined;
  /**
   * Style of the source view.
   *
   * @platform android, ios
   */
  style?: ViewProps['style'] | undefined;
}
