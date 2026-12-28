import React, { useState } from 'react';
import { Button, Modal, StyleSheet, Text, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Colors } from '@apps/shared/styling';

// Reproduces https://github.com/software-mansion/react-native-screens/issues/5547
//
// iOS: tap "Open sheet", then "Open modal" in the sheet. Expected: the modal
// slides in over the sheet and "onShow" goes to 1. Bug: nothing shows, because
// the screen already presents the sheet and UIKit refuses a second
// presentation; the modal stays "visible" in JS, so "Open modal" keeps doing
// nothing after the sheet is closed. "Open sheet and modal together" shows
// both in one update, while the sheet is still animating in.

type StackParamList = {
  Home: undefined;
};

const Stack = createNativeStackNavigator<StackParamList>();

function Home() {
  const [sheetVisible, setSheetVisible] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [shownCount, setShownCount] = useState(0);

  return (
    <View style={styles.container}>
      <Text testID="home-status">
        Modal visible: {modalVisible ? 'yes' : 'no'}, onShow: {shownCount}
      </Text>
      <Button
        title="Open sheet"
        onPress={() => setSheetVisible(true)}
        testID="home-open-sheet"
      />
      <Button
        title="Open modal"
        onPress={() => setModalVisible(true)}
        testID="home-open-modal"
      />
      <Button
        title="Open sheet and modal together"
        onPress={() => {
          setSheetVisible(true);
          setModalVisible(true);
        }}
        testID="home-open-both"
      />
      <Modal
        visible={sheetVisible}
        presentationStyle="pageSheet"
        animationType="slide"
        onRequestClose={() => setSheetVisible(false)}>
        <View style={styles.container}>
          <Text>Sheet</Text>
          <Button
            title="Open modal"
            onPress={() => setModalVisible(true)}
            testID="sheet-open-modal"
          />
          <Button
            title="Close sheet"
            onPress={() => setSheetVisible(false)}
            testID="sheet-close"
          />
        </View>
      </Modal>
      <Modal
        visible={modalVisible}
        animationType="slide"
        onShow={() => setShownCount(count => count + 1)}
        onRequestClose={() => setModalVisible(false)}>
        <View style={[styles.container, styles.modal]}>
          <Text>Modal</Text>
          <Button
            title="Close modal"
            onPress={() => setModalVisible(false)}
            testID="modal-close"
          />
        </View>
      </Modal>
    </View>
  );
}

export default function Test5547() {
  return (
    <NavigationContainer>
      <Stack.Navigator>
        <Stack.Screen name="Home" component={Home} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    backgroundColor: Colors.White,
  },
  modal: {
    backgroundColor: Colors.BlueLight20,
  },
});
