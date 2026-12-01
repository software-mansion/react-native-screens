/* eslint-disable react/no-unstable-nested-components */
// https://github.com/software-mansion/react-native-screens/issues/5169
// See also: https://github.com/software-mansion/react-native-screens/pull/4774
// Platform: iOS (Stack v4). Reported on iOS 26; the overlap also happens on
// iOS 18 when the title is wider than the free space in the bar.
//
// A custom `headerTitle` is laid out by Yoga, which does not know about native
// items of the navigation bar (back button, Liquid Glass backgrounds, spacing).
// A title wider than the free space ("slot") went under `headerRight`.
//
// Expected everywhere: the custom title stays inside the slot (no overlap with
// the back button or the header items), its content is laid out for the slot
// (border visible, text ellipsized with "…", not cut), a short title stays
// centred on the screen (red line marks the centre) and the back button keeps
// its title when a short title fits, as with a native string title.
//
// Screens:
// - "Profile (flex: 1)", "Profile (width: 100%)": the case from the issue.
// - "Matrix": toggles for title kind/length, left/right items, Liquid Glass
//   related options (hidesSharedBackground, native button items, transparent
//   header, blur, large title, search bar). Compare "native" with "custom".
// - "Matrix (modal)": the same screen presented modally.
// - Cases A–F and "3210 …": cases from PR #4774 and #3210 (title + subtitle,
//   custom back icon, nested stacks, hidden → shown header, search bar, large
//   title, long back title).
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationOptions,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Button } from '@apps/shared';

type ParamList = {
  Home: undefined;
  ProfileFlex: undefined;
  ProfileFullWidth: undefined;
  Matrix: undefined;
  MatrixModal: undefined;
  CaseA: undefined;
  CaseB: undefined;
  CaseC: undefined;
  CaseE: undefined;
  CaseF: undefined;
  Case3210Basic: undefined;
  Case3210BackTitle: undefined;
  Case3210LargeTitle: undefined;
};

const ROUTES: { name: keyof ParamList; label: string }[] = [
  { name: 'ProfileFlex', label: 'Profile (flex: 1)' },
  { name: 'ProfileFullWidth', label: 'Profile (width: 100%)' },
  { name: 'Matrix', label: 'Matrix' },
  { name: 'MatrixModal', label: 'Matrix (modal)' },
  { name: 'CaseA', label: 'A. Native long title, minimal back' },
  { name: 'CaseB', label: 'B. Modal + title/subtitle + custom left' },
  { name: 'CaseC', label: 'C. Title/subtitle + custom left + Edit' },
  { name: 'CaseE', label: 'E. Nested: short → push long title' },
  { name: 'CaseF', label: 'F. Nested: hidden header → shown' },
  { name: 'Case3210Basic', label: '3210 Basic (+ push, search)' },
  { name: 'Case3210BackTitle', label: '3210 BackTitle' },
  { name: 'Case3210LargeTitle', label: '3210 LargeTitle' },
];

