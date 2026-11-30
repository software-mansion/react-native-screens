import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { scenarioDescription } from './scenario-description';
import { createScenario } from '@apps/tests/shared/helpers';
import {
  TabsContainerWithHostConfigContext,
  type TabRouteConfig,
  DEFAULT_TAB_ROUTE_OPTIONS,
} from '@apps/shared/containers/tabs';
import { Colors } from '@apps/shared/styling';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TabBarBand } from '@apps/tests/shared/components/tabs/TabBarBand';

// Android crop targets of the Argent test
// (FabricExample/.argent/e2e/test-tabs-item-icon-android.yaml), see TabBarBand.
const DRAWABLE_TAB_BAR_BAND_TEST_ID =
  'test-tabs-item-icon-drawable-tab-bar-band';
const IMAGE_TAB_BAR_BAND_TEST_ID = 'test-tabs-item-icon-image-tab-bar-band';

function TintTab() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>Template Image (Host Tint)</Text>
      <Text style={styles.hint}>
        Host `tabBarTintColor`:{' '}
        <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
        {'\n'}
        `icon`: imageSource icon.png, `renderingMode`: template{'\n'}
        `selectedIcon`: imageSource icon_fill.png, `renderingMode`: template
        {'\n'}
        `tabBarItemIconColor` is NOT set.{'\n'}
        {'\n'}
        Selected: filled template image, tinted{' '}
        <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text>.{'\n'}
        Unselected: Titles and icons render in the system theme color. For the
        last tab, the icon retains the black color from its source image.
      </Text>
    </View>
  );
}

function OverrideTab() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>SF Symbol (Tint Color Override)</Text>
      <Text style={styles.hint}>
        Host `tabBarTintColor`:{' '}
        <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
        {'\n'}
        `selected.tabBarItemIconColor`:{' '}
        <Text style={{ color: Colors.RedLight100 }}>RedLight100</Text>
        {'\n'}
        `icon`: SF Symbol "star"{'\n'}
        `selectedIcon`: SF Symbol "star.fill"{'\n'}
        {'\n'}
        Selected: filled star, tinted{' '}
        <Text style={{ color: Colors.RedLight100 }}>RED</Text>
        {'\n'} title on iOS18:{' '}
        <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text> on iOS26:{' '}
        <Text style={{ color: Colors.RedLight100 }}>RED</Text>
        {'\n'}
        Unselected: Titles and icons render in the system theme color. For the
        last tab, the icon retains the black color from its source image.
      </Text>
    </View>
  );
}

