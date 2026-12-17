'use client';

import { codegenNativeComponent } from 'react-native';
import type {
  CodegenTypes as CT,
  HostComponent,
  ViewProps,
} from 'react-native';

type SafeAreaAdditionalInsetMode = 'additive' | 'maximum';

export interface NativeProps extends ViewProps {
  safeAreaProviderId?: string | undefined;
  additionalSafeAreaInsets?:
    | Readonly<{
        top?: CT.Float;
        bottom?: CT.Float;
        start?: CT.Float;
        end?: CT.Float;
      }>
    | undefined;
  additionalSafeAreaInsetsMode?:
    | Readonly<{
        top?: CT.WithDefault<SafeAreaAdditionalInsetMode, 'additive'>;
        bottom?: CT.WithDefault<SafeAreaAdditionalInsetMode, 'additive'>;
        start?: CT.WithDefault<SafeAreaAdditionalInsetMode, 'additive'>;
        end?: CT.WithDefault<SafeAreaAdditionalInsetMode, 'additive'>;
      }>
    | undefined;
}

export default codegenNativeComponent<NativeProps>(
  'RNSSafeAreaProvider',
) as HostComponent<NativeProps>;
