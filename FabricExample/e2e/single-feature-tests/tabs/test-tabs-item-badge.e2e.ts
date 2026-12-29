import { expect as jestExpect } from '@jest/globals';
import { device, expect, element, by } from 'detox';
import { selectSingleFeatureTestsScreen } from '@e2e/app/test-screen-navigation';
import { getSingleMatch } from '@e2e/framework/matchers';
import {
  CLASS_NAME_UI_LABEL,
  CLASS_NAME_UI_TAB_BAR_BADGE_VIEW_IOS26,
  CLASS_NAME_UI_TAB_BAR_BADGE_VIEW_LEGACY,
} from '@e2e/framework/native-classes-ios';
import {
  describeIfIOSBelow,
  describeIfIOS,
  describeIfIOSAtLeast,
  isIOSVersionAtLeast,
} from '@e2e/framework/platform';

const tabBarBadgeViewType = isIOSVersionAtLeast('26.0')
  ? CLASS_NAME_UI_TAB_BAR_BADGE_VIEW_IOS26
  : CLASS_NAME_UI_TAB_BAR_BADGE_VIEW_LEGACY;

/** Each tab bar item's `testID`, paired with the `tabBarItemBadgeValue` it renders. */
const TAB_BADGES = [
  { testID: 'tab-badge-item-1', tabBarItemBadgeValue: '1' },
  { testID: 'tab-badge-item-2', tabBarItemBadgeValue: '1234567890' },
  { testID: 'tab-badge-item-3', tabBarItemBadgeValue: 'NEW!' },
  { testID: 'tab-badge-item-4', tabBarItemBadgeValue: '⚠️' },
];

/**
 * Asserts the tab bar item `testID` carries `tabBarItemBadgeValue` - on iOS 27 the only
 * per-item binding left, since the badge view itself is no longer nested in the
 * item. UIKit folds the badge into the item's accessibility value, localized
 * and pluralized ("1 item", "1.234.567.890 items"), so a numeric badge is
 * compared on its digits alone rather than on the grouped, suffixed string.
 */
async function expectItemBadgeValue(
  testID: string,
  tabBarItemBadgeValue: string,
) {
  const value = String(
    (await getSingleMatch(by.id(testID), `id "${testID}"`)).value ?? '',
  );

  if (/^\d+$/.test(tabBarItemBadgeValue)) {
    jestExpect(value.replace(/\D/g, '')).toBe(tabBarItemBadgeValue);
  } else {
    jestExpect(value).toContain(tabBarItemBadgeValue);
  }
}

describeIfIOS('Tab Bar Item Badge', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen('Tabs', 'test-tabs-item-badge');
  });

  it('should display all four tab bar items', async () => {
    for (const { testID } of TAB_BADGES) {
      await expect(element(by.id(testID))).toExist();
    }
  });

  describeIfIOSBelow('27.0')('badge nested in its tab bar item', () => {
    it('should render each badge value inside its own tab bar item', async () => {
      for (const { testID, tabBarItemBadgeValue } of TAB_BADGES) {
        await expect(
          element(by.type(tabBarBadgeViewType).withAncestor(by.id(testID))),
        ).toHaveText(tabBarItemBadgeValue);
      }
    });
  });

  describeIfIOSAtLeast('27.0')('badge detached from its tab bar item', () => {
    it("should expose each badge on its own tab bar item's accessibility value", async () => {
      for (const { testID, tabBarItemBadgeValue } of TAB_BADGES) {
        await expectItemBadgeValue(testID, tabBarItemBadgeValue);
      }
    });

    it("should render each badge value in the badge view's label", async () => {
      for (const { tabBarItemBadgeValue } of TAB_BADGES) {
        await expect(
          element(
            by
              .type(CLASS_NAME_UI_LABEL)
              .withAncestor(
                by
                  .type(tabBarBadgeViewType)
                  .and(by.label(tabBarItemBadgeValue)),
              ),
          ),
        ).toHaveText(tabBarItemBadgeValue);
      }
    });
  });
});
