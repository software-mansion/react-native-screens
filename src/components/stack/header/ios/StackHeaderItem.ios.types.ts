import type { ReactElement } from 'react';
import type { ColorValue } from 'react-native';
import type { PlatformIconIOS } from '../../../shared/types';
import type {
  StackHeaderConfigItemAxisBehaviorIOS,
  StackHeaderConfigItemVariantIOS,
  StackHeaderConfigItemVisibilityPriorityIOS,
} from '../StackHeaderConfig.ios.types';
import type { StackHeaderConfigMenuIOS } from './StackHeaderMenu.ios.types';

export type StackHeaderItemPlacement =
  | 'leading'
  | 'trailing'
  | 'title'
  | 'subtitle'
  | 'largeSubtitle';

export type StackHeaderItemProps = {
  placement: StackHeaderItemPlacement;
  itemId?: string | undefined;
  identifier?: string | undefined;
  sharedBackgroundVisible?: boolean | undefined;
  visibilityPriority?: StackHeaderConfigItemVisibilityPriorityIOS | undefined;
  axisBehavior?: StackHeaderConfigItemAxisBehaviorIOS | undefined;
  removesPadding?: boolean | undefined;
  title?: string | undefined;
  icon?: PlatformIconIOS | undefined;
  render?: (() => ReactElement) | undefined;
  menu?: StackHeaderConfigMenuIOS | undefined;
  menuRepresentation?: StackHeaderConfigMenuIOS | undefined;
  variant?: StackHeaderConfigItemVariantIOS | undefined;
  tintColor?: ColorValue | undefined;
  isEnabled?: boolean | undefined;
  onPress?: (() => void) | undefined;
};
