import React, { useCallback, useContext, useRef, useState } from 'react';
import type { NativeSyntheticEvent } from 'react-native';
import {
  Button,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  View,
} from 'react-native';
import {
  Provenance,
  Stack,
  type StackNavStateChangedEvent,
  type StackNavStateRequest,
  type StackNavStateRequestRejectedEvent,
} from 'react-native-screens';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';
import { scenarioDescription } from './scenario-description';

// Screens rendered in the host. Only the keys in the requested stack are in
// the stack; the others are rendered but not shown.
const RENDERED_SCREEN_KEYS = ['A', 'B', 'C'] as const;
const INITIAL_STACK = ['A', 'B'];
const LOG_LENGTH = 8;

type ConfirmedState = { stack: string[]; provenance: number };

type ScenarioContextPayload = {
  confirmedState: ConfirmedState | null;
  firstStateProvenance: number | null;
  log: string[];
  rejectStale: boolean;
  setRejectStale: (value: boolean) => void;
  request: (stack: string[], baseProvenance: number) => void;
  repeatRequestIdWithOtherStack: () => void;
};

const ScenarioContext = React.createContext<ScenarioContextPayload | null>(
  null,
);

function useScenarioContext(): ScenarioContextPayload {
  const context = useContext(ScenarioContext);
  if (context === null) {
    throw new Error('[Test] ScenarioContext is missing');
  }
  return context;
}

function ControlPanel({ screenKey }: { screenKey: string }) {
  const {
    confirmedState,
    firstStateProvenance,
    log,
    rejectStale,
    setRejectStale,
    request,
    repeatRequestIdWithOtherStack,
  } = useScenarioContext();

  const stack = confirmedState?.stack ?? [];
  const provenance = confirmedState?.provenance ?? Provenance.INITIAL;

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      contentInsetAdjustmentBehavior="automatic">
      <Text style={styles.heading}>Screen {screenKey}</Text>
      <Text testID="confirmed-state" style={styles.text}>
        Confirmed stack: [{stack.join(', ')}], provenance: {provenance}
      </Text>

      <Text style={styles.subheading}>Invalid</Text>
      <Button title="Empty stack" onPress={() => request([], provenance)} />
      <Button
        title="Duplicate keys"
        onPress={() => request([...stack, stack[0] ?? 'A'], provenance)}
      />
      <Button
        title="Key of a screen that is not rendered"
        onPress={() => request([...stack, 'Z'], provenance)}
      />
      <Button
        title="Reversed order of the screens that stay"
        onPress={() => request([...stack].reverse(), provenance)}
      />
      <Button
        title="Unknown base provenance"
        onPress={() => request([...stack, 'C'], provenance + 100)}
      />

      <Text style={styles.subheading}>Repeated</Text>
      <Button
        title="Request the current stack"
        onPress={() => request(stack, provenance)}
      />

      <Text style={styles.subheading}>Stale</Text>
      <Text style={styles.text}>
        Go back with the native back button first, then send a request based on
        the first state ({firstStateProvenance ?? 'none yet'}).
      </Text>
      <Button
        title="Request based on the first state"
        onPress={() =>
          request([...stack, 'C'], firstStateProvenance ?? provenance)
        }
      />
      <View style={styles.row}>
        <Text style={styles.text}>rejectStaleNavStateUpdates</Text>
        <Switch value={rejectStale} onValueChange={setRejectStale} />
      </View>

      <Text style={styles.subheading}>requestId</Text>
      <Button
        title="Same requestId, different stack"
        onPress={repeatRequestIdWithOtherStack}
      />

      <Text style={styles.subheading}>Events (newest first)</Text>
      {log.map((entry, index) => (
        <Text key={`${index}-${entry}`} style={styles.log}>
          {entry}
        </Text>
      ))}
    </ScrollView>
  );
}

/**
 * Rendered outside the host, so it stays usable when the host shows no screen,
 * e.g. after an invalid first request.
 */
function FirstRequestBar({
  lastEvent,
  onRemountWithInvalidFirstRequest,
  onRequestInitialStack,
}: {
  lastEvent: string | undefined;
  onRemountWithInvalidFirstRequest: () => void;
  onRequestInitialStack: () => void;
}) {
  return (
    <View style={styles.bar}>
      <Text style={styles.subheading}>First request</Text>
      <Button
        title="Remount the host with an invalid first request"
        onPress={onRemountWithInvalidFirstRequest}
      />
      <Button
        title="Request the initial stack from scratch"
        onPress={onRequestInitialStack}
      />
      <Text testID="last-event" style={styles.log}>
        Last event: {lastEvent ?? 'none'}
      </Text>
    </View>
  );
}

