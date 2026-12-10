'use client';

import { codegenNativeComponent } from 'react-native';
import type { HostComponent, ViewProps } from 'react-native';

export interface NativeProps extends ViewProps {
  safeAreaProviderId?: string | undefined;
}

export default codegenNativeComponent<NativeProps>(
  'RNSSafeAreaProvider',
) as HostComponent<NativeProps>;
