import React, { useState } from 'react';
import {
  ColumnConfig,
  SplitViewSAVExampleConfig,
  SplitViewSAVExampleContext,
} from './SplitViewSAVExampleContext';
import { NavigationIndependentTree } from '@react-navigation/core';
import { NavigationContainer } from '@react-navigation/native';
import { Split } from 'react-native-screens';
import ConfigColumn from './ConfigColumn';
import { mapContentStringToComponent } from '../shared';
import { SafeAreaView } from 'react-native-screens/experimental';

const defaultColumnConfig: ColumnConfig = {
  safeAreaTopEdge: true,
  safeAreaBottomEdge: true,
  safeAreaStartEdge: true,
  safeAreaEndEdge: true,
  content: 'regularView',
};

export default function SplitViewSAVExample({
  configColumnIndex,
}: {
  configColumnIndex: 1 | 2 | 3 | 4;
}) {
  const [config, setConfig] = useState<SplitViewSAVExampleConfig>({
    column1: defaultColumnConfig,
    column2: defaultColumnConfig,
    column3: defaultColumnConfig,
    column4: defaultColumnConfig,
    showInspector: configColumnIndex === 4,
  });

  const renderColumnContent = (columnConfig: ColumnConfig) => (
    <SafeAreaView
      edges={{
        top: columnConfig.safeAreaTopEdge ? 'additive' : 'none',
        bottom: columnConfig.safeAreaBottomEdge ? 'additive' : 'none',
        start: columnConfig.safeAreaStartEdge ? 'additive' : 'none',
        end: columnConfig.safeAreaEndEdge ? 'additive' : 'none',
      }}>
      {mapContentStringToComponent(columnConfig.content)}
    </SafeAreaView>
  );

  return (
    <SplitViewSAVExampleContext.Provider
      value={{
        config,
        setConfig,
      }}>
      <NavigationIndependentTree>
        <NavigationContainer>
          <Split.Host
            ios={{
              preferredDisplayMode: 'twoBesideSecondary',
              preferredSplitBehavior: 'tile',
              inspectorVisible: config.showInspector,
            }}>
            <Split.Column>
              {configColumnIndex !== 1 ? (
                renderColumnContent(config.column1)
              ) : (
                <ConfigColumn configColumnIndex={configColumnIndex} />
              )}
            </Split.Column>
            <Split.Column>
              {configColumnIndex !== 2 ? (
                renderColumnContent(config.column2)
              ) : (
                <ConfigColumn configColumnIndex={configColumnIndex} />
              )}
            </Split.Column>
            <Split.Column>
              {configColumnIndex !== 3 ? (
                renderColumnContent(config.column3)
              ) : (
                <ConfigColumn configColumnIndex={configColumnIndex} />
              )}
            </Split.Column>
            <Split.Inspector>
              {configColumnIndex !== 4 ? (
                renderColumnContent(config.column4)
              ) : (
                <ConfigColumn configColumnIndex={configColumnIndex} />
              )}
            </Split.Inspector>
          </Split.Host>
        </NavigationContainer>
      </NavigationIndependentTree>
    </SplitViewSAVExampleContext.Provider>
  );
}
