import type { ViewProps } from 'react-native';

/**
 * Props for {@link SheetSourceView}.
 */
export interface SheetSourceViewProps extends ViewProps {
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
}
