import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import {
  SettingsPicker,
  SettingsSwitch,
  ToastProvider,
  useToast,
} from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import {
  type StackHeaderConfigCommands,
  type StackHeaderConfigToolbarMenuBaseAndroid,
  type StackHeaderConfigToolbarMenuElementAndroid,
  type StackHeaderConfigToolbarMenuElementOptionsAndroid,
  ScrollViewMarker,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';

const ALL_IDS = [
  'red',
  'green',
  'blue',
  'small',
  'medium',
  'large',
  'share',
  'light',
  'dark',
  'info',
] as const;
type AllIds = (typeof ALL_IDS)[number];

type CmdCheckedOption = 'no change' | 'true' | 'false';
type CmdTitleOption = 'no change' | 'Changed' | 'undefined';
type CmdHiddenOption = 'no change' | 'true' | 'false' | 'undefined';

const CMD_CHECKED_OPTIONS: CmdCheckedOption[] = ['no change', 'true', 'false'];
const CMD_TITLE_OPTIONS: CmdTitleOption[] = [
  'no change',
  'Changed',
  'undefined',
];
const CMD_HIDDEN_OPTIONS: CmdHiddenOption[] = [
  'no change',
  'true',
  'false',
  'undefined',
];

interface MenuConfig {
  singleSelectionOnColors: boolean;
  includeBlue: boolean;
  dividerEnabled: boolean;
}

const DEFAULT_CONFIG: MenuConfig = {
  singleSelectionOnColors: false,
  includeBlue: true,
  dividerEnabled: false,
};

function buildMenu(
  config: MenuConfig,
  onItemPress: (id: string) => void,
  onGroupChange: (groupID: string, selectedIds: string[]) => void,
): StackHeaderConfigToolbarMenuBaseAndroid {
  const colorItems: StackHeaderConfigToolbarMenuElementAndroid[] = [
    {
      type: 'menuItem',
      id: 'red',
      title: 'Red',
      groupID: 'colors',
      defaultToggled: true,
    },
    {
      type: 'menuItem',
      id: 'green',
      title: 'Green',
      groupID: 'colors',
    },
  ];

  if (config.includeBlue) {
    colorItems.push({
      type: 'menuItem',
      id: 'blue',
      title: 'Blue',
      groupID: 'colors',
    });
  }

  return {
    groups: [
      {
        groupID: 'colors',
        usesSingleSelection: config.singleSelectionOnColors,
        onSelectionChange: ids => onGroupChange('colors', ids),
      },
      {
        groupID: 'size',
        usesSingleSelection: true,
        onSelectionChange: ids => onGroupChange('size', ids),
      },
    ],
    children: [
      ...colorItems,
      {
        type: 'menuItem',
        id: 'small',
        title: 'Small',
        groupID: 'size',
      },
      {
        type: 'menuItem',
        id: 'medium',
        title: 'Medium',
        groupID: 'size',
        defaultToggled: true,
      },
      {
        type: 'menuItem',
        id: 'large',
        title: 'Large',
        groupID: 'size',
      },
      {
        type: 'menuItem',
        id: 'share',
        title: 'Share',
        onPress: () => onItemPress('share'),
      },
      {
        type: 'menu',
        id: 'sub',
        title: 'More',
        groups: [
          {
            groupID: 'theme',
            usesSingleSelection: true,
            onSelectionChange: ids => onGroupChange('theme', ids),
          },
        ],
        children: [
          {
            type: 'menuItem',
            id: 'light',
            title: 'Light',
            groupID: 'theme',
            defaultToggled: true,
          },
          {
            type: 'menuItem',
            id: 'dark',
            title: 'Dark',
            groupID: 'theme',
          },
          {
            type: 'menuItem',
            id: 'info',
            title: 'Info',
            onPress: () => onItemPress('info'),
          },
        ],
      },
    ],
  };
}

const HEADER_TITLE = 'Toolbar Menu Groups Test';

function TestStackToolbarMenuGroups() {
  return (
    <ToastProvider>
      <StackContainer
        routeConfigs={[
          {
            name: 'Main',
            element: <MainScreen />,
            options: {
              headerConfig: {
                title: HEADER_TITLE,
                android: {
                  toolbarMenu: buildMenu(
                    DEFAULT_CONFIG,
                    () => {},
                    () => {},
                  ),
                },
              },
            },
          },
        ]}
      />
    </ToastProvider>
  );
}

function MainScreen() {
  const [config, setConfig] = useState<MenuConfig>(DEFAULT_CONFIG);
  const [lastEvent, setLastEvent] = useState<string | null>(null);

  const [cmdTargetId, setCmdTargetId] = useState<AllIds>('red');
  const [cmdChecked, setCmdChecked] = useState<CmdCheckedOption>('no change');
  const [cmdTitle, setCmdTitle] = useState<CmdTitleOption>('no change');
  const [cmdHidden, setCmdHidden] = useState<CmdHiddenOption>('no change');

  const headerConfigRef = useRef<StackHeaderConfigCommands>(null);
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const toast = useToast();

  const showToast = useCallback(
    (text: string) => {
      toast.push({ backgroundColor: Colors.GreenDark120, message: text });
    },
    [toast],
  );

  const handleItemPress = useCallback(
    (id: string) => {
      const msg = `Pressed: ${id}`;
      setLastEvent(msg);
      showToast(msg);
    },
    [showToast],
  );

  const handleGroupChange = useCallback(
    (groupID: string, selectedIds: string[]) => {
      const msg = `${groupID}: ${JSON.stringify(selectedIds)}`;
      setLastEvent(msg);
      showToast(msg);
    },
    [showToast],
  );

  useLayoutEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: HEADER_TITLE,
        android: {
          toolbarMenu: buildMenu(config, handleItemPress, handleGroupChange),
          toolbarMenuGroupDividerVisible: config.dividerEnabled,
        },
      },
      headerConfigRef,
    });
  }, [setRouteOptions, routeKey, handleItemPress, handleGroupChange, config]);

  const applyConfig = useCallback(
    (next: MenuConfig) => {
      setConfig(next);
      setRouteOptions(routeKey, {
        headerConfig: {
          title: HEADER_TITLE,
          android: {
            toolbarMenu: buildMenu(next, handleItemPress, handleGroupChange),
            toolbarMenuGroupDividerVisible: next.dividerEnabled,
          },
        },
      });
    },
    [setRouteOptions, routeKey, handleItemPress, handleGroupChange],
  );

  const sendCommand = useCallback(() => {
    const options: StackHeaderConfigToolbarMenuElementOptionsAndroid = {
      ...(cmdChecked !== 'no change' && { isToggled: cmdChecked === 'true' }),
      ...(cmdTitle !== 'no change' && {
        title: cmdTitle === 'undefined' ? undefined : cmdTitle,
      }),
      ...(cmdHidden !== 'no change' && {
        isVisible:
          cmdHidden === 'undefined' ? undefined : cmdHidden === 'false',
      }),
    };
    headerConfigRef.current?.android?.updateToolbarMenuElements({
      id: cmdTargetId,
      options,
    });
  }, [cmdTargetId, cmdChecked, cmdTitle, cmdHidden]);

  return (
    <ScrollViewMarker style={styles.scrollViewMarker}>
      <ScrollView
        testID="toolbar-menu-groups-scrollview"
        style={styles.scroll}
        contentContainerStyle={styles.content}>
        <Text style={styles.heading}>Last Event</Text>
        <Text style={styles.result}>{lastEvent ?? '—'}</Text>

        <Text style={styles.heading}>Send Command</Text>
        <SettingsPicker<AllIds>
          label="target id"
          value={cmdTargetId}
          items={[...ALL_IDS]}
          onValueChange={setCmdTargetId}
          testID="cmd-target-picker"
        />
        <SettingsPicker<CmdCheckedOption>
          label="checked"
          value={cmdChecked}
          items={CMD_CHECKED_OPTIONS}
          onValueChange={setCmdChecked}
          testID="cmd-checked-picker"
        />
        <SettingsPicker<CmdTitleOption>
          label="title"
          value={cmdTitle}
          items={CMD_TITLE_OPTIONS}
          onValueChange={setCmdTitle}
          testID="cmd-title-picker"
        />
        <SettingsPicker<CmdHiddenOption>
          label="hidden"
          value={cmdHidden}
          items={CMD_HIDDEN_OPTIONS}
          onValueChange={setCmdHidden}
          testID="cmd-hidden-picker"
        />
        <Button
          title="Send Command"
          onPress={sendCommand}
          testID="send-command-button"
        />

        <Text style={styles.heading}>Menu Config — Props</Text>
        <SettingsSwitch
          label="usesSingleSelection on colors"
          value={config.singleSelectionOnColors}
          onValueChange={v =>
            applyConfig({ ...config, singleSelectionOnColors: v })
          }
          testID="single-selection-switch"
        />
        <SettingsSwitch
          label="include Blue"
          value={config.includeBlue}
          onValueChange={v => applyConfig({ ...config, includeBlue: v })}
          testID="include-blue-switch"
        />
        <SettingsSwitch
          label="divider enabled"
          value={config.dividerEnabled}
          onValueChange={v => applyConfig({ ...config, dividerEnabled: v })}
          testID="divider-switch"
        />
      </ScrollView>
    </ScrollViewMarker>
  );
}

const styles = StyleSheet.create({
  scrollViewMarker: {
    flex: 1,
  },
  scroll: {
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 10,
    paddingBottom: 50,
    gap: 6,
  },
  heading: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 12,
    marginBottom: 4,
  },
  result: {
    fontSize: 15,
    paddingHorizontal: 10,
  },
});

export default createScenario(TestStackToolbarMenuGroups, scenarioDescription);
