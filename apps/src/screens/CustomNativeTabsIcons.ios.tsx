import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import {
  TabsContainer,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';

function TabScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Custom asset-catalog tab icons</Text>
      <Text style={styles.hint}>
        Symbol: a custom symbol (`nano.swm` symbolset). It is not a built-in SF
        Symbol, so it resolves via the custom-symbol fallback. Being a template,
        it follows the system/host tint.
      </Text>
      <Text style={styles.hint}>
        Tinted: the same custom symbol, tinted RED when selected via
        `standardAppearance`.
      </Text>
      <Text style={styles.hint}>
        Walker: a multicolor imageset (`nanomc.walker`) rendered in its own
        colors — it ignores tinting.
      </Text>
      <Text style={styles.hint}>
        System: a built-in SF Symbol star with a filled selected variant.
      </Text>
      <Text style={styles.hint}>
        Image: an `imageSource` icon rendered as a template (`renderingMode:
        'template'`), so it follows the item icon color.
      </Text>
    </View>
  );
}

const ROUTES: TabRouteConfig[] = [
  {
    name: 'SWM_SYMBOL',
    element: <TabScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Symbol',
      ios: {
        tabBarItemIcon: { type: 'sfSymbol', name: 'nano.swm' },
      },
    },
  },
  {
    name: 'SWM_TINTED',
    element: <TabScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Tinted',
      ios: {
        tabBarItemIcon: { type: 'sfSymbol', name: 'nano.swm' },
        standardAppearance: {
          stacked: {
            selected: {
              tabBarItemIconColor: Colors.RedLight100,
            },
          },
        },
      },
    },
  },
  {
    name: 'WALKER',
    element: <TabScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Walker',
      ios: {
        tabBarItemIcon: {
          type: 'imageSource',
          imageSource: { uri: 'nanomc.walker.png' },
          renderingMode: 'original',
        },
      },
    },
  },
  {
    name: 'System',
    element: <TabScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'System',
      ios: {
        tabBarItemIcon: { type: 'sfSymbol', name: 'star' },
        tabBarItemSelectedIcon: { type: 'sfSymbol', name: 'star.fill' },
      },
    },
  },
  {
    name: 'IMAGE_TINT',
    element: <TabScreen />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      tabBarItemTitle: 'Image',
      ios: {
        tabBarItemIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
          renderingMode: 'template',
        },
      },
    },
  },
];

export default function CustomNativeTabsIcons() {
  return <TabsContainer routeConfigs={ROUTES} />;
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  hint: {
    fontSize: 13,
    color: Colors.LightOffNavy,
    textAlign: 'center',
    lineHeight: 20,
  },
});
