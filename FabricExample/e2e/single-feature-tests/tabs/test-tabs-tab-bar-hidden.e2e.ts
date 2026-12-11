import { device, expect, element, by, waitFor } from 'detox';
import { selectSingleFeatureTestsScreen } from '@e2e/app/test-screen-navigation';
import {
  CLASS_NAME_UI_TAB_BAR,
  CLASS_NAME_UI_FLOATING_TAB_BAR_COLLECTION_VIEW,
} from '@e2e/framework/native-classes-ios';
import { describeIfIPad } from '@e2e/framework/platform';

describe('Tab Bar Hidden', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen('Tabs', 'test-tabs-tab-bar-hidden');
  });

  it('screen should be displayed', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toBeVisible();
    await expect(element(by.id('tab-bar-hidden-scrollview'))).toBeVisible();
  });

  it('tab bar should be visible by default after loading screen', async () => {
    await expect(element(by.label('tabBarHidden: false'))).toExist();
    // On iOS, we need to check for the whole tab bar visibility as view hierarchy shows individual tab bar items as exist and visible even when UITabBar is invisible. On Android, we can check for the individual tab bar item visibility as they are hidden together with the tab bar.
    if (device.getPlatform() === 'ios') {
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).toBeVisible();
    } else {
      await expect(element(by.id('tab-bar-item-1-id'))).toBeVisible();
    }
  });

  it('tab bar should be hidden after changing tabBarHidden value to true', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: false',
    );
    await element(by.id('tab-bar-hidden-switch')).tap();
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: true',
    );
    if (device.getPlatform() === 'ios') {
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).not.toBeVisible();
    } else {
      // The tab bar slides out (android.tabBarHiddenAnimationEnabled defaults to true).
      await waitFor(element(by.id('tab-bar-item-1-id')))
        .not.toBeVisible()
        .withTimeout(2000);
    }
  });

  it('tab bar should reappear after changing tabBarHidden value to false', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: true',
    );
    await element(by.id('tab-bar-hidden-switch')).tap();
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: false',
    );
    if (device.getPlatform() === 'ios') {
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).toBeVisible();
    } else {
      // The tab bar slides back in (android.tabBarHiddenAnimationEnabled defaults to true).
      await waitFor(element(by.id('tab-bar-item-1-id')))
        .toBeVisible()
        .withTimeout(2000);
    }
  });
});

describeIfIPad('@ipad Tabs: tabBarHidden (iPad)', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen('Tabs', 'test-tabs-tab-bar-hidden');
  });

  it('screen should be displayed', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toBeVisible();
    await expect(element(by.id('tab-bar-hidden-scrollview'))).toBeVisible();
  });

  it('tab bar should be visible by default after loading screen', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: false',
    );
    await expect(
      element(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_COLLECTION_VIEW)),
    ).toBeVisible();
  });

  it('tab bar should be hidden after changing tabBarHidden value to true', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: false',
    );
    await element(by.id('tab-bar-hidden-switch')).tap();
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: true',
    );
    await expect(
      element(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_COLLECTION_VIEW)),
    ).not.toBeVisible();
  });

  it('tab bar should reappear after changing tabBarHidden value to false', async () => {
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: true',
    );
    await element(by.id('tab-bar-hidden-switch')).tap();
    await expect(element(by.id('tab-bar-hidden-switch'))).toHaveLabel(
      'tabBarHidden: false',
    );
    await expect(
      element(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_COLLECTION_VIEW)),
    ).toBeVisible();
  });
});
