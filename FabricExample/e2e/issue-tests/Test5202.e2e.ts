import { by, device, element, waitFor } from 'detox';
import { selectIssueTestScreen } from '@e2e/app/test-screen-navigation';
import { describeIfAndroid } from '@e2e/framework/platform';

const ROUNDS_TIMEOUT_MS = 60000;

type Scenario = {
  move:
    | 'flatten'
    | 'reorder'
    | 'flattenThenDelete'
    | 'reorderThenDelete'
    | 'flattenAndBack'
    | 'reorderAndBack';
  presentation: 'card' | 'modal' | 'formSheet' | 'transparentModal';
  leave: 'goBack' | 'replace';
};

const SCENARIOS: Scenario[] = [
  { move: 'flatten', presentation: 'modal', leave: 'goBack' },
  { move: 'reorder', presentation: 'modal', leave: 'goBack' },
  { move: 'flatten', presentation: 'card', leave: 'replace' },
  { move: 'reorder', presentation: 'formSheet', leave: 'goBack' },
  { move: 'flattenThenDelete', presentation: 'modal', leave: 'goBack' },
  { move: 'reorderThenDelete', presentation: 'card', leave: 'goBack' },
  { move: 'flattenAndBack', presentation: 'card', leave: 'goBack' },
  { move: 'reorderAndBack', presentation: 'modal', leave: 'goBack' },
];

async function runRounds({ move, presentation, leave }: Scenario) {
  await element(by.id(`test5202-move-${move}`)).tap();
  await element(by.id(`test5202-presentation-${presentation}`)).tap();
  await element(by.id(`test5202-leave-${leave}`)).tap();
  await element(by.id('test5202-timing-layoutEffect')).tap();
  await element(by.id('test5202-run')).tap();

  await waitFor(element(by.id('test5202-finished')))
    .toBeVisible()
    .withTimeout(ROUNDS_TIMEOUT_MS);
}

// The crash is Android-only: on iOS the removed screen is kept on screen as a snapshot.
describeIfAndroid('Test5202', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectIssueTestScreen('Test5202');
  });

  it.each(SCENARIOS)(
    'moving a view right before leaving the screen does not crash ($move, $presentation, $leave)',
    async scenario => {
      await runRounds(scenario);
    },
  );
});
