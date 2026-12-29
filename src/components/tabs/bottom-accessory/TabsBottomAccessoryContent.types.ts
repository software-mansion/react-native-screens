import { ViewProps } from 'react-native';
import { TabsHostBottomAccessoryEnvironmentIOS } from './TabsBottomAccessory.types';

export type TabsBottomAccessoryContentProps = ViewProps & {
  environment?: TabsHostBottomAccessoryEnvironmentIOS | undefined;
};
