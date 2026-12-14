import React, { useState } from 'react';
import { StyleSheet, Text, View, type LayoutRectangle } from 'react-native';
import { Split } from 'react-native-screens';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { StackContainer } from '@apps/shared/containers/stack';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

const NEAREST = 'nearest';
const PRIMARY_COLUMN_ID = 'primary-column';
const SECONDARY_COLUMN_ID = 'secondary-column';

function ColumnContent({ name, columnId }: { name: string; columnId: string }) {
  const [provider, setProvider] = useState(NEAREST);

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
      providerId={provider === NEAREST ? undefined : provider}
      edges={{
        top: 'additive',
        bottom: 'additive',
        start: 'additive',
        end: 'additive',
      }}
      style={styles.safeAreaView}
      onLayout={e => setSafeAreaView(e.nativeEvent.layout)}>
      <View
        style={styles.content}
        onLayout={e => setContent(e.nativeEvent.layout)}>
        <Text style={styles.readout}>{name} top</Text>
        <View style={styles.group}>
          <Text style={styles.readout}>
            {applied
              ? `${name}: top ${applied.top} bottom ${applied.bottom}`
              : '…'}
          </Text>
          <Text style={styles.readout}>
            {applied
              ? `${name}: left ${applied.left} right ${applied.right}`
              : '…'}
          </Text>
          <SettingsPicker
            label={`Provider of ${name}`}
            value={provider}
            onValueChange={setProvider}
            items={[NEAREST, columnId]}
            closeOnSelect
          />
        </View>
        <Text style={styles.readout}>{name} bottom</Text>
      </View>
    </SafeAreaView>
  );
}

function TestSavSplitSavInColumns() {
  return (
    <Split.Host preferredDisplayMode="twoBesideSecondary">
      <Split.Column safeAreaProviderId={PRIMARY_COLUMN_ID}>
        <ColumnContent name="primary" columnId={PRIMARY_COLUMN_ID} />
      </Split.Column>
      <Split.Column safeAreaProviderId={SECONDARY_COLUMN_ID}>
        <StackContainer
          routeConfigs={[
            {
              name: 'Secondary',
              element: (
                <ColumnContent
                  name="secondary"
                  columnId={SECONDARY_COLUMN_ID}
                />
              ),
              options: { headerConfig: { title: 'Secondary' } },
            },
          ]}
        />
      </Split.Column>
    </Split.Host>
  );
}

export default createScenario(TestSavSplitSavInColumns, scenarioDescription);

const styles = StyleSheet.create({
  safeAreaView: {
    flex: 1,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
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
