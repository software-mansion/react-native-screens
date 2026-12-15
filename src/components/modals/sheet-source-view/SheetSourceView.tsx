import React from 'react';
import SheetSourceViewNativeComponent from '../../../fabric/modals/sheet/SheetSourceViewNativeComponent';
import type { SheetSourceViewProps } from './SheetSourceView.types';

/**
 * View a sheet can anchor to, wrapping its content.
 *
 * @remarks
 * A {@link FormSheet} whose `ios.sourceViewId` equals this view's `id`
 * centers itself over it while the sheet is a floating panel, such as on iPad.
 * The sheet follows the view when it mounts or unmounts, also while the sheet
 * is open. On other platforms the view only renders its content.
 *
 * @platform android, ios
 */
export function SheetSourceView(props: SheetSourceViewProps) {
  const { id, ...rest } = props;
  return <SheetSourceViewNativeComponent sourceViewId={id} {...rest} />;
}
