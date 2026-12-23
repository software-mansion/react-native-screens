import React, { useState } from 'react';
import { Button, StyleSheet, Switch, Text, View } from 'react-native';
import { FormSheet, SheetSourceView } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';

const TOP_LEFT_ID = 'source-view-top-left';
const BOTTOM_RIGHT_ID = 'source-view-bottom-right';
const IN_SHEET_ID = 'source-view-in-sheet';

const ANCHOR_LABELS: Record<string, string> = {
  [TOP_LEFT_ID]: 'Top left',
  [BOTTOM_RIGHT_ID]: 'Bottom right',
};

function AnchorControls({
  setAnchor,
}: {
  setAnchor: (anchor: string | undefined) => void;
}) {
  return (
    <>
      <Button
        title="Anchor to top left"
        color={Colors.primary}
        onPress={() => setAnchor(TOP_LEFT_ID)}
      />
      <Button
        title="Anchor to bottom right"
        color={Colors.primary}
        onPress={() => setAnchor(BOTTOM_RIGHT_ID)}
      />
      <Button
        title="Clear anchor"
        color={Colors.primary}
        onPress={() => setAnchor(undefined)}
      />
    </>
  );
}

function TestFormSheetSourceView() {
  const [isOpen, setIsOpen] = useState(false);
  const [anchor, setAnchor] = useState<string | undefined>(undefined);
  const [isBottomRightMounted, setIsBottomRightMounted] = useState(true);
  const [isSecondOpen, setIsSecondOpen] = useState(false);
  const [secondAnchor, setSecondAnchor] = useState<string | undefined>(
    undefined,
  );

  const anchorReadout = (
    <Text style={styles.readout}>
      Anchor: {anchor ? ANCHOR_LABELS[anchor] : 'none'}
    </Text>
  );

  const bottomRightSwitch = (
    <View style={styles.row}>
      <Text style={styles.readout}>Show bottom right</Text>
      <Switch
        value={isBottomRightMounted}
        onValueChange={setIsBottomRightMounted}
      />
    </View>
  );

  return (
    <View style={styles.container}>
      <SheetSourceView id={TOP_LEFT_ID} style={styles.topLeft}>
        <Text style={[styles.box, styles.boxLabel]}>Top left</Text>
      </SheetSourceView>
      {isBottomRightMounted && (
        <SheetSourceView id={BOTTOM_RIGHT_ID} style={styles.bottomRight}>
          <Text style={[styles.box, styles.boxLabel]}>Bottom right</Text>
        </SheetSourceView>
      )}

      <View style={styles.controls}>
        {anchorReadout}
        <AnchorControls setAnchor={setAnchor} />
        {bottomRightSwitch}
        <Button
          title="Open FormSheet"
          color={Colors.primary}
          onPress={() => setIsOpen(true)}
        />
      </View>

      <FormSheet
        isOpen={isOpen}
        onNativeDismiss={() => setIsOpen(false)}
        ios={{
          sourceViewId: anchor,
          preferredContentSize: SHEET_SIZE,
        }}>
        <View style={styles.sheetContent}>
          {anchorReadout}
          <AnchorControls setAnchor={setAnchor} />
          {bottomRightSwitch}
          <SheetSourceView id={IN_SHEET_ID}>
            <Text style={[styles.smallBox, styles.boxLabel]}>In sheet</Text>
          </SheetSourceView>
          <Button
            title="Open second FormSheet"
            color={Colors.primary}
            onPress={() => setIsSecondOpen(true)}
          />
          <Button
            title="Dismiss"
            color={Colors.primary}
            onPress={() => setIsOpen(false)}
          />

          <FormSheet
            isOpen={isSecondOpen}
            onNativeDismiss={() => setIsSecondOpen(false)}
            ios={{
              sourceViewId: secondAnchor,
              preferredContentSize: SECOND_SHEET_SIZE,
            }}>
            <View style={styles.sheetContent}>
              <Button
                title="Anchor second to In sheet"
                color={Colors.primary}
                onPress={() => setSecondAnchor(IN_SHEET_ID)}
              />
              <Button
                title="Move first to bottom right"
                color={Colors.primary}
                onPress={() => setAnchor(BOTTOM_RIGHT_ID)}
              />
              <Button
                title="Dismiss second"
                color={Colors.primary}
                onPress={() => setIsSecondOpen(false)}
              />
            </View>
          </FormSheet>
        </View>
      </FormSheet>
    </View>
  );
}

const BOX_SIZE = 120;
// Smaller than the default panel, so the sheet can move towards a box on both axes.
const SHEET_SIZE = { width: 320, height: 440 };
const SECOND_SHEET_SIZE = { width: 280, height: 220 };

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: Colors.offBackground,
  },
  box: {
    width: BOX_SIZE,
    height: BOX_SIZE,
    lineHeight: BOX_SIZE,
    textAlign: 'center',
    borderWidth: 2,
    borderColor: Colors.primary,
    backgroundColor: Colors.background,
  },
  smallBox: {
    paddingHorizontal: 12,
    paddingVertical: 16,
    borderWidth: 2,
    borderColor: Colors.primary,
  },
  topLeft: {
    position: 'absolute',
    top: 80,
    left: 24,
  },
  bottomRight: {
    position: 'absolute',
    bottom: 40,
    right: 24,
  },
  boxLabel: {
    color: Colors.text,
    fontWeight: '600',
  },
  controls: {
    alignItems: 'center',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  readout: {
    fontSize: 16,
    color: Colors.text,
  },
  sheetContent: {
    flex: 1,
    backgroundColor: Colors.background,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
});

export default createScenario(TestFormSheetSourceView, scenarioDescription);
