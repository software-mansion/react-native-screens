import * as React from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { Screen, ScreenStack, ScreenStackHeaderConfig } from '../../../../src';

// The second screen is preloaded with `stackAnimation="none"` and gets the
// default animation in the same update that activates it. The push must use
// the default animation: the incoming screen slides over the first one, and
// the first screen is not visible behind the second one when it settles.
export default function App() {
  const [pushed, setPushed] = React.useState(false);
  const [attempt, setAttempt] = React.useState(0);

  return (
    <ScreenStack style={styles.container}>
      <Screen activityState={2} isNativeStack style={styles.screen}>
        <ScreenStackHeaderConfig title="First" />
        <View style={styles.content}>
          {Array.from({ length: 8 }, (_, index) => (
            <Text key={index} style={styles.row}>
              Row {index + 1}
            </Text>
          ))}
          <Button
            title="Push preloaded screen"
            onPress={() => setPushed(true)}
          />
        </View>
      </Screen>
      <Screen
        key={attempt}
        activityState={pushed ? 2 : 0}
        stackAnimation={pushed ? 'default' : 'none'}
        isNativeStack
        style={styles.screen}
        onDismissed={() => {
          // A screen's activity state cannot go back to 0, so preload a new one.
          setPushed(false);
          setAttempt(value => value + 1);
        }}>
        <ScreenStackHeaderConfig title="Second" />
        <View style={styles.content}>
          <Text style={styles.body}>Second screen</Text>
        </View>
      </Screen>
    </ScreenStack>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  screen: { backgroundColor: 'transparent' },
  content: { flex: 1, paddingTop: 120, paddingHorizontal: 16, gap: 12 },
  row: { fontSize: 17, backgroundColor: 'white', padding: 12 },
  body: { fontSize: 17, backgroundColor: '#c7e8d4', padding: 16 },
});
