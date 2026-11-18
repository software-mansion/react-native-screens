import React, { useCallback, useState } from 'react';
import { Dimensions, Platform, StyleSheet, Text, View } from 'react-native';
import type { TabsScreenAppearanceAndroid } from 'react-native-screens';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainerWithHostConfigContext,
  useTabsNavigationContext,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';
import { SettingsPicker } from '@apps/shared';
import {
  SafeAreaProvider,
  useSafeAreaInsets,
} from 'react-native-safe-area-context';

// Android only: the Argent test
// (FabricExample/.argent/e2e/test-tabs-item-title.yaml) crops
// its snapshots on an invisible band covering the bottom third of the screen,
// which holds the tab bar but not the tab content text. The band ends above
// the system navigation bar, so emulator system UI changes (navigation mode,
// rounded display corners) stay out of the crop. On iOS the flow crops on the
// native UITabBar instead.
//
// The navigation bar height is the screen's live bottom inset. A value read
// once at app start (initialWindowMetrics) can be 0 on a freshly booted
// emulator, which stretched the band over the navigation bar and failed the
// snapshots on their size.
const LONG_TITLE_TAB_BAR_BAND_TEST_ID =
  'test-tabs-item-title-long-title-tab-bar-band';
const COLOR_TAB_BAR_BAND_TEST_ID = 'test-tabs-item-title-color-tab-bar-band';
const FONT_TAB_BAR_BAND_TEST_ID = 'test-tabs-item-title-font-tab-bar-band';

function TabBarBand({ testID }: { testID: string }) {
  const { bottom: systemNavigationBarHeight } = useSafeAreaInsets();
  if (Platform.OS !== 'android') {
    return null;
  }
  return (
    <View
      testID={testID}
      pointerEvents="none"
      collapsable={false}
      style={[
        styles.tabBarBand,
        {
          bottom: systemNavigationBarHeight,
          height:
            Dimensions.get('screen').height / 3 - systemNavigationBarHeight,
        },
      ]}
    />
  );
}

const ANDROID_FONT_PRESETS = {
  all: {
    tabBarItemTitleFontFamily: 'monospace',
    tabBarItemTitleSmallLabelFontSize: 8,
    tabBarItemTitleLargeLabelFontSize: 18,
    tabBarItemTitleFontStyle: 'italic',
    tabBarItemTitleFontWeight: '700',
  },
  'weight 700': { tabBarItemTitleFontWeight: '700' },
  'style italic': { tabBarItemTitleFontStyle: 'italic' },
  'family monospace': { tabBarItemTitleFontFamily: 'monospace' },
  'serif, weight normal': {
    tabBarItemTitleFontFamily: 'serif',
    tabBarItemTitleFontWeight: 'normal',
  },
  none: {},
} satisfies Record<string, TabsScreenAppearanceAndroid>;

type AndroidFontPreset = keyof typeof ANDROID_FONT_PRESETS;

const ANDROID_FONT_PRESET_NAMES = Object.keys(
  ANDROID_FONT_PRESETS,
) as AndroidFontPreset[];

