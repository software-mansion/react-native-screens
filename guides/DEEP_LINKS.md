# Deep links

FabricExample registers the `fabricexample` URL scheme on iOS and Android. A
link opens one test screen as the app root, skipping the examples and scenario
lists. TVOSExample does not use deep links. The code lives in
`apps/src/deep-links/`, next to the test registry it looks the screens up in.

Links:

- `fabricexample://scenario/<key>` opens the single-feature or
  component-integration scenario whose `scenarioDescription.key` is `<key>`.
- `fabricexample://issue/<name>` opens the issue test exported as `<name>`
  from `apps/src/tests/issue-tests`, e.g. `Test42`.
- `fabricexample://` opens the examples list.

Behaviour:

- A link works both as the launch URL and while the app is running.
- A link received while the app runs replaces the root and remounts it.
  Opening the same link again remounts the screen, including screens it
  presented, such as a modal or a form sheet. App-wide settings, such as RTL
  or the device orientation, stay as they were.
- On iPad with several windows, a link opened while the app runs replaces the
  screen in every window: React Native sends it to all of them. A launch link
  opens only in the first window.
- An unknown key or name, or a URL in another format, shows a "Cannot open
  deep link" screen (`testID` `deep-link-error`) with the reason. Open
  another link or relaunch the app without a URL to leave it.
- A launch without a URL behaves as before.
- A JS reload (dev reload, or a setting that restarts the app such as RTL)
  opens the launch link again, as React Native keeps returning it from
  `Linking.getInitialURL()`. After a launch without a URL it opens the
  examples list, even if a link was opened while the app ran. To test a screen
  that restarts the app, launch the app with its link. Relaunch the app
  without a URL to get back to the list.

The linked screen is the app root, not pushed onto a stack, as when its
component is imported as `Example` in `apps/App.tsx`, so scenarios that must be
the app root, such as the split ones, can be opened by link. Unlike the import
swap, it is wrapped in `GestureHandlerRootView` and `GestureDetectorProvider`,
as the examples list is. The lists host the same screen differently: they push
it on top of the list screen, inside the app's own stacks, and give issue tests
the Screens light or dark theme.

Use the scheme in lowercase. iOS also opens the app for `FabricExample://`,
and the app accepts it, but Android matches the scheme case-sensitively and
does not. Scenario keys and issue test names are case-sensitive.

On Android, a link opens from `adb`, Detox and Argent, but not from a web page
in a browser.

## Argent

`launch:` takes no URL, so launch the app, wait for the examples list and then
open the link with a raw `open-url` step. A link sent before the app's JS has
subscribed to links is dropped, so do not skip the first `await`:

```yaml
steps:
  - launch:
      ios: org.reactjs.native.example.FabricExample
      android: com.fabricexample
  - await: { visible: { id: root-screen-examples-scrollview }, timeout: 30000 }
  - tool: open-url
    args:
      url: fabricexample://scenario/test-stack-header-title-appearance-ios
  - script: { path: ../scripts/accept-ios-link-prompt.mjs, timeout: 20000 }
  - await: { visible: { id: <a testID on the target screen> } }
```

The `script:` path is relative to the test file, here a test in
`FabricExample/.argent/e2e/`.

A raw `tool:` step ends the `launch:` pin of runner-tree reads (they go back
to auto-detecting the frontmost app), so gate the first interaction on an
element of the target screen.

On iOS, a link opened on a running simulator (Argent `open-url`, `simctl
openurl`) can show an "Open in “FabricExample”?" system prompt. A fresh
simulator, as on CI, shows it for the first links it opens, so a test passes
locally (where the prompt was answered long ago) and hangs on CI, and the
prompt left on screen also fails the next test in the run. Test selectors
(`await`, `when`, `tap`) cannot see the prompt, because it is not part of the
app, so keep the `script:` step after every `open-url` of a `scenario/` or
`issue/` link: it taps **Open** when the prompt shows up and does nothing
otherwise (also on Android). It waits for the examples list to go away, so do
not use it after `fabricexample://`, which keeps the list: it fails there.

The script finds the prompt with Argent's `describe`, which sees system prompts
only on a simulator that Argent booted (`boot-device`): Argent turns on the
simulator's accessibility settings before the boot. On a simulator booted
another way (Xcode, `simctl boot`), the script fails with a message saying so
if the link does not reach the app; reboot it with `boot-device` and
`force: true`. CI boots its simulator through Argent
(`scripts/e2e/boot-argent-ios-simulator.sh`). To reproduce the prompt locally,
erase the simulator (`xcrun simctl erase`), then boot it with `boot-device`.
The script needs Argent 0.36.0 or later (`argent --version`), which passes the
device to `script:` steps; with an older one it fails and says so. It
taps the English prompt only, and fails on a prompt in another language, so
keep the simulator language English.
Detox launch links (`launchApp({ url })`) do not show it.

## Detox

Launch the app with the link:

```ts
await device.launchApp({
  newInstance: true,
  url: 'fabricexample://scenario/test-stack-header-title-appearance-ios',
});
```

`device.openURL({ url })` on a running app works on Android only. On iOS,
Detox hands the URL to the app delegate, and under the scene lifecycle (the
default build) React Native accepts URLs from the scene delegate only, so the
link never reaches JS. Relaunch with `launchApp({ newInstance: true, url })`
instead.

`FabricExample/e2e/example-tests/deepLinks.e2e.ts` covers these cases.

## By hand

```sh
xcrun simctl openurl booted fabricexample://issue/Test42
adb shell am start -a android.intent.action.VIEW -d fabricexample://issue/Test42
```
