import React, {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { StackHeaderConfigProps } from 'react-native-screens';
import type {
  StackHeaderConfigCommands,
  StackHeaderConfigItemIOS,
  StackHeaderConfigMenuIOS,
  StackHeaderConfigMenuItemOptionsIOS,
  StackHeaderConfigMenuOptionsIOS,
} from 'react-native-screens';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import LongText from '@apps/shared/LongText';
import { scenarioDescription } from './scenario-description';
import PressableWithFeedback from '@apps/shared/PressableWithFeedback';
import { SettingsPicker, ToastProvider, useToast } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';

const ACTION_IDS = [
  'subitem-1-1',
  'toggle-1-1',
  'toggle-1-2',
  'toggle-1-3',
  'radio-1-1',
  'radio-1-2',
  'radio-1-3',
  'repr-radio-0-1',
  'repr-radio-0-2',
  'repr-radio-0-3',
  'title-action-1',
  'title-action-2',
  'title-toggle',
] as const;
type ActionId = (typeof ACTION_IDS)[number];

const MENU_IDS = [
  'menu-1',
  'submenu-1',
  'subsubmenu-1',
  'repr-menu-0',
  'title-menu',
] as const;
type MenuId = (typeof MENU_IDS)[number];

const TITLE_OPTIONS = [
  'no change',
  'Changed',
  'New Title',
  'undefined',
] as const;
type TitleOption = (typeof TITLE_OPTIONS)[number];

const ICON_OPTIONS = [
  'no change',
  'star.fill',
  'heart.fill',
  'bell.fill',
  'undefined',
] as const;
type IconOption = (typeof ICON_OPTIONS)[number];

const TOGGLE_STATE_OPTIONS = ['no change', 'true', 'false'] as const;
type ToggleStateOption = (typeof TOGGLE_STATE_OPTIONS)[number];

const DEFAULT_TRAILING_ITEMS_COUNT = 2;
const NO_CHANGE = 'NO_CHANGE';

function resolveTitle(
  option: TitleOption,
): StackHeaderConfigMenuItemOptionsIOS['title'] | typeof NO_CHANGE {
  if (option === 'no change') return NO_CHANGE;
  return option === 'undefined' ? undefined : option;
}

function resolveIcon(
  option: IconOption,
): StackHeaderConfigMenuItemOptionsIOS['icon'] | typeof NO_CHANGE {
  if (option === 'no change') return NO_CHANGE;
  if (option === 'undefined') return undefined;
  return { type: 'sfSymbol', name: option };
}

function resolveToggleState(
  option: ToggleStateOption,
): boolean | undefined | typeof NO_CHANGE {
  if (option === 'no change') return NO_CHANGE;
  return option === 'true';
}

function TestStackHeaderMenuIOS() {
  return (
    <ToastProvider>
      <StackContainer
        routeConfigs={[
          {
            name: 'Home',
            element: <ConfigScreen />,
          },
          {
            name: 'Details',
            element: <DetailsScreen />,
            options: {
              headerConfig: {
                title: 'Details',
              },
            },
          },
        ]}
      />
    </ToastProvider>
  );
}

function buildMenuRepresentation(
  index: number,
  showToast: (text: string) => void,
): StackHeaderConfigMenuIOS {
  return {
    type: 'menu',
    id: `repr-menu-${index}`,
    title: `Repr ${index}`,
    usesSingleSelection: true,
    onSelectionChange: selection =>
      showToast(`Repr ${index} selected "${selection}"`),
    children: [
      {
        id: `repr-radio-${index}-1`,
        type: 'menuItem',
        title: `Repr ${index} Radio 1`,
        defaultToggled: true,
      },
      {
        id: `repr-radio-${index}-2`,
        type: 'menuItem',
        title: `Repr ${index} Radio 2`,
      },
      {
        id: `repr-radio-${index}-3`,
        type: 'menuItem',
        title: `Repr ${index} Radio 3`,
      },
    ],
  };
}

function buildHeaderConfig(
  trailingItemsCount: number,
  showToast: (text: string) => void,
  keepsMenuPresented: boolean,
  representationEnabled: boolean,
  trailingItemsReversed: boolean,
  menu1Leading: boolean,
): StackHeaderConfigProps {
  const headerItems: NonNullable<
    StackHeaderConfigProps['ios']
  >['trailingItems'] = Array.from({ length: trailingItemsCount }).map(
    (_, i): StackHeaderConfigItemIOS => ({
      id: `trailing-${i}`,
      // every second item is custom
      ...(i % 2 === 0
        ? {
            type: 'custom',
            render: () => (
              <PressableWithFeedback style={{ width: 30, height: 30 }} />
            ),
          }
        : {
            type: 'button',
            title: `Menu ${i}`,
          }),
      ...(representationEnabled && {
        menuRepresentation: buildMenuRepresentation(i, showToast),
      }),
      menu: {
        type: 'menu',
        id: `menu-${i}`,
        onSelectionChange: selection =>
          showToast('Selected "' + selection.join('", "') + '"'),
        children: [
          {
            id: `subitem-${i}-1`,
            type: 'menuItem',
            itemType: 'action',
            title: `Action ${i}-1`,
            keepsMenuPresented,
            onPress: () => showToast(`Clicked Action ${i}-1`),
          },
          {
            id: `toggle-${i}-1`,
            type: 'menuItem',
            itemType: 'toggle',
            title: `Toggle ${i}-1`,
            keepsMenuPresented,
          },
          {
            id: `toggle-${i}-2`,
            type: 'menuItem',
            itemType: 'toggle',
            title: `Toggle ${i}-2`,
            keepsMenuPresented,
          },
          {
            id: `toggle-${i}-3`,
            type: 'menuItem',
            itemType: 'toggle',
            title: `Toggle ${i}-3`,
            keepsMenuPresented,
          },
          {
            id: `submenu-${i}`,
            type: 'menu',
            title: `Submenu with Radio`,
            usesSingleSelection: true,
            onSelectionChange: selection =>
              showToast(`Selected unique "${selection}"`),
            children: [
              {
                id: `radio-${i}-1`,
                type: 'menuItem',
                title: `Radio ${i}-1`,
                defaultToggled: true,
              },
              {
                id: `subsubmenu-${i}`,
                type: 'menu',
                title: `SubSubMenu with Radio`,
                children: [
                  {
                    id: `radio-${i}-2`,
                    type: 'menuItem',
                    title: `Radio ${i}-2`,
                  },
                  {
                    id: `radio-${i}-3`,
                    type: 'menuItem',
                    title: `Radio ${i}-3`,
                  },
                ],
              },
            ],
          },
        ],
      },
    }),
  );

  if (trailingItemsReversed) {
    headerItems.reverse();
  }

  // Leading and trailing items are separate lists, so moving "Menu 1" between them creates a new item view.
  const isMovedItem = (item: { id: string }) =>
    menu1Leading && item.id === 'trailing-1';

  return {
    title: 'Header Menu',
    ios: {
      leadingItems: headerItems.filter(isMovedItem),
      trailingItems: headerItems.filter(item => !isMovedItem(item)),
      titleMenu: {
        type: 'menu',
        id: 'title-menu',
        onSelectionChange: selection =>
          showToast('Title selected "' + selection.join('", "') + '"'),
        children: [
          {
            id: 'title-action-1',
            type: 'menuItem',
            itemType: 'action',
            title: 'Title Action 1',
            onPress: () => showToast('Clicked "Title Action 1"'),
          },
          {
            id: 'title-action-2',
            type: 'menuItem',
            itemType: 'action',
            title: 'Title Action 2',
            onPress: () => showToast('Clicked "Title Action 2"'),
          },
          {
            id: 'title-toggle',
            type: 'menuItem',
            itemType: 'toggle',
            title: 'Title Toggle',
          },
        ],
      },
    },
  };
}

function ConfigScreen() {
  const navigation = useStackNavigationContext();
  const toast = useToast();
  const [trailingItemsCount, setTrailingItemsCount] = useState<number>(
    DEFAULT_TRAILING_ITEMS_COUNT,
  );
  const [keepsMenuPresented, setKeepsMenuPresented] = useState(false);
  const [representationEnabled, setRepresentationEnabled] = useState(false);
  const [trailingItemsReversed, setTrailingItemsReversed] = useState(false);
  const [menu1Leading, setMenu1Leading] = useState(false);

  const showToast = useCallback(
    (text: string) => {
      toast.push({ backgroundColor: Colors.GreenDark120, message: text });
    },
    [toast],
  );

  const headerConfigRef = useRef<StackHeaderConfigCommands>(null);

  const { setRouteOptions, routeKey } = navigation;
  const headerConfig = useMemo(
    () =>
      buildHeaderConfig(
        trailingItemsCount,
        showToast,
        keepsMenuPresented,
        representationEnabled,
        trailingItemsReversed,
        menu1Leading,
      ),
    [
      trailingItemsCount,
      showToast,
      keepsMenuPresented,
      representationEnabled,
      trailingItemsReversed,
      menu1Leading,
    ],
  );

  useLayoutEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig,
      headerConfigRef,
    });
  }, [headerConfig, setRouteOptions, routeKey]);

  const [actionId, setActionId] = useState<ActionId>('subitem-1-1');
  const [actionTitle, setActionTitle] = useState<TitleOption>('no change');
  const [actionIcon, setActionIcon] = useState<IconOption>('no change');
  const [actionToggle, setActionToggle] =
    useState<ToggleStateOption>('no change');

  const [menuId, setMenuId] = useState<MenuId>('submenu-1');
  const [menuTitle, setMenuTitle] = useState<TitleOption>('no change');
  const [menuIcon, setMenuIcon] = useState<IconOption>('no change');

  const sendActionCommand = useCallback(() => {
    const options: StackHeaderConfigMenuItemOptionsIOS = {};
    const resolvedTitle = resolveTitle(actionTitle);
    if (resolvedTitle !== NO_CHANGE) options.title = resolvedTitle;
    const resolvedIcon = resolveIcon(actionIcon);
    if (resolvedIcon !== NO_CHANGE) options.icon = resolvedIcon;
    const resolvedToggleState = resolveToggleState(actionToggle);
    if (resolvedToggleState !== NO_CHANGE)
      options.isToggled = resolvedToggleState;

    headerConfigRef.current?.ios?.updateMenuItemOptions(actionId, options);
  }, [actionId, actionTitle, actionIcon, actionToggle]);

  const sendMenuCommand = useCallback(() => {
    const options: StackHeaderConfigMenuOptionsIOS = {};
    const resolvedTitle = resolveTitle(menuTitle);
    if (resolvedTitle !== NO_CHANGE) options.title = resolvedTitle;
    const resolvedIcon = resolveIcon(menuIcon);
    if (resolvedIcon !== NO_CHANGE) options.icon = resolvedIcon;

    headerConfigRef.current?.ios?.updateMenuOptions(menuId, options);
  }, [menuId, menuTitle, menuIcon]);

  return (
    <ScrollView
      testID="header-menu-scrollview"
      contentInsetAdjustmentBehavior="automatic">
      <StackNavigationButtons routeNames={['Details']} isPopEnabled={false} />
      <Button
        title={`Toggle trailing items count (${trailingItemsCount}/4)`}
        onPress={() => setTrailingItemsCount(count => (count + 1) % 5)}
      />
      <Button
        title={`trailingItemsReversed: ${trailingItemsReversed}`}
        onPress={() => setTrailingItemsReversed(prev => !prev)}
      />
      <Button
        title={`Menu 1 on the leading side: ${menu1Leading}`}
        onPress={() => setMenu1Leading(prev => !prev)}
      />
      <Button
        title={`keepsMenuPresented: ${keepsMenuPresented}`}
        onPress={() => setKeepsMenuPresented(prev => !prev)}
      />
      <Button
        title={`menuRepresentation: ${representationEnabled}`}
        onPress={() => setRepresentationEnabled(prev => !prev)}
      />

      <Text style={styles.heading}>updateMenuItemOptions (Menu 1)</Text>
      <SettingsPicker<ActionId>
        testID="menu-item-options-target-id-picker"
        label="target id"
        value={actionId}
        items={[...ACTION_IDS]}
        onValueChange={setActionId}
      />
      <SettingsPicker<TitleOption>
        testID="menu-item-options-title-picker"
        label="title"
        value={actionTitle}
        items={[...TITLE_OPTIONS]}
        onValueChange={setActionTitle}
      />
      <SettingsPicker<IconOption>
        testID="menu-item-options-icon-picker"
        label="icon"
        value={actionIcon}
        items={[...ICON_OPTIONS]}
        onValueChange={setActionIcon}
      />
      <SettingsPicker<ToggleStateOption>
        testID="menu-item-options-toggle-state-picker"
        label="isToggled"
        value={actionToggle}
        items={[...TOGGLE_STATE_OPTIONS]}
        onValueChange={setActionToggle}
      />
      <Button
        testID="send-menu-item-options-button"
        title="Send updateMenuItemOptions"
        onPress={sendActionCommand}
      />

      <Text style={styles.heading}>updateMenuOptions (Menu 1)</Text>
      <SettingsPicker<MenuId>
        testID="menu-options-target-id-picker"
        label="target id"
        value={menuId}
        items={[...MENU_IDS]}
        onValueChange={setMenuId}
      />
      <SettingsPicker<TitleOption>
        testID="menu-options-title-picker"
        label="title"
        value={menuTitle}
        items={[...TITLE_OPTIONS]}
        onValueChange={setMenuTitle}
      />
      <SettingsPicker<IconOption>
        testID="menu-options-icon-picker"
        label="icon"
        value={menuIcon}
        items={[...ICON_OPTIONS]}
        onValueChange={setMenuIcon}
      />
      <Button
        testID="send-menu-options-button"
        title="Send updateMenuOptions"
        onPress={sendMenuCommand}
      />

      <LongText />
    </ScrollView>
  );
}

function DetailsScreen() {
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <StackNavigationButtons routeNames={[]} isPopEnabled />
    </ScrollView>
  );
}

export default createScenario(TestStackHeaderMenuIOS, scenarioDescription);

const styles = StyleSheet.create({
  heading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 4,
    paddingHorizontal: 10,
  },
});