function ColorTab() {
  return (
    <View style={styles.screen}>
      {Platform.OS === 'ios' ? (
        <>
          <Text style={styles.label}>Tint Override</Text>
          <Text style={styles.hint}>
            Host `tabBarTintColor`:{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
            {'\n'}
            This tab&apos;s `tabBarItemTitleFontColor`:{' '}
            <Text style={{ color: Colors.RedLight100 }}>RedLight100</Text>
            {'\n'}
            {'\n'}
            When selected: title text should appear{' '}
            <Text style={{ color: Colors.RedLight100 }}>RED</Text>
            {'\n'} and icon should appear{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text>. For iOS
            18 and lower, the title color for unselected tabs is{' '}
            <Text style={{ color: Colors.BlueDark100 }}>BLUE</Text>
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.label}>Title Color</Text>
          <Text style={styles.hint}>
            `selected.tabBarItemTitleFontColor`:{' '}
            <Text style={{ color: Colors.RedLight100 }}>RedLight100</Text>
            {'\n'}
            `normal.tabBarItemTitleFontColor`:{' '}
            <Text style={{ color: Colors.BlueDark100 }}>BlueDark100</Text>
            {'\n'}
            `focused.tabBarItemTitleFontColor`:{' '}
            <Text style={{ color: Colors.YellowDark100 }}>YellowDark100</Text>
            {'\n'}
            {'\n'}
            When this tab is selected its title should render in{' '}
            <Text style={{ color: Colors.RedLight100 }}>RED</Text>; in the
            unselected (normal) state it should render in{' '}
            <Text style={{ color: Colors.BlueDark100 }}>BLUE</Text>; and while
            keyboard-focused it should render in{' '}
            <Text style={{ color: Colors.YellowDark100 }}>YELLOW</Text>.
          </Text>
        </>
      )}
      <TabBarBand testID={COLOR_TAB_BAR_BAND_TEST_ID} />
    </View>
  );
}

function FontTab() {
  return (
    <View style={styles.screen}>
      {Platform.OS === 'ios' ? (
        <>
          <Text style={styles.label}>Font and Position</Text>
          <Text style={styles.hint}>
            Host `tabBarTintColor`:{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
            {'\n'}
            `tabBarItemTitleFontFamily`: &quot;Georgia&quot;{'\n'}
            `tabBarItemTitleFontSize`: &quot;18&quot;{'\n'}
            `tabBarItemTitleFontStyle`: &quot;italic&quot;{'\n'}
            `tabBarItemTitleFontWeight`: &quot;700&quot;{'\n'}
            `tabBarItemTitlePositionAdjustment`:{'\n'}
            vertical: -6, horizontal: 0{'\n'}
            {'\n'}
            {'\n'}
            When selected: title text should be visibly shifted upward relative
            to a default-positioned label in{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text>
            {'\n'} <Text style={{ fontWeight: '700' }}>bold</Text>{' '}
            <Text style={{ fontStyle: 'italic' }}>italic</Text>{' '}
            <Text style={{ fontFamily: 'Georgia' }}>Georgia</Text> at{' '}
            <Text style={{ fontSize: 18 }}>18 pt</Text>.
          </Text>
        </>
      ) : (
        <AndroidFontContent />
      )}
      <TabBarBand testID={FONT_TAB_BAR_BAND_TEST_ID} />
    </View>
  );
}

function AndroidFontContent() {
  const { routeKey, setRouteOptions } = useTabsNavigationContext();
  const [preset, setPreset] = useState<AndroidFontPreset>('all');

  const onPresetChange = useCallback(
    (value: AndroidFontPreset) => {
      setPreset(value);
      setRouteOptions(routeKey, {
        android: {
          ...DEFAULT_TAB_ROUTE_OPTIONS.android,
          standardAppearance: ANDROID_FONT_PRESETS[value],
        },
      });
    },
    [routeKey, setRouteOptions],
  );

  const props = Object.entries(ANDROID_FONT_PRESETS[preset]);

  return (
    <>
      {/* "Font Config" (not "Font") so the tab bar item titled "Font" is
        the only exact text match for e2e taps. */}
      <Text style={styles.label}>Font Config</Text>
      <Text style={styles.hint}>
        {props.length > 0
          ? props.map(([name, value]) => `\`${name}\`: ${value}`).join('\n')
          : 'No font props: titles use the default tab bar font.'}
      </Text>
      <SettingsPicker<AndroidFontPreset>
        testID="tabs-item-title-android-font-preset-picker"
        label="Font props"
        value={preset}
        onValueChange={onPresetChange}
        items={ANDROID_FONT_PRESET_NAMES}
      />
    </>
  );
}

function LongTitleTab() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Long Title</Text>
      <Text style={styles.hint}>
        Tab title: &quot;A Very Long Tab Title That Should Truncate&quot;{'\n'}
        {'\n'}
        {Platform.select({
          android:
            'Demonstrates that, in a window narrower than 600dp (a phone in portrait), `options.title` with an overly wide string wraps onto several lines below the icon and grows the tab bar rather than overflowing.',
          default:
            'Demonstrates that `options.title` with an overly wide string is truncated by the system tab bar with an ellipsis rather than wrapping or overflowing.',
        })}
      </Text>
      <TabBarBand testID={LONG_TITLE_TAB_BAR_BAND_TEST_ID} />
    </View>
  );
}

const ROUTE_CONFIGS: TabRouteConfig[] = [
  {
    name: 'LongTitle',
    element: <LongTitleTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'A Very Long Tab Title That Should Truncate',
    },
  },
  {
    name: 'Color',
    element: <ColorTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Color',
      ios: {
        icon: {
          type: 'sfSymbol',
          name: 'house.fill',
        },
        standardAppearance: {
          stacked: {
            selected: {
              tabBarItemTitleFontColor: Colors.RedLight100,
            },
            normal: {
              tabBarItemTitleFontColor: Colors.BlueDark100,
            },
          },
        },
      },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        standardAppearance: {
          selected: {
            tabBarItemTitleFontColor: Colors.RedLight100,
          },
          normal: {
            tabBarItemTitleFontColor: Colors.BlueDark100,
          },
          focused: {
            tabBarItemTitleFontColor: Colors.YellowDark100,
          },
        },
      },
    },
  },
  {
    name: 'FontConfig',
    element: <FontTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Font',
      ios: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.ios,
        standardAppearance: {
          stacked: {
            selected: {
              tabBarItemTitleFontFamily: 'Georgia',
              tabBarItemTitleFontSize: 18,
              tabBarItemTitleFontStyle: 'italic',
              tabBarItemTitleFontWeight: '700',
              tabBarItemTitlePositionAdjustment: {
                vertical: -6,
                horizontal: 0,
              },
            },
          },
        },
      },
      android: {
        ...DEFAULT_TAB_ROUTE_OPTIONS.android,
        standardAppearance: ANDROID_FONT_PRESETS.all,
      },
    },
  },
];

function TestTabsItemTitle() {
  // The provider measures the insets of this screen's own view and updates
  // them whenever they change, so the band follows the navigation bar height
  // the system reports, not the one captured at app start.
  return (
    <SafeAreaProvider>
      <TabsContainerWithHostConfigContext
        routeConfigs={ROUTE_CONFIGS}
        ios={{ tabBarTintColor: Colors.GreenDark100 }}
      />
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
    gap: 12,
  },
  tabBarBand: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  label: {
    fontSize: 17,
    fontWeight: '600',
    textAlign: 'center',
  },
  hint: {
    fontSize: 13,
    color: Colors.LightOffNavy,
    textAlign: 'center',
    lineHeight: 20,
  },
  platformHeader: {
    fontWeight: '700',
    color: Colors.LightOffNavy,
  },
});

export default createScenario(TestTabsItemTitle, scenarioDescription);
