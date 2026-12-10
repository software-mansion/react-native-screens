import React, { useCallback, useContext, useRef, useState } from 'react';
import type { ColorValue, NativeSyntheticEvent } from 'react-native';
import { Button, ScrollView, StyleSheet, Text } from 'react-native';
import {
  Provenance,
  Stack,
  type StackNavStateChangedEvent,
  type StackNavStateRequest,
  type StackNavStateRequestRejectedEvent,
  type StackScreenReplaceAnimation,
  type StackScreensReleasedEvent,
} from 'react-native-screens';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';
import { scenarioDescription } from './scenario-description';

// Screens rendered in the host. Only the keys in the confirmed stack are in the
// stack; the others are rendered but not shown, ready to be pushed.
const RENDERED_SCREEN_KEYS = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const INITIAL_STACK = ['A', 'B', 'C'];
const LOG_LENGTH = 12;

const SCREEN_COLORS: Record<string, ColorValue> = {
  A: Colors.YellowLight100,
  B: Colors.BlueLight100,
  C: Colors.RedLight100,
  D: Colors.GreenLight100,
  E: Colors.PurpleLight100,
  F: Colors.cardBackground,
};

type ConfirmedState = { stack: string[]; provenance: number };

type ScenarioContextPayload = {
  confirmedState: ConfirmedState | null;
  retiringKeys: string[];
  log: string[];
  request: (label: string, stack: string[]) => void;
  requestChain: (chain: ChainedOperations) => void;
  requestLater: (operation: DelayedOperation) => void;
  replaceAnimation: StackScreenReplaceAnimation;
  toggleReplaceAnimation: () => void;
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

/**
 * Returns `count` rendered screen keys that are not in `stack`, or `null` if
 * there are not enough of them.
 */
function unusedKeys(stack: string[], count: number): string[] | null {
  const keys = RENDERED_SCREEN_KEYS.filter(key => !stack.includes(key));
  return keys.length >= count ? keys.slice(0, count) : null;
}

type Operation = {
  title: string;
  // Returns the target stack, or `null` if the operation does not apply to the
  // current stack.
  target: (stack: string[]) => string[] | null;
};

const OPERATIONS: Operation[] = [
  {
    title: 'Push 1',
    target: stack => {
      const keys = unusedKeys(stack, 1);
      return keys && [...stack, ...keys];
    },
  },
  {
    title: 'Push 2 (multi-push)',
    target: stack => {
      const keys = unusedKeys(stack, 2);
      return keys && [...stack, ...keys];
    },
  },
  {
    title: 'Pop 1',
    target: stack => (stack.length > 1 ? stack.slice(0, -1) : null),
  },
  {
    title: 'Pop 2 (multi-pop)',
    target: stack => (stack.length > 2 ? stack.slice(0, -2) : null),
  },
  {
    title: 'Pop to root',
    target: stack => (stack.length > 1 ? stack.slice(0, 1) : null),
  },
  {
    title: 'Replace the top',
    target: stack => {
      const keys = unusedKeys(stack, 1);
      return keys && [...stack.slice(0, -1), ...keys];
    },
  },
  {
    title: 'Reset to 1 new screen',
    target: stack => unusedKeys(stack, 1),
  },
  {
    title: 'Replace the root only',
    target: stack => {
      const keys = unusedKeys(stack, 1);
      return keys && stack.length > 1 ? [...keys, ...stack.slice(1)] : null;
    },
  },
  {
    title: 'Remove the screen below the top',
    target: stack =>
      stack.length > 1 ? [...stack.slice(0, -2), ...stack.slice(-1)] : null,
  },
  {
    title: 'Insert 1 below the top',
    target: stack => {
      const keys = unusedKeys(stack, 1);
      return keys && [...stack.slice(0, -1), ...keys, ...stack.slice(-1)];
    },
  },
  {
    title: 'Insert 2 at the bottom',
    target: stack => {
      const keys = unusedKeys(stack, 2);
      return keys && [...keys, ...stack];
    },
  },
];

function pushOne(stack: string[]): string[] | null {
  const keys = unusedKeys(stack, 1);
  return keys && [...stack, ...keys];
}

type ChainedOperations = {
  title: string;
  // Target of the first request, or `null` if it does not apply.
  first: (stack: string[]) => string[] | null;
  // Target of the second request, sent as soon as the first change is
  // confirmed, while its transition still runs. `removedKeys` are the keys the
  // first change removed.
  then: (stack: string[], removedKeys: string[]) => string[] | null;
};

const CHAINED_OPERATIONS: ChainedOperations[] = [
  {
    title: 'Pop the top, then push it back at once',
    first: stack => (stack.length > 1 ? stack.slice(0, -1) : null),
    then: (stack, removedKeys) =>
      removedKeys.length > 0 ? [...stack, ...removedKeys] : null,
  },
  {
    title: 'Push 1, then push 1 more at once',
    first: pushOne,
    then: stack => pushOne(stack),
  },
  {
    title: 'Push 1, then pop 2 at once',
    first: stack => (stack.length > 1 ? pushOne(stack) : null),
    then: stack => (stack.length > 2 ? stack.slice(0, -2) : null),
  },
  {
    title: 'Push 1, then replace the top at once',
    first: pushOne,
    then: stack => {
      const keys = unusedKeys(stack, 1);
      return keys && [...stack.slice(0, -1), ...keys];
    },
  },
];

const DELAYED_REQUEST_SECONDS = 3;

type DelayedOperation = {
  title: string;
  // Target of the request, computed when it is sent, or `null` if it does not
  // apply then.
  target: (stack: string[]) => string[] | null;
};

const DELAYED_OPERATIONS: DelayedOperation[] = [
  { title: 'Push 1', target: pushOne },
  {
    title: 'Pop 1',
    target: stack => (stack.length > 1 ? stack.slice(0, -1) : null),
  },
  { title: 'Request the current stack', target: stack => stack },
];

function ControlPanel({ screenKey }: { screenKey: string }) {
  const {
    confirmedState,
    retiringKeys,
    log,
    request,
    requestChain,
    requestLater,
    replaceAnimation,
    toggleReplaceAnimation,
  } = useScenarioContext();
  const stack = confirmedState?.stack ?? [];

  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      style={[styles.container, { backgroundColor: SCREEN_COLORS[screenKey] }]}
      contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Screen {screenKey}</Text>
      <Text testID="confirmed-state" style={styles.text}>
        Confirmed stack: [{stack.join(', ')}], provenance:{' '}
        {confirmedState?.provenance ?? Provenance.INITIAL}
      </Text>
      <Text testID="retiring-keys" style={styles.text}>
        Removed, not released yet: [{retiringKeys.join(', ')}]
      </Text>

      <Button
        testID="toggle-replace-animation"
        title={`Replace animation: ${replaceAnimation}`}
        onPress={toggleReplaceAnimation}
      />

      <Text style={styles.subheading}>Operations</Text>
      {OPERATIONS.map(operation => {
        const target = operation.target(stack);
        return (
          <Button
            key={operation.title}
            title={
              target
                ? `${operation.title} → [${target.join(', ')}]`
                : `${operation.title} (not possible)`
            }
            disabled={target === null}
            onPress={() => target && request(operation.title, target)}
          />
        );
      })}

      <Text style={styles.subheading}>Two requests in a row</Text>
      {CHAINED_OPERATIONS.map(chain => {
        const target = chain.first(stack);
        return (
          <Button
            key={chain.title}
            title={target ? chain.title : `${chain.title} (not possible)`}
            disabled={target === null}
            onPress={() => requestChain(chain)}
          />
        );
      })}

      <Text style={styles.subheading}>
        In {DELAYED_REQUEST_SECONDS} s (start a back swipe meanwhile)
      </Text>
      {DELAYED_OPERATIONS.map(operation => (
        <Button
          key={operation.title}
          title={`${operation.title} in ${DELAYED_REQUEST_SECONDS} s`}
          onPress={() => requestLater(operation)}
        />
      ))}

      <Text style={styles.subheading}>Events (newest first)</Text>
      {log.map((entry, index) => (
        <Text key={`${index}-${entry}`} style={styles.log}>
          {entry}
        </Text>
      ))}
    </ScrollView>
  );
}

