import React from 'react';
import { Button, Text } from 'react-native';
import type { TabsHostTabSelectEvent } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainer,
  type TabRouteConfig,
  useTabsNavigationContext,
} from '@apps/shared/containers/tabs';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';

// The last `onTabSelect` payload, shared with the tab screens - every
// selection must advance the provenance by exactly one.
const LastSelectionContext = React.createContext<TabsHostTabSelectEvent | null>(
  null,
);

function formatLastSelection(event: TabsHostTabSelectEvent | null) {
  if (event === null) {
    return 'Last selection: none';
  }
  return `Last selection: ${event.selectedScreenKey} (${event.actionOrigin}), provenance: ${event.provenance}`;
}

function ContentView() {
  const { routeKey, isSelected, selectTab } = useTabsNavigationContext();
  const lastSelection = React.useContext(LastSelectionContext);

  return (
    <CenteredLayoutView>
      <Text
        testID={`${routeKey}-route-key-label`}
        style={{ fontWeight: 'bold', textAlign: 'center' }}>
        {routeKey}
      </Text>
      <Text
        testID={`${routeKey}-selected-in-js-label`}
        style={{ textAlign: 'center' }}>
        Selected in JS: {isSelected ? 'yes' : 'no'}
      </Text>
      <Text
        testID={`${routeKey}-last-selection-label`}
        style={{ textAlign: 'center' }}>
        {formatLastSelection(lastSelection)}
      </Text>
      <Button
        testID={`${routeKey}-select-home`}
        title="Select Home (JS)"
        onPress={() => selectTab('Home')}
      />
      <Button
        testID={`${routeKey}-select-search`}
        title="Select Search (JS)"
        onPress={() => selectTab('Search')}
      />
    </CenteredLayoutView>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'Home',
    element: <ContentView />,
    options: {
      tabBarItemTitle: 'Home',
      tabBarItemTestID: 'home-tab-item',
      ios: {
        tabBarItemIcon: { type: 'sfSymbol', name: 'house' },
      },
    },
  },
  {
    name: 'Search',
    element: <ContentView />,
    options: {
      tabBarItemTestID: 'search-tab-item',
      ios: {
        tabBarItemSystemItem: 'search',
        role: 'search',
      },
    },
  },
];

function TestTabsNavigationStateSearchTab() {
  const [lastSelection, setLastSelection] =
    React.useState<TabsHostTabSelectEvent | null>(null);

  return (
    <LastSelectionContext value={lastSelection}>
      <TabsContainer
        routeConfigs={ROUTE_CONFIGS}
        onTabSelect={event => setLastSelection(event.nativeEvent)}
      />
    </LastSelectionContext>
  );
}

export default createScenario(
  TestTabsNavigationStateSearchTab,
  scenarioDescription,
);
