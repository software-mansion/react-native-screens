import warnOnce from 'warn-once';

export const Modal = () => {
  warnOnce(
    true,
    '[RNScreens] As of now, Modal component is not supported for web.',
  );
  return null;
};
