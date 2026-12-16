// Implementation adapted from `react-native-safe-area-context`:
// https://github.com/AppAndFlow/react-native-safe-area-context/blob/v5.6.1/src/specs/NativeSafeAreaView.ts

import { codegenNativeComponent } from 'react-native';
import type {
  CodegenTypes as CT,
  HostComponent,
  ViewProps,
} from 'react-native';

type EdgeMode = 'off' | 'additive' | 'maximum';

type InsetsChangeEvent = Readonly<{
  total: Readonly<{
    top: CT.Double;
    bottom: CT.Double;
    start: CT.Double;
    end: CT.Double;
  }>;
}>;

export interface NativeProps extends ViewProps {
  edges?:
    | Readonly<{
        top?: CT.WithDefault<EdgeMode, 'off'>;
        bottom?: CT.WithDefault<EdgeMode, 'off'>;
        start?: CT.WithDefault<EdgeMode, 'off'>;
        end?: CT.WithDefault<EdgeMode, 'off'>;
      }>
    | undefined;
  providerId?: string | undefined;
  respondsToOnInsetsChange?: CT.WithDefault<boolean, false>;
  onInsetsChange?: CT.DirectEventHandler<InsetsChangeEvent> | undefined;
}

export default codegenNativeComponent<NativeProps>('RNSSafeAreaView', {
  interfaceOnly: true,
}) as HostComponent<NativeProps>;
