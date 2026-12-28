import React from 'react';
import warnOnce from 'warn-once';

/**
 * Returns the `safeAreaProviderId` that the component was mounted with.
 *
 * A `SafeAreaView` looks for its provider when it is mounted, so a later
 * change of the id is ignored, with a warning in development.
 */
export function useSafeAreaProviderId(
  safeAreaProviderId: string | undefined,
): string | undefined {
  const [initialSafeAreaProviderId] = React.useState(safeAreaProviderId);

  React.useEffect(() => {
    warnOnce(
      safeAreaProviderId !== initialSafeAreaProviderId,
      '[RNScreens] `safeAreaProviderId` cannot be changed after the component is mounted. The change is ignored.',
    );
  }, [safeAreaProviderId, initialSafeAreaProviderId]);

  return initialSafeAreaProviderId;
}
