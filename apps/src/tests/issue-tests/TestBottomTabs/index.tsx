import React from 'react';

import {
  enableFreeze,
  TabsScreenAppearanceAndroid,
} from 'react-native-screens';
import ConfigWrapperContext, {
  type Configuration,
  DEFAULT_GLOBAL_CONFIGURATION,
} from '@apps/shared/containers/tabs/ConfigWrapperContext';
import {
  TabsContainer,
  type TabRouteConfig,
} from '@apps/shared/containers/tabs';
import { Tab1, Tab2, Tab3, Tab4 } from './tabs';
import { Colors } from '@apps/shared/styling';

enableFreeze(true);

const DEFAULT_APPEARANCE_ANDROID: TabsScreenAppearanceAndroid = {
  tabBarBackgroundColor: Colors.NavyLight100,
  tabBarItemRippleColor: Colors.WhiteTransparentDark,
  tabBarItemLabelVisibilityMode: 'automatic',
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
  tabBarItemActiveIndicatorEnabled: true,
  tabBarItemActiveIndicatorColor: Colors.GreenLight40,
  tabBarItemTitleSmallLabelFontSize: 10,
  tabBarItemTitleLargeLabelFontSize: 16,
  tabBarItemTitleFontFamily: 'monospace',
  tabBarItemTitleFontStyle: 'italic',
  tabBarItemTitleFontWeight: 700,
  tabBarItemBadgeTextColor: Colors.RedDark120,
  tabBarItemBadgeBackgroundColor: Colors.RedDark40,
};

