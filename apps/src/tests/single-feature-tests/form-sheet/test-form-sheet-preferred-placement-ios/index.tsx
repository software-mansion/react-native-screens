import React, { useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  FormSheet,
  Modal,
  PageSheet,
  type SheetPreferredPlacementIOS,
} from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';

const PLACEMENTS: SheetPreferredPlacementIOS[] = [
  'automatic',
  'leading',
  'center',
  'trailing',
];

function PlacementButtons({
  placement,
  onChange,
  testIDPrefix,
}: {
  placement: SheetPreferredPlacementIOS;
  onChange: (value: SheetPreferredPlacementIOS) => void;
  testIDPrefix: string;
}) {
  return (
    <View style={styles.row}>
      {PLACEMENTS.map(value => (
        <Button
          key={value}
          title={value === placement ? `[${value}]` : value}
          color={Colors.primary}
          onPress={() => onChange(value)}
          testID={`${testIDPrefix}-${value}`}
        />
      ))}
    </View>
  );
}

function SheetContent({
  label,
  placement,
  onPlacementChange,
  onDismiss,
}: {
  label: string;
  placement: SheetPreferredPlacementIOS;
  onPlacementChange: (value: SheetPreferredPlacementIOS) => void;
  onDismiss: () => void;
}) {
  return (
    <View style={styles.sheetContent}>
      <Text style={styles.title} testID="sheet-placement">
        {label}: {placement}
      </Text>
      <PlacementButtons
        placement={placement}
        onChange={onPlacementChange}
        testIDPrefix="sheet-placement"
      />
      <Button
        title="Dismiss"
        color={Colors.primary}
        onPress={onDismiss}
        testID="dismiss-button"
      />
    </View>
  );
}

function TestFormSheetPreferredPlacement() {
  const [placement, setPlacement] =
    useState<SheetPreferredPlacementIOS>('automatic');
  const [openSheet, setOpenSheet] = useState<'form' | 'page' | 'modal' | null>(
    null,
  );
  const close = () => setOpenSheet(null);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Placement: {placement}</Text>
      <PlacementButtons
        placement={placement}
        onChange={setPlacement}
        testIDPrefix="placement"
      />
      <Button
        title="Open FormSheet"
        color={Colors.primary}
        onPress={() => setOpenSheet('form')}
        testID="open-formsheet-button"
      />
      <Button
        title="Open PageSheet"
        color={Colors.primary}
        onPress={() => setOpenSheet('page')}
        testID="open-pagesheet-button"
      />
      <Button
        title="Open Modal"
        color={Colors.primary}
        onPress={() => setOpenSheet('modal')}
        testID="open-modal-button"
      />
      <FormSheet
        isOpen={openSheet === 'form'}
        onNativeDismiss={close}
        ios={{
          preferredPlacement: placement,
          prefersEdgeAttachedInCompactHeight: true,
          widthFollowsPreferredContentSizeWhenEdgeAttached: true,
          preferredContentSize: { width: 320, height: 300 },
        }}>
        <SheetContent
          label="FormSheet"
          placement={placement}
          onPlacementChange={setPlacement}
          onDismiss={close}
        />
      </FormSheet>
      <PageSheet
        isOpen={openSheet === 'page'}
        onNativeDismiss={close}
        ios={{ preferredPlacement: placement }}>
        <SheetContent
          label="PageSheet"
          placement={placement}
          onPlacementChange={setPlacement}
          onDismiss={close}
        />
      </PageSheet>
      <Modal
        isOpen={openSheet === 'modal'}
        onNativeDismiss={close}
        ios={{ preferredPlacement: placement }}>
        <SheetContent
          label="Modal"
          placement={placement}
          onPlacementChange={setPlacement}
          onDismiss={close}
        />
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.offBackground,
    padding: 24,
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: Colors.text,
  },
  sheetContent: {
    flex: 1,
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.background,
    padding: 24,
  },
});

export default createScenario(
  TestFormSheetPreferredPlacement,
  scenarioDescription,
);
