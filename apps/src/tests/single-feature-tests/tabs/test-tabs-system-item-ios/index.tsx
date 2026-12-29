import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainerWithHostConfigContext,
  type TabRouteConfig,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';

function StaticSystemItemScreen() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Static System Item</Text>
      <Text style={styles.hint}>
        This tab uses a tabBarItemSystemItem: `bookmarks`{'\n'}with no custom
        title or icon override.
        {'\n'}
        {'\n'}
        The system-provided icon (open book) and localized title (`Bookmarks`)
        are displayed.
      </Text>
    </View>
  );
}

type SystemItemOption = 'favorites' | 'history' | 'search';
type TitleOption = 'system' | 'custom' | 'hidden';
type IconOption = 'system' | 'house' | 'heart';

type RuntimeConfig = {
  tabBarItemSystemItem: SystemItemOption;
  title: TitleOption;
  icon: IconOption;
};

const INITIAL_CONFIG: RuntimeConfig = {
  tabBarItemSystemItem: 'favorites',
  title: 'system',
  icon: 'system',
};

const SYSTEM_ITEM_OPTIONS: SystemItemOption[] = [
  'favorites',
  'history',
  'search',
];
const TITLE_OPTIONS: TitleOption[] = ['system', 'custom', 'hidden'];
const ICON_OPTIONS: IconOption[] = ['system', 'house', 'heart'];

function OptionRow<T extends string>({
  options,
  value,
  onSelect,
}: {
  options: T[];
  value: T;
  onSelect: (option: T) => void;
}) {
  return (
    <View style={styles.buttonRow}>
      {options.map(option => {
        const isActive = value === option;
        return (
          <TouchableOpacity
            key={option}
            style={[styles.optionButton, isActive && styles.optionButtonActive]}
            onPress={() => onSelect(option)}>
            <Text
              style={[styles.optionText, isActive && styles.optionTextActive]}>
              {option}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

function RuntimeConfigScreen() {
  const { routeKey, setRouteOptions } = useTabsNavigationContext();
  const [config, setConfig] = useState<RuntimeConfig>(INITIAL_CONFIG);

  const apply = (next: RuntimeConfig) => {
    setConfig(next);
    setRouteOptions(routeKey, {
      tabBarItemTitle:
        next.title === 'custom'
          ? 'Custom'
          : next.title === 'hidden'
          ? ''
          : undefined,
      ios: {
        tabBarItemSystemItem: next.tabBarItemSystemItem,
        tabBarItemIcon:
          next.icon === 'house'
            ? { type: 'sfSymbol', name: 'house' }
            : next.icon === 'heart'
            ? { type: 'sfSymbol', name: 'heart' }
            : undefined,
        tabBarItemSelectedIcon:
          next.icon === 'house'
            ? { type: 'sfSymbol', name: 'house.fill' }
            : next.icon === 'heart'
            ? { type: 'sfSymbol', name: 'heart.fill' }
            : undefined,
      },
    });
  };

  const setSystemItem = (tabBarItemSystemItem: SystemItemOption) =>
    apply({ ...config, tabBarItemSystemItem });
  const setTitle = (title: TitleOption) => apply({ ...config, title });
  const setIcon = (icon: IconOption) => apply({ ...config, icon });

  const titleDisplay =
    config.title === 'custom'
      ? '"Custom"'
      : config.title === 'hidden'
      ? "'' (hidden)"
      : 'undefined (system)';
  const iconDisplay =
    config.icon === 'system'
      ? 'system (from tabBarItemSystemItem)'
      : `custom '${config.icon}'`;

  return (
    <ScrollView>
      <View style={styles.screen}>
        <Text style={styles.label}>Runtime Config</Text>
        <Text style={styles.hint}>
          Configure tabBarItemSystemItem, title and icon at runtime{'\n'}in
          different combinations.
        </Text>
        <Text style={styles.hint} testID="config-systemitem">
          tabBarItemSystemItem: {`'${config.tabBarItemSystemItem}'`}
        </Text>
        <Text style={styles.hint} testID="config-title">
          title: {titleDisplay}
        </Text>
        <Text style={styles.hint} testID="config-icon">
          icon: {iconDisplay}
        </Text>

        <Text style={styles.groupLabel} testID="system-item-selector">
          tabBarItemSystemItem
        </Text>
        <OptionRow
          options={SYSTEM_ITEM_OPTIONS}
          value={config.tabBarItemSystemItem}
          onSelect={setSystemItem}
        />

        <Text style={styles.groupLabel} testID="title-selector">
          title
        </Text>
        <OptionRow
          options={TITLE_OPTIONS}
          value={config.title}
          onSelect={setTitle}
        />

        <Text style={styles.groupLabel} testID="icon-selector">
          icon
        </Text>
        <OptionRow
          options={ICON_OPTIONS}
          value={config.icon}
          onSelect={setIcon}
        />

        <Text style={styles.instructions}>
          Mix tabBarItemSystemItem, title and icon freely. A custom icon{'\n'}
          overrides the tabBarItemSystemItem icon; `system` icon falls back
          {'\n'}to the tabBarItemSystemItem default (no stale image).
        </Text>
      </View>
    </ScrollView>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'StaticSystemItem',
    element: <StaticSystemItemScreen />,
    options: {
      tabBarItemTestID: 'bookmark-tab-item',
      ios: {
        tabBarItemSystemItem: 'bookmarks',
      },
    },
  },
  {
    name: 'RuntimeConfig',
    element: <RuntimeConfigScreen />,
    options: {
      tabBarItemTestID: 'custom-tab-item',
      ios: {
        tabBarItemSystemItem: INITIAL_CONFIG.tabBarItemSystemItem,
      },
    },
  },
];

function TestTabsSystemItem() {
  return <TabsContainerWithHostConfigContext routeConfigs={ROUTE_CONFIGS} />;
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
  groupLabel: {
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
  },
  optionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  optionButtonActive: {
    backgroundColor: Colors.primary,
  },
  optionText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '600',
  },
  optionTextActive: {
    color: Colors.White,
  },
  instructions: {
    fontSize: 12,
    color: Colors.LightOffNavy,
    textAlign: 'center',
    lineHeight: 18,
    marginTop: 12,
    fontStyle: 'italic',
  },
});

export default createScenario(TestTabsSystemItem, scenarioDescription);
