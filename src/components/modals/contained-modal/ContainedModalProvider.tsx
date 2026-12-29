import React from 'react';
import ContainedModalProviderNativeComponent from '../../../fabric/modals/contained-modal/ContainedModalProviderNativeComponent';
import type { ContainedModalProviderProps } from './ContainedModal.types';

/**
 * Defines the presentation area for contained modals.
 *
 * @remarks
 * A contained modal whose `targetContainerID` equals this provider's
 * `containerID` presents within the provider's bounds, fully covering it.
 * The provider must be an ancestor of the modal in the React tree.
 *
 * Intended for region-scoped native modality; see `ContainedModalOverContent`
 * for when it is the right tool.
 *
 * @platform ios
 * @experimental
 */
export function ContainedModalProvider(props: ContainedModalProviderProps) {
  const { children, style, containerID } = props;

  // Native maps an empty string to nil, and a modal targeting it would assert
  // (debug) or silently never present (release). Fail loudly instead.
  if (containerID === '') {
    throw new Error(
      '[RNScreens] ContainedModalProvider requires a non-empty containerID.',
    );
  }

  return (
    <ContainedModalProviderNativeComponent
      containerId={containerID}
      style={style}>
      {children}
    </ContainedModalProviderNativeComponent>
  );
}
