import React, { useEffect, useRef, useState } from 'react';
import { Linking, StyleSheet, Text, useColorScheme, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { GestureDetectorProvider } from 'react-native-screens/gesture-handler';
import { DarkColors, LightColors } from '@apps/shared/styling';
import { type DeepLinkResolution, resolveDeepLink } from './resolve-deep-link';

type LinkState =
  | { status: 'pending' }
  | { status: 'resolved'; resolution: DeepLinkResolution; id: number };

// Renders the linked screen as the app root, not on a stack: the split
// scenarios work only as the root. See guides/DEEP_LINKS.md.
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
function DeepLinkError({ message }: { message: string }) {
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
    </View>
  );
}

/**
 * Renders the screen a `fabricexample://` deep link points to, or `fallback`
 * (the examples list). See guides/DEEP_LINKS.md for the link format and
 * behaviour.
 */
export function DeepLinkRoot({
  fallback: Fallback,
}: {
  fallback: React.ComponentType;
}) {
  const [state, setState] = useState<LinkState>({ status: 'pending' });

  // Each link gets a new id. The linked screen and the examples list use it as
  // their key, so every link remounts them.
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
      return <DeepLinkError message={resolution.message} />;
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
