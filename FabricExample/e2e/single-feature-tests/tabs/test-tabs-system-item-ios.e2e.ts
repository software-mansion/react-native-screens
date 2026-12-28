import { expect as jestExpect } from '@jest/globals';
import { device, expect, element, by } from 'detox';
import type { NativeMatcher } from 'detox/detox';
import { selectSingleFeatureTestsScreen } from '@e2e/app/test-screen-navigation';
import { getMatches } from '@e2e/framework/matchers';
import {
  CLASS_NAME_UI_LABEL,
  CLASS_NAME_UI_TAB_BAR,
  CLASS_NAME_UI_TAB_BAR_BUTTON_LABEL,
} from '@e2e/framework/native-classes-ios';
import { describeIfIOS, isIOSVersionAtLeast } from '@e2e/framework/platform';
import {
  CLASS_NAME_UI_TAB_BAR_BUTTON,
  getTabBarAttributes,
  tabBarButtonIOS,
} from '@e2e/framework/tab-bar';
async function tapOptionButton(optionText: string) {
  await element(by.text(optionText)).tap();
}

/** Screen `x` of the first view carrying `tabLabel` — items are compared by position. */
async function getTabBarItemFrameX(tabLabel: string): Promise<number> {
  const [item] = await getMatches(by.label(tabLabel));
  return item.frame.x;
}

/**
 * On iOS 26+, tap a point of the `UITabBar`: Detox finds the `_UITabButton`
 * not hittable at times, and `device.tap(point)` runs `xcodebuild` per call.
 */
async function tapTabBarItem(matcher: NativeMatcher) {
  if (isIOSVersionAtLeast('26.0')) {
    const [item] = await getMatches(matcher);
    const tabBar = await getTabBarAttributes();
    await element(by.type(CLASS_NAME_UI_TAB_BAR))
      .atIndex(0)
      .tap({
        x: item.frame.x - tabBar.frame.x + item.frame.width / 2,
        y: item.frame.y - tabBar.frame.y + item.frame.height / 2,
      });
  } else {
    await element(matcher).atIndex(0).tap();
  }
}

async function tapSystemTitleOption() {
  await element(by.text('system')).atIndex(0).tap();
}

async function tapSystemIconOption() {
  await element(by.text('system')).atIndex(1).tap();
}

// Throughout iOS 26.x UIKit gives a tab whose `UITabBarItem` uses the `search` system item the
// separate platter view and a runtime switch to/from `search` moves the item. Starting with
// iOS 27.0 a plain search item stays inline — the separation is tied to `UISearchTab`
// (the `role: 'search'` prop) with `automaticallyActivatesSearch` on, covered by the separate
// `test-tabs-search-tab-activation-ios` scenario.
const shouldMoveTabBarItemOnRuntimeSearchSwitch =
  isIOSVersionAtLeast('26.0') && !isIOSVersionAtLeast('27.0');

/**
 * Detox reports a drawn title label as not visible, so the size decides. A
 * detached item has only a 0 x 0 label; an item in place also has sized ones.
 */
async function isSearchItemTitleShown(title: string): Promise<boolean> {
  const labels = await getMatches(
    by
      .type(CLASS_NAME_UI_LABEL)
      .and(by.label(title))
      .withAncestor(by.type(CLASS_NAME_UI_TAB_BAR_BUTTON)),
  );
  return labels.some(({ frame }) => frame.width > 0 && frame.height > 0);
}

