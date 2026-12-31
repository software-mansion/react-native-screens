import { expect as jestExpect } from '@jest/globals';
import { device, expect, element, by, waitFor } from 'detox';
import { IosElementAttributes } from 'detox/detox';
import { selectSingleFeatureTestsScreen } from '@e2e/app/test-screen-navigation';
import { forceTapByLabelIOS } from '@e2e/framework/gestures';
import { getFrame, getSingleMatch } from '@e2e/framework/matchers';
import { CLASS_NAME_UI_TAB_BAR } from '@e2e/framework/native-classes-ios';
import { describeIfIOS } from '@e2e/framework/platform';

const getScrollViewSafeAreaInsetsTop = async (testID: string) => ({
  top: ((await getSingleMatch(by.id(testID), testID)) as IosElementAttributes)
    .safeAreaInsets.top,
});

// Frame components arrive as single-precision values, so an item that ends
// exactly where the bar starts can add up a hair past it (791.00004 vs 791).
// Far below one pixel, far above that rounding error.
const EDGE_TOLERANCE = 0.01;

function isAboveSaveAreaInset(
  itemFrame: { y: number; height: number },
  scrollViewSAVInsetTop: number,
): boolean {
  return (
    itemFrame.y + itemFrame.height <= scrollViewSAVInsetTop + EDGE_TOLERANCE
  );
}

const getTabBarFrame = () =>
  getFrame(by.type(CLASS_NAME_UI_TAB_BAR), 'the UITabBar');
const getElementFrame = (testID: string) => getFrame(by.id(testID), testID);

function isAboveTabBar(
  itemFrame: { y: number; height: number },
  tabBarFrame: { y: number },
): boolean {
  return itemFrame.y + itemFrame.height <= tabBarFrame.y + EDGE_TOLERANCE;
}

async function assertLastItemAboveTabBar(tabPrefix: string, expected: boolean) {
  const lastItemFrame = await getElementFrame(`${tabPrefix}-item-30`);
  const tabFrame = await getTabBarFrame();
  jestExpect(isAboveTabBar(lastItemFrame, tabFrame)).toBe(expected);
}

async function assertHeaderBehindStatusBar(
  tabPrefix: string,
  expected: boolean,
) {
  const informationFrame = await getElementFrame(`${tabPrefix}-header`);
  const scrollViewSAVInsetTop = await getScrollViewSafeAreaInsetsTop(
    `${tabPrefix}-scrollview`,
  );
  jestExpect(
    isAboveSaveAreaInset(informationFrame, scrollViewSAVInsetTop.top),
  ).toBe(expected);
}

async function scrollToMaxBottom(scrollViewId: string) {
  await element(by.id(scrollViewId)).scrollTo('bottom', NaN, 0.5);
}
async function scrollToMaxTop(scrollViewId: string) {
  await element(by.id(scrollViewId)).scrollTo('top', NaN, 0.5);
}

describeIfIOS('Override Scroll View Content Inset (iOS)', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen(
      'Tabs',
      'test-tabs-override-scroll-view-content-inset-ios',
    );
  });

  describe('False tab (overrideScrollViewContentInsetAdjustmentBehavior: false)', () => {
    beforeAll(async () => {
      await forceTapByLabelIOS('override-inset-tab-false');
    });

    it('should display the false tab scrollview with the tab bar visible', async () => {
      await expect(
        element(by.id('override-inset-false-scrollview')),
      ).toBeVisible();
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).toBeVisible();
    });

    it('should render the last item overlapping or behind the tab bar (not fully above it)', async () => {
      await scrollToMaxBottom('override-inset-false-scrollview');
      await assertLastItemAboveTabBar('override-inset-false', false);
    });

    it('should render the information text clipped behind the status bar', async () => {
      await scrollToMaxTop('override-inset-false-scrollview');
      await assertHeaderBehindStatusBar('override-inset-false', true);
    });
  });

  describe('True tab (overrideScrollViewContentInsetAdjustmentBehavior: true)', () => {
    beforeAll(async () => {
      await forceTapByLabelIOS('override-inset-tab-true');
    });

    it('should display the true tab scrollview with the tab bar visible', async () => {
      await expect(
        element(by.id('override-inset-true-scrollview')),
      ).toBeVisible();
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).toBeVisible();
    });

    it('should render the last item fully above the tab bar (proper inset applied)', async () => {
      await scrollToMaxBottom('override-inset-true-scrollview');
      await assertLastItemAboveTabBar('override-inset-true', true);
    });

    it('should show the information text visible (not hidden behind inset)', async () => {
      await scrollToMaxTop('override-inset-true-scrollview');
      await assertHeaderBehindStatusBar('override-inset-true', false);
    });
  });
  describe('Default tab (prop omitted)', () => {
    beforeAll(async () => {
      await forceTapByLabelIOS('override-inset-tab-default');
    });

    it('should display the default tab scrollview with the tab bar visible', async () => {
      await expect(
        element(by.id('override-inset-default-scrollview')),
      ).toBeVisible();
      await expect(element(by.type(CLASS_NAME_UI_TAB_BAR))).toBeVisible();
    });

    it('should render the last item fully above the tab bar (proper inset applied)', async () => {
      await scrollToMaxBottom('override-inset-default-scrollview');
      await assertLastItemAboveTabBar('override-inset-default', true);
    });

    it('should show the header label visible (not hidden behind inset)', async () => {
      await scrollToMaxTop('override-inset-default-scrollview');
      await assertHeaderBehindStatusBar('override-inset-default', false);
    });
  });

  describe('Delayed tab (ScrollView mounted after the tab screen)', () => {
    beforeAll(async () => {
      await forceTapByLabelIOS('override-inset-tab-delayed');
      await waitFor(element(by.id('override-inset-delayed-scrollview')))
        .toBeVisible()
        .withTimeout(5000);
    });

    it('should show the header label visible (not hidden behind inset)', async () => {
      await assertHeaderBehindStatusBar('override-inset-delayed', false);
    });

    it('should render the last item fully above the tab bar (proper inset applied)', async () => {
      await scrollToMaxBottom('override-inset-delayed-scrollview');
      await assertLastItemAboveTabBar('override-inset-delayed', true);
    });
  });

  describe('Cross-tab comparison', () => {
    beforeAll(async () => {
      await forceTapByLabelIOS('override-inset-tab-default');
    });

    it('should show the information text visible between True and Default tabs', async () => {
      await element(by.label('override-inset-tab-true')).tap();
      await expect(element(by.id('override-inset-true-item-1'))).toBeVisible();
      await assertHeaderBehindStatusBar('override-inset-true', false);

      await element(by.label('override-inset-tab-default')).tap();
      await expect(
        element(by.id('override-inset-default-item-1')),
      ).toBeVisible();
      await assertHeaderBehindStatusBar('override-inset-default', false);

      await element(by.label('override-inset-tab-true')).tap();
      await assertHeaderBehindStatusBar('override-inset-true', false);
    });

    it('should render the information text correctly between False and True tabs', async () => {
      await element(by.label('override-inset-tab-false')).tap();
      await expect(element(by.id('override-inset-false-item-1'))).toBeVisible();
      await assertHeaderBehindStatusBar('override-inset-false', true);

      await element(by.label('override-inset-tab-true')).tap();
      await expect(element(by.id('override-inset-true-item-1'))).toBeVisible();
      await assertHeaderBehindStatusBar('override-inset-true', false);
    });
  });
});
