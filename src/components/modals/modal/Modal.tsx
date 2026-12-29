import React from 'react';
import { SheetBase } from '../sheet';
import type { ModalProps } from './Modal.types';

/**
 * Presents its children in a native sheet whose iPad layout is chosen by the
 * system.
 *
 * @remarks
 * The sheet is presented when {@link ModalPropsBase.isOpen | isOpen} becomes
 * `true` and dismissed when it becomes `false`. It rests at the heights given
 * by {@link ModalPropsBase.detents | detents}; the user can drag it between
 * them, and dismiss it natively unless
 * {@link ModalPropsBase.preventsNativeDismiss | preventsNativeDismiss} is set.
 *
 * On iPhone, the sheet looks the same as {@link FormSheet} and
 * {@link PageSheet}: in portrait, it spans the full width of the screen and is
 * anchored to its bottom. On iPad, the system picks one of their two layouts.
 * On Android, it is the same bottom sheet dialog as {@link FormSheet}. On tvOS,
 * it covers the whole screen and has no detents; only the props marked for
 * tvOS in {@link ModalProps} apply there.
 *
 * @note
 * This is an implementation detail and may change. On iPad, the system picks
 * the layout of {@link FormSheet} on iOS 18 and later, and the layout of
 * {@link PageSheet} on earlier versions.
 *
 * @see {@link FormSheet} and {@link PageSheet} for sheets with a fixed iPad
 * layout.
 * @see {@link https://developer.apple.com/documentation/uikit/uimodalpresentationstyle/automatic | UIModalPresentationStyle.automatic}
 * @platform android, ios, tvos
 */
export function Modal(props: ModalProps) {
  return <SheetBase {...props} presentationStyle="automatic" />;
}
