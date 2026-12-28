import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
} from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  NavigationContainer,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
} from '@react-navigation/native-stack';

// https://github.com/software-mansion/react-native-screens/issues/5460
// A header search bar that is removed (headerSearchBarOptions: undefined) and added back
// must reconnect to the native search view (Android).
//
// A: Select, Done, then open the search: "open" is logged, Menu and Settings are hidden.
// B: open the search, Select (Select all and Cancel are visible), Done, close the search:
//    "close" is logged, Menu and Settings are visible.
// C: Select, Open details, go back, open the search: same as A.

type StackParamList = {
  List: undefined;
  Details: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

const EventsContext = createContext<{
  events: string[];
  addEvent: (event: string) => void;
}>({ events: [], addEvent: () => {} });

function ListScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<StackParamList, 'List'>>();
  const isFocused = useIsFocused();
  const { events, addEvent } = useContext(EventsContext);
  const [isSelecting, setIsSelecting] = useState(false);

  // Leaving the screen ends the selection, so the search bar comes back while the screen is covered.
  useEffect(() => {
    if (!isFocused) {
      setIsSelecting(false);
    }
  }, [isFocused]);

  useLayoutEffect(() => {
    navigation.setOptions({
      headerSearchBarOptions: isSelecting
        ? undefined
        : {
            placeholder: 'Search',
            onOpen: () => addEvent('open'),
            onClose: () => addEvent('close'),
          },
      headerLeft: () => (
        <Text testID="test5460-header-left">
          {isSelecting ? 'Select all' : 'Menu'}
        </Text>
      ),
      headerRight: () => (
        <Text testID="test5460-header-right">
          {isSelecting ? 'Cancel' : 'Settings'}
        </Text>
      ),
    });
  }, [navigation, isSelecting, addEvent]);

  return (
    <View style={styles.container}>
      <Button
        testID="test5460-toggle-selection"
        title={isSelecting ? 'Done' : 'Select'}
        onPress={() => setIsSelecting(selecting => !selecting)}
      />
      <Button
        testID="test5460-open-details"
        title="Open details"
        onPress={() => navigation.navigate('Details')}
      />
      <Text testID="test5460-events" style={styles.events}>
        Search events: {events.length > 0 ? events.join(', ') : 'none'}
      </Text>
    </View>
  );
}

function DetailsScreen() {
  return <View style={styles.container} />;
}

export default function App() {
  const [events, setEvents] = useState<string[]>([]);
  const addEvent = useCallback(
    (event: string) => setEvents(previous => [...previous, event]),
    [],
  );
  const value = useMemo(() => ({ events, addEvent }), [events, addEvent]);

  return (
    <EventsContext.Provider value={value}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="List" component={ListScreen} />
          <Stack.Screen name="Details" component={DetailsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </EventsContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  events: {
    fontSize: 16,
  },
});
