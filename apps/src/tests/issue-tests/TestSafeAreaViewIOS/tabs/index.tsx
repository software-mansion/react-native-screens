import React, { useState } from 'react';
import {
  TabsSAVExampleConfig,
  TabsSAVExampleContext,
} from './TabsSAVExampleContext';
import TabsComponent from './TabsComponent';
import {
  NavigationContainer,
  NavigationIndependentTree,
} from '@react-navigation/native';

export default function TabsSAVExample() {
  const [exampleConfig, setExampleConfig] = useState<TabsSAVExampleConfig>({
    tabBarMinimizationBehavior: 'automatic',
    tabBarItemSystemItem: 'disabled',
    content: 'regularView',
    safeAreaTopEdge: true,
    safeAreaBottomEdge: true,
    safeAreaStartEdge: true,
    safeAreaEndEdge: true,
  });

  return (
    <NavigationIndependentTree>
      <NavigationContainer>
        <TabsSAVExampleContext.Provider
          value={{
            config: exampleConfig,
            setConfig: setExampleConfig,
          }}>
          <TabsComponent />
        </TabsSAVExampleContext.Provider>
      </NavigationContainer>
    </NavigationIndependentTree>
  );
}