const TAB_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Tab1',
    element: <Tab1 />,
    options: {
      android: {
        standardAppearance: DEFAULT_APPEARANCE_ANDROID,
        tabBarItemIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
        },
        tabBarItemSelectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
        },
      },
      ios: {
        scrollEdgeAppearance: {
          tabBarBackgroundColor: Colors.NavyLight100,
          stacked: {
            normal: {
              tabBarItemIconColor: Colors.NavyLight60,
            },
            selected: {
              tabBarItemIconColor: Colors.NavyLight20,
              tabBarItemTitleFontColor: Colors.NavyLight20,
            },
          },
        },
        tabBarItemIcon: {
          type: 'sfSymbol',
          name: 'house.fill',
        },
        tabBarItemSelectedIcon: {
          type: 'sfSymbol',
          name: 'house.fill',
        },
      },

      testID: 'tab-screen-1-id',
      accessibilityLabel: 'First Tab Screen',
      tabBarItemTestID: 'tab-item-1-id',
      tabBarItemAccessibilityLabel: 'First Tab Item',
      tabBarItemTitle: 'Tab1',
    },
  },
  {
    name: 'Tab2',
    element: <Tab2 />,
    options: {
      tabBarItemBadgeValue: 'NEW',
      testID: 'tab-screen-2-id',
      accessibilityLabel: 'Second Tab Screen',
      tabBarItemTestID: 'tab-item-2-id',
      tabBarItemAccessibilityLabel: 'Second Tab Item',
      android: {
        standardAppearance: DEFAULT_APPEARANCE_ANDROID,
        tabBarItemIcon: {
          type: 'drawableResource',
          name: 'sym_call_missed',
        },
        tabBarItemSelectedIcon: {
          type: 'drawableResource',
          name: 'sym_call_incoming',
        },
      },
      ios: {
        scrollEdgeAppearance: {
          tabBarBackgroundColor: Colors.NavyDark140,
          stacked: {
            normal: {
              tabBarItemBadgeBackgroundColor: Colors.GreenDark100,
              tabBarItemTitleFontSize: 20,
              tabBarItemTitleFontStyle: 'italic',
              tabBarItemTitleFontColor: Colors.RedDark120,
              tabBarItemTitleFontWeight: 'bold',
              tabBarItemTitleFontFamily: 'Baskerville',
              tabBarItemTitlePositionAdjustment: {
                vertical: 8,
              },
              tabBarItemIconColor: Colors.RedDark120,
            },
          },
          inline: {
            normal: {
              tabBarItemBadgeBackgroundColor: Colors.GreenDark100,
              tabBarItemTitleFontSize: 20,
              tabBarItemTitleFontStyle: 'italic',
              tabBarItemTitleFontColor: Colors.RedDark120,
              tabBarItemTitleFontWeight: 'bold',
              tabBarItemTitleFontFamily: 'Baskerville',
              tabBarItemTitlePositionAdjustment: {
                vertical: 4,
              },
              tabBarItemIconColor: Colors.RedDark120,
            },
          },
          compactInline: {
            normal: {
              tabBarItemBadgeBackgroundColor: Colors.GreenDark100,
              tabBarItemTitleFontSize: 20,
              tabBarItemTitleFontStyle: 'italic',
              tabBarItemTitleFontColor: Colors.RedDark120,
              tabBarItemTitleFontWeight: 'bold',
              tabBarItemTitleFontFamily: 'Baskerville',
              tabBarItemTitlePositionAdjustment: {
                vertical: 4,
              },
              tabBarItemIconColor: Colors.RedDark120,
            },
          },
        },
        tabBarItemIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
          renderingMode: 'template',
        },
        tabBarItemSelectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
          renderingMode: 'template',
        },
      },
      tabBarItemTitle: 'Tab2',
      safeAreaConfiguration: {
        edges: {
          top: 'additive',
          bottom: 'additive',
        },
      },
    },
  },
  {
    name: 'Tab3',
    element: <Tab3 />,
    options: {
      tabBarItemBadgeValue: '2137',
      testID: 'tab-screen-3-id',
      accessibilityLabel: 'Third Tab Screen',
      tabBarItemTestID: 'tab-item-3-id',
      tabBarItemAccessibilityLabel: 'Third Tab Item',
      ios: {
        standardAppearance: {
          stacked: {
            normal: {
              tabBarItemBadgeBackgroundColor: Colors.RedDark40,
            },
          },
        },
        scrollEdgeAppearance: {
          tabBarShadowColor: 'red',
          tabBarBackgroundColor: 'transparent',
          tabBarBlurEffect: 'none',
        },
        tabBarItemIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
        },
        tabBarItemSelectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
        },
      },
      android: {
        standardAppearance: DEFAULT_APPEARANCE_ANDROID,
        tabBarItemIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
        },
        tabBarItemSelectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
        },
      },
      tabBarItemTitle: 'Tab3',
      // tabBarItemSystemItem: 'search', // iOS specific
      // tabBarItemSystemItem: 'contacts', // iOS specific
      // tabBarItemSystemItem: 'history', // iOS specific
    },
  },
  {
    name: 'Tab4',
    element: <Tab4 />,
    options: {
      testID: 'tab-screen-4-id',
      accessibilityLabel: 'Fourth Tab Screen',
      tabBarItemTestID: 'tab-item-4-id',
      tabBarItemAccessibilityLabel: 'Fourth Tab Item',
      android: {
        standardAppearance: DEFAULT_APPEARANCE_ANDROID,
        tabBarItemIcon: {
          type: 'drawableResource',
          name: 'custom_home_icon',
        },
        tabBarItemSelectedIcon: {
          type: 'drawableResource',
          name: 'custom_home_icon',
        },
      },
      ios: {
        tabBarItemIcon: {
          type: 'sfSymbol',
          name: 'rectangle.stack',
        },
        tabBarItemSelectedIcon: {
          type: 'sfSymbol',
          name: 'rectangle.stack.fill',
        },
        tabBarItemSystemItem: 'search', // iOS specific
      },
      tabBarItemTitle: 'Tab4',

      tabBarItemBadgeValue: '123',
      specialEffects: {
        repeatedTabSelection: {
          popsToRoot: false,
        },
      },
    },
  },
];

function App() {
  const [config, setConfig] = React.useState<Configuration>(
    DEFAULT_GLOBAL_CONFIGURATION,
  );

  return (
    <ConfigWrapperContext.Provider
      value={{
        config,
        setConfig,
      }}>
      <TabsContainer
        routeConfigs={TAB_CONFIGS}
        defaultRouteName="Tab1"
        ios={{
          tabBarTintColor: Colors.YellowLight100,
          tabBarMinimizeBehavior: 'onScrollDown',
        }}
      />
    </ConfigWrapperContext.Provider>
  );
}

export default App;
