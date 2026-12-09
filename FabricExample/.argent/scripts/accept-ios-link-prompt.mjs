// Argent `script:` step for right after an `open-url` step: taps "Open" on the
// iOS "Open in “FabricExample”?" system prompt, if it shows up.
//
// iOS can ask before it hands a link to a running app. A fresh simulator (as on
// CI) asks for the first links it opens, so a test that skips the prompt hangs
// on it, and so does the next test in the run. The prompt belongs to
// SpringBoard, not to the app, so e2e selectors (`await`, `when`, `tap`) cannot
// see it; `describe` reads the accessibility tree, which has it.
//
// No-op on other platforms. Returns early once the examples list is gone: the
// link has then reached the app, so no prompt is coming.
import { execFileSync } from 'node:child_process';

const udid = process.env.ARGENT_DEVICE_ID;
if (process.env.ARGENT_DEVICE_PLATFORM !== 'ios' || !udid) {
  process.exit(0);
}

const BUDGET_MS = 3000;
const PROMPT = /AXGroup "Open in .FabricExample.\?"/;
const OPEN_BUTTON = /AXButton "Open" \(([\d.]+),([\d.]+),([\d.]+),([\d.]+)\)/;
const EXAMPLES_LIST = /React Native Screens Examples/;

function argent(...args) {
  return execFileSync('argent', ['run', ...args, '--udid', udid, '--json'], {
    encoding: 'utf8',
  });
}

const deadline = Date.now() + BUDGET_MS;
while (Date.now() < deadline) {
  const { description = '' } = JSON.parse(argent('describe'));
  const button = PROMPT.test(description) && description.match(OPEN_BUTTON);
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
  if (!EXAMPLES_LIST.test(description)) {
    console.log('no iOS link prompt; the link reached the app');
    process.exit(0);
  }
  await new Promise(resolve => setTimeout(resolve, 250));
}
console.log('no iOS link prompt');