function TestStackNavStateRequestOperations() {
  const nextRequestIdRef = useRef(1);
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
  const [log, setLog] = useState<string[]>([]);
  const [retiringKeys, setRetiringKeys] = useState<string[]>([]);
  // The confirmed stack, for the event handlers to see which keys a change
  // removed.
  const confirmedStackRef = useRef<string[]>([]);
  // The second request of a chain, sent as soon as the first change is
  // confirmed.
  const chainRef = useRef<ChainedOperations | null>(null);
  const [replaceAnimation, setReplaceAnimation] =
    useState<StackScreenReplaceAnimation>('pop');

  const toggleReplaceAnimation = useCallback(() => {
    setReplaceAnimation(previous => (previous === 'pop' ? 'push' : 'pop'));
  }, []);

  const appendLog = useCallback((entry: string) => {
    console.log(`[TestStackNavStateRequestOperations] ${entry}`);
    setLog(previous => [entry, ...previous].slice(0, LOG_LENGTH));
  }, []);

  const request = useCallback(
    (label: string, stack: string[]) => {
      const requestId = nextRequestIdRef.current++;
      const baseProvenance = confirmedState?.provenance ?? Provenance.INITIAL;
      appendLog(
        `request ${requestId} (${label}): [${stack.join(
          ', ',
        )}], base ${baseProvenance}`,
      );
      setNavStateRequest({ requestId, stack, baseProvenance });
    },
    [appendLog, confirmedState],
  );

  const requestChain = useCallback(
    (chain: ChainedOperations) => {
      const target = chain.first(confirmedState?.stack ?? []);
      if (target === null) {
        return;
      }
      chainRef.current = chain;
      request(`${chain.title}, first`, target);
    },
    [confirmedState, request],
  );

  // The latest confirmed state, for requests sent from a timer.
  const confirmedStateRef = useRef<ConfirmedState | null>(null);

  const requestLater = useCallback(
    (operation: DelayedOperation) => {
      appendLog(
        `${operation.title} in ${DELAYED_REQUEST_SECONDS} s: start a back swipe`,
      );
      setTimeout(() => {
        const state = confirmedStateRef.current;
        const stack = state ? operation.target(state.stack) : null;
        if (state === null || stack === null) {
          appendLog(`${operation.title}: not possible now`);
          return;
        }
        const requestId = nextRequestIdRef.current++;
        appendLog(
          `request ${requestId} (${operation.title}, delayed): [${stack.join(
            ', ',
          )}], base ${state.provenance}`,
        );
        setNavStateRequest({
          requestId,
          stack,
          baseProvenance: state.provenance,
        });
      }, DELAYED_REQUEST_SECONDS * 1000);
    },
    [appendLog],
  );

  const onNavStateChanged = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<StackNavStateChangedEvent>) => {
      appendLog(
        `changed: [${nativeEvent.stack.join(', ')}], provenance ${
          nativeEvent.provenance
        }, ${nativeEvent.actionOrigin}`,
      );
      const removedKeys = confirmedStackRef.current.filter(
        key => !nativeEvent.stack.includes(key),
      );
      confirmedStackRef.current = nativeEvent.stack;
      confirmedStateRef.current = {
        stack: nativeEvent.stack,
        provenance: nativeEvent.provenance,
      };
      setRetiringKeys(previous => [...previous, ...removedKeys]);
      setConfirmedState({
        stack: nativeEvent.stack,
        provenance: nativeEvent.provenance,
      });

      const chain = chainRef.current;
      chainRef.current = null;
      const stack = chain?.then(nativeEvent.stack, removedKeys) ?? null;
      if (chain !== null && stack !== null) {
        const requestId = nextRequestIdRef.current++;
        appendLog(
          `request ${requestId} (${chain.title}, then): [${stack.join(
            ', ',
          )}], base ${nativeEvent.provenance}`,
        );
        setNavStateRequest({
          requestId,
          stack,
          baseProvenance: nativeEvent.provenance,
        });
      }
    },
    [appendLog],
  );

  const onScreensReleased = useCallback(
    ({ nativeEvent }: NativeSyntheticEvent<StackScreensReleasedEvent>) => {
      appendLog(`released: [${nativeEvent.screenKeys.join(', ')}]`);
      setRetiringKeys(previous =>
        previous.filter(key => !nativeEvent.screenKeys.includes(key)),
      );
    },
    [appendLog],
  );

  const onNavStateRequestRejected = useCallback(
    ({
      nativeEvent,
    }: NativeSyntheticEvent<StackNavStateRequestRejectedEvent>) => {
      // A rejected first request ends its chain.
      chainRef.current = null;
      appendLog(
        `rejected (${
          nativeEvent.rejectionReason
        }): [${nativeEvent.rejectedStack.join(
          ', ',
        )}]; current [${nativeEvent.stack.join(', ')}]`,
      );
    },
    [appendLog],
  );

  const contextPayload: ScenarioContextPayload = {
    confirmedState,
    retiringKeys,
    log,
    request,
    requestChain,
    requestLater,
    replaceAnimation,
    toggleReplaceAnimation,
  };

  return (
    <ScenarioContext.Provider value={contextPayload}>
      <Stack.Host
        navStateRequest={navStateRequest}
        onNavStateChanged={onNavStateChanged}
        onNavStateRequestRejected={onNavStateRequestRejected}
        onScreensReleased={onScreensReleased}>
        {RENDERED_SCREEN_KEYS.map(screenKey => (
          <Stack.Screen
            key={screenKey}
            screenKey={screenKey}
            replaceAnimation={replaceAnimation}>
            <ControlPanel screenKey={screenKey} />
            <Stack.HeaderConfig title={`Screen ${screenKey}`} />
          </Stack.Screen>
        ))}
      </Stack.Host>
    </ScenarioContext.Provider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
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
    color: Colors.text,
    fontWeight: '600',
  },
  log: {
    fontFamily: 'Courier',
    fontSize: 12,
  },
});

export default createScenario(
  TestStackNavStateRequestOperations,
  scenarioDescription,
);
