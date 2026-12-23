import React from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Split, SplitHostCommands } from 'react-native-screens';
import { Button, StyleSheet, Text, View } from 'react-native';

function TestSplitCommandShowColumn() {
  const hostRef = React.useRef<SplitHostCommands>(null);

  return (
    <Split.Host ref={hostRef}>
      <Split.Column>
        <ColumnContent columnTitle="Primary column" hostRef={hostRef} />
      </Split.Column>
      <Split.Column>
        <ColumnContent columnTitle="Supplementary column" hostRef={hostRef} />
      </Split.Column>
      <Split.Column>
        <ColumnContent columnTitle="Secondary column" hostRef={hostRef} />
      </Split.Column>
    </Split.Host>
  );
}

function ColumnContent(props: {
  columnTitle: string;
  hostRef: React.RefObject<SplitHostCommands | null>;
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.columnTitle}>{props.columnTitle}</Text>
      <Button
        title="Show primary"
        onPress={() => props.hostRef.current?.ios?.show('primary')}
      />
      <Button
        title="Show secondary"
        onPress={() => props.hostRef.current?.ios?.show('secondary')}
      />
      <Button
        title="Show supplementary"
        onPress={() => props.hostRef.current?.ios?.show('supplementary')}
      />
      <Button
        title="Hide primary"
        onPress={() => props.hostRef.current?.ios?.hide('primary')}
      />
      <Button
        title="Hide supplementary"
        onPress={() => props.hostRef.current?.ios?.hide('supplementary')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  columnTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});

export default createScenario(TestSplitCommandShowColumn, scenarioDescription);
