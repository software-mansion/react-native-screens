import type { ScenarioGroup } from '@apps/tests/shared/helpers';

// Scenario objects (default exports) — carry metadata, used to build the
// scenario group consumed by the selection menu.
import TestModalBase from './test-modal-base';

// Scenario entry-point components — each scenario's default export re-exported
// under a name for direct rendering (e.g. from App.tsx or e2e harnesses).
export { default as TestModalBase } from './test-modal-base';

const scenarios = {
  TestModalBase,
};

const ModalScenarioGroup: ScenarioGroup<keyof typeof scenarios> = {
  name: 'Modal',
  details: 'Single feature tests for Modal',
  scenarios,
};

export default ModalScenarioGroup;
