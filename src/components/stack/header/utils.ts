import {
  StackHeaderConfigMenuElementIOS,
  StackHeaderConfigMenuIOS,
} from './ios/StackHeaderMenu.ios.types';

export function findMenuElementByIdInMenus(
  menus: StackHeaderConfigMenuIOS[],
  id: string,
): StackHeaderConfigMenuElementIOS | null {
  for (const menu of menus) {
    const element = findMenuElementById(menu, id);
    if (element !== null) {
      return element;
    }
  }

  return null;
}

export function findMenuElementById(
  menu: StackHeaderConfigMenuElementIOS,
  id: string,
): StackHeaderConfigMenuElementIOS | null {
  if (menu.id === id) {
    return menu;
  }

  if (menu.type === 'menu') {
    for (const child of menu.children) {
      const result = findMenuElementById(child, id);
      if (result !== null) {
        return result;
      }
    }
  }

  return null;
}

export function validateMenuCallbacks(menu: StackHeaderConfigMenuIOS): void {
  walkMenuTreeAndValidateCallbacks(menu, false);
}

function walkMenuTreeAndValidateCallbacks(
  menu: StackHeaderConfigMenuIOS,
  insideSingleSelection: boolean,
): void {
  // If this menu starts a `usesSingleSelection` hierarchy, mark it.
  // If already inside one, stay inside.
  const isInsideSingleSelection =
    insideSingleSelection || !!menu.usesSingleSelection;

  for (const child of menu.children) {
    if (child.type === 'menuItem') {
      if (
        (child.itemType === 'toggle' ||
          (isInsideSingleSelection &&
            (child.itemType ?? 'automatic') === 'automatic')) &&
        child.onPress
      ) {
        console.warn(
          `[RNScreens] onPress on menu item "${child.id}" will not fire ` +
            'because it is a toggle. Use onSelectionChange on parent menu instead.',
        );
      }
    }

    if (child.type === 'menu') {
      if (isInsideSingleSelection && child.onSelectionChange) {
        console.warn(
          `[RNScreens] onSelectionChange on menu "${child.id}" will not fire ` +
            'because it is nested inside a usesSingleSelection hierarchy. ' +
            'Place onSelectionChange on the topmost usesSingleSelection menu instead.',
        );
      }

      walkMenuTreeAndValidateCallbacks(child, isInsideSingleSelection);
    }
  }
}
