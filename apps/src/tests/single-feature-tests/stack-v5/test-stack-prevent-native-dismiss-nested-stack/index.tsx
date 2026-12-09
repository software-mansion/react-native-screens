import React, { useCallback } from 'react';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import { Button, StyleSheet, Text, View } from 'react-native';
import {
  StackContainer,
  type StackContainerProps,
  useStackNavigationContext,
} from '@apps/shared/containers/stack';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { Colors } from '@apps/shared/styling';
import { ToastProvider, useToast } from '@apps/shared';
import { StackNavigationButtons } from '@apps/tests/shared/components/stack-v5/StackNavigationButtons';
import { StackRouteInformation } from '@apps/tests/shared/components/stack-v5/StackRouteInformation';

function TestStackPreventNativeDismissNestedStack() {
  return (
    <ToastProvider>
      <StackSetup />
    </ToastProvider>
  );
}

// The host reports a prevented dismissal with the keys of the screens that
// prevented it. Each StackContainer below shows a toast naming its own
// routes, so the toast tells which screen intercepted.
function useNativeDismissPreventedToast(): NonNullable<
  StackContainerProps['onNativeDismissPrevented']
> {
  const toast = useToast();

  return useCallback(
    (_event, preventedRoutes) => {
      const message = `Native dismiss prevented - ${preventedRoutes
        .map(route => route.name)
        .join(', ')}`;
      console.info(message);
      toast.push({
        message,
        backgroundColor: Colors.GreenLight60,
      });
    },
    [toast],
  );
}

function StackSetup() {
  const onNativeDismissPrevented = useNativeDismissPreventedToast();

  return (
    <StackContainer
      onNativeDismissPrevented={onNativeDismissPrevented}
      routeConfigs={[
        {
          name: 'Home',
          element: <HomeScreen />,
        },
        {
          name: 'A',
          element: <AScreen />,
          options: {
            headerConfig: {
              title: 'A',
            },
          },
        },
        {
          name: 'B',
          element: <BScreen />,
          options: {
            preventNativeDismiss: true,
            headerConfig: {
              title: 'B',
            },
          },
        },
        {
          name: 'NestedStack',
          element: <NestedStackScreen />,
          options: {
            // This one is interesting. It will prevent nested stack from being popped.
            preventNativeDismiss: false,
          },
        },
      ]}
    />
  );
}

function HomeScreen() {
  return (
    <CenteredLayoutView style={{ backgroundColor: Colors.BlueLight40 }}>
      <StackRouteInformation routeName="Home" />
      <StackNavigationButtons
        isPopEnabled={false}
        routeNames={['A', 'B', 'NestedStack']}
      />
    </CenteredLayoutView>
  );
}

function AScreen() {
  return (
    <CenteredLayoutView style={{ backgroundColor: Colors.YellowLight40 }}>
      <StackRouteInformation routeName="A" />
      <PreventNativeDismissInfo />
      <StackNavigationButtons
        isPopEnabled
        routeNames={['A', 'B', 'NestedStack']}
      />
    </CenteredLayoutView>
  );
}

function BScreen() {
  return (
    <CenteredLayoutView style={{ backgroundColor: Colors.GreenLight100 }}>
      <StackRouteInformation routeName="B" />
      <PreventNativeDismissInfo />
      <StackNavigationButtons
        isPopEnabled
        routeNames={['A', 'B', 'NestedStack']}
      />
      <TogglePreventNativeDismiss />
    </CenteredLayoutView>
  );
}

function NestedStackScreen() {
  const onNativeDismissPrevented = useNativeDismissPreventedToast();

  return (
    <StackContainer
      onNativeDismissPrevented={onNativeDismissPrevented}
      routeConfigs={[
        {
          name: 'NestedHome',
          element: <NestedHomeScreen />,
          options: {
            // This one will also prevent!
            preventNativeDismiss: true,
          },
        },
        {
          name: 'NestedA',
          element: <NestedAScreen />,
          options: {
            headerConfig: {
              title: 'NestedA',
            },
          },
        },
        {
          name: 'NestedB',
          element: <NestedBScreen />,
          options: {
            preventNativeDismiss: true,
            headerConfig: {
              title: 'NestedB',
            },
          },
        },
      ]}
    />
  );
}

function NestedHomeScreen() {
  return (
    <CenteredLayoutView style={{ backgroundColor: Colors.BlueLight40 }}>
      <StackRouteInformation routeName="NestedHome" />
      <PreventNativeDismissInfo />
      <StackNavigationButtons
        isPopEnabled
        routeNames={['NestedA', 'NestedB']}
      />
      <TogglePreventNativeDismiss />
    </CenteredLayoutView>
  );
}

function NestedAScreen() {
  return (
    <CenteredLayoutView style={{ backgroundColor: Colors.BlueLight40 }}>
      <StackRouteInformation routeName="NestedA" />
      <PreventNativeDismissInfo />
      <StackNavigationButtons
        isPopEnabled
        routeNames={['NestedA', 'NestedB']}
      />
    </CenteredLayoutView>
  );
}

function NestedBScreen() {
  return (
    <CenteredLayoutView style={{ backgroundColor: Colors.BlueLight40 }}>
      <StackRouteInformation routeName="NestedB" />
      <PreventNativeDismissInfo />
      <StackNavigationButtons
        isPopEnabled
        routeNames={['NestedA', 'NestedB']}
      />
      <TogglePreventNativeDismiss />
    </CenteredLayoutView>
  );
}

function TogglePreventNativeDismiss() {
  const navigation = useStackNavigationContext();

  return (
    <Button
      title="Toggle Prevent Native Dismiss"
      onPress={() =>
        navigation.setRouteOptions(navigation.routeKey, {
          preventNativeDismiss: !navigation.routeOptions.preventNativeDismiss,
        })
      }
    />
  );
}

function PreventNativeDismissInfo() {
  const navContext = useStackNavigationContext();

  return (
    <View>
      <Text
        style={styles.routeInformation}
        testID="prevent-native-dismiss-info">
        Prevent native dismiss:{' '}
        {navContext.routeOptions.preventNativeDismiss ? 'Enabled' : 'Disabled'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  routeInformation: {
    color: 'black',
    fontSize: 20,
    fontWeight: 'bold',
  },
});

export default createScenario(
  TestStackPreventNativeDismissNestedStack,
  scenarioDescription,
);
