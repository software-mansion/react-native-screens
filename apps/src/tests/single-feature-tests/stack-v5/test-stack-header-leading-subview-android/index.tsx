import React, {
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  Button,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
} from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import {
  type StackDirection,
  type StackHeaderConfigProps,
  ScrollViewMarker,
} from 'react-native-screens';

const SHORT_TITLE = 'Leading';
const LONG_TITLE = 'A much longer title that does not fit in the header';
const PUSH_LABEL = 'Push screen (adds a back button)';

const PROBE_HEIGHT = 32;
const INPUT_WIDTH = 120;

// Each picker's options are the single source of truth; the option union type is
// derived from the array so the two can never drift apart.
const options = <const T extends string>(...values: T[]): T[] => values;

// Widths in dp. Without a back button, 240 reaches the middle of any app bar
// narrower than 512dp.
const LEADING_OPTIONS = options('48', '140', '240', 'input', 'none');
const DIRECTIONS: StackDirection[] = ['ltr', 'rtl'];
const HEADER_TYPES = options('small', 'medium');

export type LeadingOption = (typeof LEADING_OPTIONS)[number];
export type HeaderType = (typeof HEADER_TYPES)[number];

interface Config {
  type: HeaderType;
  leading: LeadingOption;
  title: string;
  subtitle: boolean;
  titleCentered: boolean;
  direction: StackDirection;
}

const DEFAULT_CONFIG: Config = {
  type: 'small',
  leading: '48',
  title: SHORT_TITLE,
  subtitle: false,
  titleCentered: false,
  direction: 'ltr',
};

const ConfigContext = React.createContext<{
  config: Config;
  updateConfig: <K extends keyof Config>(key: K, value: Config[K]) => void;
  reset: () => void;
  presses: number;
  press: () => void;
}>({
  config: DEFAULT_CONFIG,
  updateConfig: () => {},
  reset: () => {},
  presses: 0,
  press: () => {},
});

function LeadingContent({
  leading,
  onPress,
  onChangeText,
}: {
  leading: Exclude<LeadingOption, 'none'>;
  onPress: () => void;
  onChangeText: (text: string) => void;
}) {
  if (leading === 'input') {
    return (
      <TextInput
        style={styles.input}
        placeholder="Type here"
        onChangeText={onChangeText}
      />
    );
  }

  const width = Number(leading);
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.probe,
        { width },
        pressed && styles.probePressed,
      ]}>
      <Text style={styles.probeLabel}>{`L·${width}`}</Text>
    </Pressable>
  );
}

function TestStackHeaderLeadingSubview() {
  const [config, setConfig] = useState<Config>(DEFAULT_CONFIG);
  const [presses, setPresses] = useState(0);

  const updateConfig = useCallback(
    <K extends keyof Config>(key: K, value: Config[K]) => {
      setConfig(prev => ({ ...prev, [key]: value }));
    },
    [],
  );
  const press = useCallback(() => setPresses(n => n + 1), []);
  const reset = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    setPresses(0);
  }, []);

  return (
    <ConfigContext.Provider
      value={{ config, updateConfig, reset, presses, press }}>
      <StackContainer
        direction={config.direction}
        routeConfigs={[
          { name: 'Root', element: <ConfigScreen /> },
          { name: 'Pushed', element: <ConfigScreen /> },
        ]}
      />
    </ConfigContext.Provider>
  );
}

function useApplyHeaderConfig() {
  const { config, updateConfig, press } = useContext(ConfigContext);
  const { setRouteOptions, routeKey } = useStackNavigationContext();

  const headerConfig = useMemo<StackHeaderConfigProps>(() => {
    const { leading } = config;
    return {
      title: config.title,
      subtitle: config.subtitle ? 'Subtitle' : undefined,
      android: {
        type: config.type,
        titleCentered: config.titleCentered,
        leadingSubview:
          leading === 'none'
            ? undefined
            : {
                render: () => (
                  <LeadingContent
                    leading={leading}
                    onPress={press}
                    onChangeText={text => updateConfig('title', text)}
                  />
                ),
              },
      },
    };
  }, [config, updateConfig, press]);

  useEffect(() => {
    setRouteOptions(routeKey, { headerConfig });
  }, [headerConfig, setRouteOptions, routeKey]);
}

function ConfigScreen() {
  const { config, updateConfig, reset, presses } = useContext(ConfigContext);
  const { push } = useStackNavigationContext();
  useApplyHeaderConfig();

  return (
    <ScrollViewMarker style={styles.scrollViewMarker}>
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled">
        <Text style={styles.readout}>{`Presses: ${presses}`}</Text>
        <SettingsPicker<HeaderType>
          label="type"
          value={config.type}
          onValueChange={v => updateConfig('type', v)}
          items={HEADER_TYPES}
        />
        <SettingsPicker<LeadingOption>
          label="leadingSubview"
          value={config.leading}
          onValueChange={v => updateConfig('leading', v)}
          items={LEADING_OPTIONS}
        />
        <Button
          title="Short title"
          onPress={() => updateConfig('title', SHORT_TITLE)}
        />
        <Button
          title="Long title"
          onPress={() => updateConfig('title', LONG_TITLE)}
        />
        <SettingsSwitch
          label="subtitle"
          value={config.subtitle}
          onValueChange={v => updateConfig('subtitle', v)}
        />
        <SettingsSwitch
          label="titleCentered"
          value={config.titleCentered}
          onValueChange={v => updateConfig('titleCentered', v)}
        />
        <SettingsPicker<StackDirection>
          label="direction"
          value={config.direction}
          onValueChange={v => updateConfig('direction', v)}
          items={DIRECTIONS}
        />
        <Button title={PUSH_LABEL} onPress={() => push('Pushed')} />
        <Button title="Reset" onPress={reset} />
      </ScrollView>
    </ScrollViewMarker>
  );
}

const styles = StyleSheet.create({
  scrollViewMarker: {
    flex: 1,
  },
  scroll: {
    backgroundColor: Colors.cardBackground,
  },
  content: {
    padding: 16,
    gap: 6,
  },
  readout: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  probe: {
    height: PROBE_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.PurpleLight60,
  },
  probePressed: {
    backgroundColor: Colors.PurpleLight100,
  },
  probeLabel: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  input: {
    width: INPUT_WIDTH,
    height: PROBE_HEIGHT,
    paddingVertical: 0,
    paddingHorizontal: 8,
    borderWidth: 1,
    borderColor: Colors.cardBorder,
    backgroundColor: Colors.White,
  },
});

export default createScenario(
  TestStackHeaderLeadingSubview,
  scenarioDescription,
);
