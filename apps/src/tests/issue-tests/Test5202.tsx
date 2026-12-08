import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import {
  ActivityIndicator,
  Button,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { NavigationContainer, useFocusEffect } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  type NativeStackNavigationProp,
  type NativeStackScreenProps,
} from '@react-navigation/native-stack';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5202.
//
// Detail moves a view inside itself (a wrapper View gets flattened, or keyed
// children swap places) and leaves the stack right after. Each step of a move
// is committed separately, from a layout effect of the previous one, and so is
// the leave: the commits are mounted together. On Android (Fabric), the
// removal transition of Detail used to start before the commits with the moves
// were mounted, so a moved view kept its old parent and the app crashed with
// "addViewAt: failed to insert view".
//
// "Run" repeats open Detail -> move + leave -> back on Home. Completed rounds
// are logged as "Test5202: round N done" and shown on Home.

type Content =
  | { kind: 'label'; wrapped: boolean; spinner: boolean }
  | { kind: 'row'; keys: string[] };

const label = (wrapped: boolean, spinner = false): Content => ({
  kind: 'label',
  wrapped,
  spinner,
});
const row = (...keys: string[]): Content => ({ kind: 'row', keys });

// What Detail renders at each step of a move. Step 0 is the initial render.
const MOVES = {
  // The label moves from the wrapper up to the button.
  flatten: [label(true), label(false)],
  // The boxes swap places.
  reorder: [row('a', 'b'), row('b', 'a')],
  // The label moves, then a spinner replaces it.
  flattenThenDelete: [label(true), label(false), label(false, true)],
  // The boxes swap places, then box a is deleted.
  reorderThenDelete: [row('a', 'b'), row('b', 'a'), row('b')],
  // The label moves up to the button and back into a new wrapper.
  flattenAndBack: [label(true), label(false), label(true)],
  // The boxes swap places and back.
  reorderAndBack: [row('a', 'b'), row('b', 'a'), row('a', 'b')],
} satisfies Record<string, Content[]>;

type Move = keyof typeof MOVES;
type Presentation = 'card' | 'modal' | 'formSheet' | 'transparentModal';
type Leave = 'goBack' | 'replace';
type Timing = 'sameHandler' | 'layoutEffect' | 'effect' | 'nextFrame';

type Config = {
  move: Move;
  presentation: Presentation;
  leave: Leave;
  timing: Timing;
};

type RouteParamList = {
  Home: undefined;
  Detail: undefined;
  Next: undefined;
};

type RunState = {
  config: Config;
  setConfig: (config: Config) => void;
  remaining: React.MutableRefObject<number>;
  completed: number;
  setCompleted: React.Dispatch<React.SetStateAction<number>>;
};

const ROUNDS = 5;
const OPEN_DELAY_MS = 150;
const LEAVE_DELAY_MS = 400;

const Stack = createNativeStackNavigator<RouteParamList>();
const RunContext = createContext<RunState | null>(null);

const useRun = () => {
  const run = useContext(RunContext);
  if (run === null) {
    throw new Error('[Test5202] RunContext is missing');
  }
  return run;
};

