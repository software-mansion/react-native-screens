import { device, expect, element, by } from 'detox';
import { describeIfAndroid, describeIfIOS } from '@e2e/framework/platform';

const EXAMPLES_HEADER_ID = 'root-screen-examples-header';
const ERROR_ID = 'deep-link-error';
const ERROR_MESSAGE_ID = 'deep-link-error-message';

// Cross-platform tests whose first screen has a unique testID.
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

  // iOS sends `fabricexample://` as `fabricexample:///`, Detox does not.
  it('should open the examples list from the root link', async () => {
    await device.launchApp({ newInstance: true, url: 'fabricexample:///' });
    await expect(element(by.id(EXAMPLES_HEADER_ID))).toBeVisible();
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

describeIfIOS('Deep links: link as the -deepLink launch argument', () => {
  it('should open the linked screen', async () => {
    await device.launchApp({
      newInstance: true,
      launchArgs: { deepLink: ISSUE_URL },
    });
    await expect(element(by.id(ISSUE_CONTENT_ID))).toBeVisible();
  });

  it('should open the launch link, not the argument, when the app gets both', async () => {
    await device.launchApp({
      newInstance: true,
      url: SCENARIO_URL,
      launchArgs: { deepLink: ISSUE_URL },
    });
    await expect(element(by.id(SCENARIO_CONTENT_ID))).toBeVisible();
    await expect(element(by.id(ISSUE_CONTENT_ID))).not.toExist();
  });

  it('should open the linked screen again after a JS reload', async () => {
    await device.launchApp({
      newInstance: true,
      launchArgs: { deepLink: ISSUE_URL },
    });
    await expect(element(by.id(ISSUE_CONTENT_ID))).toBeVisible();
    await device.reloadReactNative();
    await expect(element(by.id(ISSUE_CONTENT_ID))).toBeVisible();
  });
});

// On iOS, Detox sends `device.openURL` to the app delegate, which ignores it.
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

  it('should replace the linked screen with the examples list on the root link', async () => {
    await expect(element(by.id(ISSUE_CONTENT_ID))).toBeVisible();
    await device.openURL({ url: 'fabricexample://' });
    await expect(element(by.id(EXAMPLES_HEADER_ID))).toBeVisible();
    await expect(element(by.id(ISSUE_CONTENT_ID))).not.toExist();
  });
});