function HomeScreen({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  return (
    <ScrollView contentContainerStyle={styles.home}>
      {ROUTES.map(route => (
        <Button
          key={route.name}
          title={route.label}
          onPress={() => navigation.navigate(route.name)}
        />
      ))}
    </ScrollView>
  );
}

function PlainScreen({ text }: { text?: string }) {
  return (
    <View style={styles.plain}>
      <View style={styles.centerLine} />
      <Text>{text ?? 'Content'}</Text>
    </View>
  );
}

// --- The case from the issue ---------------------------------------------

function FlexHeaderTitle() {
  return (
    <View style={[styles.box, { flex: 1 }]}>
      <Text>full-width header component</Text>
    </View>
  );
}

function FullWidthHeaderTitle() {
  return (
    <View style={[styles.box, { width: '100%' }]}>
      <Text>full-width header component</Text>
    </View>
  );
}

function HeaderRightX() {
  return <Text>X</Text>;
}

// --- Matrix ----------------------------------------------------------------

const TITLES = {
  short: 'Hi',
  medium: 'Medium title here',
  mediumLong: 'Somewhat longer title, fits',
  long: 'A very long title that should not fit in the bar at all',
} as const;

const OPTIONS = {
  titleKind: ['custom', 'native', 'flex', 'width100', 'subtitle'],
  titleLength: ['short', 'medium', 'mediumLong', 'long'],
  left: ['back', 'narrow', 'wide', 'none'],
  right: ['narrow', 'wide', 'two', 'nativeButton', 'none'],
  hidesSharedBackground: ['no', 'yes'],
  transparent: ['no', 'yes'],
  blur: ['no', 'yes'],
  largeTitle: ['no', 'yes'],
  search: ['none', 'stacked', 'integrated'],
} as const;

type MatrixState = {
  [K in keyof typeof OPTIONS]: (typeof OPTIONS)[K][number];
};

const INITIAL_MATRIX: MatrixState = {
  titleKind: 'custom',
  titleLength: 'short',
  left: 'back',
  right: 'narrow',
  hidesSharedBackground: 'no',
  transparent: 'no',
  blur: 'no',
  largeTitle: 'no',
  search: 'none',
};

function SideItem({ wide, label }: { wide: boolean; label: string }) {
  return (
    <Text style={styles.sideItem}>{wide ? `${label} wide button` : label}</Text>
  );
}

function MatrixTitle({
  kind,
  text,
}: {
  kind: MatrixState['titleKind'];
  text: string;
}) {
  switch (kind) {
    case 'flex':
      return (
        <View style={[styles.box, { flex: 1 }]}>
          <Text numberOfLines={1}>{text}</Text>
        </View>
      );
    case 'width100':
      return (
        <View style={[styles.box, { width: '100%' }]}>
          <Text numberOfLines={1}>{text}</Text>
        </View>
      );
    case 'subtitle':
      return (
        <View style={styles.box}>
          <Text numberOfLines={1} style={styles.titleText}>
            {text}
          </Text>
          <Text numberOfLines={1} style={styles.subtitleText}>
            Subtitle: {text}
          </Text>
        </View>
      );
    default:
      return (
        <View style={styles.box}>
          <Text numberOfLines={1}>{text}</Text>
        </View>
      );
  }
}

function matrixOptions(state: MatrixState): NativeStackNavigationOptions {
  const text = TITLES[state.titleLength];
  const hidesSharedBackground = state.hidesSharedBackground === 'yes';
  const options: NativeStackNavigationOptions = {
    title: text,
    headerTitle:
      state.titleKind === 'native'
        ? undefined
        : () => <MatrixTitle kind={state.titleKind} text={text} />,
    headerTransparent: state.transparent === 'yes',
    headerBlurEffect: state.blur === 'yes' ? 'systemMaterial' : undefined,
    headerLargeTitle: state.largeTitle === 'yes',
    headerSearchBarOptions:
      state.search === 'none'
        ? undefined
        : { placeholder: 'Search', placement: state.search },
    // `setOptions` merges options, so reset everything that is set below.
    unstable_headerLeftItems: undefined,
    unstable_headerRightItems: undefined,
    headerBackVisible: undefined,
  };

  if (state.left === 'narrow' || state.left === 'wide') {
    const wide = state.left === 'wide';
    options.unstable_headerLeftItems = () => [
      {
        type: 'custom',
        element: <SideItem wide={wide} label="L" />,
        hidesSharedBackground,
      },
    ];
  } else if (state.left === 'none') {
    options.headerBackVisible = false;
  }

  switch (state.right) {
    case 'narrow':
    case 'wide': {
      const wide = state.right === 'wide';
      options.unstable_headerRightItems = () => [
        {
          type: 'custom',
          element: <SideItem wide={wide} label="R" />,
          hidesSharedBackground,
        },
      ];
      break;
    }
    case 'two':
      options.unstable_headerRightItems = () => [
        {
          type: 'custom',
          element: <SideItem wide={false} label="R1" />,
          hidesSharedBackground,
        },
        {
          type: 'custom',
          element: <SideItem wide={false} label="R2" />,
          hidesSharedBackground,
        },
      ];
      break;
    case 'nativeButton':
      options.unstable_headerRightItems = () => [
        { type: 'button', label: 'Edit', onPress: () => {} },
      ];
      break;
    case 'none':
      break;
  }
  return options;
}

function MatrixScreen({
  navigation,
}: NativeStackScreenProps<ParamList, 'Matrix' | 'MatrixModal'>) {
  const [state, setState] = React.useState<MatrixState>(INITIAL_MATRIX);

  React.useLayoutEffect(() => {
    navigation.setOptions(matrixOptions(state));
  }, [navigation, state]);

  const keys = Object.keys(OPTIONS) as (keyof typeof OPTIONS)[];

  return (
    <View style={styles.matrix}>
      <View style={styles.centerLine} />
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        contentContainerStyle={styles.matrixContent}>
        {keys.map(key => (
          <Pressable
            key={key}
            testID={`matrix-${key}`}
            style={styles.toggle}
            onPress={() =>
              setState(previous => {
                const values = OPTIONS[key] as readonly string[];
                const next =
                  values[(values.indexOf(previous[key]) + 1) % values.length];
                return { ...previous, [key]: next };
              })
            }>
            <Text style={styles.toggleText}>
              {key}: {state[key]}
            </Text>
          </Pressable>
        ))}
        <Button title="Reset" onPress={() => setState(INITIAL_MATRIX)} />
        <Button
          title="Push another Matrix"
          onPress={() => navigation.push('Matrix')}
        />
        <Button title="Go back" onPress={() => navigation.goBack()} />
      </ScrollView>
    </View>
  );
}

// --- Cases from PR #4774 / #3210 ---------------------------------------------

const LONG_TITLE = 'asdasdasdasdasdasdas';
const LONG_SUBTITLE =
  'asdsadasdasdasdasdasdasdasdasdbiahsbdhjkbasbdbasjhdbasjhbd';

// Title + subtitle without `numberOfLines`, as in PR #4774.
function TitleWithSubtitle({
  title = LONG_TITLE,
  subtitle = LONG_SUBTITLE,
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <View accessible accessibilityRole="header">
      <Text style={styles.genericTitle}>{title}</Text>
      <Text style={styles.genericSubtitle}>{subtitle}</Text>
    </View>
  );
}

function BackIcon({ onPress }: { onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Back"
      onPress={onPress}
      style={styles.backIcon}>
      <Text style={styles.backIconText}>‹</Text>
    </Pressable>
  );
}

type NestedParamList = { first: undefined; second: undefined };
const NestedStackE = createNativeStackNavigator<NestedParamList>();
const NestedStackF = createNativeStackNavigator<NestedParamList>();

function NestedFirst({
  navigation,
}: NativeStackScreenProps<NestedParamList, 'first'>) {
  return (
    <View style={styles.plain}>
      <Button
        title="Push long title"
        onPress={() => navigation.push('second')}
      />
    </View>
  );
}

function CaseENavigator() {
  return (
    <NestedStackE.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
      <NestedStackE.Screen
        name="first"
        component={NestedFirst}
        options={{ title: 'Short' }}
      />
      <NestedStackE.Screen
        name="second"
        options={({ navigation }) => ({
          headerLeft: () => <BackIcon onPress={() => navigation.goBack()} />,
          headerTitle: () => <TitleWithSubtitle />,
        })}>
        {() => <PlainScreen text="… inside the bar, no jump after push" />}
      </NestedStackE.Screen>
    </NestedStackE.Navigator>
  );
}

function CaseFNavigator() {
  return (
    <NestedStackF.Navigator screenOptions={{ headerTitleAlign: 'center' }}>
      <NestedStackF.Screen
        name="first"
        component={NestedFirst}
        options={{ headerShown: false }}
      />
      <NestedStackF.Screen
        name="second"
        options={({ navigation }) => ({
          headerShown: true,
          headerLeft: () => <BackIcon onPress={() => navigation.goBack()} />,
          headerTitle: () => <TitleWithSubtitle />,
        })}>
        {() => <PlainScreen text="… inside the bar (hidden → shown)" />}
      </NestedStackF.Screen>
    </NestedStackF.Navigator>
  );
}

const TITLE_CONTENT = 'ab'.repeat(20);

const HeaderLeftSmall = () => <View style={styles.headerLeftSmall} />;
const HeaderRightTwoRects = () => (
  <View style={styles.row}>
    <View style={styles.headerRightSmall} />
    <View style={styles.headerRightLarge} />
  </View>
);
const TitleTextComponent = () => <Text numberOfLines={1}>{TITLE_CONTENT}</Text>;
const CenterFixedWidthComponent = () => <View style={styles.fixedCenter} />;

const textHeaderOptions: NativeStackNavigationOptions = {
  headerLeft: () => <HeaderLeftSmall />,
  headerRight: () => <HeaderRightTwoRects />,
  headerTitle: () => <TitleTextComponent />,
};

const fixedHeaderOptions: NativeStackNavigationOptions = {
  headerLeft: () => <HeaderLeftSmall />,
  headerRight: () => <HeaderRightTwoRects />,
  headerTitle: () => <CenterFixedWidthComponent />,
};

type Case3210ParamList = {
  Screen: undefined;
  Details: undefined;
  SearchBarScreen: undefined;
};
const BasicStack = createNativeStackNavigator<Case3210ParamList>();
const BackTitleStack = createNativeStackNavigator<Case3210ParamList>();
const LargeTitleStack = createNativeStackNavigator<Case3210ParamList>();

function Case3210Home({
  navigation,
}: NativeStackScreenProps<Case3210ParamList, 'Screen'>) {
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={styles.home}>
      <Button
        title="Nav Forward"
        onPress={() => navigation.navigate('Details')}
      />
      <Button
        title="SearchBarScreen"
        onPress={() => navigation.navigate('SearchBarScreen')}
      />
    </ScrollView>
  );
}

