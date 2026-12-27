import React from 'react';
import type { SheetSourceViewProps } from './SheetSourceView.types';

/**
 * View a sheet can anchor to, wrapping its content.
 *
 * @remarks
 * A {@link FormSheet}, {@link PageSheet} or {@link Modal} whose
 * `ios.sourceViewId` equals this view's `id` moves over it, such as on iPad. The sheet follows the view
 * when it mounts or unmounts, also while the sheet is open.
 *
 * Falls back to `React.Fragment` on platforms other than iOS.
 *
 * @platform ios
 */
export function SheetSourceView({ children }: SheetSourceViewProps) {
  return <>{children}</>;
}
