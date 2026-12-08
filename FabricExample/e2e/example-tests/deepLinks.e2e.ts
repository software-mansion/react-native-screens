import { device, expect, element, by } from 'detox';
import { describeIfAndroid } from '@e2e/framework/platform';

const EXAMPLES_HEADER_ID = 'root-screen-examples-header';
const ERROR_ID = 'deep-link-error';
const ERROR_MESSAGE_ID = 'deep-link-error-message';
const ERROR_OPEN_LIST_ID = 'deep-link-error-open-examples-list';

// A cross-platform scenario and an issue test, each with a testID on its first screen.
const SCENARIO_URL = 'fabricexample://scenario/test-tabs-lifecycle-events';
const SCENARIO_CONTENT_ID = 'tabContent-TabA';
const ISSUE_URL = 'fabricexample://issue/Test4090';
const ISSUE_CONTENT_ID = 'home-open-form-sheet';

describe('Deep links', () => {
  it('should open a scenario from the launch link', async () => {
    await device.launchApp({ newInstance: true, url: SCENARIO_URL });
    await expect(element(by.id(SCENARIO_CONTENT_ID))).toBeVisible();
  });

  it('should open an issue test from the launch link', async () => {
    await device.launchApp({ newInstance: true, url: ISSUE_URL });
    await expect(element(by.id(ISSUE_CONTENT_ID))).toBeVisible();
  });

  it('should show the error screen for an unknown link', async () => {
    await device.launchApp({
      newInstance: true,
      url: 'fabricexample://issue/NoSuchTest',
    });
    await expect(element(by.id(ERROR_ID))).toBeVisible();
    await expect(element(by.id(ERROR_MESSAGE_ID))).toHaveText(
      'No issue named "NoSuchTest".',
    );
  });

  it('should open the examples list from the error screen', async () => {
    await element(by.id(ERROR_OPEN_LIST_ID)).tap();
    await expect(element(by.id(EXAMPLES_HEADER_ID))).toBeVisible();
  });
});

// On iOS, `device.openURL` does not reach JS under the scene lifecycle, see
// apps/src/deep-links/README.md.
describeIfAndroid('Deep links: link opened while the app runs', () => {
  beforeAll(async () => {
    await device.launchApp({ newInstance: true });
  });

  it('should replace the examples list with the linked screen', async () => {
    await expect(element(by.id(EXAMPLES_HEADER_ID))).toBeVisible();
    await device.openURL({ url: ISSUE_URL });
    await expect(element(by.id(ISSUE_CONTENT_ID))).toBeVisible();
  });
});
