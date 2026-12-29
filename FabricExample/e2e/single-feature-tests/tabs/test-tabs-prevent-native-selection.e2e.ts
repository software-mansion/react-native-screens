import { device, expect, element, by } from 'detox';
import { selectSingleFeatureTestsScreen } from '@e2e/app/test-screen-navigation';
import {
  CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL,
  CLASS_NAME_UI_BUTTON,
  CLASS_NAME_UI_TAB_SIDEBAR_CELL,
} from '@e2e/framework/native-classes-ios';
import { describeIfIPad } from '@e2e/framework/platform';

describe('@smoke Tabs: preventsNativeSelection', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen(
      'Tabs',
      'test-tabs-prevent-native-selection',
    );
  });

  it('should be set to false for First tab', async () => {
    await expect(
      element(by.id('tab-bar-prevent-native-selection-view')),
    ).toBeVisible();
    if (device.getPlatform() === 'ios') {
      await expect(element(by.label('More'))).toExist();
    }
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
  });

  it('native selection of first tab should be blocked', async () => {
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );
    await element(by.id('Second')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Second');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
    await element(by.id('First')).tap();
    await expect(
      element(by.label('1. onTabSelectionPrevented: First')),
    ).toBeVisible();
    await element(by.label('1. onTabSelectionPrevented: First')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Second');
  });

  it('programmatic navigation to first tab should not be blocked', async () => {
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Second');
    await element(by.id('first-button')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );
  });

  it('native selection should be possible after disabling preventsNativeSelection', async () => {
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
    await element(by.id('Fourth')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Fourth');
    await element(by.id('First')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
  });

  it('should work independently per tab', async () => {
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await element(by.id('Third')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Third');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );
    await element(by.id('Fourth')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Fourth');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );
    await element(by.id('Third')).tap();
    await expect(
      element(by.label('1. onTabSelectionPrevented: Third')),
    ).toBeVisible();
    await element(by.label('1. onTabSelectionPrevented: Third')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Fourth');
    await element(by.id('First')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
  });

  it('iOS only: for tabs hidden under More tab blocks native selection', async () => {
    if (device.getPlatform() !== 'ios') {
      return;
    }
    await element(by.id('fifth-button')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Fifth');
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );

    await element(by.id('sixth-button')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Sixth');
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: true',
    );

    await element(by.id('first-button')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await element(by.label('More')).atIndex(0).tap();
    await expect(
      element(by.label('1. onTabSelectionPrevented: Sixth')),
    ).toBeVisible();
    await element(by.label('1. onTabSelectionPrevented: Sixth')).tap();
    await expect(element(by.label('Fifth'))).toBeVisible();
    await expect(element(by.label('Sixth'))).toBeVisible();

    await element(by.label('Fifth')).tap();
    await expect(
      element(by.label('1. onTabSelectionPrevented: Fifth')),
    ).toBeVisible();
    await element(by.label('1. onTabSelectionPrevented: Fifth')).tap();

    await element(by.id('First')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await element(by.id('fifth-button')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Fifth');
    await element(by.id('prevent-native-selection-button')).tap();
    await expect(element(by.id('prevent-native-selection-state'))).toHaveLabel(
      'preventsNativeSelection: false',
    );

    await element(by.id('First')).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
    await element(by.label('More')).atIndex(0).tap();
    await expect(element(by.id('screen-name-label'))).toHaveLabel('Fifth');
    await expect(element(by.id('Fifth'))).not.toBeVisible();
    await expect(element(by.id('Sixth'))).not.toBeVisible();
  });
});

describeIfIPad(
  '@ipad Tabs: preventsNativeSelection — iPad sidebar (tabSidebar mode)',
  () => {
    beforeAll(async () => {
      await device.reloadReactNative();
      await selectSingleFeatureTestsScreen(
        'Tabs',
        'test-tabs-prevent-native-selection',
      );
    });

    it('should be set to false for First tab', async () => {
      await expect(
        element(by.id('tab-bar-prevent-native-selection-view')),
      ).toBeVisible();

      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
    });

    // TODO: Re-enable the skipped tests in this suite once
    // https://github.com/software-mansion/react-native-screens-labs/issues/1886 is fixed.
    // for iOS26+ tabBarItemTestID is not applied to tab bar items on iPad (likely a regression from
    // https://github.com/software-mansion/react-native-screens/pull/4675), so the tab
    // items cannot be matched by id and native selection cannot be exercised.
    it.skip('native selection of first tab should be blocked', async () => {
      await element(by.id('prevent-native-selection-button')).tap();
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: true');
      await element(
        by
          .id('Second')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Second');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
      await element(
        by
          .id('First')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(
        element(by.label('1. onTabSelectionPrevented: First')),
      ).toBeVisible();
      await element(by.label('1. onTabSelectionPrevented: First')).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Second');
    });

    // TODO: Re-enable with the rest - depends on the previous test (labs#1886: iPad tabBarItemTestID).
    it.skip('programmatic navigation to first tab should not be blocked', async () => {
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Second');
      await element(by.id('first-button')).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: true');
    });

    // TODO: Re-enable with the rest (labs#1886: iPad tabBarItemTestID).
    it.skip('native selection should be possible after disabling preventsNativeSelection', async () => {
      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: true');
      await element(by.id('prevent-native-selection-button')).tap();
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
      await element(
        by
          .id('Fourth')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Fourth');
      await element(
        by
          .id('First')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
    });

    // TODO: Re-enable with the rest (labs#1886: iPad tabBarItemTestID).
    it.skip('should work independently per tab', async () => {
      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await element(
        by
          .id('Third')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Third');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
      await element(by.id('prevent-native-selection-button')).tap();
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: true');
      await element(
        by
          .id('Fourth')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Fourth');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
      await element(by.id('prevent-native-selection-button')).tap();
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: true');
      await element(
        by
          .id('Third')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(
        element(by.label('1. onTabSelectionPrevented: Third')),
      ).toBeVisible();
      await element(by.label('1. onTabSelectionPrevented: Third')).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('Fourth');
      await element(
        by
          .id('First')
          .withAncestor(by.type(CLASS_NAME_UI_FLOATING_TAB_BAR_ITEM_CELL)),
      ).tap();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await expect(
        element(by.id('prevent-native-selection-state')),
      ).toHaveLabel('preventsNativeSelection: false');
    });

    it('all six tabs are visible in the sidebar', async () => {
      await expect(
        element(by.id('tab-bar-prevent-native-selection-view')),
      ).toBeVisible();
      await expect(element(by.label('More'))).not.toExist();
      await expect(element(by.id('screen-name-label'))).toHaveLabel('First');
      await element(
        by.label('Toggle sidebar').and(by.type(CLASS_NAME_UI_BUTTON)),
      ).tap();
      await expect(
        element(
          by
            .label('First')
            .withAncestor(by.type(CLASS_NAME_UI_TAB_SIDEBAR_CELL)),
        ),
      ).toExist();
      await expect(
        element(
          by
            .label('Second')
            .withAncestor(by.type(CLASS_NAME_UI_TAB_SIDEBAR_CELL)),
        ),
      ).toExist();
      await expect(
        element(
          by
            .label('Third')
            .withAncestor(by.type(CLASS_NAME_UI_TAB_SIDEBAR_CELL)),
        ),
      ).toExist();
      await expect(
        element(
          by
            .label('Fourth')
            .withAncestor(by.type(CLASS_NAME_UI_TAB_SIDEBAR_CELL)),
        ),
      ).toExist();
      await expect(
        element(
          by
            .label('Fifth')
            .withAncestor(by.type(CLASS_NAME_UI_TAB_SIDEBAR_CELL)),
        ),
      ).toExist();
      await expect(
        element(
          by
            .label('Sixth')
            .withAncestor(by.type(CLASS_NAME_UI_TAB_SIDEBAR_CELL)),
        ),
      ).toExist();
    });
  },
);