function XcassetDrawableResourceTab() {
  return (
    <View style={styles.screen}>
      {Platform.OS === 'ios' ? (
        <>
          <Text style={styles.label}>Asset Catalog Image (Host Tint)</Text>
          <Text style={styles.hint}>
            Host `tabBarTintColor`:{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
            {'\n'}
            `icon`: imageSource uri custom-icon-fill (asset catalog),
            `renderingMode`: template{'\n'}
            `tabBarItemIconColor` is NOT set.{'\n'}
            {'\n'}
            Selected: filled template image, tinted{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text>.{'\n'}
            Unselected: Titles and icons render in the system theme color. For
            the last tab, the icon retains the black color from its source
            image.
          </Text>
        </>
      ) : (
        <>
          <Text style={styles.label}>Drawable Resource</Text>
          <Text style={styles.hint}>
            `icon`: drawableResource sym_call_missed{'\n'}
            `selectedIcon`: drawableResource sym_call_incoming{'\n'}
            `tabBarItemIconColor` is NOT set.{'\n'}
            {'\n'}
            Both icons (for selected and unselected tabs) displayed in the
            system default color.
          </Text>
        </>
      )}
      <TabBarBand testID={DRAWABLE_TAB_BAR_BAND_TEST_ID} />
    </View>
  );
}

function ImageTab() {
  return (
    <View style={styles.screen}>
      <Text style={styles.label}>
        {Platform.OS === 'ios' ? 'Image Source (Non-Tintable)' : 'Image Source'}
      </Text>
      <Text style={styles.hint}>
        {Platform.OS === 'ios' ? (
          <>
            Host `tabBarTintColor`:{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
            {'\n'}
            `normal.tabBarItemIconColor`:{' '}
            <Text style={{ color: Colors.BlueDark100 }}>BlueDark100</Text>
            {'\n'}
            `icon`: imageSource icon.png, `renderingMode`: original{'\n'}
            `selectedIcon`: imageSource icon_fill.png, `renderingMode`: original
            {'\n'}
            {'\n'}
            With `renderingMode`: original, the icons render in their own colors
            and are NOT affected by `tabBarTintColor` or `tabBarItemIconColor`.
            {'\n'}
            {'\n'}
            Selected: filled image in its black color (the host{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text> tint is
            ignored).
            {'\n'}
            Unselected iOS18: outline icons in{' '}
            <Text style={{ color: Colors.BlueDark100 }}>BLUE</Text> color.{'\n'}
            Unselected iOS26: icons in system theme color.
          </>
        ) : (
          <>
            `selected.tabBarItemIconColor`:{' '}
            <Text style={{ color: Colors.RedDark100 }}>RedDark100</Text>
            {'\n'}
            `normal.tabBarItemIconColor`:{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GreenDark100</Text>
            {'\n'}
            `focused.tabBarItemIconColor`:{' '}
            <Text style={{ color: Colors.NavyLight100 }}>NavyLight100</Text>
            {'\n'}
            `icon`: imageSource icon.png{'\n'}
            `selectedIcon`: imageSource icon_fill.png{'\n'}
            {'\n'}
            Selected: filled image in{' '}
            <Text style={{ color: Colors.RedDark100 }}>RED</Text> color.
            {'\n'}
            Unselected: outline icons in{' '}
            <Text style={{ color: Colors.GreenDark100 }}>GREEN</Text> color.
            {'\n'}
            Focused (via keyboard navigation Tab key):{'\n'}
            icon should appear{' '}
            <Text style={{ color: Colors.NavyLight100 }}>DARK BLUE</Text>.
          </>
        )}
      </Text>
      <TabBarBand testID={IMAGE_TAB_BAR_BAND_TEST_ID} />
    </View>
  );
}

const IOS_ROUTES: TabRouteConfig[] = [
  {
    name: 'Tint',
    element: <TintTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Tint',
      ios: {
        icon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
          renderingMode: 'template',
        },
        selectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
          renderingMode: 'template',
        },
      },
    },
  },
  {
    name: 'Override',
    element: <OverrideTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Override',
      ios: {
        icon: {
          type: 'sfSymbol',
          name: 'star',
        },
        selectedIcon: {
          type: 'sfSymbol',
          name: 'star.fill',
        },
        standardAppearance: {
          stacked: {
            selected: {
              tabBarItemIconColor: Colors.RedLight100,
            },
          },
        },
      },
    },
  },
  {
    name: 'XcassetIcon',
    element: <XcassetDrawableResourceTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Xcasset',
      ios: {
        icon: {
          type: 'imageSource',
          imageSource: { uri: 'custom-icon-fill' },
          renderingMode: 'template',
        },
      },
    },
  },
  {
    name: 'Image',
    element: <ImageTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Image',
      ios: {
        icon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
          renderingMode: 'original',
        },
        selectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
          renderingMode: 'original',
        },
        standardAppearance: {
          stacked: {
            normal: {
              tabBarItemIconColor: Colors.BlueDark100,
            },
          },
        },
      },
    },
  },
];

const ANDROID_ROUTES: TabRouteConfig[] = [
  {
    name: 'DrawableResource',
    element: <XcassetDrawableResourceTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'DrawableResource',
      android: {
        icon: {
          type: 'drawableResource',
          name: 'sym_call_missed',
        },
        selectedIcon: {
          type: 'drawableResource',
          name: 'sym_call_incoming',
        },
      },
    },
  },
  {
    name: 'Image',
    element: <ImageTab />,
    options: {
      ...DEFAULT_TAB_ROUTE_OPTIONS,
      title: 'Image',
      android: {
        icon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon.png'),
        },
        selectedIcon: {
          type: 'imageSource',
          imageSource: require('@assets/variableIcons/icon_fill.png'),
        },
        standardAppearance: {
          selected: {
            tabBarItemIconColor: Colors.RedDark100,
          },
          normal: {
            tabBarItemIconColor: Colors.GreenDark100,
          },
          focused: {
            tabBarItemIconColor: Colors.NavyLight100,
          },
        },
      },
    },
  },
];

const ROUTE_CONFIGS = Platform.select({
  ios: IOS_ROUTES,
  android: ANDROID_ROUTES,
  default: IOS_ROUTES, // fallback
});

function TestTabsItemIcon() {
  // The provider keeps TabBarBand's bottom inset live, see TabBarBand.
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
});

export default createScenario(TestTabsItemIcon, scenarioDescription);
