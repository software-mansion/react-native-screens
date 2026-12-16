export type ScenarioDevice =
  | 'iphone'
  | 'ipad'
  | 'iphone-duo'
  | 'android-phone'
  | 'android-tablet';

/**
 * OS versions of one device, written as `'iOS <version>'` (also iPad and
 * iPhone Duo, not `'iPadOS'`) or `'API Level <version>'`. No patch versions.
 * The two lists differ in precision.
 */
export interface ScenarioOsVersions {
  /**
   * OS versions the steps and expected results were confirmed on. Use the
   * exact version, as the simulator or emulator shows it: the major and minor
   * (`'iOS 26.2'`, `'iOS 27.0'`), or the major alone when no minor is shown
   * (`'API Level 36'`). Add a version when you confirm the scenario on it;
   * existing versions are never bumped or removed. `'latest'` is not allowed
   * here.
   */
  createdOn: string[];
  /**
   * OS versions a tester must run the scenario on. Make a version only as
   * precise as needed:
   * - `'latest'` is the newest OS release at the time the scenario is run.
   * - A major (`'iOS 18'`) is any release of that major.
   * - Write a minor (`'iOS 26.0'`, `'iOS 26.1'`) only when a result is known
   *   to differ on that release.
   *
   * Pick one of:
   * - behaves the same on newer releases: `['latest']`,
   * - behaves differently on an older release (the steps expect a different
   *   result there): `['iOS 18', 'latest']`,
   * - the tested behavior exists only on an older release: `['iOS 18']`. A
   *   different result on a newer release is the previous case, not this one.
   *
   * Every version other than `'latest'` must be covered by `createdOn`: a
   * major by any `createdOn` version of that major (`'iOS 26'` or
   * `'iOS 26.2'`), a `<major>.<minor>` by that exact version. A version from a
   * step shared by several iOS devices goes into the `testOn` of each of them.
   * A minimum version the feature needs is not written separately.
   */
  testOn: ('latest' | (string & {}))[];
}

/**
 * Models single test scenario.
 */
export interface ScenarioDescription {
  /**
   * Human readable name of the scenario. White spaces allowed.
   */
  name: string;
  /**
   * Globally unique key identifying this scenario.
   * Must be in kebab-case.
   * Should match the filename of the scenario file.
   * This is also used as the testID for the scenario.
   */
  key: string;
  /**
   * Additional description of what this test covers.
   */
  details?: string;
  /**
   * What platforms does this test cover. Every device in `devices` must belong
   * to one of them.
   */
  platforms: ('android' | 'ios')[];
  /**
   * Devices this scenario must be executed on. Only list a device when the
   * scenario.md describes how to run the test on it (shared steps or a
   * dedicated `## Steps - <device>` section). Used to group release test runs
   * per device.
   * - 'iphone': iPhone (compact width).
   * - 'ipad': iPad (regular width, sidebar, resizable windows).
   * - 'iphone-duo': iPhone Duo (foldable; postures and fold transitions).
   * - 'android-phone': Android phone.
   * - 'android-tablet': Android tablet or foldable.
   */
  devices: ScenarioDevice[];
  /**
   * OS versions per device, required for every device in `devices` (and only
   * those). See {@link ScenarioOsVersions} and the "OS versions" section of
   * guides/SCENARIO_RULES.md.
   *
   * Optional only for test screens without a scenario.md yet
   * (`SCENARIOS_WITHOUT_SCENARIO_MD` in scripts/sync-scenario-metadata.cts).
   *
   * @example
   * ```ts
   * osVersions: {
   *   // iOS 18 renders the full badge value, iOS 26+ truncates it, so iOS 18
   *   // is checked separately next to the newest release.
   *   iphone: { createdOn: ['iOS 18.6', 'iOS 26.5', 'iOS 27.0'], testOn: ['iOS 18', 'latest'] },
   *   // Nothing depends on the API level: only the newest release.
   *   'android-phone': { createdOn: ['API Level 36'], testOn: ['latest'] },
   * },
   * ```
   */
  osVersions?: Partial<Record<ScenarioDevice, ScenarioOsVersions>>;
  /**
   * Setup a device needs before the scenario is run (orientation, window size,
   * size class, iPhone Duo posture set). Keys must be listed in `devices`.
   */
  deviceSetup?: Partial<Record<ScenarioDevice, string>>;
  /**
   * Indicates the current status of end-to-end (E2E) test coverage for this scenario.
   * - 'full': The scenario is completely covered by E2E tests.
   * - 'incomplete': The scenario is only partially covered or not covered at all.
   * Familiarize yourself with the scenario and manually complete the relevant parts.
   * - 'tbd': The E2E coverage is yet to be determined or implemented.
   */
  e2eCoverage: 'full' | 'incomplete' | 'tbd';
  /**
   * What the E2E test covers and why the rest is not automated. Expected when
   * `e2eCoverage` is 'incomplete' or 'tbd'.
   */
  e2eCoverageDetails?: string;
  /**
   * Whether this scenario should be included in the smoke test suite.
   */
  smokeTest: boolean;
}

/**
 * Component that will render the test scenario. It should be standalone!
 * That means it should be possible to render this w/o any additional harness
 * as top-level application component & it should remain functional.
 *
 * Scenario metadata is attached as a static `scenarioDescription` property.
 */
export type Scenario = React.ComponentType & {
  scenarioDescription: ScenarioDescription;
};

export interface ScenarioGroup<K extends string> {
  /**
   * Name of this scenario group
   */
  name: string;
  /**
   * Additional description of what this group of scenarios is related to.
   */
  details?: string;
  scenarios: Record<K, Scenario>;
}

export type KeyList = Record<keyof any, undefined>;

export function createScenario(
  Component: React.ComponentType,
  description: ScenarioDescription,
): Scenario {
  return Object.assign(Component, { scenarioDescription: description });
}
