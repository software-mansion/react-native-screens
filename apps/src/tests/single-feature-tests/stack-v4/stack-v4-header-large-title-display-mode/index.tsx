import React, { useState } from 'react';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import {
  ScreenStack,
  ScreenStackItem,
  type HeaderBarButtonItem,
  type HeaderLargeTitleDisplayMode,
} from 'react-native-screens';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { createScenario } from '@apps/tests/shared/helpers';
import { scenarioDescription } from './scenario-description';

const DISPLAY_MODES: HeaderLargeTitleDisplayMode[] = ['always', 'inline'];

const LEFT_ITEMS: HeaderBarButtonItem[] = [
  { type: 'button', title: 'Left', onPress: () => {} },
];
const RIGHT_ITEMS: HeaderBarButtonItem[] = [
  { type: 'button', title: 'Edit', onPress: () => {} },
];

function TestStackV4HeaderLargeTitleDisplayMode() {
  const [largeTitle, setLargeTitle] = useState(true);
  const [displayMode, setDisplayMode] =
    useState<HeaderLargeTitleDisplayMode>('always');
  const [leftItem, setLeftItem] = useState(false);
  const [showDetails, setShowDetails] = useState(false);

  const controls = (
    <>
      <SettingsSwitch
        label="largeTitle"
        value={largeTitle}
        onValueChange={setLargeTitle}
      />
      <SettingsPicker<HeaderLargeTitleDisplayMode>
        label="largeTitleDisplayMode"
        value={displayMode}
        onValueChange={setDisplayMode}
        items={DISPLAY_MODES}
      />
    </>
  );

  const rows = Array.from({ length: 40 }, (_, index) => (
    <Text key={index} style={styles.row}>
      Row {index + 1}
    </Text>
  ));

  return (
    <ScreenStack style={styles.container}>
      <ScreenStackItem
        screenId="large-title-display-mode-home"
        style={[StyleSheet.absoluteFill, styles.container]}
        headerConfig={{
          title: 'Library',
          largeTitle,
          largeTitleDisplayMode: displayMode,
          translucent: true,
          backgroundColor: 'transparent',
          headerLeftBarButtonItems: leftItem ? LEFT_ITEMS : undefined,
          headerRightBarButtonItems: RIGHT_ITEMS,
        }}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic">
          {controls}
          <SettingsSwitch
            label="Left item"
            value={leftItem}
            onValueChange={setLeftItem}
          />
          <Button title="Push details" onPress={() => setShowDetails(true)} />
          {rows}
        </ScrollView>
      </ScreenStackItem>
      {showDetails && (
        <ScreenStackItem
          screenId="large-title-display-mode-details"
          style={[StyleSheet.absoluteFill, styles.container]}
          nativeBackButtonDismissalEnabled
          onDismissed={() => setShowDetails(false)}
          headerConfig={{
            title: 'Details',
            largeTitle,
            largeTitleDisplayMode: displayMode,
            translucent: true,
            backgroundColor: 'transparent',
            headerRightBarButtonItems: RIGHT_ITEMS,
          }}>
          <ScrollView
            style={styles.container}
            contentContainerStyle={styles.content}
            contentInsetAdjustmentBehavior="automatic">
            {controls}
            {rows}
          </ScrollView>
        </ScreenStackItem>
      )}
    </ScreenStack>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 16,
    gap: 12,
  },
  row: {
    paddingVertical: 12,
  },
});

export default createScenario(
  TestStackV4HeaderLargeTitleDisplayMode,
  scenarioDescription,
);
