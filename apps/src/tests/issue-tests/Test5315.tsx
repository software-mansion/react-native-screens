import React from 'react';
import {
  Appearance,
  Button,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  useTheme,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5315
//
// On Android, the header search bar (headerSearchBarOptions without
// headerIconColor / textColor / hintTextColor) keeps the colors of the theme
// in effect when its SearchView was created. The navigation theme follows the
// device, so after a light/dark switch the header background and title change,
// while the search icon (and, once expanded, the hint, text and close icon)
// keep the old theme's colors.
//
// Steps to reproduce:
// 1. Start the app with the device in light mode and open this test screen.
// 2. Switch the device to dark mode (`adb shell cmd uimode night yes`), or tap
//    "Set Dark". The header turns dark; the search icon stays near-black.
// 3. Tap the search icon: the hint, its icon and the close icon are dark too.
// 4. Switch back to light (`adb shell cmd uimode night no` / "Set Light").
//    The icon stays light gray on the white header.
// 5. Tap "Push screen", switch the mode, then go back: the Home search icon
//    must match the current mode as well (it was detached during the switch).
// 6. On "Pushed", tap "Toggle search bar" twice, then switch the mode: the
//    search bar that replaced the first one keeps its explicit colors.
//
// Expected: after every switch, the search bar looks as it does when the app
// starts in the new mode. "Pushed" passes explicit colors, which must win.

type Params = {
  Home: undefined;
  Pushed: undefined;
};

const Stack = createNativeStackNavigator<Params>();

const explicitColorsSearchBarOptions = {
  placeholder: 'Search',
  headerIconColor: 'orange',
  textColor: 'orange',
  hintTextColor: 'orange',
};

function AppearanceButtons() {
  return (
    <View style={styles.buttons}>
      <Button
        title="Set Light"
        testID="btn-set-light"
        onPress={() => Appearance.setColorScheme('light')}
      />
      <Button
        title="Set Dark"
        testID="btn-set-dark"
        onPress={() => Appearance.setColorScheme('dark')}
      />
      <Button
        title="Follow system"
        testID="btn-set-system"
        onPress={() => Appearance.setColorScheme('unspecified')}
      />
    </View>
  );
}

function Home({ navigation }: NativeStackScreenProps<Params, 'Home'>) {
  const { colors } = useTheme();
  const colorScheme = useColorScheme();
  return (
    <View style={styles.container}>
      <Text style={{ color: colors.text }} testID="color-scheme-label">
        Color scheme: {colorScheme}
      </Text>
      <AppearanceButtons />
      <Button
        title="Push screen"
        testID="btn-push"
        onPress={() => navigation.navigate('Pushed')}
      />
    </View>
  );
}

function Pushed({ navigation }: NativeStackScreenProps<Params, 'Pushed'>) {
  const { colors } = useTheme();
  const [showSearchBar, setShowSearchBar] = React.useState(true);

  React.useLayoutEffect(() => {
    navigation.setOptions({
      headerSearchBarOptions: showSearchBar
        ? explicitColorsSearchBarOptions
        : undefined,
    });
  }, [navigation, showSearchBar]);

  return (
    <View style={styles.container}>
      <Text style={{ color: colors.text }}>
        This search bar passes explicit colors.
      </Text>
      <AppearanceButtons />
      <Button
        title="Toggle search bar"
        testID="btn-toggle-search-bar"
        onPress={() => setShowSearchBar(show => !show)}
      />
    </View>
  );
}

export default function App() {
  const colorScheme = useColorScheme();

  // Don't leave an override from "Set Light" / "Set Dark" behind.
  React.useEffect(() => () => Appearance.setColorScheme('unspecified'), []);

  return (
    <NavigationContainer
      theme={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack.Navigator>
        <Stack.Screen
          name="Home"
          component={Home}
          options={{ headerSearchBarOptions: { placeholder: 'Search' } }}
        />
        <Stack.Screen
          name="Pushed"
          component={Pushed}
          options={{ headerSearchBarOptions: explicitColorsSearchBarOptions }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  buttons: {
    flexDirection: 'row',
    gap: 8,
  },
});
