import type { ReactElement } from 'react';
import type { ColorValue } from 'react-native';
import type { PlatformIconIOS } from '../../../shared/types';
import type {
  StackHeaderItemAxisBehaviorIOS,
  StackHeaderItemVariantIOS,
  StackHeaderItemVisibilityPriorityIOS,
} from '../StackHeaderConfig.ios.types';
import type { StackHeaderMenuIOS } from './StackHeaderMenu.ios.types';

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
  hidesSharedBackground?: boolean | undefined;
  visibilityPriority?: StackHeaderItemVisibilityPriorityIOS | undefined;
  axisBehavior?: StackHeaderItemAxisBehaviorIOS | undefined;
  paddingRemoved?: boolean | undefined;
  title?: string | undefined;
  icon?: PlatformIconIOS | undefined;
  render?: (() => ReactElement) | undefined;
  menu?: StackHeaderMenuIOS | undefined;
  menuRepresentation?: StackHeaderMenuIOS | undefined;
  variant?: StackHeaderItemVariantIOS | undefined;
  tintColor?: ColorValue | undefined;
  disabled?: boolean | undefined;
  onPress?: (() => void) | undefined;
};
