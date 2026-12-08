import React, { useEffect, useRef, useState } from 'react';
import {
  Button,
  Linking,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { GestureDetectorProvider } from 'react-native-screens/gesture-handler';
import { DarkColors, LightColors } from '@apps/shared/styling';
import { type DeepLinkResolution, resolveDeepLink } from './resolveDeepLink';

type LinkState =
  | { status: 'pending' }
  | { status: 'resolved'; resolution: DeepLinkResolution; id: number };

// The app root, not a stack screen, so split scenarios work. See README.md.
function DeepLinkScreen({
  component: Component,
}: {
  component: React.ComponentType;
}) {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <GestureDetectorProvider>
        <Component />
      </GestureDetectorProvider>
    </GestureHandlerRootView>
  );
}

// Makes a typo in a link visible: FabricExample hides LogBox warnings.
function DeepLinkError({
  message,
  onOpenList,
}: {
  message: string;
  onOpenList: () => void;
}) {
  const colors = useColorScheme() === 'dark' ? DarkColors : LightColors;
  return (
    <View
      style={[styles.error, { backgroundColor: colors.background }]}
      testID="deep-link-error">
      <Text style={[styles.errorTitle, { color: colors.text }]}>
        Cannot open deep link
      </Text>
      <Text style={{ color: colors.text }} testID="deep-link-error-message">
        {message}
      </Text>
      <Button
        title="Open examples list"
        onPress={onOpenList}
        testID="deep-link-error-open-examples-list"
      />
    </View>
  );
}

/**
 * Renders the screen a `fabricexample://` deep link points to, or `fallback`
 * (the examples list). See README.md for the link format and behaviour.
 */
export function DeepLinkRoot({
  fallback: Fallback,
}: {
  fallback: React.ComponentType;
}) {
  const [state, setState] = useState<LinkState>({ status: 'pending' });

  // Each shown root gets a new id, used as its key, so it always remounts.
  const nextId = useRef(0);

  useEffect(() => {
    let isMounted = true;
    const open = (url: string | null | undefined) => {
      if (isMounted) {
        setState({
          status: 'resolved',
          resolution: resolveDeepLink(url),
          id: nextId.current++,
        });
      }
    };

    // A link received while the launch URL is still being read is the newer one;
    // the launch URL must not replace it.
    let hasReceivedLink = false;
    const openInitial = (url: string | null | undefined) => {
      if (!hasReceivedLink) {
        open(url);
      }
    };

    Linking.getInitialURL()
      .then(openInitial)
      .catch(() => openInitial(null));
    const subscription = Linking.addEventListener('url', ({ url }) => {
      hasReceivedLink = true;
      open(url);
    });

    return () => {
      isMounted = false;
      subscription.remove();
    };
  }, []);

  // Render nothing until the launch URL is known, so a test launched with a link
  // never sees (or taps into) the examples list first.
  if (state.status === 'pending') {
    return null;
  }

  const { resolution, id } = state;
  switch (resolution.type) {
    case 'screen':
      return <DeepLinkScreen key={id} component={resolution.component} />;
    case 'error':
      return (
        <DeepLinkError
          message={resolution.message}
          onOpenList={() =>
            setState({
              status: 'resolved',
              resolution: { type: 'examples-list' },
              id: nextId.current++,
            })
          }
        />
      );
    case 'examples-list':
      return <Fallback key={id} />;
  }
}

const styles = StyleSheet.create({
  error: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