function Choice<T extends string>({
  title,
  options,
  value,
  onChange,
}: {
  title: string;
  options: readonly T[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <View style={styles.choice}>
      <Text style={styles.choiceTitle}>{title}</Text>
      <View style={styles.choiceOptions}>
        {options.map(option => (
          <Button
            key={option}
            testID={`test5202-${title}-${option}`}
            title={option === value ? `[${option}]` : option}
            onPress={() => onChange(option)}
          />
        ))}
      </View>
    </View>
  );
}

function Home({ navigation }: NativeStackScreenProps<RouteParamList, 'Home'>) {
  const { config, setConfig, remaining, completed, setCompleted } = useRun();

  useFocusEffect(
    useCallback(() => {
      if (remaining.current <= 0) {
        return;
      }
      remaining.current -= 1;
      const round = ROUNDS - remaining.current;
      console.log(`Test5202: round ${round} done`);
      setCompleted(round);
      if (remaining.current <= 0) {
        return;
      }
      const timeout = setTimeout(
        () => navigation.navigate('Detail'),
        OPEN_DELAY_MS,
      );
      return () => clearTimeout(timeout);
    }, [navigation, remaining, setCompleted]),
  );

  const run = (rounds: number) => {
    remaining.current = rounds;
    setCompleted(0);
    navigation.navigate('Detail');
  };

  return (
    <View style={styles.home}>
      <Choice
        title="move"
        options={Object.keys(MOVES) as Move[]}
        value={config.move}
        onChange={move => setConfig({ ...config, move })}
      />
      <Choice
        title="presentation"
        options={['card', 'modal', 'formSheet', 'transparentModal'] as const}
        value={config.presentation}
        onChange={presentation => setConfig({ ...config, presentation })}
      />
      <Choice
        title="leave"
        options={['goBack', 'replace'] as const}
        value={config.leave}
        onChange={leave => setConfig({ ...config, leave })}
      />
      <Choice
        title="timing"
        options={
          ['sameHandler', 'layoutEffect', 'effect', 'nextFrame'] as const
        }
        value={config.timing}
        onChange={timing => setConfig({ ...config, timing })}
      />
      <Button
        testID="test5202-open"
        title="Open Detail"
        onPress={() => run(0)}
      />
      <Button
        testID="test5202-run"
        title={`Run ${ROUNDS} rounds`}
        onPress={() => run(ROUNDS)}
      />
      <Text testID="test5202-completed">Completed rounds: {completed}</Text>
      {completed === ROUNDS && <Text testID="test5202-finished">Finished</Text>}
    </View>
  );
}

function MovingContent({ content }: { content: Content }) {
  if (content.kind === 'row') {
    return (
      <View style={styles.row}>
        {content.keys.map(key => (
          <View key={key} style={[styles.box, key === 'b' && styles.boxB]} />
        ))}
      </View>
    );
  }
  // The wrapper has a native view only while its opacity is not 1. Without
  // it, Fabric flattens the wrapper and moves its child up to the button.
  return (
    <View style={styles.fakeButton}>
      <View style={content.wrapped ? styles.dimmed : undefined}>
        {content.spinner ? (
          <ActivityIndicator color="white" />
        ) : (
          <Text style={styles.fakeButtonLabel}>LABEL</Text>
        )}
      </View>
    </View>
  );
}

function Detail({
  navigation,
}: NativeStackScreenProps<RouteParamList, 'Detail'>) {
  const { config, remaining } = useRun();
  const [step, setStep] = useState(0);
  const steps: Content[] = MOVES[config.move];
  const lastStep = steps.length - 1;

  const leave = useCallback(
    (nav: NativeStackNavigationProp<RouteParamList, 'Detail'>) => {
      if (config.leave === 'replace') {
        nav.replace('Next');
      } else {
        nav.goBack();
      }
    },
    [config.leave],
  );

  const moveAndLeave = useCallback(() => {
    // Starts the move. With `sameHandler`, the screen is removed in the same
    // commit as the first step; otherwise in a commit after the last one.
    setStep(1);
    if (config.timing === 'sameHandler') {
      leave(navigation);
    }
  }, [config.timing, leave, navigation]);

  useLayoutEffect(() => {
    if (step === 0) {
      return;
    }
    if (step < lastStep) {
      setStep(step + 1);
    } else if (config.timing === 'layoutEffect') {
      leave(navigation);
    }
  }, [step, lastStep, config.timing, leave, navigation]);

  useEffect(() => {
    if (step === 0 || step < lastStep) {
      return;
    }
    if (config.timing === 'effect') {
      leave(navigation);
    } else if (config.timing === 'nextFrame') {
      requestAnimationFrame(() => leave(navigation));
    }
  }, [step, lastStep, config.timing, leave, navigation]);

  useEffect(() => {
    if (remaining.current <= 0) {
      return;
    }
    const timeout = setTimeout(moveAndLeave, LEAVE_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [moveAndLeave, remaining]);

  return (
    <View style={styles.detail}>
      <Text style={styles.detailText}>DETAIL CONTENT</Text>
      <MovingContent content={steps[step]} />
      <Button
        testID="test5202-move-and-leave"
        title="Move and leave"
        onPress={moveAndLeave}
      />
    </View>
  );
}

function Next({ navigation }: NativeStackScreenProps<RouteParamList, 'Next'>) {
  const { remaining } = useRun();

  useEffect(() => {
    if (remaining.current <= 0) {
      return;
    }
    const timeout = setTimeout(() => navigation.goBack(), LEAVE_DELAY_MS);
    return () => clearTimeout(timeout);
  }, [navigation, remaining]);

  return (
    <View style={styles.next}>
      <Text>Detail was replaced.</Text>
      <Button
        testID="test5202-next-back"
        title="Go back"
        onPress={() => navigation.goBack()}
      />
    </View>
  );
}

export default function App() {
  const [config, setConfig] = useState<Config>({
    move: 'flatten',
    presentation: 'modal',
    leave: 'goBack',
    timing: 'layoutEffect',
  });
  const remaining = useRef(0);
  const [completed, setCompleted] = useState(0);

  return (
    <RunContext.Provider
      value={{ config, setConfig, remaining, completed, setCompleted }}>
      <NavigationContainer>
        <Stack.Navigator>
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen
            name="Detail"
            component={Detail}
            options={{ presentation: config.presentation }}
          />
          <Stack.Screen name="Next" component={Next} />
        </Stack.Navigator>
      </NavigationContainer>
    </RunContext.Provider>
  );
}

const styles = StyleSheet.create({
  home: {
    flex: 1,
    gap: 8,
    padding: 16,
  },
  choice: {
    gap: 4,
  },
  choiceTitle: {
    fontWeight: '700',
  },
  choiceOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 4,
  },
  detail: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 24,
    backgroundColor: '#ff8c00',
  },
  detailText: {
    fontSize: 32,
    fontWeight: '700',
  },
  fakeButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#1f6feb',
  },
  dimmed: {
    opacity: 0.5,
  },
  fakeButtonLabel: {
    color: 'white',
    fontSize: 20,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  box: {
    width: 80,
    height: 80,
    backgroundColor: 'tomato',
  },
  boxB: {
    backgroundColor: 'steelblue',
  },
  next: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: '#cfe8ff',
  },
});
