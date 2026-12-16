import React, { useState } from 'react';
import {
  Button,
  StyleSheet,
  Text,
  View,
  type LayoutRectangle,
} from 'react-native';
import { FormSheet, type FormSheetDetents } from 'react-native-screens';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

type DetentsName = 'half' | 'large' | 'half and large' | 'fitToContents';

const DETENTS: Record<DetentsName, FormSheetDetents> = {
  half: [0.5],
  large: [1.0],
  'half and large': [0.5, 1.0],
  fitToContents: 'fitToContents',
};

const DETENTS_NAMES = Object.keys(DETENTS) as DetentsName[];

function SheetContent({
  fitsContents,
  onClose,
}: {
  fitsContents: boolean;
  onClose: () => void;
}) {
  const [safeAreaView, setSafeAreaView] = useState<LayoutRectangle>();
  const [content, setContent] = useState<LayoutRectangle>();

  const applied =
    safeAreaView && content
      ? {
          top: Math.round(content.y),
          bottom: Math.round(safeAreaView.height - content.y - content.height),
          left: Math.round(content.x),
          right: Math.round(safeAreaView.width - content.x - content.width),
        }
      : undefined;

  return (
    <SafeAreaView
      edges={{
        top: 'additive',
        bottom: 'additive',
        start: 'additive',
        end: 'additive',
      }}
      style={[styles.safeAreaView, !fitsContents && styles.fill]}
      onLayout={e => setSafeAreaView(e.nativeEvent.layout)}>
      <View
        style={[
          styles.content,
          fitsContents ? styles.fixedHeight : styles.fill,
        ]}
        onLayout={e => setContent(e.nativeEvent.layout)}>
        <View style={styles.group}>
          <Text style={styles.readout}>
            {applied
              ? `applied: top ${applied.top} bottom ${applied.bottom}`
              : '…'}
          </Text>
          <Text style={styles.readout}>
            {applied
              ? `applied: left ${applied.left} right ${applied.right}`
              : '…'}
          </Text>
          <Button title="Close the sheet" onPress={onClose} />
        </View>
        <Text style={styles.readout}>content bottom</Text>
      </View>
    </SafeAreaView>
  );
}

function TestSavFormSheetSavAtDetents() {
  const [detents, setDetents] = useState<DetentsName>('half');
  const [isOpen, setIsOpen] = useState(false);

  return (
    <View style={styles.container}>
      <SettingsPicker<DetentsName>
        label="detents"
        value={detents}
        onValueChange={setDetents}
        items={DETENTS_NAMES}
        closeOnSelect
      />
      <Button title="Open the sheet" onPress={() => setIsOpen(true)} />
      <FormSheet
        isOpen={isOpen}
        detents={DETENTS[detents]}
        onNativeDismiss={() => setIsOpen(false)}>
        <SheetContent
          fitsContents={detents === 'fitToContents'}
          onClose={() => setIsOpen(false)}
        />
      </FormSheet>
    </View>
  );
}

export default createScenario(
  TestSavFormSheetSavAtDetents,
  scenarioDescription,
);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 16,
    gap: 16,
    backgroundColor: 'white',
  },
  fill: {
    flex: 1,
  },
  fixedHeight: {
    height: 240,
  },
  safeAreaView: {
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    padding: 8,
    justifyContent: 'space-between',
    backgroundColor: 'white',
  },
  group: {
    gap: 8,
  },
  readout: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
