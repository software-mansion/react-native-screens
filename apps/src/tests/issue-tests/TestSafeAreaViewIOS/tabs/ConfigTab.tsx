import React from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import {
  TabsSAVExampleConfig,
  useTabsSAVExampleContext,
} from './TabsSAVExampleContext';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import Info from '../shared/Info';

export default function ConfigTab() {
  const { config, setConfig } = useTabsSAVExampleContext();

  return (
    <ScrollView contentContainerStyle={{ padding: 16, gap: 5 }}>
      <Text style={styles.title}>Safe Area configuration</Text>
      <SettingsSwitch
        label="safeAreaTopEdge"
        value={config.safeAreaTopEdge}
        onValueChange={value =>
          setConfig({ ...config, safeAreaTopEdge: value })
        }
      />
      <SettingsSwitch
        label="safeAreaBottomEdge"
        value={config.safeAreaBottomEdge}
        onValueChange={value =>
          setConfig({ ...config, safeAreaBottomEdge: value })
        }
      />
      <SettingsSwitch
        label="safeAreaStartEdge"
        value={config.safeAreaStartEdge}
        onValueChange={value =>
          setConfig({ ...config, safeAreaStartEdge: value })
        }
      />
      <SettingsSwitch
        label="safeAreaEndEdge"
        value={config.safeAreaEndEdge}
        onValueChange={value =>
          setConfig({ ...config, safeAreaEndEdge: value })
        }
      />
      <Text style={styles.title}>Tabs configuration</Text>
      <SettingsPicker<TabsSAVExampleConfig['tabBarMinimizationBehavior']>
        label="tabBarMinimizationBehavior"
        value={config.tabBarMinimizationBehavior}
        onValueChange={value =>
          setConfig({
            ...config,
            tabBarMinimizationBehavior: value,
          })
        }
        items={['automatic', 'onScrollDown', 'onScrollUp', 'never']}
      />
      <SettingsPicker<TabsSAVExampleConfig['tabBarItemSystemItem']>
        label="tabBarItemSystemItem"
        value={config.tabBarItemSystemItem}
        onValueChange={value =>
          setConfig({
            ...config,
            tabBarItemSystemItem: value,
          })
        }
        items={[
          'disabled',
          'bookmarks',
          'contacts',
          'downloads',
          'favorites',
          'featured',
          'history',
          'more',
          'mostRecent',
          'mostViewed',
          'recents',
          'search',
          'topRated',
        ]}
      />
      <Text style={styles.title}>Content configuration</Text>
      <SettingsPicker<TabsSAVExampleConfig['content']>
        label="content"
        value={config.content}
        onValueChange={value =>
          setConfig({
            ...config,
            content: value,
          })
        }
        items={['regularView', 'scrollViewAutomatic', 'tabs', 'stack']}
      />
      <Info />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 28,
    fontWeight: 'bold',
  },
});
