import React, { useEffect, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  ScreenStack,
  ScreenStackItem,
  type ScreenPopTypes,
} from 'react-native-screens';
import { createScenario } from '@apps/tests/shared/helpers';
import { SettingsPicker } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { scenarioDescription } from './scenario-description';

const POP_ANIMATIONS: ScreenPopTypes[] = ['pop', 'push'];
const ROUTES = ['home', 'form', 'first step', 'second step'] as const;

function TestStackV4PopAnimation() {
  const [popAnimation, setPopAnimation] = useState<ScreenPopTypes>('push');
  const [depth, setDepth] = useState(1);
  const [results, setResults] = useState(0);

  const returnResult = () => {
    setResults(count => count + 1);
    setDepth(2);
  };

  return (
    <ScreenStack style={styles.container}>
      {ROUTES.slice(0, depth).map((route, index) => (
        <ScreenStackItem
          key={route}
          screenId={route}
          style={StyleSheet.absoluteFill}
          popAnimation={route === 'form' ? popAnimation : 'pop'}
          headerConfig={{ title: route }}
          onDismissed={() => setDepth(index)}>
          <View style={[styles.screen, index > 1 && styles.step]}>
            {route === 'home' && (
              <>
                <SettingsPicker<ScreenPopTypes>
                  label="popAnimation"
                  value={popAnimation}
                  onValueChange={setPopAnimation}
                  items={POP_ANIMATIONS}
                />
                <Button title="Open form" onPress={() => setDepth(2)} />
              </>
            )}
            {route === 'form' && (
              <Form results={results} onOpenStep={() => setDepth(3)} />
            )}
            {route === 'first step' && (
              <Button title="Open second step" onPress={() => setDepth(4)} />
            )}
            {index > 1 && (
              <Button title="Return result" onPress={returnResult} />
            )}
          </View>
        </ScreenStackItem>
      ))}
    </ScreenStack>
  );
}

let formMounts = 0;

function Form({
  results,
  onOpenStep,
}: {
  results: number;
  onOpenStep: () => void;
}) {
  const [taps, setTaps] = useState(0);
  const [mounts, setMounts] = useState(0);

  useEffect(() => {
    formMounts += 1;
    setMounts(formMounts);
  }, []);

  return (
    <>
      <Text style={styles.text}>Form mounts: {mounts}</Text>
      <Text style={styles.text}>Taps: {taps}</Text>
      <Text style={styles.text}>Results: {results}</Text>
      <Button title="Tap" onPress={() => setTaps(count => count + 1)} />
      <Button title="Open first step" onPress={onOpenStep} />
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screen: {
    flex: 1,
    justifyContent: 'center',
    gap: 16,
    padding: 16,
    backgroundColor: Colors.background,
  },
  step: {
    backgroundColor: Colors.NavyLight20,
  },
  text: {
    fontSize: 18,
    textAlign: 'center',
    color: Colors.text,
  },
});

export default createScenario(TestStackV4PopAnimation, scenarioDescription);
