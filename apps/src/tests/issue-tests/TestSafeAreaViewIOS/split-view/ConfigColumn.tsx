import React, { useState } from 'react';
import { TabsContainer, TabRouteConfig } from '@apps/shared/containers/tabs';
import ConfigWrapperContext, {
  Configuration,
  DEFAULT_GLOBAL_CONFIGURATION,
} from '@apps/shared/containers/tabs/ConfigWrapperContext';
import ConfigColumnTab from './ConfigColumnTab';
import { SafeAreaView } from 'react-native-screens/experimental';

export default function ConfigColumn({
  configColumnIndex,
}: {
  configColumnIndex: 1 | 2 | 3 | 4;
}) {
  const TAB_CONFIGS: TabRouteConfig[] = ([1, 2, 3, 4] as (1 | 2 | 3 | 4)[])
    .filter(index => index !== configColumnIndex)
    .map(index => {
      const configuration: TabRouteConfig = {
        name: 'column' + index,
        element: (
          <ConfigColumnTab
            index={index}
            configColumnIndex={configColumnIndex}
          />
        ),
        options: {
          tabBarItemTitle: 'Column ' + index,
          ios: {
            tabBarItemIcon: {
              type: 'sfSymbol',
              name: index + '.circle',
            },
          },
        },
      };

      return configuration;
    });

  const [tabsConfig, setTabsConfig] = useState<Configuration>(
    DEFAULT_GLOBAL_CONFIGURATION,
  );

  return (
    <SafeAreaView edges={{ start: 'additive', end: 'additive' }}>
      <ConfigWrapperContext.Provider
        value={{
          config: tabsConfig,
          setConfig: setTabsConfig,
        }}>
        <TabsContainer routeConfigs={TAB_CONFIGS} />
      </ConfigWrapperContext.Provider>
    </SafeAreaView>
  );
}