function TestStackNavStateRequestRejections() {
  const nextRequestIdRef = useRef(1);
  const [hostKey, setHostKey] = useState(0);
  const [navStateRequest, setNavStateRequest] = useState<StackNavStateRequest>(
    () => ({
      requestId: nextRequestIdRef.current++,
      stack: INITIAL_STACK,
      baseProvenance: Provenance.INITIAL,
    }),
  );
  const [confirmedState, setConfirmedState] = useState<ConfirmedState | null>(
    null,
  );
  const [firstStateProvenance, setFirstStateProvenance] = useState<
    number | null
  >(null);
  const [log, setLog] = useState<string[]>([]);
  const [rejectStale, setRejectStale] = useState(true);

  const appendLog = useCallback((entry: string) => {
    console.log(`[TestStackNavStateRequestRejections] ${entry}`);
    setLog(previous => [entry, ...previous].slice(0, LOG_LENGTH));
  }, []);

  const request = useCallback(
    (stack: string[], baseProvenance: number) => {
      const requestId = nextRequestIdRef.current++;
      appendLog(
        `request ${requestId}: [${stack.join(', ')}], base ${baseProvenance}`,
      );
      setNavStateRequest({ requestId, stack, baseProvenance });
    },
    [appendLog],
  );

  const repeatRequestIdWithOtherStack = useCallback(() => {
    setNavStateRequest(previous => {
      appendLog(
        `request ${previous.requestId} again with another stack (expect a dev warning and no event)`,
      );
      return { ...previous, stack: [...previous.stack, 'C'] };
    });
  }, [appendLog]);

  const remountWithInvalidFirstRequest = useCallback(() => {
    const requestId = nextRequestIdRef.current++;
    appendLog(`remount, first request ${requestId}: []`);
    setConfirmedState(null);
    setFirstStateProvenance(null);
    setNavStateRequest({
      requestId,
      stack: [],
      baseProvenance: Provenance.INITIAL,
    });
    setHostKey(key => key + 1);
  }, [appendLog]);

  const onNavStateChanged = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<StackNavStateChangedEvent>) => {
      appendLog(
        `changed: [${nativeEvent.stack.join(', ')}], provenance ${
          nativeEvent.provenance
        }, ${nativeEvent.actionOrigin}`,
      );
      setConfirmedState({
        stack: nativeEvent.stack,
        provenance: nativeEvent.provenance,
      });
      setFirstStateProvenance(previous => previous ?? nativeEvent.provenance);
    },
    [appendLog],
  );

  const onNavStateRequestRejected = useCallback(
    ({
      nativeEvent,
    }: NativeSyntheticEvent<StackNavStateRequestRejectedEvent>) => {
      appendLog(
        `rejected (${
          nativeEvent.rejectionReason
        }): [${nativeEvent.rejectedStack.join(', ')}], base ${
          nativeEvent.rejectedBaseProvenance
        }; current [${nativeEvent.stack.join(', ')}], provenance ${
          nativeEvent.provenance
        }`,
      );
    },
    [appendLog],
  );

  const contextPayload: ScenarioContextPayload = {
    confirmedState,
    firstStateProvenance,
    log,
    rejectStale,
    setRejectStale,
    request,
    repeatRequestIdWithOtherStack,
  };

  return (
    <ScenarioContext.Provider value={contextPayload}>
      <View style={styles.root}>
        <View style={styles.hostContainer}>
          <Stack.Host
            key={hostKey}
            navStateRequest={navStateRequest}
            rejectStaleNavStateUpdates={rejectStale}
            onNavStateChanged={onNavStateChanged}
            onNavStateRequestRejected={onNavStateRequestRejected}>
            {RENDERED_SCREEN_KEYS.map(screenKey => (
              <Stack.Screen key={screenKey} screenKey={screenKey}>
                <ControlPanel screenKey={screenKey} />
                <Stack.HeaderConfig title={`Screen ${screenKey}`} />
              </Stack.Screen>
            ))}
          </Stack.Host>
        </View>
        <FirstRequestBar
          lastEvent={log[0]}
          onRemountWithInvalidFirstRequest={remountWithInvalidFirstRequest}
          onRequestInitialStack={() =>
            request(INITIAL_STACK, Provenance.INITIAL)
          }
        />
      </View>
    </ScenarioContext.Provider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  hostContainer: {
    flex: 1,
  },
  bar: {
    padding: 12,
    paddingBottom: 32,
    gap: 4,
    backgroundColor: Colors.cardBackground,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: 'gray',
  },
  container: {
    flex: 1,
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 20,
    gap: 4,
  },
  heading: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subheading: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
  },
  text: {
    color: 'gray',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  log: {
    fontFamily: 'Courier',
    fontSize: 12,
  },
});

export default createScenario(
  TestStackNavStateRequestRejections,
  scenarioDescription,
);
