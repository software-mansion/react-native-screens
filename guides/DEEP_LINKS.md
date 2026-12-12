# Deep links

Use a deep link to open one test screen in FabricExample without going
through the examples list. Use it when you write an e2e test or when you
debug a test screen by hand.

FabricExample registers the `fabricexample` URL scheme on iOS and Android.
TVOSExample does not use deep links. The code is in `apps/src/deep-links/`.
It finds the screens in the `Tests` object from `apps/src/tests`.

## Links

- `fabricexample://scenario/<key>` opens the single-feature or
  component-integration scenario whose `scenarioDescription.key` is `<key>`.
- `fabricexample://issue/<name>` opens the issue test that
  `apps/src/tests/issue-tests` exports as `<name>`, for example `Test432`.
- `fabricexample://` opens the examples list.

Scenario keys and issue test names are case-sensitive.

## Behaviour

- A link starts the app on the linked screen. A link also works while the
  app runs.
- On iOS, the launch argument `-deepLink <link>` also starts the app on the
  linked screen. If the app also starts from a link, the app uses that link,
  not the argument.
- On iOS, the `-deepLink` argument and a link that the app gets while it runs
  need the default build with a scene delegate. With `RNS_USE_SCENE_DELEGATE=0`,
  only a link that starts the app works.
- The linked screen is the app root. The app does not push it onto a stack.
  Thus you can open scenarios that must be the app root, for example the
  split scenarios.
- The examples list shows an issue test in a stack with the Screens light
  or dark theme. A link shows the issue test without that stack and theme.
- A link that the app gets while it runs replaces the root. If you open the
  same link again, the screen starts again. A modal or a form sheet that it
  presented closes. App-wide settings, for example RTL or the device
  orientation, do not change.
- On iPad, each window of the app has its own screen. A link that the app
  gets while it runs opens in all open windows. A link that starts the app
  opens in one window. A window that you open after that shows the examples
  list.
- An unknown key or name, or a URL in a different format, shows the "Cannot
  open deep link" screen (`testID` `deep-link-error`). The screen shows the
  reason. To leave it, open a different link or start the app again without
  a URL.
- A JS reload (a dev reload, or a setting that restarts the app, for example
  RTL) opens the launch link or the `-deepLink` link again. If the app started
  without a link, a reload shows the examples list. To test a screen that
  restarts the app, start the app with the link of that screen.

On Android, `adb`, Detox and Argent can open a link. A web page in a browser
cannot open it.

## By hand

iOS can show the system prompt "Open in “FabricExample”?" before it gives a link
to the app. To open a link on iOS without the prompt, use the launch argument
(the app restarts):

```sh
xcrun simctl launch --terminate-running-process booted \
  org.reactjs.native.example.FabricExample -deepLink fabricexample://issue/Test432
```

iOS, with the link (if the prompt shows, tap **Open**):

```sh
xcrun simctl openurl booted fabricexample://issue/Test432
```

Android:

```sh
adb shell am start -a android.intent.action.VIEW -d fabricexample://issue/Test432
```

## Argent

Do not use `open-url` on iOS. Argent selector steps (`await`, `tap`) cannot
see the iOS system prompt. On iOS, give the link to `launch:` as the launch
argument `-deepLink`.

On Android, `launch:` does not accept arguments. Do these steps:

1. Start the app.
2. Wait for the examples list.
3. Open the link with an `open-url` step.

```yaml
steps:
  - launch:
      ios:
        app: org.reactjs.native.example.FabricExample
        args: ['-deepLink', 'fabricexample://scenario/<key>']
      android: com.fabricexample
  - when: { platform: android }
    steps:
      - await:
          visible: { id: root-screen-examples-scrollview }
          timeout: 30000
      - tool: open-url
        args: { url: fabricexample://scenario/<key> }
  - await: { visible: { id: <a testID on the target screen> }, timeout: 30000 }
```

On Android, the app starts without a link, so a JS reload shows the examples
list. Do not use this recipe on Android for a screen that restarts the app.

On Android, do not remove the `await` before `open-url`. The app ignores a
link that comes before its JS is ready. After `open-url`, wait for an element
of the target screen before the next step.

## Detox

Start the app with the link:

```ts
await device.launchApp({
  newInstance: true,
  url: 'fabricexample://scenario/test-stack-header-title-appearance-ios',
});
```

`device.openURL({ url })` on a running app works on Android only. On iOS,
start the app again with `launchApp({ newInstance: true, url })`. Detox launch
links do not show the iOS prompt.

`FabricExample/e2e/example-tests/deepLinks.e2e.ts` tests deep links.
