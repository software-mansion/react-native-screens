import React, {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { ScrollView } from 'react-native';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  StackContainer,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import type {
  DiscreteSymbolEffectIOS,
  SymbolEffectIOS,
} from 'react-native-screens';
import type {
  StackHeaderConfigProps,
  StackHeaderConfigRef,
  StackHeaderItemVariantIOS,
  StackPlatformIconIOS,
} from 'react-native-screens/components/stack/header';
import { Button, SettingsPicker, SettingsSwitch } from '@apps/shared';
import PressableWithFeedback from '@apps/shared/PressableWithFeedback';
import { scenarioDescription } from './scenario-description';

const INDEFINITE_EFFECTS = {
  none: undefined,
  pulse: { type: 'pulse' },
  variableColor: { type: 'variableColor' },
  scale: { type: 'scale' },
  'bounce (speed 0.5)': { type: 'bounce', speed: 0.5 },
  wiggle: { type: 'wiggle' },
  breathe: { type: 'breathe' },
  rotate: { type: 'rotate' },
} satisfies Record<string, SymbolEffectIOS | undefined>;
type IndefiniteEffectName = keyof typeof INDEFINITE_EFFECTS;

const SYNC_ICONS = {
  'arrow.triangle.2.circlepath': {
    type: 'sfSymbol',
    name: 'arrow.triangle.2.circlepath',
  },
  'arrow.clockwise': { type: 'sfSymbol', name: 'arrow.clockwise' },
  // A custom symbol from the asset catalog.
  'nano.swm (xcasset symbol)': { type: 'xcasset', name: 'nano.swm' },
  // Not a symbol: the effect is ignored with a warning.
  'custom-icon-fill (xcasset image)': {
    type: 'xcasset',
    name: 'custom-icon-fill',
  },
} satisfies Record<string, StackPlatformIconIOS>;
type SyncIconName = keyof typeof SYNC_ICONS;

const DISCRETE_EFFECTS: DiscreteSymbolEffectIOS['type'][] = [
  'bounce',
  'pulse',
  'variableColor',
  'wiggle',
  'breathe',
  'rotate',
];

// Which hook plays the one-shot effect on the wifi item in the commit that adds it.
type WifiItemMode =
  | 'off'
  | 'variableColor from useEffect'
  | 'variableColor from useLayoutEffect';
const WIFI_ITEM_MODES: WifiItemMode[] = [
  'off',
  'variableColor from useEffect',
  'variableColor from useLayoutEffect',
];

function WideItem() {
  return (
    <PressableWithFeedback
      testID="header-wide-item"
      style={{ width: 280, height: 30 }}
    />
  );
}

function buildHeaderConfig(
  syncSymbolEffect: SymbolEffectIOS | undefined,
  syncIcon: StackPlatformIconIOS,
  syncVariant: StackHeaderItemVariantIOS,
  bellFilled: boolean,
  onBellPress: () => void,
  wideItemVisible: boolean,
  starItemVisible: boolean,
  wifiItemVisible: boolean,
): StackHeaderConfigProps {
  return {
    title: 'Symbol effects',
    ios: {
      trailingItems: [
        ...(wideItemVisible
          ? [
              {
                type: 'custom',
                id: 'wide',
                visibilityPriority: 'high',
                render: () => <WideItem />,
              } as const,
            ]
          : []),
        {
          type: 'button',
          id: 'bell',
          icon: { type: 'sfSymbol', name: bellFilled ? 'bell.fill' : 'bell' },
          onPress: onBellPress,
        },
        {
          type: 'button',
          id: 'sync',
          icon: syncIcon,
          variant: syncVariant,
          symbolEffect: syncSymbolEffect,
        },
        ...(starItemVisible
          ? [
              {
                type: 'button',
                id: 'star',
                icon: { type: 'sfSymbol', name: 'star.fill' },
                symbolEffect: { type: 'breathe' },
              } as const,
            ]
          : []),
        ...(wifiItemVisible
          ? [
              {
                type: 'button',
                id: 'wifi',
                icon: { type: 'sfSymbol', name: 'wifi' },
              } as const,
            ]
          : []),
      ],
    },
  };
}

function SymbolEffectScreen() {
  const { setRouteOptions, routeKey, push } = useStackNavigationContext();
  const headerConfigRef = useRef<StackHeaderConfigRef>(null);
  const [indefiniteEffectName, setIndefiniteEffectName] =
    useState<IndefiniteEffectName>('none');
  const [syncIconName, setSyncIconName] = useState<SyncIconName>(
    'arrow.triangle.2.circlepath',
  );
  const [wideItemVisible, setWideItemVisible] = useState(false);
  const [prominent, setProminent] = useState(false);
  const [starItemVisible, setStarItemVisible] = useState(false);
  const [wifiItemMode, setWifiItemMode] = useState<WifiItemMode>('off');
  const [discreteEffect, setDiscreteEffect] =
    useState<DiscreteSymbolEffectIOS['type']>('bounce');
  const [bellFilled, setBellFilled] = useState(false);

  // Changes the icon and bounces it in the same press.
  const onBellPress = useCallback(() => {
    setBellFilled(filled => !filled);
    headerConfigRef.current?.ios?.triggerItemSymbolEffect('bell', {
      type: 'bounce',
    });
  }, []);

  const headerConfig = useMemo(
    () =>
      buildHeaderConfig(
        INDEFINITE_EFFECTS[indefiniteEffectName],
        SYNC_ICONS[syncIconName],
        prominent ? 'prominent' : 'plain',
        bellFilled,
        onBellPress,
        wideItemVisible,
        starItemVisible,
        wifiItemMode !== 'off',
      ),
    [
      indefiniteEffectName,
      syncIconName,
      prominent,
      bellFilled,
      onBellPress,
      wideItemVisible,
      starItemVisible,
      wifiItemMode,
    ],
  );

  useLayoutEffect(() => {
    setRouteOptions(routeKey, { headerConfig, headerConfigRef });
  }, [headerConfig, setRouteOptions, routeKey]);

  useEffect(() => {
    if (wifiItemMode === 'variableColor from useEffect') {
      headerConfigRef.current?.ios?.triggerItemSymbolEffect('wifi', {
        type: 'variableColor',
      });
    }
  }, [wifiItemMode]);

  useLayoutEffect(() => {
    if (wifiItemMode === 'variableColor from useLayoutEffect') {
      headerConfigRef.current?.ios?.triggerItemSymbolEffect('wifi', {
        type: 'variableColor',
      });
    }
  }, [wifiItemMode]);

  // The controls follow the order of the steps in scenario.md.
  return (
    <ScrollView contentInsetAdjustmentBehavior="automatic">
      <SettingsPicker<IndefiniteEffectName>
        testID="sync-symbol-effect-picker"
        label="sync symbolEffect"
        value={indefiniteEffectName}
        onValueChange={setIndefiniteEffectName}
        items={Object.keys(INDEFINITE_EFFECTS) as IndefiniteEffectName[]}
        closeOnSelect
      />
      <SettingsPicker<SyncIconName>
        testID="sync-icon-picker"
        label="sync icon"
        value={syncIconName}
        onValueChange={setSyncIconName}
        items={Object.keys(SYNC_ICONS) as SyncIconName[]}
        closeOnSelect
      />
      <SettingsSwitch
        testID="wide-item-switch"
        label="wide item (forces overflow)"
        value={wideItemVisible}
        onValueChange={setWideItemVisible}
      />
      <SettingsSwitch
        testID="sync-prominent-switch"
        label="sync variant prominent"
        value={prominent}
        onValueChange={setProminent}
      />
      <SettingsSwitch
        testID="star-item-switch"
        label="star item with breathe"
        value={starItemVisible}
        onValueChange={setStarItemVisible}
      />
      <SettingsPicker<WifiItemMode>
        testID="wifi-item-picker"
        label="wifi item"
        value={wifiItemMode}
        onValueChange={setWifiItemMode}
        items={WIFI_ITEM_MODES}
        closeOnSelect
      />
      <SettingsPicker<DiscreteSymbolEffectIOS['type']>
        testID="one-shot-effect-picker"
        label="one-shot effect"
        value={discreteEffect}
        onValueChange={setDiscreteEffect}
        items={DISCRETE_EFFECTS}
        closeOnSelect
      />
      <Button
        testID="trigger-bell-symbol-effect-button"
        title={`trigger ${discreteEffect} on bell item`}
        onPress={() =>
          headerConfigRef.current?.ios?.triggerItemSymbolEffect('bell', {
            type: discreteEffect,
          })
        }
      />
      <Button
        testID="open-demo-button"
        title="Open demo: 3 items, indefinite + one-shot"
        onPress={() => push('Demo')}
      />
      <Button
        testID="open-demo-and-change-button"
        title="Open demo; while it covers this screen, switch sync symbolEffect none/pulse and trigger bell"
        onPress={() => {
          push('Demo');
          // Runs while this screen is covered by the demo screen.
          setTimeout(() => {
            setIndefiniteEffectName(name =>
              name === 'none' ? 'pulse' : 'none',
            );
            headerConfigRef.current?.ios?.triggerItemSymbolEffect('bell', {
              type: 'bounce',
            });
          }, 1000);
        }}
      />
    </ScrollView>
  );
}

// Each item runs an indefinite effect and plays a one-shot effect of another kind when pressed.
const DEMO_ITEMS: {
  id: string;
  symbol: string;
  indefinite: SymbolEffectIOS;
  oneShot: DiscreteSymbolEffectIOS;
}[] = [
  {
    id: 'sync',
    symbol: 'arrow.triangle.2.circlepath',
    indefinite: { type: 'rotate' },
    oneShot: { type: 'bounce' },
  },
  {
    id: 'wifi',
    symbol: 'wifi',
    indefinite: { type: 'variableColor' },
    oneShot: { type: 'wiggle' },
  },
  {
    id: 'heart',
    symbol: 'heart.fill',
    indefinite: { type: 'pulse' },
    oneShot: { type: 'bounce' },
  },
];

function SymbolEffectDemoScreen() {
  const { setRouteOptions, routeKey } = useStackNavigationContext();
  const headerConfigRef = useRef<StackHeaderConfigRef>(null);

  useLayoutEffect(() => {
    const headerConfig: StackHeaderConfigProps = {
      title: 'Demo',
      ios: {
        trailingItems: DEMO_ITEMS.map(item => ({
          type: 'button',
          id: item.id,
          icon: { type: 'sfSymbol', name: item.symbol },
          symbolEffect: item.indefinite,
          onPress: () =>
            headerConfigRef.current?.ios?.triggerItemSymbolEffect(
              item.id,
              item.oneShot,
            ),
        })),
      },
    };
    setRouteOptions(routeKey, { headerConfig, headerConfigRef });
  }, [setRouteOptions, routeKey]);

  return null;
}

export function TestStackHeaderItemSymbolEffectIOS() {
  return (
    <StackContainer
      routeConfigs={[
        { name: 'Home', element: <SymbolEffectScreen /> },
        { name: 'Demo', element: <SymbolEffectDemoScreen /> },
      ]}
    />
  );
}

export default createScenario(
  TestStackHeaderItemSymbolEffectIOS,
  scenarioDescription,
);