describeIfIOS('Tab Bar System Item', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen('Tabs', 'test-tabs-system-item-ios');
  });
  describe('Static System Item tab', () => {
    it('should display the tab bar with system item titles and icons', async () => {
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).toBeVisible();
      await expect(element(by.text('Static System Item'))).toBeVisible();
      await expect(element(by.id('bookmark-tab-item'))).toHaveLabel(
        'Bookmarks',
      );
      await expect(element(by.id('custom-tab-item'))).toHaveLabel('Favorites');
      await expect(
        element(by.id('book.fill').and(by.label('bookmark'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
    });

    it('tab bar item icon and title should remain the same when switching between tabs', async () => {
      await tapTabBarItem(by.id('custom-tab-item'));
      await expect(element(by.text('Runtime Config'))).toBeVisible();
      await expect(
        element(by.id('book.fill').and(by.label('bookmark'))).atIndex(0),
      ).toExist();
      await expect(element(by.id('bookmark-tab-item'))).toHaveLabel(
        'Bookmarks',
      );

      await tapTabBarItem(by.id('bookmark-tab-item'));
      await expect(element(by.text('Static System Item'))).toBeVisible();
      await expect(
        element(by.id('book.fill').and(by.label('bookmark'))).atIndex(0),
      ).toExist();
      await expect(element(by.id('bookmark-tab-item'))).toHaveLabel(
        'Bookmarks',
      );
    });
  });

  describe('Runtime Config tab — initial state', () => {
    beforeAll(async () => {
      await tapTabBarItem(by.id('custom-tab-item'));
    });

    it('should display the Runtime Config screen content', async () => {
      await expect(element(by.text('Runtime Config'))).toBeVisible();
      await expect(
        element(by.text("tabBarItemSystemItem: 'favorites'")),
      ).toBeVisible();
      await expect(element(by.text('title: undefined (system)'))).toBeVisible();
      await expect(
        element(by.text('icon: system (from tabBarItemSystemItem)')),
      ).toBeVisible();
      await expect(element(by.id('system-item-selector'))).toBeVisible();
      await expect(element(by.text('favorites'))).toBeVisible();
      await expect(element(by.text('history'))).toBeVisible();
      await expect(element(by.text('search'))).toBeVisible();

      await expect(element(by.id('title-selector'))).toBeVisible();
      await expect(element(by.text('custom'))).toBeVisible();
      await expect(element(by.text('hidden'))).toBeVisible();

      await expect(element(by.id('icon-selector'))).toBeVisible();
      await expect(element(by.text('house'))).toBeVisible();
      await expect(element(by.text('heart'))).toBeVisible();

      await expect(element(by.id('custom-tab-item'))).toHaveLabel('Favorites');
      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
    });
  });

  describe('Runtime Config tab — tabBarItemSystemItem cycling', () => {
    it('should update the tab bar item when switching to history tabBarItemSystemItem', async () => {
      await expect(element(by.text('Runtime Config'))).toBeVisible();
      await tapOptionButton('history');
      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'history'")),
        ),
      ).toExist();

      await expect(element(tabBarButtonIOS('History')).atIndex(0)).toExist();
      await expect(
        element(by.id('clock.fill').and(by.label('clock'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).not.toExist();
    });

    it('should update the tab bar item when switching to search tabBarItemSystemItem', async () => {
      const frameXBeforeSearch = await getTabBarItemFrameX('History');
      await tapOptionButton('search');
      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'search'")),
        ),
      ).toBeVisible();

      await expect(element(by.label('Search'))).toExist();
      await expect(
        element(by.id('magnifyingglass').and(by.label('Search'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('clock.fill').and(by.label('clock'))).atIndex(0),
      ).not.toExist();

      if (isIOSVersionAtLeast(`26.0`)) {
        jestExpect(await isSearchItemTitleShown('Search')).toBe(
          !shouldMoveTabBarItemOnRuntimeSearchSwitch,
        );
      } else {
        await expect(element(tabBarButtonIOS('Search'))).toBeVisible();
      }

      const frameXAfterSearch = await getTabBarItemFrameX('Search');

      if (shouldMoveTabBarItemOnRuntimeSearchSwitch) {
        jestExpect(frameXAfterSearch).toBeGreaterThan(frameXBeforeSearch);
      } else {
        jestExpect(frameXAfterSearch).toEqual(frameXBeforeSearch);
      }
    });

    it('should update the tab bar item when switching to favorites tabBarItemSystemItem', async () => {
      const frameXBeforeFavorites = await getTabBarItemFrameX('Search');
      await tapOptionButton('favorites');
      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'favorites'")),
        ),
      ).toBeVisible();

      await expect(element(by.label('Favorites'))).toExist();
      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('magnifyingglass').and(by.label('Search'))).atIndex(0),
      ).not.toExist();

      const frameXAfterFavorites = await getTabBarItemFrameX('Favorites');

      if (shouldMoveTabBarItemOnRuntimeSearchSwitch) {
        jestExpect(frameXAfterFavorites).toBeLessThan(frameXBeforeFavorites);
      } else {
        jestExpect(frameXAfterFavorites).toEqual(frameXBeforeFavorites);
      }
    });
  });

  describe('Runtime Config tab — title override cycling', () => {
    it('should update the tab bar item label when switching to custom title', async () => {
      await expect(
        element(by.text("tabBarItemSystemItem: 'favorites'")),
      ).toBeVisible();
      await expect(element(by.text('title: undefined (system)'))).toBeVisible();
      await expect(
        element(by.text('icon: system (from tabBarItemSystemItem)')),
      ).toBeVisible();

      await tapOptionButton('custom');
      await expect(
        element(by.id('config-title').and(by.label('title: "Custom"'))),
      ).toBeVisible();

      if (isIOSVersionAtLeast(`26.0`)) {
        await expect(element(tabBarButtonIOS('Custom'))).toExist();
        await expect(element(tabBarButtonIOS('Favorites'))).not.toExist();
      } else {
        await expect(
          element(tabBarButtonIOS('Custom')).atIndex(0),
        ).toBeVisible();
      }

      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
    });

    it('should hide the tab bar item label when switching to hidden title', async () => {
      await tapOptionButton('hidden');
      await expect(
        element(by.id('config-title').and(by.label("title: '' (hidden)"))),
      ).toBeVisible();

      await expect(element(tabBarButtonIOS('Custom'))).not.toExist();

      if (isIOSVersionAtLeast(`26.0`)) {
        await expect(element(tabBarButtonIOS('favorite'))).toExist();
      } else {
        await expect(
          element(
            by.label('').and(by.type(CLASS_NAME_UI_TAB_BAR_BUTTON_LABEL)),
          ),
        ).toExist();
      }

      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
    });

    it('should update the tab bar item label when restoring system title', async () => {
      await tapSystemTitleOption();
      await expect(
        element(
          by.id('config-title').and(by.label('title: undefined (system)')),
        ),
      ).toBeVisible();
      if (isIOSVersionAtLeast(`26.0`)) {
        await expect(element(tabBarButtonIOS('Favorites'))).toExist();
      } else {
        await expect(
          element(tabBarButtonIOS('Favorites')).atIndex(0),
        ).toBeVisible();
      }

      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
    });
  });

  describe('Runtime Config tab — icon override cycling', () => {
    it('should update tab bar item icon when switching to house icon', async () => {
      await tapOptionButton('house');
      await expect(
        element(by.id('config-icon').and(by.label("icon: custom 'house'"))),
      ).toBeVisible();
      await expect(
        element(by.id('house').and(by.label('home'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).not.toExist();
    });

    it('should navigate to Bookmarks and back while house icon override is active', async () => {
      await tapTabBarItem(by.label('Bookmarks'));
      await expect(element(by.text('Static System Item'))).toBeVisible();
      await expect(
        element(by.id('house').and(by.label('home'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('book.fill').and(by.label('bookmark'))).atIndex(0),
      ).toExist();
      await expect(element(by.id('bookmark-tab-item'))).toHaveLabel(
        'Bookmarks',
      );

      await tapTabBarItem(by.label('Favorites'));
      await expect(
        element(by.id('config-icon').and(by.label("icon: custom 'house'"))),
      ).toBeVisible();
      await expect(
        element(by.id('house').and(by.label('home'))).atIndex(0),
      ).toExist();
    });

    it('should update tab bar item icon when switching to heart icon', async () => {
      await tapOptionButton('heart');
      await expect(
        element(by.id('config-icon').and(by.label("icon: custom 'heart'"))),
      ).toBeVisible();

      await expect(
        element(by.id('heart').and(by.label('love'))).atIndex(0),
      ).toExist();
      await expect(element(by.id('house').and(by.label('home')))).not.toExist();
    });

    it('should update tab bar item icon when restoring system icon', async () => {
      await tapSystemIconOption();
      await expect(
        element(
          by
            .id('config-icon')
            .and(by.label('icon: system (from tabBarItemSystemItem)')),
        ),
      ).toBeVisible();

      await expect(
        element(by.id('star.fill').and(by.label('favorite'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('heart').and(by.label('love'))).atIndex(0),
      ).not.toExist();
    });
  });

  describe('Runtime Config tab — combined overrides', () => {
    it('should update tab bar item with combined selection of search tabBarItemSystemItem + custom title + heart icon', async () => {
      const frameXBeforeSearch = await getTabBarItemFrameX('Favorites');

      await tapOptionButton('search');
      await tapOptionButton('custom');
      await tapOptionButton('heart');

      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'search'")),
        ),
      ).toBeVisible();
      await expect(
        element(by.id('config-title').and(by.label('title: "Custom"'))),
      ).toBeVisible();
      await expect(
        element(by.id('config-icon').and(by.label("icon: custom 'heart'"))),
      ).toBeVisible();

      await expect(element(by.label('Search'))).not.toExist();
      await expect(element(tabBarButtonIOS('Custom'))).toExist();
      if (isIOSVersionAtLeast('26.0')) {
        jestExpect(await isSearchItemTitleShown('Custom')).toBe(
          !shouldMoveTabBarItemOnRuntimeSearchSwitch,
        );
      }
      await expect(
        element(by.id('heart').and(by.label('love'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('magnifyingglass').and(by.label('Search'))).atIndex(0),
      ).not.toExist();

      const frameXAfterSearch = await getTabBarItemFrameX('Custom');

      if (shouldMoveTabBarItemOnRuntimeSearchSwitch) {
        jestExpect(frameXAfterSearch).toBeGreaterThan(frameXBeforeSearch);
      } else {
        jestExpect(frameXAfterSearch).toEqual(frameXBeforeSearch);
      }
    });

    it('should navigate to the Bookmarks tab and back with combined overrides active', async () => {
      const frameXBeforeSwitch = await getTabBarItemFrameX('Custom');

      await tapTabBarItem(by.label('Bookmarks'));
      await expect(element(by.text('Static System Item'))).toBeVisible();
      const frameXAfterSwitch = await getTabBarItemFrameX('Custom');
      jestExpect(frameXAfterSwitch).toEqual(frameXBeforeSwitch);
      await tapTabBarItem(by.label('Custom'));

      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'search'")),
        ),
      ).toBeVisible();
      await expect(
        element(by.id('config-title').and(by.label('title: "Custom"'))),
      ).toBeVisible();
      await expect(
        element(by.id('config-icon').and(by.label("icon: custom 'heart'"))),
      ).toBeVisible();
    });

    it('should retain custom title and heart icon when switching to history tabBarItemSystemItem', async () => {
      const frameXBeforeHistory = await getTabBarItemFrameX('Custom');

      await tapOptionButton('history');

      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'history'")),
        ),
      ).toBeVisible();
      await expect(
        element(by.id('config-title').and(by.label('title: "Custom"'))),
      ).toBeVisible();
      await expect(
        element(by.id('config-icon').and(by.label("icon: custom 'heart'"))),
      ).toBeVisible();

      await expect(element(tabBarButtonIOS('Custom'))).toExist();

      await expect(element(tabBarButtonIOS('History'))).not.toExist();

      await expect(
        element(by.id('heart').and(by.label('love'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('clock.fill').and(by.label('clock'))).atIndex(0),
      ).not.toExist();

      const frameXAfterHistory = await getTabBarItemFrameX('Custom');

      if (shouldMoveTabBarItemOnRuntimeSearchSwitch) {
        jestExpect(frameXAfterHistory).toBeLessThan(frameXBeforeHistory);
      } else {
        jestExpect(frameXAfterHistory).toEqual(frameXBeforeHistory);
      }
    });

    it('should fall back to system history icon when switching icon to system', async () => {
      await tapSystemIconOption();

      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'history'")),
        ),
      ).toBeVisible();
      await expect(
        element(by.id('config-title').and(by.label('title: "Custom"'))),
      ).toBeVisible();
      await expect(
        element(
          by
            .id('config-icon')
            .and(by.label('icon: system (from tabBarItemSystemItem)')),
        ),
      ).toBeVisible();

      await expect(element(by.label('History'))).not.toExist();
      await expect(element(tabBarButtonIOS('Custom'))).toExist();

      await expect(
        element(by.id('clock.fill').and(by.label('clock'))).atIndex(0),
      ).toExist();
      await expect(
        element(by.id('heart').and(by.label('love'))).atIndex(0),
      ).not.toExist();
    });

    it('should hide the tab bar label when switching title to hidden', async () => {
      await tapOptionButton('hidden');

      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'history'")),
        ),
      ).toBeVisible();
      await expect(
        element(by.id('config-title').and(by.label("title: '' (hidden)"))),
      ).toBeVisible();
      await expect(
        element(
          by
            .id('config-icon')
            .and(by.label('icon: system (from tabBarItemSystemItem)')),
        ),
      ).toBeVisible();

      if (isIOSVersionAtLeast(`26.0`)) {
        await expect(element(tabBarButtonIOS('History'))).not.toExist();
      } else {
        await expect(
          element(
            by.label('').and(by.type(CLASS_NAME_UI_TAB_BAR_BUTTON_LABEL)),
          ),
        ).toExist();
      }

      await expect(
        element(by.id('clock.fill').and(by.label('clock'))).atIndex(0),
      ).toExist();
      await expect(element(tabBarButtonIOS('Custom'))).not.toExist();
    });

    it('should restore the system localized title when switching title to system', async () => {
      await tapSystemTitleOption();

      await expect(
        element(
          by
            .id('config-systemitem')
            .and(by.label("tabBarItemSystemItem: 'history'")),
        ),
      ).toBeVisible();
      await expect(element(by.text('title: undefined (system)'))).toBeVisible();
      await expect(
        element(
          by
            .id('config-icon')
            .and(by.label('icon: system (from tabBarItemSystemItem)')),
        ),
      ).toBeVisible();

      await expect(element(by.label('History'))).toExist();
      await expect(
        element(by.id('clock.fill').and(by.label('clock'))).atIndex(0),
      ).toExist();
    });
  });
});
