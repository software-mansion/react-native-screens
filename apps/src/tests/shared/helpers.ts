export type ScenarioDevice =
  | 'iphone'
  | 'ipad'
  | 'iphone-duo'
  | 'android-phone'
  | 'android-tablet';

/**
 * OS versions of one device: `'iOS <version>'` (also for iPad and iPhone Duo)
 * or `'API Level <version>'`. For the rules, see the "OS versions" section of
 * guides/SCENARIO_RULES.md.
 */
export interface ScenarioOsVersions {
  /**
   * Exact versions the steps and expected results were confirmed on
   * (`'iOS 26.2'`, `'API Level 36.1'`). Some older scenarios hold a major
   * alone (`'iOS 27'`, `'API Level 36'`) because their minor was not recorded.
   * `'latest'` is not allowed here.
   */
  createdOn: string[];
  /**
   * Versions a tester must run the scenario on: `'latest'` (the newest OS
   * release), a major (`'iOS 18'`, the newest release of that major) or a
   * minor (`'iOS 26.1'`). Use a minor only when a result differs on that
   * release. Every version other than `'latest'` must be covered by
   * `createdOn`.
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
   * those). See {@link ScenarioOsVersions}.
   *
   * Optional only for test screens without a scenario.md yet
   * (`SCENARIOS_WITHOUT_SCENARIO_MD` in scripts/sync-scenario-metadata.cts).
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
