import React, { useCallback, useRef, useState } from 'react';
import {
  Button,
  StyleSheet,
  Text,
  View,
  type NativeSyntheticEvent,
} from 'react-native';
import {
  enableScreens,
  Provenance,
  Stack,
  Tabs,
  type StackNavStateChangedEvent,
  type StackNavStateRequest,
  type StackNavStateRequestRejectedEvent,
  type StackScreensReleasedEvent,
  type TabSelectedEvent,
} from 'react-native-screens';

import { SafeAreaView } from 'react-native-screens/experimental';

enableScreens();

type TabState = {
  selectedScreenKey: string;
  provenance: number;
};

type StackRoute = {
  key: string;
  title: string;
};

// Last stack state reported by the host.
type StackConfirmedState = {
  stack: readonly string[];
  provenance: number;
};

export default function TabsAndStack() {
  const [tabState, setTabState] = useState<TabState>({
    selectedScreenKey: 'home',
    provenance: 0,
  });

  return (
    <Tabs.Host
      navStateRequest={{
        selectedScreenKey: tabState.selectedScreenKey,
        baseProvenance: tabState.provenance,
      }}
      onTabSelected={(e: NativeSyntheticEvent<TabSelectedEvent>) => {
        setTabState({
          selectedScreenKey: e.nativeEvent.selectedScreenKey,
          provenance: e.nativeEvent.provenance,
        });
      }}>
      <Tabs.Screen screenKey="home" title="Home">
        <HomeTab />
      </Tabs.Screen>

      <Tabs.Screen screenKey="profile" title="Profile">
        <Centered bg="#E8F5E9" label="Profile tab" />
      </Tabs.Screen>

      <Tabs.Screen screenKey="stack" title="Stack">
        <StackTab />
      </Tabs.Screen>
    </Tabs.Host>
  );
}

function HomeTab() {
  return <Centered bg="#E3F2FD" label="Home tab" />;
}

// A minimal stack navigator on the navigation-state API (RFC-1941). The host
// holds the stack: the screens rendered below are only a pool it picks from by
// `screenKey`. JS asks for a whole stack with `navStateRequest` and treats a
// change as done only when `onNavStateChanged` confirms it. Every request is
// built on the confirmed stack, so of two taps made before the host confirms
// the first, the later one wins.
function StackTab() {
  const nextRequestIdRef = useRef(1);
  const nextDetailsNumberRef = useRef(1);
  const [routes, setRoutes] = useState<StackRoute[]>([
    { key: 'root', title: 'Stack root' },
  ]);
  const [confirmedState, setConfirmedState] = useState<StackConfirmedState>({
    stack: [],
    provenance: Provenance.INITIAL,
  });
  const [navStateRequest, setNavStateRequest] = useState<StackNavStateRequest>(
    () => ({
      requestId: nextRequestIdRef.current++,
      stack: ['root'],
      baseProvenance: Provenance.INITIAL,
    }),
  );

  const request = useCallback(
    (stack: string[]) => {
      setNavStateRequest({
        requestId: nextRequestIdRef.current++,
        stack,
        baseProvenance: confirmedState.provenance,
      });
    },
    [confirmedState.provenance],
  );

  const push = useCallback(() => {
    const n = nextDetailsNumberRef.current++;
    const key = `details-${n}`;
    // Render the screen no later than in the commit that requests it.
    setRoutes(prev => [...prev, { key, title: `Details #${n}` }]);
    request([...confirmedState.stack, key]);
  }, [confirmedState.stack, request]);

  const pop = useCallback(() => {
    if (confirmedState.stack.length > 1) {
      request(confirmedState.stack.slice(0, -1));
    }
  }, [confirmedState.stack, request]);

  const onNavStateChanged = useCallback(
    (e: NativeSyntheticEvent<StackNavStateChangedEvent>) => {
      const { stack, provenance } = e.nativeEvent;
      setConfirmedState({ stack, provenance });
    },
    [],
  );

  const onNavStateRequestRejected = useCallback(
    (e: NativeSyntheticEvent<StackNavStateRequestRejectedEvent>) => {
      // Requests are built on the confirmed state, so after a rejection the
      // next tap starts from the current stack again.
      const { stack, provenance, rejectionReason } = e.nativeEvent;
      console.log(`[tabsAndStack] request rejected: ${rejectionReason}`);
      setConfirmedState({ stack, provenance });
    },
    [],
  );

  // A popped screen stays rendered until the host releases it, so its content
  // is visible during the exit transition.
  const onScreensReleased = useCallback(
    (e: NativeSyntheticEvent<StackScreensReleasedEvent>) => {
      const released = new Set(e.nativeEvent.screenKeys);
      setRoutes(prev => prev.filter(route => !released.has(route.key)));
    },
    [],
  );

  return (
    <Stack.Host
      navStateRequest={navStateRequest}
      onNavStateChanged={onNavStateChanged}
      onNavStateRequestRejected={onNavStateRequestRejected}
      onScreensReleased={onScreensReleased}>
      {routes.map(route => (
        <Stack.Screen key={route.key} screenKey={route.key}>
          <View style={[styles.center, styles.stackScreen]}>
            <Text style={styles.title}>{route.title}</Text>
            <Button title="Push" onPress={push} />
            {route.key !== 'root' && <Button title="Pop" onPress={pop} />}
          </View>
          <Stack.HeaderConfig title={route.title} />
        </Stack.Screen>
      ))}
    </Stack.Host>
  );
}

function Centered({ bg, label }: { bg: string; label: string }) {
  return (
    <SafeAreaView style={[styles.center, { backgroundColor: bg }]}>
      <Text style={styles.title}>{label}</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  stackScreen: {
    backgroundColor: '#FFF3E0',
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
  },
});
