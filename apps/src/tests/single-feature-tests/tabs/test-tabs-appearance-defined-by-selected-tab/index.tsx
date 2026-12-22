import React from 'react';
import { Button, PlatformColor, Text, View } from 'react-native';
import {
  TabsContainer,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { createScenario } from '@apps/tests/shared/helpers';
import { scenarioDescription } from './scenario-description';
import {
  TabsScreenAppearanceAndroid,
  TabsScreenAppearanceIOS,
} from 'react-native-screens';
import { Colors } from '@apps/shared/styling';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';

const DEFAULT_APPEARANCE_ANDROID: TabsScreenAppearanceAndroid = {
  tabBarBackgroundColor: Colors.NavyLight100,
  tabBarItemRippleColor: Colors.WhiteTransparentDark,
  tabBarItemTitleVisibilityMode: 'labeled',
  normal: {
    tabBarItemIconColor: Colors.BlueLight100,
    tabBarItemTitleFontColor: Colors.BlueLight40,
  },
  selected: {
    tabBarItemIconColor: Colors.GreenLight100,
    tabBarItemTitleFontColor: Colors.GreenLight40,
  },
  focused: {
    tabBarItemIconColor: Colors.YellowDark100,
    tabBarItemTitleFontColor: Colors.YellowDark40,
  },
  tabBarItemActiveIndicatorVisible: true,
  tabBarItemActiveIndicatorColor: Colors.GreenLight40,
  tabBarItemBadgeFontColor: Colors.White,
  tabBarItemBadgeBackgroundColor: Colors.GreenDark100,
};

const TAB4_APPEARANCE_ANDROID: TabsScreenAppearanceAndroid = {
  tabBarBackgroundColor: PlatformColor('@android:color/system_background'),
  tabBarItemTitleVisibilityMode: 'labeled',
  normal: {
    tabBarItemIconColor: PlatformColor('@android:color/holo_blue_dark'),
    tabBarItemTitleFontColor: PlatformColor('@android:color/holo_blue_dark'),
  },
  selected: {
    tabBarItemIconColor: PlatformColor('@android:color/holo_green_dark'),
    tabBarItemTitleFontColor: PlatformColor('@android:color/holo_green_dark'),
  },
  tabBarItemActiveIndicatorVisible: true,
  tabBarItemActiveIndicatorColor: PlatformColor(
    '@android:color/system_accent1_100',
  ),
  tabBarItemBadgeFontColor: PlatformColor('@android:color/white'),
  tabBarItemBadgeBackgroundColor: PlatformColor(
    '@android:color/holo_orange_dark',
  ),
};

const DEFAULT_APPEARANCE_IOS: TabsScreenAppearanceIOS = {
  tabBarBackgroundColor: Colors.NavyLight100,
  tabBarBlurEffect: 'default',
  stacked: {
    normal: {
      tabBarItemIconColor: Colors.BlueLight100,
      tabBarItemTitleFontColor: Colors.BlueLight40,
      tabBarItemBadgeBackgroundColor: Colors.GreenDark100,
    },
    selected: {
      tabBarItemIconColor: Colors.GreenLight100,
      tabBarItemTitleFontColor: Colors.GreenLight40,
    },
  },
};

const TAB2_APPEARANCE_IOS: TabsScreenAppearanceIOS = {
  ...DEFAULT_APPEARANCE_IOS,
  tabBarBackgroundColor: Colors.PurpleDark100,
  stacked: {
    ...DEFAULT_APPEARANCE_IOS.stacked,
    normal: {
      ...DEFAULT_APPEARANCE_IOS.stacked?.normal,
      tabBarItemIconColor: Colors.YellowDark100,
      tabBarItemTitleFontColor: Colors.YellowDark40,
    },
    selected: {
      ...DEFAULT_APPEARANCE_IOS.stacked?.selected,
      tabBarItemIconColor: Colors.RedDark100,
      tabBarItemTitleFontColor: Colors.RedDark80,
      tabBarItemTitleFontStyle: 'italic',
      tabBarItemTitleFontSize: 16,
      tabBarItemTitleFontFamily: 'Courier',
      tabBarItemTitleFontWeight: '700',
    },
  },
};

const TAB3_APPEARANCE_IOS: TabsScreenAppearanceIOS = {
  ...DEFAULT_APPEARANCE_IOS,
  stacked: {
    ...DEFAULT_APPEARANCE_IOS.stacked,
    normal: {
      ...DEFAULT_APPEARANCE_IOS.stacked?.normal,
      tabBarItemBadgeBackgroundColor: Colors.RedDark100,
    },
  },
};

const TAB4_APPEARANCE_IOS: TabsScreenAppearanceIOS = {
  tabBarBackgroundColor: PlatformColor('systemBackground'),
  stacked: {
    normal: {
      tabBarItemIconColor: PlatformColor('systemBlue'),
      tabBarItemTitleFontColor: PlatformColor('systemTealColor'),
      tabBarItemBadgeBackgroundColor: PlatformColor('systemRedColor'),
    },
    selected: {
      tabBarItemIconColor: PlatformColor('systemGreenColor'),
      tabBarItemTitleFontColor: PlatformColor('systemOrangeColor'),
    },
  },
};

function TabScreen() {
  const navigation = useTabsNavigationContext();
  return (
    <CenteredLayoutView>
      <TabsRouteInformation />
      <Button
        title="Select tab 1"
        onPress={() => navigation.selectTab('Tab1')}
      />
      <Button
        title="Select tab 2"
        onPress={() => navigation.selectTab('Tab2')}
      />
      <Button
        title="Select tab 3"
        onPress={() => navigation.selectTab('Tab3')}
      />
      <Button
        title="Select tab 4"
        onPress={() => navigation.selectTab('Tab4')}
      />
    </CenteredLayoutView>
  );
}

function TabsRouteInformation() {
  const navigation = useTabsNavigationContext();

  return (
    <View>
      <Text>{navigation.routeKey}</Text>
    </View>
  );
}

function TestTabsAppearanceDefinedBySelectedTab() {
  return (
    <TabsContainer
      routeConfigs={[
        {
          name: 'Tab1',
          element: <TabScreen />,
          options: {
            tabBarItemTitle: 'Tab1',
            ios: {
              tabBarItemIcon: {
                type: 'sfSymbol',
                name: 'house.fill',
              },
              tabBarItemSelectedIcon: {
                type: 'sfSymbol',
                name: 'house.fill',
              },
              standardAppearance: DEFAULT_APPEARANCE_IOS,
              scrollEdgeAppearance: DEFAULT_APPEARANCE_IOS,
            },
            android: {
              tabBarItemIcon: {
                type: 'imageSource',
                imageSource: require('@assets/variableIcons/icon.png'),
              },
              tabBarItemSelectedIcon: {
                type: 'imageSource',
                imageSource: require('@assets/variableIcons/icon_fill.png'),
              },
              standardAppearance: DEFAULT_APPEARANCE_ANDROID,
            },
          },
        },
        {
          name: 'Tab2',
          element: <TabScreen />,
          options: {
            tabBarItemTitle: 'Tab2',
            ios: {
              tabBarItemIcon: {
                type: 'imageSource',
                imageSource: require('@assets/variableIcons/icon.png'),
                renderingMode: 'template',
              },
              standardAppearance: TAB2_APPEARANCE_IOS,
              scrollEdgeAppearance: TAB2_APPEARANCE_IOS,
            },
            android: {
              tabBarItemIcon: {
                type: 'drawableResource',
                name: 'sym_call_missed',
              },
              standardAppearance: {
                ...DEFAULT_APPEARANCE_ANDROID,
                tabBarItemTitleSmallLabelFontSize: 10,
                tabBarItemTitleLargeLabelFontSize: 16,
                tabBarItemTitleFontFamily: 'monospace',
                tabBarItemTitleFontStyle: 'italic',
                tabBarItemTitleFontWeight: 700,
                tabBarBackgroundColor: Colors.PurpleDark100,
                tabBarItemRippleColor: Colors.GreenDark100,
                normal: {
                  tabBarItemIconColor: Colors.YellowDark100,
                  tabBarItemTitleFontColor: Colors.YellowDark40,
                },
                selected: {
                  tabBarItemIconColor: Colors.RedDark100,
                  tabBarItemTitleFontColor: Colors.RedDark60,
                },
                focused: {
                  tabBarItemIconColor: Colors.RedLight100,
                  tabBarItemTitleFontColor: Colors.RedLight60,
                },
                tabBarItemActiveIndicatorColor: Colors.PurpleDark120,
              },
            },
          },
        },
        {
          name: 'Tab3',
          element: <TabScreen />,
          options: {
            tabBarItemTitle: 'Tab3',
            tabBarItemBadgeValue: '123',
            ios: {
              tabBarItemIcon: {
                type: 'imageSource',
                imageSource: require('@assets/variableIcons/icon_fill.png'),
                renderingMode: 'template',
              },
              standardAppearance: TAB3_APPEARANCE_IOS,
              scrollEdgeAppearance: TAB3_APPEARANCE_IOS,
            },
            android: {
              tabBarItemIcon: {
                type: 'imageSource',
                imageSource: require('@assets/variableIcons/icon_fill.png'),
              },
              standardAppearance: {
                ...DEFAULT_APPEARANCE_ANDROID,
                tabBarItemBadgeFontColor: Colors.GreenDark100,
                tabBarItemBadgeBackgroundColor: Colors.RedDark100,
              },
            },
          },
        },
        {
          name: 'Tab4',
          element: <TabScreen />,
          options: {
            tabBarItemTitle: 'Tab4',
            tabBarItemBadgeValue: 'Platform',
            ios: {
              tabBarItemIcon: {
                type: 'sfSymbol',
                name: 'star.fill',
              },
              standardAppearance: TAB4_APPEARANCE_IOS,
              scrollEdgeAppearance: TAB4_APPEARANCE_IOS,
            },
            android: {
              tabBarItemIcon: {
                type: 'imageSource',
                imageSource: require('@assets/variableIcons/icon_fill.png'),
              },
              standardAppearance: TAB4_APPEARANCE_ANDROID,
            },
          },
        },
      ]}
    />
  );
}

export default createScenario(
  TestTabsAppearanceDefinedBySelectedTab,
  scenarioDescription,
);
