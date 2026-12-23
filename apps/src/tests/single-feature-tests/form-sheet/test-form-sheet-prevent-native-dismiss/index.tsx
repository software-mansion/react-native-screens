import React, { useState } from 'react';
import {
  Alert,
  Button,
  Platform,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { FormSheet } from 'react-native-screens';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';
import { SettingsPicker } from '@apps/shared/SettingsPicker';
import { scenarioDescription } from './scenario-description';

type DetentsKey = '[0.5, 1.0]' | '[1.0]' | 'fitToContents';

const DETENTS: Record<DetentsKey, number[] | 'fitToContents'> = {
  '[0.5, 1.0]': [0.5, 1.0],
  '[1.0]': [1.0],
  fitToContents: 'fitToContents',
};

function TestFormSheetPreventNativeDismiss() {
  const [isOpen, setIsOpen] = useState(false);
  const [preventDismiss, setPreventDismiss] = useState(true);
  const [detentsKey, setDetentsKey] = useState<DetentsKey>('[0.5, 1.0]');
  const [preventedCount, setPreventedCount] = useState(0);

  const handleDismissPrevented = () => {
    setPreventedCount(count => count + 1);
    Alert.alert(
      'Dismissal Prevented',
      'Native dismissal is currently disabled. Please use the button to close the sheet.',
      [{ text: 'OK', style: 'cancel' }],
    );
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>PreventNativeDismiss Test</Text>

      <View style={styles.controls}>
        <Text style={styles.statusText}>
          Prevent Native Dismiss: {preventDismiss ? 'ON' : 'OFF'}
        </Text>
        <Switch
          value={preventDismiss}
          onValueChange={setPreventDismiss}
          trackColor={{ true: Colors.GreenLight100, false: Colors.RedLight100 }}
        />
      </View>

      <View style={styles.spacing} />

      <SettingsPicker<DetentsKey>
        label="detents"
        value={detentsKey}
        onValueChange={setDetentsKey}
        items={Object.keys(DETENTS) as DetentsKey[]}
      />

      <View style={styles.spacing} />

      <Button
        title="Open FormSheet"
        color={Colors.primary}
        onPress={() => {
          setPreventedCount(0);
          setIsOpen(true);
        }}
      />

      <FormSheet
        isOpen={isOpen}
        onNativeDismiss={() => setIsOpen(false)}
        onNativeDismissPrevented={handleDismissPrevented}
        detents={DETENTS[detentsKey]}
        preventsNativeDismiss={preventDismiss}>
        <View
          style={[
            styles.sheetContainer,
            detentsKey === 'fitToContents' && styles.fitToContents,
          ]}>
          <Text style={styles.sheetTitle}>FormSheet Content</Text>
          <Text style={styles.statusText}>
            Dismissals prevented: {preventedCount}
          </Text>
          <Text style={styles.instruction}>
            {preventDismiss
              ? 'Try swiping down or tapping the backdrop to dismiss. It should show an Alert.'
              : 'Swipe down or tap the backdrop to dismiss. It should close without showing an Alert.'}
          </Text>

          <View style={styles.spacing} />

          <Button
            title="Dismiss from JS"
            color={Colors.primary}
            onPress={() => setIsOpen(false)}
          />
        </View>
      </FormSheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.offBackground,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    color: Colors.text,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.cardBackground,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
  },
  statusText: {
    fontSize: 16,
    marginRight: 12,
    color: Colors.text,
  },
  sheetContainer: {
    flex: 1,
    justifyContent: Platform.OS === 'ios' ? 'center' : 'flex-start',
    backgroundColor: Colors.background,
    padding: 24,
    alignItems: 'center',
  },
  fitToContents: {
    flex: 0,
  },
  sheetTitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 16,
    color: Colors.text,
  },
  instruction: {
    fontSize: 16,
    textAlign: 'center',
    color: Colors.NavyLight60,
    paddingHorizontal: 20,
  },
  spacing: {
    height: 32,
  },
});

export default createScenario(
  TestFormSheetPreventNativeDismiss,
  scenarioDescription,
);