function Case3210Details({
  navigation,
}: NativeStackScreenProps<Case3210ParamList, 'Details' | 'SearchBarScreen'>) {
  return (
    <View style={styles.details}>
      <Button title="GoBack" onPress={() => navigation.goBack()} />
    </View>
  );
}

function Case3210BasicNavigator() {
  return (
    <BasicStack.Navigator>
      <BasicStack.Screen
        name="Screen"
        component={Case3210Home}
        options={textHeaderOptions}
      />
      <BasicStack.Screen
        name="Details"
        component={Case3210Details}
        options={{ ...textHeaderOptions, headerBackVisible: true }}
      />
      <BasicStack.Screen
        name="SearchBarScreen"
        component={Case3210Details}
        options={{
          ...textHeaderOptions,
          headerSearchBarOptions: {
            placeholder: 'placeholder',
            placement: 'stacked',
            hideWhenScrolling: false,
          },
        }}
      />
    </BasicStack.Navigator>
  );
}

function Case3210BackTitleNavigator() {
  return (
    <BackTitleStack.Navigator>
      <BackTitleStack.Screen
        name="Screen"
        component={Case3210Home}
        options={fixedHeaderOptions}
      />
      <BackTitleStack.Screen
        name="Details"
        component={Case3210Details}
        options={{
          ...fixedHeaderOptions,
          headerBackVisible: true,
          headerBackTitle: 'Back to Home',
        }}
      />
    </BackTitleStack.Navigator>
  );
}

