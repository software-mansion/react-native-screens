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
        title: 'Config',
        ios: {
          icon: {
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
        title: 'Test',
        ios: {
          icon: {
            type: 'sfSymbol',
            name: 'uiwindow.split.2x1',
          },
          systemItem:
            config.tabBarItemSystemItem !== 'disabled'
              ? config.tabBarItemSystemItem
              : undefined,
        },
        safeAreaConfiguration: {
          edges: {
            top: config.safeAreaTopEdge ? 'additive' : undefined,
            bottom: config.safeAreaBottomEdge ? 'additive' : undefined,
            start: config.safeAreaStartEdge ? 'additive' : undefined,
            end: config.safeAreaEndEdge ? 'additive' : undefined,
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
