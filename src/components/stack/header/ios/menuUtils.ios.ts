import type {
  StackHeaderMenuElementIOS as NativeMenuElementIOS,
  StackHeaderMenuIOS as NativeMenuIOS,
} from '../../../../fabric/stack/StackHeaderItemIOSNativeComponent';
import { resolveIconAssetSources } from './iconUtils.ios';
import type {
  StackHeaderConfigMenuElementIOS,
  StackHeaderConfigMenuIOS,
} from './StackHeaderMenu.ios.types';

/**
 * Maps a menu to the names used by the native side and resolves its icons.
 *
 * @remarks
 * The callbacks are left out. They are called from JS, after the native side
 * reports the id of the pressed or selected element. Unknown keys are kept, so
 * that the native side can warn about them.
 */
export function mapMenuToNative(menu: StackHeaderConfigMenuIOS): NativeMenuIOS {
  const {
    icon,
    children,
    usesSingleSelection,
    displaysInline,
    displaysAsPalette,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    onSelectionChange,
    ...rest
  } = menu;

  return {
    ...rest,
    singleSelection: usesSingleSelection,
    displayInline: displaysInline,
    displayAsPalette: displaysAsPalette,
    icon: resolveIconAssetSources(icon),
    children: children.map(mapMenuElementToNative),
  };
}

function mapMenuElementToNative(
  element: StackHeaderConfigMenuElementIOS,
): NativeMenuElementIOS {
  if (element.type === 'menu') {
    return mapMenuToNative(element);
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { icon, defaultToggled, onPress, ...rest } = element;

  return {
    ...rest,
    initialToggleState: defaultToggled,
    icon: resolveIconAssetSources(icon),
  };
}
