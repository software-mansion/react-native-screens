import { TabsContainer, TabRouteConfig } from '@apps/shared/containers/tabs';
import ConfigWrapperContext, {
  Configuration,
  DEFAULT_GLOBAL_CONFIGURATION,
} from '@apps/shared/containers/tabs/ConfigWrapperContext';
import React from 'react';
import { useState } from 'react';
import TestTab from './TestTab';
import { useTabsSAVExampleContext } from './TabsSAVExampleContext';
import ConfigTab from './ConfigTab';

export default function TabsComponent() {
  const { config } = useTabsSAVExampleContext();

  const TAB_CONFIGS: TabRouteConfig[] = [
    {
      name: 'config',
      element: <ConfigTab />,
      options: {
        tabBarItemTitle: 'Config',
        ios: {
          tabBarItemIcon: {
            type: 'sfSymbol',
            name: 'gear',
          },
        },
      },
    },
    {
      name: 'test',
      element: <TestTab />,
      options: {
        tabBarItemTitle: 'Test',
        ios: {
          tabBarItemIcon: {
            type: 'sfSymbol',
            name: 'uiwindow.split.2x1',
          },
          tabBarItemSystemItem:
            config.tabBarItemSystemItem !== 'disabled'
              ? config.tabBarItemSystemItem
              : undefined,
        },
        safeAreaConfiguration: {
          edges: {
            top: config.safeAreaTopEdge ? 'additive' : 'none',
            bottom: config.safeAreaBottomEdge ? 'additive' : 'none',
            start: config.safeAreaStartEdge ? 'additive' : 'none',
            end: config.safeAreaEndEdge ? 'additive' : 'none',
          },
        },
      },
    },
  ];

  const [tabsConfig, setTabsConfig] = useState<Configuration>(
    DEFAULT_GLOBAL_CONFIGURATION,
  );

  return (
    <ConfigWrapperContext.Provider
      value={{
        config: tabsConfig,
        setConfig: setTabsConfig,
      }}>
      <TabsContainer
        routeConfigs={TAB_CONFIGS}
        ios={{
          tabBarMinimizeBehavior: config.tabBarMinimizeBehavior,
        }}
      />
    </ConfigWrapperContext.Provider>
  );
}
