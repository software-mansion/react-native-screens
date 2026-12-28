import React, { useCallback, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  ScreenStack,
  ScreenStackItem,
  Tabs,
  type TabsHostNavStateRequest,
} from 'react-native-screens';

// Tab bar of `TabsHost` hidden on pushed screens with `hideTabBarWhenPushed` (iOS 18+).
// Check: push / pop with the back button, interactive pop (finished and cancelled), switching tabs
// with a pushed screen on top, and `tabBarHidden` of the host combined with the prop.

type Options = {
  hideTabBarWhenPushed: boolean;
  hostTabBarHidden: boolean;
};

function Controls({
  options,
  setOptions,
}: {
  options: Options;
  setOptions: React.Dispatch<React.SetStateAction<Options>>;
}) {
  return (
    <>
      <Button
        title={`hideTabBarWhenPushed: ${options.hideTabBarWhenPushed}`}
        onPress={() =>
          setOptions(o => ({
            ...o,
            hideTabBarWhenPushed: !o.hideTabBarWhenPushed,
          }))
        }
      />
      <Button
        title={`TabsHost tabBarHidden: ${options.hostTabBarHidden}`}
        onPress={() =>
          setOptions(o => ({ ...o, hostTabBarHidden: !o.hostTabBarHidden }))
        }
      />
    </>
  );
}

type TabKey = 'stack-a' | 'stack-b' | 'plain';

function TabButtons({
  current,
  selectTab,
}: {
  current: TabKey;
  selectTab: (key: TabKey) => void;
}) {
  return (
    <>
      {(['stack-a', 'stack-b', 'plain'] as const)
        .filter(key => key !== current)
        .map(key => (
          <Button
            key={key}
            title={`Select ${key}`}
            onPress={() => selectTab(key)}
          />
        ))}
    </>
  );
}

function StackTab({
  tabKey,
  options,
  setOptions,
  selectTab,
}: {
  tabKey: TabKey;
  options: Options;
  setOptions: React.Dispatch<React.SetStateAction<Options>>;
  selectTab: (key: TabKey) => void;
}) {
  const [depth, setDepth] = useState(0);
  const [stackShown, setStackShown] = useState(true);
  const push = useCallback(() => setDepth(d => d + 1), []);

  if (!stackShown) {
    return (
      <View style={styles.screen}>
        <Text style={styles.description}>
          The stack was removed: the tab bar shows here.
        </Text>
        <Button
          title="Show the stack"
          onPress={() => {
            setDepth(0);
            setStackShown(true);
          }}
        />
      </View>
    );
  }

  return (
    <ScreenStack style={styles.fill}>
      <ScreenStackItem screenId="root" headerConfig={{ title: tabKey }}>
        <View style={styles.screen}>
          <Text style={styles.description}>
            The tab bar stays on the root screen of the stack.
          </Text>
          <Controls options={options} setOptions={setOptions} />
          <Button title="Push" onPress={push} />
        </View>
      </ScreenStackItem>
      {Array.from({ length: depth }, (_, index) => (
        <ScreenStackItem
          key={index}
          screenId={`pushed-${index + 1}`}
          headerConfig={{ title: `${tabKey} pushed ${index + 1}` }}
          hideTabBarWhenPushed={options.hideTabBarWhenPushed}
          onDismissed={e => setDepth(d => d - e.nativeEvent.dismissCount)}>
          <View style={styles.screen}>
            <Text style={styles.description}>
              Go back with the back button or the swipe gesture, also cancelling
              it halfway. Selecting another tab here can only be done
              programmatically, as the tab bar is hidden.
            </Text>
            <Controls options={options} setOptions={setOptions} />
            <Button title="Push" onPress={push} />
            <TabButtons current={tabKey} selectTab={selectTab} />
            <Button
              title="Remove the stack"
              onPress={() => setStackShown(false)}
            />
          </View>
        </ScreenStackItem>
      ))}
    </ScreenStack>
  );
}

export default function Test5501() {
  const [nav, setNav] = useState<TabsHostNavStateRequest>({
    selectedScreenKey: 'stack-a',
    baseProvenance: 0,
  });
  const selectTab = useCallback(
    (selectedScreenKey: TabKey) =>
      setNav(n => ({ selectedScreenKey, baseProvenance: n.baseProvenance })),
    [],
  );
  const [options, setOptions] = useState<Options>({
    hideTabBarWhenPushed: true,
    hostTabBarHidden: false,
  });

  return (
    <Tabs.Host
      tabBarHidden={options.hostTabBarHidden}
      navStateRequest={nav}
      onTabSelected={e =>
        setNav({
          selectedScreenKey: e.nativeEvent.selectedScreenKey,
          baseProvenance: e.nativeEvent.provenance,
        })
      }>
      {(['stack-a', 'stack-b'] as const).map(key => (
        <Tabs.Screen
          key={key}
          screenKey={key}
          title={key}
          ios={{ icon: { type: 'sfSymbol', name: 'square.stack' } }}>
          <StackTab
            tabKey={key}
            options={options}
            setOptions={setOptions}
            selectTab={selectTab}
          />
        </Tabs.Screen>
      ))}
      <Tabs.Screen
        screenKey="plain"
        title="plain"
        ios={{ icon: { type: 'sfSymbol', name: 'square' } }}>
        <View style={styles.screen}>
          <Text style={styles.description}>
            A tab without a stack: the tab bar shows here.
          </Text>
          <TabButtons current="plain" selectTab={selectTab} />
        </View>
      </Tabs.Screen>
    </Tabs.Host>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  screen: {
    flex: 1,
    padding: 16,
    paddingTop: 120,
    gap: 12,
    backgroundColor: '#fff',
  },
  description: { fontSize: 14 },
});
