import React, { useCallback, useLayoutEffect, useRef, useState } from 'react';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { Colors } from '@apps/shared/styling';
import { SettingsSwitch } from '@apps/shared';
import {
  type StackHeaderConfigCommands,
  type StackHeaderConfigToolbarMenuBaseAndroid,
  ScrollViewMarker,
} from 'react-native-screens';
import type { PlatformIconAndroid } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';

const FRUIT_IDS = ['apple', 'banana', 'cherry', 'date'] as const;

const FRUIT_ITEMS: { id: string; title: string }[] = [
  { id: 'apple', title: 'Apple' },
  { id: 'banana', title: 'Banana' },
  { id: 'cherry', title: 'Cherry' },
  { id: 'date', title: 'Date' },
];

const VIEW_ITEMS: { id: string; title: string }[] = [
  { id: 'list', title: 'List' },
  { id: 'grid', title: 'Grid' },
];

function buildMenu(
  onGroupChange: (groupID: string, selectedIds: string[]) => void,
): StackHeaderConfigToolbarMenuBaseAndroid {
  const groups = [
    {
      groupID: 'fruits',
      usesSingleSelection: false,
      onSelectionChange: (ids: string[]) => onGroupChange('fruits', ids),
    },
    {
      groupID: 'view',
      usesSingleSelection: true,
      onSelectionChange: (ids: string[]) => onGroupChange('view', ids),
    },
  ];

  const fruitItems: StackHeaderConfigToolbarMenuBaseAndroid['children'] =
    FRUIT_ITEMS.map(({ id, title }) => ({
      type: 'menuItem',
      id,
      title,
      groupID: 'fruits',
      defaultToggled: id === 'apple',
    }));

  const viewItems: StackHeaderConfigToolbarMenuBaseAndroid['children'] =
    VIEW_ITEMS.map(({ id, title }) => ({
      type: 'menuItem',
      id,
      title,
      groupID: 'view',
      defaultToggled: id === 'list',
    }));

  const children: StackHeaderConfigToolbarMenuBaseAndroid['children'] = [
    ...fruitItems,
    ...viewItems,
  ];

  return {
    groups,
    children,
  };
}

const HEADER_TITLE = 'Toolbar Menu Batch Commands Test';

function TestStackToolbarMenuBatchCommands() {
  return (
    <StackContainer
      routeConfigs={[
        {
          name: 'Main',
          element: <MainScreen />,
          options: {
            headerConfig: {
              title: HEADER_TITLE,
              android: { toolbarMenu: buildMenu(() => {}) },
            },
          },
        },
      ]}
    />
  );
}

