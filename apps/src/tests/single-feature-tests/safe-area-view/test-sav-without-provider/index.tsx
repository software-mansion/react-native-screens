import React, { useState } from 'react';
import {
  Button,
  Modal,
  Platform,
  StyleSheet,
  Text,
  View,
  type LayoutRectangle,
} from 'react-native';
import { SafeAreaView } from 'react-native-screens/experimental';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Colors } from '@apps/shared/styling';

type Presentation = 'fullScreen' | 'pageSheet';

function ModalContent({ onClose }: { onClose: () => void }) {
  const [safeAreaView, setSafeAreaView] = useState<LayoutRectangle>();
  const [content, setContent] = useState<LayoutRectangle>();

  const applied =
    safeAreaView && content
      ? {
          top: Math.round(content.y),
          bottom: Math.round(safeAreaView.height - content.y - content.height),
        }
      : undefined;

  return (
    <SafeAreaView
      edges={{ top: 'additive', bottom: 'additive' }}
      style={styles.safeAreaView}
      onLayout={e => setSafeAreaView(e.nativeEvent.layout)}>
      <View
        style={styles.content}
        onLayout={e => setContent(e.nativeEvent.layout)}>
        <View style={styles.group}>
          <Text style={styles.readout} testID="applied">
            {applied
              ? `applied: top ${applied.top} bottom ${applied.bottom}`
              : '…'}
          </Text>
          <Button title="Close the modal" onPress={onClose} />
        </View>
        <Text style={styles.readout}>content bottom</Text>
      </View>
    </SafeAreaView>
  );
}

function TestSavWithoutProvider() {
  const [presentation, setPresentation] = useState<Presentation>();
  const close = () => setPresentation(undefined);

  return (
    <View style={styles.container}>
      <Button
        title="Open a full screen modal"
        onPress={() => setPresentation('fullScreen')}
      />
      {Platform.OS === 'ios' && (
        <Button
          title="Open a page sheet modal"
          onPress={() => setPresentation('pageSheet')}
        />
      )}
      <Modal
        visible={presentation !== undefined}
        presentationStyle={presentation}
        onRequestClose={close}>
        <ModalContent onClose={close} />
      </Modal>
    </View>
  );
}

export default createScenario(TestSavWithoutProvider, scenarioDescription);

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    gap: 8,
  },
  safeAreaView: {
    flex: 1,
    backgroundColor: Colors.YellowLight40,
  },
  content: {
    flex: 1,
    padding: 8,
    justifyContent: 'space-between',
    backgroundColor: 'white',
  },
  group: {
    gap: 8,
  },
  readout: {
    padding: 8,
    borderRadius: 8,
    fontSize: 14,
    fontWeight: '600',
    backgroundColor: Colors.GreenLight40,
  },
});
