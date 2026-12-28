'use client';

import React from 'react';
import SheetSourceViewNativeComponent from '../../../fabric/modals/sheet/SheetSourceViewNativeComponent';
import type { SheetSourceViewProps } from './SheetSourceView.types';

export function SheetSourceView(props: SheetSourceViewProps) {
  const { id, ...rest } = props;
  return <SheetSourceViewNativeComponent sourceViewId={id} {...rest} />;
}
