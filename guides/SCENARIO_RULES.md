# Scenario writing rules

Rules for writing `scenario.md` files. Start from the template in
[scenario.md](../apps/src/tests/template/scenario.md) and follow the rules below.

## What goes where

`scenario-description.ts` is the only place for the scenario's metadata. Do not
write it by hand in `scenario.md`:

| Information                                                                    | `scenario-description.ts` field      |
| ------------------------------------------------------------------------------ | ------------------------------------ |
| Short description shown in the example app                                     | `details`                            |
| Platforms                                                                      | `platforms`                          |
| Devices the scenario must run on                                               | `devices`                            |
| OS versions to test on and OS versions the scenario was created on, per device | `osVersions` (`testOn`, `createdOn`) |
| Setup a device needs (orientation, window size, size class, posture set)       | `deviceSetup`                        |
| E2E coverage status                                                            | `e2eCoverage`                        |
| What the E2E test covers and why the rest is not automated                     | `e2eCoverageDetails`                 |
| Smoke test                                                                     | `smokeTest`                          |

`scenario.md` holds only:

- the title (`# Test Scenario: <name>`),
- the metadata block, generated from `scenario-description.ts`,
- `## Description` - what the scenario validates and why (the regression,
  glitch or behavior it guards against). `details` in
  `scenario-description.ts` is the short in-app text, this is the full one,
- `## Note` - Known Issues (KI) and expected behavior that might not be
  intuitive,
- the steps (`## Steps` and optional `## Steps - <platform>` /
  `## Steps - <device>` sections).

### Metadata block

The block between `<!-- scenario-metadata:start ... -->` and
`<!-- scenario-metadata:end -->` is generated. Do not edit it. After changing
`scenario-description.ts`, run:

```bash
yarn sync-scenario-metadata
```

Pass one or more test directories to update only those scenarios, e.g.
`yarn sync-scenario-metadata apps/src/tests/single-feature-tests/tabs/test-tabs-item-badge`.
The script also formats the whole `scenario.md` with Prettier.