function Case3210LargeTitleNavigator() {
  return (
    <LargeTitleStack.Navigator>
      <LargeTitleStack.Screen
        name="Screen"
        component={Case3210Home}
        options={{ ...textHeaderOptions, headerLargeTitle: true }}
      />
      <LargeTitleStack.Screen
        name="Details"
        component={Case3210Details}
        options={{ ...textHeaderOptions, headerBackVisible: true }}
      />
    </LargeTitleStack.Navigator>
  );
}

// --- Root --------------------------------------------------------------------

const Stack = createNativeStackNavigator<ParamList>();

export default function Test5169() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="ProfileFlex"
          options={{
            headerTitle: () => <FlexHeaderTitle />,
            headerRight: () => <HeaderRightX />,
          }}>
          {() => <PlainScreen text="Profile screen" />}
        </Stack.Screen>
        <Stack.Screen
          name="ProfileFullWidth"
          options={{
            headerTitle: () => <FullWidthHeaderTitle />,
            headerRight: () => <HeaderRightX />,
          }}>
          {() => <PlainScreen text="Profile screen" />}
        </Stack.Screen>
        <Stack.Screen name="Matrix" component={MatrixScreen} />
        <Stack.Screen
          name="MatrixModal"
          component={MatrixScreen}
          options={{ presentation: 'modal' }}
        />
        <Stack.Screen
          name="CaseA"
          options={{
            title:
              'Notifications for this channel are muted until you turn them back on',
            headerBackButtonDisplayMode: 'minimal',
          }}>
          {() => <PlainScreen text="Native title truncates with …" />}
        </Stack.Screen>
        <Stack.Screen
          name="CaseB"
          options={({ navigation }) => ({
            presentation: 'modal',
            headerLeft: () => <BackIcon onPress={() => navigation.goBack()} />,
            headerTitle: () => <TitleWithSubtitle />,
          })}>
          {() => <PlainScreen text="Subtitle stays inside the bar" />}
        </Stack.Screen>
        <Stack.Screen
          name="CaseC"
          options={({ navigation }) => ({
            headerLeft: () => <BackIcon onPress={() => navigation.goBack()} />,
            headerTitle: () => (
              <TitleWithSubtitle
                title="titleasdasdasdasd"
                subtitle="subtitleasdsadasdasdasdasdasdasdasdasdbiahsbdhjkbas678901234567890123456789"
              />
            ),
            headerRight: () => <Text style={styles.edit}>Edit</Text>,
            headerBackButtonDisplayMode: 'minimal',
          })}>
          {() => <PlainScreen text="No overlap with Edit" />}
        </Stack.Screen>
        <Stack.Screen
          name="CaseE"
          component={CaseENavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="CaseF"
          component={CaseFNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Case3210Basic"
          component={Case3210BasicNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Case3210BackTitle"
          component={Case3210BackTitleNavigator}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Case3210LargeTitle"
          component={Case3210LargeTitleNavigator}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  home: {
    padding: 16,
    gap: 4,
  },
  plain: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 10,
  },
  matrix: {
    flex: 1,
  },
  matrixContent: {
    padding: 16,
    gap: 6,
  },
  toggle: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: 'rgba(0, 122, 255, 0.12)',
  },
  toggleText: {
    color: '#007AFF',
    fontSize: 15,
  },
  centerLine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: '50%',
    width: 1,
    backgroundColor: 'red',
  },
  box: {
    borderWidth: 1,
    borderColor: 'blue',
    backgroundColor: 'cyan',
  },
  titleText: {
    fontWeight: '600',
  },
  subtitleText: {
    fontSize: 12,
  },
  sideItem: {
    backgroundColor: 'orange',
    paddingHorizontal: 4,
  },
  genericTitle: {
    textAlign: 'center',
    fontSize: 18,
  },
  genericSubtitle: {
    textAlign: 'center',
  },
  backIcon: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIconText: {
    fontSize: 28,
  },
  edit: {
    fontSize: 17,
    color: '#007AFF',
    paddingHorizontal: 8,
  },
  row: {
    flexDirection: 'row',
  },
  headerLeftSmall: {
    width: 40,
    height: 20,
    backgroundColor: 'goldenrod',
  },
  headerRightSmall: {
    width: 20,
    height: 20,
    backgroundColor: 'lightgreen',
    opacity: 0.8,
  },
  headerRightLarge: {
    width: 60,
    height: 20,
    backgroundColor: 'lightblue',
    opacity: 0.8,
  },
  fixedCenter: {
    width: 40,
    height: 40,
    backgroundColor: 'red',
  },
  details: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 24,
    gap: 16,
    backgroundColor: 'beige',
  },
});
