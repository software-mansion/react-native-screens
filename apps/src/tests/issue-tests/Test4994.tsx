import React from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Button } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/4994
//
// On Android, in each sheet scroll the list down, lift the finger, then drag
// the list back down. The list should scroll back up and the sheet should stay
// in place. A drag that starts with the list at its top should move the sheet.

const ROW_COUNT = 40;
const MOUNT_DELAY_MS = 1000;
const REFRESH_DURATION_MS = 1000;

type ListKind = 'mountedLater' | 'nestedScrollDisabled' | 'refreshControl';

type SheetParams = { kind: ListKind };

type ParamList = {
  Home: undefined;
  SingleDetentSheet: SheetParams;
  TwoDetentsSheet: SheetParams;
};

function HomeScreen({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  const [twoDetents, setTwoDetents] = React.useState(false);

  const open = (kind: ListKind) =>
    navigation.navigate(twoDetents ? 'TwoDetentsSheet' : 'SingleDetentSheet', {
      kind,
    });

  return (
    <View style={styles.home}>
      <Text style={styles.text}>
        In the sheet, scroll the list down, lift the finger, then drag the list
        back down. The list should scroll back up and the sheet should stay in
        place. A drag that starts with the list at its top should move the
        sheet.
      </Text>
      <View style={styles.switchRow}>
        <Text style={styles.text}>Two detents ([0.5, 1])</Text>
        <Switch
          value={twoDetents}
          onValueChange={setTwoDetents}
          testID="home-switch-two-detents"
        />
      </View>
      <Button
        title="List mounted 1 s later"
        onPress={() => open('mountedLater')}
        testID="home-button-open-mounted-later"
      />
      <Button
        title="List with nestedScrollEnabled={false}"
        onPress={() => open('nestedScrollDisabled')}
        testID="home-button-open-nested-scroll-disabled"
      />
      <Button
        title="List with RefreshControl"
        onPress={() => open('refreshControl')}
        testID="home-button-open-refresh-control"
      />
    </View>
  );
}

function SheetScreen({
  navigation,
  route,
}: NativeStackScreenProps<ParamList, 'SingleDetentSheet' | 'TwoDetentsSheet'>) {
  const { kind } = route.params;
  const [mounted, setMounted] = React.useState(kind !== 'mountedLater');
  const [refreshing, setRefreshing] = React.useState(false);
  const [refreshCount, setRefreshCount] = React.useState(0);

  React.useEffect(() => {
    if (mounted) {
      return;
    }
    const timeout = setTimeout(() => setMounted(true), MOUNT_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [mounted]);

  React.useEffect(() => {
    if (!refreshing) {
      return;
    }
    const timeout = setTimeout(() => {
      setRefreshing(false);
      setRefreshCount(count => count + 1);
    }, REFRESH_DURATION_MS);
    return () => clearTimeout(timeout);
  }, [refreshing]);

  if (!mounted) {
    return <Text style={styles.title}>Loading…</Text>;
  }

  return (
    <ScrollView
      nestedScrollEnabled={kind !== 'nestedScrollDisabled'}
      refreshControl={
        kind === 'refreshControl' ? (
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => setRefreshing(true)}
          />
        ) : undefined
      }
      contentContainerStyle={styles.content}
      testID="sheet-scrollview">
      <Text style={styles.title}>Top of the list</Text>
      {kind === 'refreshControl' && (
        <Text style={styles.text} testID="sheet-text-refresh-count">
          Refreshed {refreshCount} times
        </Text>
      )}
      <Button
        title="Close"
        onPress={() => navigation.goBack()}
        testID="sheet-button-close"
      />
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <Text key={index} style={styles.row}>
          Row {index + 1}
        </Text>
      ))}
    </ScrollView>
  );
}

const Stack = createNativeStackNavigator<ParamList>();

export default function Test4994() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="SingleDetentSheet"
          component={SheetScreen}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [1],
            headerShown: false,
            contentStyle: styles.sheet,
          }}
        />
        <Stack.Screen
          name="TwoDetentsSheet"
          component={SheetScreen}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [0.5, 1],
            sheetInitialDetentIndex: 1,
            headerShown: false,
            contentStyle: styles.sheet,
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  home: {
    padding: 16,
    gap: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  text: {
    fontSize: 15,
  },
  sheet: {
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 17,
    fontWeight: 'bold',
    paddingVertical: 12,
  },
  row: {
    paddingVertical: 14,
  },
});