CI (Lint workflow) runs `yarn sync-scenario-metadata --check`. It fails when a block
is missing or does not match `scenario-description.ts`, when `scenario.md` is
not formatted with Prettier, when `scenario.md` has a hand-written
`## Details`, `## E2E test`, `## Prerequisites` or `**OS test creation
version:**`, or when the metadata is inconsistent (e.g. missing or empty
`platforms` or `devices`, an `osVersions` key not in `devices`, an iOS device
without `'ios'` in `platforms`, or any of the [OS versions](#os-versions)
errors). A few older test screens have no
`scenario.md` yet; they are listed in `SCENARIOS_WITHOUT_SCENARIO_MD` in
`scripts/sync-scenario-metadata.cts`. Do not add new entries; remove an entry
when you write its `scenario.md`.

### Example

```ts
export const scenarioDescription: ScenarioDescription = {
  name: 'Tab Bar Item Badge',
  key: 'test-tabs-item-badge',
  details: 'Validates the badgeValue prop on TabsScreen and badge colors.',
  platforms: ['ios', 'android'],
  devices: ['iphone', 'iphone-duo', 'android-phone'],
  osVersions: {
    // iOS 18 renders the full badge value, iOS 26+ truncates it ("iOS 18:" /
    // "iOS 26+:" in the steps), so iOS 18 is checked next to the newest release.
    iphone: {
      createdOn: ['iOS 18.6', 'iOS 26.5', 'iOS 27.0'],
      testOn: ['iOS 18', 'latest'],
    },
    // The Duo-only steps do not depend on the OS version.
    'iphone-duo': { createdOn: ['iOS 27.1'], testOn: ['latest'] },
    'android-phone': { createdOn: ['API Level 36.1'], testOn: ['latest'] },
  },
  deviceSetup: {
    'iphone-duo':
      'Closed in portrait at launch. Postures: closed portrait, open portrait; close and open with the screen shown.',
  },
  e2eCoverage: 'incomplete',
  e2eCoverageDetails:
    'Only Baseline step 1 is automated on iPhone. Badge colors need screenshot diffs, not implemented yet. iPhone Duo is manual-only.',
  smokeTest: false,
};
```

## `devices`, `osVersions` and `deviceSetup`

`devices` (`'iphone' | 'ipad' | 'iphone-duo' | 'android-phone' |
'android-tablet'`) is required: list every device this scenario must be run on,
and only those. It is used to group release test runs per device, so a tester
can do all iPhone runs, then all iPad runs, then all Duo runs, without switching
back and forth.

`osVersions` is required and has two lists per device. Fill both, non-empty,
for every device in `devices`; see [OS versions](#os-versions).

The generated table has one row per device in `devices` and no other devices,
with columns Device, Test on (and Setup when any device has
`deviceSetup`). `latest` is shown as `Latest iOS` / `Latest Android`.
`createdOn` stays in `scenario-description.ts` only and is not shown in
`scenario.md`.

`deviceSetup` describes what a device needs before the scenario is run. Add it
only for devices that need more than the default (e.g. iPad in full screen,
iPhone Duo posture set).

E2E coverage is per device: state in `e2eCoverageDetails` which devices the E2E
test runs on (e.g. iPhone only, iPad via the `@ipad` suite). iPhone Duo is
manual-only for now.

Not every test needs iPad or iPhone Duo coverage. Add `ipad` or `iphone-duo` only when
the tested feature looks or behaves differently on that device, or exists only
there (e.g. sidebar on iPad, vertical tab bar on iPhone Duo). Most scenarios run
on iPhone and/or Android phone only.

### OS versions

Write a version as `'iOS <version>'` for every iOS device (including iPad and
iPhone Duo, not `'iPadOS 26'`) and as `'API Level <version>'` for Android. No
patch versions. The two lists differ in precision:

- `createdOn`: the exact version the scenario was checked on.

  - iOS: the major and minor, also `.0` (`'iOS 26.2'`, `'iOS 27.0'`).
  - Android: the API level as Android Studio lists it for the system image
    (`'API Level 36.0'`, `'API Level 36.1'`). API 35 and older have no minor
    there, so write the major alone (`'API Level 35'`).

  Some older scenarios hold a major alone (`'iOS 27'`, `'API Level 36'`)
  because their minor was not recorded. Do not write that form in a new
  scenario.

- `testOn`: only as precise as needed. Usually `latest` or the major
  (`'iOS 26'`, the newest iOS 26 release). Write a minor (`'iOS 26.0'`,
  `'iOS 26.1'`) only when a result is known to differ on that release.

**`createdOn`** - the versions the steps and expected results were actually
checked on. Add a version when you confirm the scenario on it. Existing
versions are never bumped or removed. `latest` is not allowed here.

**`testOn`** - the versions a tester must run the scenario on. `latest` means
the newest stable OS release (not a beta) at the time the scenario is run. It is
not added by default: decide which of these cases the scenario is:

| Scenario                                                | `createdOn`                | `testOn`               |
| ------------------------------------------------------- | -------------------------- | ---------------------- |
| Behaves the same on newer releases.                     | `['iOS 26.2']`             | `['latest']`           |
| Behaves differently on an older release (check it too). | `['iOS 18.6', 'iOS 26.2']` | `['iOS 18', 'latest']` |
| The tested behavior exists only on an older release.    | `['iOS 18.6']`             | `['iOS 18']`           |

- "Behaves differently" means the steps expect a different result on that
  version (`iOS 18:` / `iOS 26+:` checkbox prefixes and version subsections,
  see [How to write OS and device differences](#how-to-write-os-and-device-differences)).
  A version that behaves the same as the newest one (e.g. iOS 26 next to iOS 27) is not listed: `latest` covers it.
- A different result on a newer release is the second case, not the third. Keep
  `latest` and write the new result in the steps. Leaving `latest` out means
  nobody checks the feature on the newest OS.
- A version from a step shared by several iOS devices (e.g. iPhone and iPad)
  goes into the `testOn` of each of them. A version from a checkbox or section
  for one device goes only into that device's `testOn`.
- A minimum version the feature needs (e.g. iOS 26.1+, API 34+) is not written
  anywhere separately: `testOn` already says which versions to run on.
- **Every `testOn` version other than `latest` must be covered by
  `createdOn`**: a major by any `createdOn` version of that major (`'iOS 26'`
  or `'iOS 26.2'`), a `<major>.<minor>` by that exact version. `latest` is not
  checked against `createdOn`.

Release testing runs `latest` on the newest OS release and an older version on
that version. When a result on `latest` is unexpected, compare it with the
versions in `createdOn` to tell a regression from a change in the new OS.

#### When a new OS release changes the result

A new release needs no edits as long as the results stay the same. When a run
on `latest` gives a different result:

1. Decide whether it is a bug or a change in the OS. For a bug, report it and
   leave the steps as they are.
2. For a change in the OS, close the old prefix and add a new one: `iOS 26+:`
   becomes `iOS 26:`, and `iOS 27+:` gets the new result. A step without a
   prefix is split into the same two prefixes.
3. Add the exact version you checked the new result on to `createdOn` (e.g.
   `'iOS 27.1'`).
4. Add the previous version to `testOn` (`['iOS 26', 'latest']`) if its result
   still has to be checked separately.

#### CI check

`yarn sync-scenario-metadata --check` fails on a missing `osVersions`, a
device without `createdOn` or `testOn`, an empty list, a version in another
format or listed twice, `latest` in `createdOn`, or a `testOn` version not
covered by `createdOn`. Exceptions, listed in
`scripts/sync-scenario-metadata.cts`:

- `SCENARIOS_WITHOUT_SCENARIO_MD` - test screens without a `scenario.md` do not
  need `osVersions` (there are no steps to confirm yet). If they have it, it is
  validated as usual.
- `SCENARIOS_WITH_UNCOVERED_TEST_ON` - existing scenarios with a `testOn`
  version not confirmed in `createdOn` yet. Run the scenario on that version,
  add it to `createdOn` and remove the entry.

Do not add new entries to these lists.

### iPhone Duo posture set

Only for tests that list `iphone-duo` in `devices`. Write the chosen posture
set into `deviceSetup['iphone-duo']`.

iPhone Duo has three postures (closed, half-open, open), each in portrait or
landscape, plus transitions between them. Do NOT run every step in every posture.

1. **Pick postures by what changes on screen.** List only the postures where the
   UI looks or behaves differently (e.g. tabs: vertical tab bar when closed,
   bottom tab bar when open in portrait; Stack header: side back button when
   closed, open in landscape).
2. **Always add one transition with the test screen open** (fold or unfold while
   the screen is shown), e.g. closed → open → closed. Most Duo bugs are
   transition bugs.
3. **Extend only when a bug shows it is needed.** When a bug turns up in a
   posture that is not covered yet, add a step for it to the Duo section (or a
   separate Duo test if it needs its own screen).

## Steps

### Conventions

**Format Convention:** Action steps are numbered (e.g., 1. Action). The expected
results for that action immediately follow as Markdown checkboxes
(- [ ] Expected result). You can use multiple checkboxes to separate distinct
outcomes. Use subheadings to group steps logically (e.g., ### Baseline).

**Numbering Convention:** Numbering restarts from 1 in every `###` subsection and
in every platform and device section. Separate subsections with a horizontal
rule (`---`). When referring to another step, always name its section and
subsection, e.g. "Baseline step 2" or "iPhone Duo, Unfolding step 1" - a bare
"step 2" is ambiguous.

**Indentation Convention:** Write each expected-result checkbox nested under
its numbered step, following the
[CommonMark list item rules](https://spec.commonmark.org/current/#list-items):
indent it to the column where the step's text starts (3 spaces under `1. Action`).
Prettier, which `yarn sync-scenario-metadata` runs on `scenario.md`, then
formats the indentation. It keeps the structure you wrote, so make the nesting
right first:

```text
1. Tap the button.

   - [ ] The label updates.
```

Avoid these, Prettier leaves them broken:

- `- [ ]` at column 0 under a step starts a new list instead of nesting,
- `- [ ]` indented 4 or more extra spaces after a blank line becomes a code
  block and does not render as a checkbox.

### How to write OS and device differences

Keep one `scenario.md` per test. Do not create per-device files
(`scenario-ipad.md`, `scenario-iphone-duo.md`, ...).

- **Small OS / platform differences** inside a shared step (iOS 18 vs 26, iOS
  vs Android) go as prefixed checkboxes. Write the prefix with a space:
  `iOS 18:`, `iOS 26+:`, `Android:`. `iOS 26:` applies only to iOS 26;
  `iOS 26+:` applies to iOS 26 and every newer release, so it is the prefix a
  run on `latest` follows. When the steps themselves differ per platform, use
  a platform section (see below).

  ```text
      - [ ] iOS 18: the tab bar is opaque.
      - [ ] iOS 26+: the tab bar uses Liquid Glass.
      - [ ] Android: the tab bar is at the bottom.
  ```

- **Platform and device sections** use exactly one of these headings:

  - platform: `## Steps - iOS`, `## Steps - Android` - for steps whose
    expected result is shared by every listed device of that platform,
  - device: `## Steps - iPhone`, `## Steps - iPad`, `## Steps - iPhone Duo`,
    `## Steps - Android phone`, `## Steps - Android tablet` - for steps
    whose expected result differs between devices of the same platform.

  Add a section **only for steps whose expected result differs**. Steps that
  behave the same everywhere stay in the base `## Steps`. A step goes into
  either the platform section or the device sections, never both.
  `yarn sync-scenario-metadata --check` fails on any other `## Steps`
  heading; put OS versions and other qualifiers in `###` subsections or
  checkbox prefixes instead.

- **Device-only scenarios.** If no step is shared by all listed devices (e.g. a
  test run only on iPad and iPhone Duo), skip the base `## Steps` and write one
  `## Steps - <device>` section per device.
- When there is a base `## Steps`, a device section starts by naming the
  steps it builds on, e.g. `Run Baseline steps 1-3 from ## Steps first.`
  The device setup (e.g. the Duo posture set) goes into `deviceSetup`, not
  into the section.

### Where device-specific bugs and tests go

| Case                                                                              | Example                                                        | How to handle it                                                                                                                                                                                                                                                                                                                                                                                |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Generic feature, bug found only on one device                                     | blinking back button on Duo                                    | Add the step that caught the bug to the `## Steps - <device>` section of the **generic** test's `scenario.md`, with the posture/setup where it reproduces. Add the device to that test's `devices`. The issue test (`issue-tests/TestXXXX`) stays only for reproducing and fixing the bug - it has no `scenario-description.ts`, so it does not carry `devices` and is not on the release list. |
| Shared feature that looks or behaves differently on a device                      | vertical tab bar on Duo, sidebar on iPad                       | Same `scenario.md`, plus a `## Steps - <device>` section only for the differing steps; posture set / setup in `deviceSetup`.                                                                                                                                                                                                                                                                    |
| Device-only feature, same screen works for it                                     | a Duo-only prop                                                | Normal test dir with the platform suffix (`-ios`) and `devices: ['iphone-duo']`; the whole `scenario.md` is the device scenario with its own posture set.                                                                                                                                                                                                                                       |
| Same feature, but the device needs a **different `index.tsx`** (different layout) | a generic `test-tabs-foo-ios` exists, Duo needs its own screen | Create a separate test dir named after the generic one with the device suffix instead of the platform suffix: `test-tabs-foo-duo` (`-ipad` for iPad). `devices` lists only that device. The generic test does not list the device.                                                                                                                                                              |
| Native platform bug, not fixable in the library                                   | UIKit layout bug on fold                                       | Record it in `## Note` as a Known issue with a link, not as a failing step.                                                                                                                                                                                                                                                                                                                     |

### Steps example

See [scenario.md](../apps/src/tests/template/scenario.md) for an example of the base `## Steps` and an
optional `## Steps - iPhone Duo` section.
