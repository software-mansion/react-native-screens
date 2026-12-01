import React from 'react';
import {
  StyleSheet,
  Text,
  TextInput,
  View,
  type LayoutChangeEvent,
  type LayoutRectangle,
} from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5406
//
// Android: SafeAreaView flagged an insets update on every insets dispatch,
// even an unchanged one, so its onPreDraw cancelled a draw and requested a
// layout each time. A minimal frame-rate repro needs a parent that
// re-dispatches insets on every frame (a Compose ModalBottomSheet hosting
// React Native content), see the issue.
//
// This screen checks that real changes still apply after the fix:
// - Rotate the device. The side-edges view takes the side insets (e.g. the
//   display cutout in landscape) and the vertical-edges view the top and
//   bottom insets, each shown as the view's frame.
// - Focus the text field. The keyboard's insets dispatch changes none of the
//   insets these views apply, so their frames stay as they are.

const SIDE_EDGES = { left: true, right: true, top: false, bottom: false };
const VERTICAL_EDGES = { left: false, right: false, top: true, bottom: true };

function useFrame() {
  const [frame, setFrame] = React.useState<LayoutRectangle | null>(null);
  const onLayout = React.useCallback((e: LayoutChangeEvent) => {
    setFrame(e.nativeEvent.layout);
  }, []);
  const label = frame
    ? `x ${Math.round(frame.x)}, y ${Math.round(frame.y)}, ` +
      `${Math.round(frame.width)} x ${Math.round(frame.height)}`
    : 'not laid out';
  return { onLayout, label };
}

export default function App() {
  const side = useFrame();
  const vertical = useFrame();

  return (
    <View style={styles.container}>
      <SafeAreaView
        edges={VERTICAL_EDGES}
        style={[styles.box, styles.vertical]}
        onLayout={vertical.onLayout}>
        <SafeAreaView
          edges={SIDE_EDGES}
          style={[styles.box, styles.side]}
          onLayout={side.onLayout}>
          <Text testID="test5406-vertical-frame">
            Edges top and bottom: {vertical.label}
          </Text>
          <Text testID="test5406-side-frame">
            Edges left and right: {side.label}
          </Text>
          <TextInput
            testID="test5406-input"
            placeholder="Focus to open the keyboard"
            style={styles.input}
          />
        </SafeAreaView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  box: {
    flex: 1,
  },
  vertical: {
    backgroundColor: 'lightsteelblue',
  },
  side: {
    backgroundColor: 'beige',
    padding: 16,
    gap: 12,
  },
  input: {
    borderWidth: 1,
    borderColor: 'gray',
    padding: 8,
  },
});
