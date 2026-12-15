import React from 'react';
import { View } from 'react-native';
import type { SheetSourceViewProps } from './SheetSourceView.types';

export function SheetSourceView({ id: _, ...rest }: SheetSourceViewProps) {
  return <View {...rest} />;
}
