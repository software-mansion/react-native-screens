// @ts-nocheck: TVEventControl / hasTVPreferredFocus / Pressable focused state are tvOS-only.

import React from 'react';
import {
  BackHandler,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TVEventControl,
  View,
} from 'react-native';
import {
  Screen,
  ScreenStack,
  ScreenStackHeaderConfig,
  Tabs,
  type TabsHostNavStateRequest,
} from 'react-native-screens';

/**
 * tvOS: Menu pressed while a modal is still animating in.
 *
 * Structure: root ScreenStack > Tabs > ScreenStack (Home > Detail). The modals are presented by the root stack.
 *
 * 1. Select "Push Detail".
 * 2. Select "Open modal", and press Menu right away, before the fade ends.
 *
 * Expected: the modal closes and Detail is still there ("Popped by UIKit: 0").
 * Without the fix: Detail is popped underneath the modal, which stays open ("Popped by UIKit: 1").
 *
 * Also check: Menu once the modal is open closes it, Menu on Detail goes back to Home.
 */

type Status = {
  underneath: 'Home' | 'Detail';
  poppedByUIKit: number;
  closedByBackHandler: number;
};

function StatusText({ status }: { status: Status }) {
  return (
    <View style={styles.status}>
      <Text style={styles.statusText}>
        Screen in the tab: {status.underneath}
      </Text>
      <Text style={styles.statusText}>
        Popped by UIKit: {status.poppedByUIKit}
      </Text>
      <Text style={styles.statusText}>
        Modals closed by BackHandler: {status.closedByBackHandler}
      </Text>
    </View>
  );
}

type ActionButtonProps = {
  label: string;
  onPress: () => void;
  autoFocus?: boolean;
};

function ActionButton({ label, onPress, autoFocus }: ActionButtonProps) {
  return (
    <Pressable
      hasTVPreferredFocus={autoFocus}
      style={({ focused }) => [styles.button, focused && styles.buttonFocused]}
      onPress={onPress}>
      <Text style={styles.buttonLabel}>{label}</Text>
    </Pressable>
  );
}

export default function TestTVMenuWhileModalOpens() {
  const [nav, setNav] = React.useState<TabsHostNavStateRequest>({
    selectedScreenKey: 'first',
    baseProvenance: 0,
  });
  const [showDetail, setShowDetail] = React.useState(false);
  const [modalCount, setModalCount] = React.useState(0);
  const [poppedByUIKit, setPoppedByUIKit] = React.useState(0);
  const [closedByBackHandler, setClosedByBackHandler] = React.useState(0);

  React.useEffect(() => {
    // The other example apps list this screen too, and have no TVEventControl.
    if (!Platform.isTV) {
      return;
    }
    TVEventControl.enableTVMenuKey();
    return () => TVEventControl.disableTVMenuKey();
  }, []);

  React.useEffect(() => {
    if (modalCount === 0) {
      return;
    }
    const subscription = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        setModalCount(count => Math.max(0, count - 1));
        setClosedByBackHandler(count => count + 1);
        return true;
      },
    );
    return () => subscription.remove();
  }, [modalCount]);

  const status: Status = {
    underneath: showDetail ? 'Detail' : 'Home',
    poppedByUIKit,
    closedByBackHandler,
  };

  const closeModal = () => setModalCount(count => Math.max(0, count - 1));

  const tabContent = (
    <ScreenStack style={styles.fill}>
      <Screen
        key="home"
        activityState={2}
        isNativeStack
        style={StyleSheet.absoluteFill}>
        <ScreenStackHeaderConfig title="Home" />
        <View style={styles.screen}>
          <StatusText status={status} />
          <ActionButton
            label="Push Detail"
            onPress={() => setShowDetail(true)}
          />
        </View>
      </Screen>
      {showDetail && (
        <Screen
          key="detail"
          activityState={2}
          isNativeStack
          style={StyleSheet.absoluteFill}
          onDismissed={() => {
            setShowDetail(false);
            setPoppedByUIKit(count => count + 1);
          }}>
          <ScreenStackHeaderConfig title="Detail" />
          <View style={[styles.screen, styles.detail]}>
            <StatusText status={status} />
            <ActionButton
              autoFocus
              label="Open modal"
              onPress={() => setModalCount(1)}
            />
          </View>
        </Screen>
      )}
    </ScreenStack>
  );

  return (
    <ScreenStack style={styles.fill}>
      <Screen
        key="tabs"
        activityState={2}
        isNativeStack
        style={StyleSheet.absoluteFill}>
        <ScreenStackHeaderConfig hidden />
        <Tabs.Host
          navStateRequest={nav}
          onTabSelected={e =>
            setNav({
              selectedScreenKey: e.nativeEvent.selectedScreenKey,
              baseProvenance: e.nativeEvent.provenance,
            })
          }>
          <Tabs.Screen screenKey="first" title="First">
            {tabContent}
          </Tabs.Screen>
          <Tabs.Screen screenKey="second" title="Second">
            <View style={styles.screen}>
              <StatusText status={status} />
            </View>
          </Tabs.Screen>
        </Tabs.Host>
      </Screen>
      {Array.from({ length: modalCount }, (_, index) => (
        <Screen
          key={`modal-${index}`}
          activityState={2}
          isNativeStack
          stackPresentation="transparentModal"
          stackAnimation="fade"
          style={StyleSheet.absoluteFill}
          onDismissed={closeModal}>
          <View style={styles.backdrop}>
            <View style={styles.modal}>
              <Text style={styles.title}>Modal {index + 1}</Text>
              <StatusText status={status} />
              <ActionButton
                autoFocus
                label="Open another modal"
                onPress={() => setModalCount(index + 2)}
              />
              <ActionButton label="Close" onPress={closeModal} />
            </View>
          </View>
        </Screen>
      ))}
    </ScreenStack>
  );
}

const styles = StyleSheet.create({
  fill: {
    flex: 1,
  },
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  detail: {
    backgroundColor: '#f3f0ff',
  },
  backdrop: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'flex-end',
    backgroundColor: 'rgba(0, 0, 0, 0.4)',
  },
  modal: {
    alignItems: 'center',
    marginRight: Platform.isTV ? 80 : 16,
    padding: 40,
    borderRadius: 16,
    backgroundColor: '#ffe9c7',
  },
  title: {
    color: '#111111',
    fontSize: Platform.isTV ? 40 : 20,
    fontWeight: '700',
    marginBottom: 16,
  },
  status: {
    alignItems: 'center',
    marginBottom: 24,
  },
  statusText: {
    color: '#0a7a36',
    fontSize: Platform.isTV ? 32 : 18,
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#2b2b33',
    paddingHorizontal: 32,
    paddingVertical: Platform.isTV ? 20 : 12,
    borderRadius: 8,
    marginTop: 8,
  },
  buttonFocused: {
    backgroundColor: '#4c8dff',
  },
  buttonLabel: {
    color: '#ffffff',
    fontSize: Platform.isTV ? 28 : 16,
    fontWeight: '600',
  },
});
