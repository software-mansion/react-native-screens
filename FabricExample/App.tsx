import React from 'react';
import App from '../apps';
import { DeepLinkRoot } from '@apps/deep-links/DeepLinkRoot';
import { LogBox } from 'react-native';
import { featureFlags } from 'react-native-screens';

featureFlags.experiment.synchronousScreenUpdatesEnabled = true;
featureFlags.experiment.synchronousHeaderConfigUpdatesEnabled = true;
featureFlags.experiment.synchronousHeaderSubviewUpdatesEnabled = true;
featureFlags.experiment.androidResetScreenShadowStateOnOrientationChangeEnabled =
  true;
featureFlags.stable.debugLogging = true;

// Hide all LogBox notifications (incl. the "Open debugger to view warnings"
// banner), which cover the bottom of the screen, e.g. the native tab bar, and
// break e2e taps in Debug builds. Logs still reach the debugger console;
// uncaught errors still open the full-screen LogBox.
LogBox.ignoreAllLogs();

// Opens the screen a `fabricexample://` link points to, see
// apps/src/deep-links/README.md.
export default function FabricExampleApp() {
  return <DeepLinkRoot fallback={App} />;
}