function MainScreen() {
  const [eventLog, setEventLog] = useState<string[]>([]);
  const [eventCount, setEventCount] = useState(0);
  const [appleInToolbar, setAppleInToolbar] = useState(false);
  const [useBundledImage, setUseBundledImage] = useState(true);

  const headerConfigRef = useRef<StackHeaderConfigCommands>(null);
  const { setRouteOptions, routeKey } = useStackNavigationContext();

  const handleGroupChange = useCallback(
    (groupID: string, selectedIds: string[]) => {
      const msg = `${groupID}: ${JSON.stringify(selectedIds)}`;
      setEventCount(prev => prev + 1);
      setEventLog(prev => [msg, ...prev].slice(0, 6));
    },
    [],
  );

  useLayoutEffect(() => {
    setRouteOptions(routeKey, {
      headerConfig: {
        title: HEADER_TITLE,
        android: {
          toolbarMenu: buildMenu(handleGroupChange),
        },
      },
      headerConfigRef,
    });
  }, [setRouteOptions, routeKey, handleGroupChange]);

  // The photo icon used by the image cases. The icon is only visible while
  // Apple is shown in the toolbar (overflow menu items don't render icons).
  //
  // Bundled (default, used by e2e): no network needed. Image icons are always
  // resolved asynchronously on Android, so this still exercises the async path
  // that the queue must serialize.
  //
  // Remote (manual testing): a large image with a random seed each call, so
  // every download is unique and uncached (even across app restarts) and the
  // async load stays visibly slow. Requires network access.
  const nextPhotoIcon = useCallback((): PlatformIconAndroid => {
    if (useBundledImage) {
      return {
        type: 'imageSource',
        imageSource: require('@assets/trees.jpg'),
      };
    } else {
      const seed = Math.floor(Math.random() * 1_000_000_000);
      return {
        type: 'imageSource',
        imageSource: {
          uri: `https://picsum.photos/seed/rns-${seed}/5000`,
        },
      };
    }
  }, [useBundledImage]);

  // A guaranteed-to-fail image. The load never yields a drawable; the queue
  // must still complete the batch (icon cleared) rather than wait forever for a
  // callback that never comes.
  const failingIcon = useCallback(
    (): PlatformIconAndroid => ({
      type: 'imageSource',
      imageSource: { uri: 'https://invalid.invalid/icon.png' },
    }),
    [],
  );

  const resetLog = useCallback(() => {
    setEventLog([]);
    setEventCount(0);
  }, []);

  // Case #1: a multi-element batch fires one coalesced event per affected
  // group (not one per checked item).
  const selectAll = useCallback(() => {
    headerConfigRef.current?.android?.updateToolbarMenuElements(
      FRUIT_IDS.map(id => ({ id, options: { isToggled: true } })),
    );
  }, []);

  const deselectAll = useCallback(() => {
    headerConfigRef.current?.android?.updateToolbarMenuElements(
      FRUIT_IDS.map(id => ({ id, options: { isToggled: false } })),
    );
  }, []);

  // Case #2: one batch touching two groups emits one coalesced event PER
  // affected group, in update order (fruits, then view).
  const batchAcrossGroups = useCallback(() => {
    headerConfigRef.current?.android?.updateToolbarMenuElements([
      { id: 'cherry', options: { isToggled: true } },
      { id: 'grid', options: { isToggled: true } },
    ]);
  }, []);

  // Case #3: a single-object (non-array) argument is normalized to a
  // one-element batch.
  const singleObjectUpdate = useCallback(() => {
    headerConfigRef.current?.android?.updateToolbarMenuElements({
      id: 'banana',
      options: { isToggled: true },
    });
  }, []);

  // showAsAction is updatable via the view command — moves Apple between the
  // toolbar (icon visible) and the overflow menu (checkbox visible) at runtime.
  const toggleAppleShowAsAction = useCallback(() => {
    headerConfigRef.current?.android?.updateToolbarMenuElements({
      id: 'apple',
      options: { showAsAction: appleInToolbar ? 'never' : 'always' },
    });
    setAppleInToolbar(prev => !prev);
  }, [appleInToolbar]);

  // Case #4: a batch mixing an async image load (Apple) with a plain check
  // (cherry) is applied atomically — the icon appears and the single fruits
  // event fires together, only after the image has loaded, never cherry first
  // and Apple later.
  const batchWithImageLoad = useCallback(() => {
    headerConfigRef.current?.android?.updateToolbarMenuElements([
      { id: 'apple', options: { isToggled: true, icon: nextPhotoIcon() } },
      { id: 'cherry', options: { isToggled: true } },
    ]);
  }, [nextPhotoIcon]);

  // Case #5: two back-to-back commands on Apple. The first loads an image
  // asynchronously alongside isToggled: true; the second unchecks Apple
  // synchronously. With the queue they are serialized, so the LAST event
  // reflects the SECOND command (Apple absent). Without it, the first command
  // would resolve after the second and wrongly re-check Apple.
  const runOrderingRace = useCallback(() => {
    const android = headerConfigRef.current?.android;
    android?.updateToolbarMenuElements([
      { id: 'apple', options: { isToggled: true, icon: nextPhotoIcon() } },
    ]);
    android?.updateToolbarMenuElements([
      { id: 'apple', options: { isToggled: false } },
    ]);
  }, [nextPhotoIcon]);

  // Case #6: a batch whose image fails to load. The failed load resolves to "no
  // icon" (Apple's icon is cleared) and the batch still completes, so the
  // following batch (checking Banana) is applied and emits its event.
  const runFailingImageRepro = useCallback(() => {
    const android = headerConfigRef.current?.android;
    android?.updateToolbarMenuElements([
      { id: 'apple', options: { isToggled: true, icon: failingIcon() } },
    ]);
    android?.updateToolbarMenuElements([
      { id: 'banana', options: { isToggled: true } },
    ]);
  }, [failingIcon]);

  // Case #7: the same id appears twice in one batch, applied in order. The first
  // update checks Apple with a failing icon and the second sets a real photo (no
  // check), so Apple ends up checked (the first update's check is kept) and shows
  // the photo (the last icon wins over the failed one). A following batch then
  // checks Cherry.
  const runDuplicateIdRepro = useCallback(() => {
    const android = headerConfigRef.current?.android;
    android?.updateToolbarMenuElements([
      { id: 'apple', options: { isToggled: true, icon: failingIcon() } },
      { id: 'apple', options: { icon: nextPhotoIcon() } },
    ]);
    android?.updateToolbarMenuElements([
      { id: 'cherry', options: { isToggled: true } },
    ]);
  }, [failingIcon, nextPhotoIcon]);

  return (
    <ScrollViewMarker style={styles.scrollViewMarker}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        testID="toolbar-menu-batch-commands-scrollview">
        <Text style={styles.heading}>Batch Commands</Text>
        <SettingsSwitch
          label="Bundled image"
          value={useBundledImage}
          onValueChange={setUseBundledImage}
          style={styles.switch}
          testID="bundled-image-switch"
        />
        <View style={styles.buttons}>
          <Button
            title="Select All (1 event)"
            onPress={selectAll}
            testID="select-all-button"
          />
          <Button
            title="Deselect All (1 event)"
            onPress={deselectAll}
            testID="deselect-all-button"
          />
          <Button
            title="Batch across groups (2 events)"
            onPress={batchAcrossGroups}
            testID="batch-across-groups-button"
          />
          <Button
            title="Single object update (1 event)"
            onPress={singleObjectUpdate}
            testID="single-object-update-button"
          />
          <Button
            title={
              appleInToolbar
                ? 'Move Apple to overflow'
                : 'Move Apple to toolbar'
            }
            onPress={toggleAppleShowAsAction}
            testID="toggle-apple-button"
          />
          <Button
            title="Batch: image + check (atomic)"
            onPress={batchWithImageLoad}
            testID="batch-image-check-button"
          />
          <Button
            title="Ordering race (last: Apple absent)"
            onPress={runOrderingRace}
            testID="ordering-race-button"
          />
          <Button
            title="Failing image + follow-up"
            onPress={runFailingImageRepro}
            testID="failing-image-button"
          />
          <Button
            title="Duplicate id: merge + last icon"
            onPress={runDuplicateIdRepro}
            testID="duplicate-id-button"
          />
          <Button
            title="Reset log (menu state kept)"
            onPress={resetLog}
            testID="reset-log-button"
          />
        </View>

        <Text style={styles.hint}>
          Move Apple to the toolbar to see its loaded icon (overflow items
          don&apos;t render icons); its checkbox is only visible in the overflow
          menu. Icon &amp; showAsAction changes emit no events. Menu checked
          state persists across taps — Reset log clears only the counter and
          log. Turn off &quot;Bundled image&quot; to load the photo from the web
          instead (slow, uncached; needs network).
        </Text>

        <Text testID="events-count-text" style={styles.heading}>
          Events received: {eventCount}
        </Text>
        <Text style={styles.subheading}>Newest first</Text>
        {eventLog.length === 0 ? (
          <Text style={styles.result}>—</Text>
        ) : (
          eventLog.map((entry, i) => (
            <Text
              key={`${i}-${entry}`}
              testID={`event-log-entry-${i}`}
              style={styles.result}>
              {i === 0 ? '▶ ' : '  '}
              {entry}
            </Text>
          ))
        )}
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
  subheading: {
    fontSize: 13,
    color: Colors.primary,
  },
  hint: {
    fontSize: 13,
    color: Colors.primary,
    marginTop: 8,
  },
  switch: {
    marginHorizontal: 0,
  },
  buttons: {
    gap: 8,
  },
  result: {
    fontSize: 15,
    paddingHorizontal: 10,
  },
});

export default createScenario(
  TestStackToolbarMenuBatchCommands,
  scenarioDescription,
);
