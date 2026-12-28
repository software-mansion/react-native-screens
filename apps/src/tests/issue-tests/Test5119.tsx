import React from 'react';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { Button } from '@apps/shared';
import { Colors } from '@apps/shared/styling';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5119
//
// On Android, open the sheet and tap "Push a screen". Drag down from the
// header or the text of the pushed screen: the sheet should follow the finger.
// Go back to the list: it should scroll, and a drag that starts with the list
// at its top should move the sheet.

const ROW_COUNT = 40;

type SheetParams = { animated: boolean };

type ParamList = {
  Home: undefined;
  Sheet: SheetParams;
};

type SheetParamList = {
  List: undefined;
  Pushed: undefined;
};

function HomeScreen({ navigation }: NativeStackScreenProps<ParamList, 'Home'>) {
  const [animated, setAnimated] = React.useState(true);

  return (
    <View style={styles.home}>
      <Text style={styles.text}>
        Open the sheet and tap "Push a screen". Drag down from the header or the
        text of the pushed screen: the sheet should follow the finger.
      </Text>
      <View style={styles.switchRow}>
        <Text style={styles.text}>Animate the push inside the sheet</Text>
        <Switch
          value={animated}
          onValueChange={setAnimated}
          testID="home-switch-animated"
        />
      </View>
      <Button
        title="Open sheet"
        onPress={() => navigation.navigate('Sheet', { animated })}
        testID="home-button-open-sheet"
      />
    </View>
  );
}

function ListScreen({
  navigation,
}: NativeStackScreenProps<SheetParamList, 'List'>) {
  return (
    <ScrollView
      nestedScrollEnabled
      contentContainerStyle={styles.content}
      testID="sheet-scrollview">
      <Button
        title="Push a screen"
        onPress={() => navigation.navigate('Pushed')}
        testID="sheet-button-push"
      />
      {Array.from({ length: ROW_COUNT }, (_, index) => (
        <Text key={index} style={styles.row}>
          Row {index + 1}
        </Text>
      ))}
    </ScrollView>
  );
}

function PushedScreen() {
  return (
    <View style={styles.content} testID="sheet-view-pushed">
      <Text style={styles.text}>
        Drag down from here or from the header. The sheet should follow the
        finger.
      </Text>
    </View>
  );
}

const SheetStack = createNativeStackNavigator<SheetParamList>();

function SheetScreen({ route }: NativeStackScreenProps<ParamList, 'Sheet'>) {
  return (
    <SheetStack.Navigator
      screenOptions={{
        animation: route.params.animated ? 'default' : 'none',
        contentStyle: styles.sheet,
      }}>
      <SheetStack.Screen name="List" component={ListScreen} />
      <SheetStack.Screen name="Pushed" component={PushedScreen} />
    </SheetStack.Navigator>
  );
}

const Stack = createNativeStackNavigator<ParamList>();

export default function Test5119() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={HomeScreen} />
        <Stack.Screen
          name="Sheet"
          component={SheetScreen}
          options={{
            presentation: 'formSheet',
            sheetAllowedDetents: [1],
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
  row: {
    paddingVertical: 14,
  },
});
