import React, { useEffect, useState } from 'react';
import {
  I18nManager,
  PlatformColor,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Split } from 'react-native-screens';
import type { SplitDirection } from 'react-native-screens';
import { SafeAreaView } from 'react-native-screens/experimental';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import { createScenario } from '@apps/tests/shared/helpers';
import { scenarioDescription } from './scenario-description';

function ConfigColumn({
  hostDirection,
  setHostDirection,
  hasSupplementaryColumn,
  setHasSupplementaryColumn,
}: {
  hostDirection: SplitDirection;
  setHostDirection: (value: SplitDirection) => void;
  hasSupplementaryColumn: boolean;
  setHasSupplementaryColumn: (value: boolean) => void;
}) {
  const [reactForceRtl, setReactForceRtl] = useState(false);
  const [reactAllowRtl, setReactAllowRtl] = useState(true);

  useEffect(() => {
    I18nManager.forceRTL(reactForceRtl);
  }, [reactForceRtl]);

  useEffect(() => {
    I18nManager.allowRTL(reactAllowRtl);
  }, [reactAllowRtl]);

  return (
    <View style={styles.wrappingView}>
      <SafeAreaView style={styles.container} edges={{ start: true, end: true }}>
        <ScrollView
          style={styles.container}
          contentContainerStyle={styles.content}
          contentInsetAdjustmentBehavior="automatic">
          <View style={styles.section}>
            <Text style={styles.heading}>Primary column</Text>
            <Text style={styles.text}>
              There are 3 sources of layout direction: system, React Native and
              our property on SplitHost.
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>React Native's isRTL</Text>
            <Text style={styles.rtlInfo} testID="is-rtl-information">
              {'I18nManager.isRTL == ' + (I18nManager.isRTL ? 'true' : 'false')}
            </Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>React Native's forceRTL</Text>
            <Text style={styles.text}>
              Initial value might be incorrect. Remember to restart the app
              after the change!
            </Text>
            <SettingsSwitch
              label={'forceRTL'}
              value={reactForceRtl}
              onValueChange={setReactForceRtl}
              testID="react-force-rtl-switch"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>React Native's allowRTL</Text>
            <Text style={styles.text}>
              Initial value might be incorrect. Remember to restart the app
              after the change!
            </Text>
            <SettingsSwitch
              label={'allowRTL'}
              value={reactAllowRtl}
              onValueChange={setReactAllowRtl}
              testID="react-allow-rtl-switch"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>SplitHost layout direction</Text>
            <Text style={styles.text}>
              Starts from I18nManager.isRTL. With "inherit" the layout direction
              comes from the native trait system, which React Native does not
              affect, so it follows the app or device language.
            </Text>
            <SettingsPicker<SplitDirection>
              label={'direction'}
              value={hostDirection}
              onValueChange={setHostDirection}
              items={['inherit', 'ltr', 'rtl']}
              testID="split-direction-picker"
            />
          </View>

          <View style={styles.section}>
            <Text style={styles.heading}>Columns</Text>
            <SettingsSwitch
              label={'supplementary column'}
              value={hasSupplementaryColumn}
              onValueChange={setHasSupplementaryColumn}
              testID="split-supplementary-column-switch"
            />
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

function LabelColumn({ title, testID }: { title: string; testID: string }) {
  return (
    <SafeAreaView
      style={styles.containerCenter}
      edges={{ top: true, bottom: true, start: true, end: true }}>
      <Text style={styles.heading} testID={testID}>
        {title}
      </Text>
    </SafeAreaView>
  );
}

function TestSplitDirection() {
  const [hostDirection, setHostDirection] = useState<SplitDirection>(
    I18nManager.isRTL ? 'rtl' : 'ltr',
  );
  const [hasSupplementaryColumn, setHasSupplementaryColumn] = useState(false);

  return (
    <Split.Host
      direction={hostDirection}
      preferredSplitBehavior="tile"
      preferredDisplayMode={
        hasSupplementaryColumn ? 'twoBesideSecondary' : 'oneBesideSecondary'
      }>
      <Split.Column>
        <ConfigColumn
          hostDirection={hostDirection}
          setHostDirection={setHostDirection}
          hasSupplementaryColumn={hasSupplementaryColumn}
          setHasSupplementaryColumn={setHasSupplementaryColumn}
        />
      </Split.Column>
      {hasSupplementaryColumn && (
        <Split.Column>
          <LabelColumn
            title="Supplementary column"
            testID="supplementary-column"
          />
        </Split.Column>
      )}
      <Split.Column>
        <LabelColumn title="Secondary column" testID="secondary-column" />
      </Split.Column>
    </Split.Host>
  );
}

const styles = StyleSheet.create({
  wrappingView: {
    flex: 1,
    backgroundColor: PlatformColor('systemBackgroundColor'),
  },
  container: {
    flex: 1,
  },
  containerCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  content: {
    padding: 20,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 5,
  },
  section: {
    marginBottom: 10,
  },
  text: {
    color: 'gray',
    marginBottom: 5,
  },
  rtlInfo: {
    fontWeight: 'bold',
    marginVertical: 5,
  },
});

export default createScenario(TestSplitDirection, scenarioDescription);
