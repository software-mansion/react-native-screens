import type { TabRouteOptions } from './TabsContainer.types';

export const DEFAULT_TAB_ROUTE_OPTIONS: Pick<
  TabRouteOptions,
  'android' | 'ios'
> = {
  android: {
    tabBarItemIcon: {
      type: 'imageSource',
      imageSource: require('@assets/variableIcons/icon.png'),
    },
  },
  ios: {
    tabBarItemIcon: {
      type: 'imageSource',
      imageSource: require('@assets/variableIcons/icon.png'),
    },
  },
};
