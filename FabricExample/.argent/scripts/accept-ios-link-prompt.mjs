// Argent `script:` step for right after an `open-url` step: taps "Open" on the
// iOS "Open in “FabricExample”?" system prompt, if it shows up.
//
// iOS can ask before it hands a link to a running app. A fresh simulator (as on
// CI) asks for the first links it opens, so a test that skips the prompt hangs
// on it, and so does the next test in the run. The prompt belongs to
// SpringBoard, not to the app, so e2e selectors (`await`, `when`, `tap`) cannot
// see it; `describe` reads the accessibility tree, which has it, but only on a
// simulator booted by Argent (`boot-device`), which turns on the accessibility
// settings first. Elsewhere `describe` falls back to the app's own views.
//
// No-op on other platforms. Returns once the examples list is gone: the link
// has then reached the app, so no prompt is coming. Fails when the list is
// still there after BUDGET_MS: the link has not reached the app, and a prompt
// may be blocking it.
//
// Needs Argent 0.36.0 or later: older runners do not pass the device to
// `script:` steps, so the script fails rather than skip the check. Taps the
// English prompt only, so the simulator language must be English; a prompt in
// another language makes the script fail.
//
// Use it only after a link that leaves the examples list (`scenario/` and
// `issue/` links): after `fabricexample://` the list stays, and the script
// fails at the deadline.
import { execFileSync } from 'node:child_process';

const platform = process.env.ARGENT_DEVICE_PLATFORM;
const udid = process.env.ARGENT_DEVICE_ID;
if (!platform || (platform === 'ios' && !udid)) {
  console.error(
    'ARGENT_DEVICE_PLATFORM and ARGENT_DEVICE_ID are not set, so this script ' +
      'cannot check for the iOS link prompt. Run the test with Argent 0.36.0 ' +
      'or later.',
  );
  process.exit(1);
}
if (platform !== 'ios') {
  process.exit(0);
}

// Below the 20000 ms `timeout` of the `script:` step. Only a link that does
// not reach the app waits this long.
const BUDGET_MS = 15000;
const PROMPT = /AXGroup "Open in .FabricExample.\?"/;
// The prompt in any language: its title names the app.
const ANY_PROMPT = /AXGroup "[^"\n]*FabricExample[^"\n]*\?"/;
// One or more spaces before the frame: the `describe` format has varied.
const OPEN_BUTTON = /AXButton "Open"\s+\(([\d.]+),([\d.]+),([\d.]+),([\d.]+)\)/;
const EXAMPLES_LIST = /React Native Screens Examples/;
// The `describe` source that reads system prompts.
const ACCESSIBILITY_SOURCE = 'ax-service';

function argent(...args) {
  return execFileSync('argent', ['run', ...args, '--udid', udid, '--json'], {
    encoding: 'utf8',
  });
}

let readsSystemPrompts = false;
const deadline = Date.now() + BUDGET_MS;
while (Date.now() < deadline) {
  const { description = '', source } = JSON.parse(argent('describe'));
  readsSystemPrompts = source === ACCESSIBILITY_SOURCE;
  const promptShown = ANY_PROMPT.test(description);
  if (promptShown && !PROMPT.test(description)) {
    console.error(
      'An iOS link prompt is shown, but not in English, so this script cannot ' +
        'tap it. Set the simulator language to English.',
    );
    process.exit(1);
  }
  const button = promptShown && description.match(OPEN_BUTTON);
  if (button) {
    const [x, y, width, height] = button.slice(1).map(Number);
    argent(
      'gesture-tap',
      '--x',
      String(x + width / 2),
      '--y',
      String(y + height / 2),
    );
    console.log('iOS link prompt shown; tapped Open');
    process.exit(0);
  }
  if (!promptShown && !EXAMPLES_LIST.test(description)) {
    console.log('no iOS link prompt; the link reached the app');
    process.exit(0);
  }
  await new Promise(resolve => setTimeout(resolve, 250));
}

if (!readsSystemPrompts) {
  console.error(
    'The link has not reached the app, and `describe` cannot see system ' +
      'prompts on this simulator, so an "Open in “FabricExample”?" prompt ' +
      'may be blocking it. Boot the simulator with Argent (`boot-device`, ' +
      'with force=true if it is running) and run the test again.',
  );
} else {
  console.error(
    `The link has not reached the app within ${BUDGET_MS} ms, and no ` +
      'English "Open in “FabricExample”?" prompt showed up. Check the link, ' +
      'and that the simulator language is English.',
  );
}
process.exit(1);
