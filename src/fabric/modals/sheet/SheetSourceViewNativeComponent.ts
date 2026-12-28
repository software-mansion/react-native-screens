'use client';

import type { HostComponent, ViewProps } from 'react-native';
import { codegenNativeComponent } from 'react-native';

interface NativeProps extends ViewProps {
  // Not `id`: `ViewProps` already declares it as an alias of `nativeID`.
  sourceViewId?: string | undefined;
}

export default codegenNativeComponent<NativeProps>('RNSSheetSourceView', {
  excludedPlatforms: ['android'],
}) as HostComponent<NativeProps>;
