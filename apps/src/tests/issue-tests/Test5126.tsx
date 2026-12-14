import React, { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import PressableWithFeedback from '@apps/shared/PressableWithFeedback';

const SHEETS = {
  Sheet: { title: 'Open sheet', options: {} },
  SheetNoResizeAnimation: {
    title: 'Open sheet (no resize animation)',
    options: { sheetResizeAnimationEnabled: false },
  },
  SheetWithFooter: {
    title: 'Open sheet (footer)',
    options: { unstable_sheetFooter: Footer },
  },
  SheetWithFooterGrowing: {
    title: 'Open sheet (footer, grows on type)',
    options: { unstable_sheetFooter: Footer },
  },
} satisfies Record<
  string,
  { title: string; options: NativeStackNavigationOptions }
>;

type SheetRoute = keyof typeof SHEETS;
type ParamList = { Home: undefined } & Record<SheetRoute, undefined>;

const Stack = createNativeStackNavigator<ParamList>();

function Home({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  return (
    <View style={styles.home}>
      <Text>
        1. Open a sheet. 2. Tap the input. 3. Type one character: the sheet
        shrinks and BOTTOM should rest right above the keyboard. 4. Delete the
        character: the sheet grows back to where it was after step 2. The "grows
        on type" sheet starts short and grows in step 3: FOOTER should stay
        right above the keyboard.
      </Text>
      {(Object.keys(SHEETS) as SheetRoute[]).map(name => (
        <Button
          key={name}
          title={SHEETS[name].title}
          onPress={() => navigation.navigate(name)}
        />
      ))}
    </View>
  );
}

function Sheet({ route }: NativeStackScreenProps<ParamList, SheetRoute>) {
  const [text, setText] = useState('');
  // Taller than the space above the keyboard while empty, short once the user types
  // (the other way round for the "grows on type" sheet).
  const grows = route.name === 'SheetWithFooterGrowing';
  const isShort = text.length > 0 !== grows;
  const rows = isShort ? 2 : 12;

  return (
    <View style={styles.sheet} testID="sheet">
      <TextInput
        style={styles.input}
        value={text}
        onChangeText={setText}
        placeholder="Type here"
        testID="input"
      />
      {Array.from({ length: rows }, (_, i) => (
        <Text key={i} style={styles.row}>
          Row {i}
        </Text>
      ))}
      <PressableWithFeedback style={styles.bottomMarker} testID="bottom-marker">
        <Text style={styles.bold}>BOTTOM</Text>
      </PressableWithFeedback>
    </View>
  );
}

function Footer() {
  return (
    <View style={styles.footer} testID="footer">
      <Text style={styles.bold}>FOOTER</Text>
    </View>
  );
}

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
        <Stack.Group
          screenOptions={{
            presentation: 'formSheet',
            headerShown: false,
            sheetAllowedDetents: 'fitToContents',
          }}>
          {(Object.keys(SHEETS) as SheetRoute[]).map(name => (
            <Stack.Screen
              key={name}
              name={name}
              component={Sheet}
              options={SHEETS[name].options}
            />
          ))}
        </Stack.Group>
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  home: {
    flex: 1,
    padding: 24,
    gap: 8,
  },
  sheet: {
    padding: 24,
    backgroundColor: 'white',
  },
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: 'gray',
    paddingHorizontal: 8,
  },
  row: {
    height: 48,
    textAlignVertical: 'center',
  },
  bottomMarker: {
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#ffadad',
  },
  bold: {
    fontWeight: 'bold',
  },
});
