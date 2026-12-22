import { ViewProps } from 'react-native';
import type { StackHeaderConfigBackgroundSubviewCollapseModeAndroid } from '../StackHeaderConfig.android.types';

export type StackHeaderSubviewTypeAndroid =
  | 'background'
  | 'leading'
  | 'center'
  | 'trailing';

export type StackHeaderSubviewProps = {
  children: NonNullable<ViewProps['children']>;

  type?: StackHeaderSubviewTypeAndroid | undefined;
  collapseMode?:
    | StackHeaderConfigBackgroundSubviewCollapseModeAndroid
    | undefined;
};
