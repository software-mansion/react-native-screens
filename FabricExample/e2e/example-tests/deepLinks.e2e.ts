import { device, expect, element, by } from 'detox';
import { describeIfAndroid } from '@e2e/framework/platform';

const EXAMPLES_HEADER_ID = 'root-screen-examples-header';
const ERROR_ID = 'deep-link-error';
const ERROR_MESSAGE_ID = 'deep-link-error-message';

// A cross-platform scenario and issue test, each with a testID on its first screen
// that no other test screen uses.
const SCENARIO_URL = 'fabricexample://scenario/test-tabs-lifecycle-events';
const SCENARIO_CONTENT_ID = 'tabContent-TabA';
const ISSUE_URL = 'fabricexample://issue/Test432';
const ISSUE_CONTENT_ID = 'home-button-go-to-info';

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
    await expect(element(by.id(EXAMPLES_HEADER_ID))).not.toExist();
  });
});
