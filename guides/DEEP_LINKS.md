# Deep links

A deep link opens one test screen in FabricExample, without the examples
list. Use it in an e2e test or when you debug a screen by hand. Deep links
work on iOS and Android.

## Links

- `fabricexample://scenario/<key>` opens the scenario whose
  `scenarioDescription.key` is `<key>`.
- `fabricexample://issue/<name>` opens an issue test, for example `Test432`.
- `fabricexample://` opens the examples list.

Keys and names are case-sensitive.

## How to use deep links

### By hand

```sh
# iOS
xcrun simctl launch --terminate-running-process booted \
  org.reactjs.native.example.FabricExample -deepLink fabricexample://issue/Test432

# Android
adb shell am start -a android.intent.action.VIEW -d fabricexample://issue/Test432
```

`xcrun simctl openurl booted <link>` also works on iOS, but iOS can ask
"Open in “FabricExample”?" first. The `-deepLink` argument does not cause this
prompt.

### Argent

```yaml
steps:
  - launch:
      ios:
        app: org.reactjs.native.example.FabricExample
        args: ['-deepLink', 'fabricexample://scenario/<key>']
      android: com.fabricexample
  # Android only: `launch:` does not accept arguments there.
  - when: { platform: android }
    steps:
      # The app ignores a link that comes before its JS is ready.
      - await:
          visible: { id: root-screen-examples-scrollview }
          timeout: 30000
      # Android only: on iOS, `-deepLink` above opens the link.
      - tool: open-url
        args: { url: fabricexample://scenario/<key> }
  - await: { visible: { id: <a testID on the linked screen> }, timeout: 30000 }
```

Do not use `open-url` on iOS. iOS can show the "Open in “FabricExample”?"
prompt, and an Argent test cannot tap it, so the link does not open.

### Detox

```ts
await device.launchApp({
  newInstance: true,
  url: 'fabricexample://scenario/<key>',
});
```

`device.openURL({ url })` works on Android only.

## How it works

- The linked screen is the app root, not a screen on a stack. Thus you can
  also open scenarios that must be the root, for example the split scenarios.
- If the app already runs, a link replaces the current screen, also when you
  open the same link again. An open modal closes. App-wide settings, such as
  RTL, do not change.
- A JS reload opens the link that started the app. If the app started without
  a link, it shows the examples list.
- An incorrect link shows the "Cannot open deep link" screen with the reason.
  To get to the examples list, start the app again without a link.

On iOS:

- If the app starts with a link and `-deepLink`, the link wins.
- On iPad with several windows, a link in a running app opens in all windows.
  A link that starts the app opens in one window.
- In a build with `RNS_USE_SCENE_DELEGATE=0`, only a link that starts the app
  works. `-deepLink` and links in a running app do not.

The code is in `apps/src/deep-links/`.
