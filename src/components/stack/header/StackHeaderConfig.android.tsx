import React, { ComponentRef, useImperativeHandle, useRef } from 'react';
import {
  type NativeSyntheticEvent,
  processColor,
  StyleSheet,
  type TextStyle,
} from 'react-native';
import type { StackHeaderConfigProps } from './StackHeaderConfig.types';
import StackHeaderConfigAndroidNativeComponent, {
  Commands as StackHeaderConfigAndroidNativeCommands,
} from '../../../fabric/stack/StackHeaderConfigAndroidNativeComponent';
import type {
  NativeProps as StackHeaderConfigAndroidNativeComponentProps,
  StackHeaderToolbarMenuBaseAndroid as NativeToolbarMenuBaseAndroid,
  StackHeaderToolbarMenuElementAndroid as NativeToolbarMenuElementAndroid,
  StackHeaderToolbarMenuItemPressEventAndroid,
  StackHeaderToolbarMenuGroupSelectionChangeEventAndroid,
  StackHeaderToolbarMenuElementOptionsAndroid as NativeToolbarMenuElementOptionsAndroid,
} from '../../../fabric/stack/StackHeaderConfigAndroidNativeComponent';
import StackHeaderSubview from './android/StackHeaderSubview.android';
import type {
  StackHeaderConfigPropsAndroid,
  StackHeaderConfigToolbarMenuBaseAndroid,
  StackHeaderConfigToolbarMenuElementAndroid,
  StackHeaderConfigToolbarMenuItemAndroid,
  StackHeaderConfigToolbarMenuElementBaseAndroid,
  StackHeaderConfigTypeAndroid,
  StackHeaderConfigToolbarMenuElementOptionsAndroid,
  StackHeaderConfigToolbarMenuElementUpdateAndroid,
  StackHeaderConfigToolbarMenuGroupAndroid,
} from './StackHeaderConfig.android.types';
import { negate } from '../../helpers/negate';
import { parseAndroidIconToNativeProps } from '../../shared';

function StackHeaderConfig(props: StackHeaderConfigProps) {
  // ios props are safely dropped
  const {
    ref: forwardedRef,
    android,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ios,
    isVisible,
    backButtonVisible,
    ...baseProps
  } = props;

  const ref = useHeaderConfigRef(forwardedRef);

  const {
    backgroundSubview,
    leadingSubview,
    centerSubview,
    trailingSubview,
    backButtonIcon,
    backButtonIconTintColorNormal,
    backButtonIconTintColorPressed,
    backButtonIconTintColorFocused,
    overflowIcon,
    scrollFlagScrollEnabled,
    scrollFlagEnterAlwaysEnabled,
    scrollFlagEnterAlwaysCollapsedEnabled,
    scrollFlagExitUntilCollapsedEnabled,
    scrollFlagSnapEnabled,
    liftsOnScroll,
    toolbarMenu,
    toolbarMenuGroupDividerVisible,
    toolbarContentInsetStart,
    toolbarContentInsetEnd,
    expandedTitleMaxLines,
    titleFontColor,
    subtitleFontColor,
    expandedTitleFontColor,
    collapsedTitleFontColor,
    expandedSubtitleFontColor,
    collapsedSubtitleFontColor,
    titleFontWeight,
    subtitleFontWeight,
    expandedTitleFontWeight,
    collapsedTitleFontWeight,
    expandedSubtitleFontWeight,
    collapsedSubtitleFontWeight,
    ...filteredAndroidProps
  } = android ?? {};

  // Native expects font weight as a string; RN allows numeric weights too.
  const fontWeightProps = {
    titleFontWeight: fontWeightToNative(titleFontWeight),
    subtitleFontWeight: fontWeightToNative(subtitleFontWeight),
    expandedTitleFontWeight: fontWeightToNative(expandedTitleFontWeight),
    collapsedTitleFontWeight: fontWeightToNative(collapsedTitleFontWeight),
    expandedSubtitleFontWeight: fontWeightToNative(expandedSubtitleFontWeight),
    collapsedSubtitleFontWeight: fontWeightToNative(
      collapsedSubtitleFontWeight,
    ),
  };

  const parsedToolbarMenu = parseToolbarMenuToNativeProps(toolbarMenu);
  const handleToolbarMenuItemPress = (
    event: NativeSyntheticEvent<StackHeaderToolbarMenuItemPressEventAndroid>,
  ) => {
    const element = findToolbarMenuElementById(
      toolbarMenu?.children,
      event.nativeEvent.id,
    );
    if (element?.type === 'menuItem') {
      element.onPress?.();
    }
  };

  const handleToolbarMenuGroupSelectionChange = (
    event: NativeSyntheticEvent<StackHeaderToolbarMenuGroupSelectionChangeEventAndroid>,
  ) => {
    const { groupId, selectedIds } = event.nativeEvent;
    const group = findToolbarMenuGroupById(toolbarMenu, groupId);
    group?.onSelectionChange?.(selectedIds);
  };

  const backButtonIconProps = parseBackButtonIconToNativeProps(backButtonIcon);
  const overflowIconProps = parseOverflowIconToNativeProps(overflowIcon);
  const scrollFlagProps = resolveScrollFlags(filteredAndroidProps.type, {
    scrollFlagScrollEnabled,
    scrollFlagEnterAlwaysEnabled,
    scrollFlagEnterAlwaysCollapsedEnabled,
    scrollFlagExitUntilCollapsedEnabled,
    scrollFlagSnapEnabled,
  });

  return (
    <StackHeaderConfigAndroidNativeComponent
      ref={ref}
      collapsable={false}
      style={StyleSheet.absoluteFill}
      toolbarMenu={parsedToolbarMenu}
      toolbarMenuGroupDividerEnabled={toolbarMenuGroupDividerVisible}
      onToolbarMenuItemPress={handleToolbarMenuItemPress}
      onToolbarMenuGroupSelectionChange={handleToolbarMenuGroupSelectionChange}
      {...baseProps}
      {...filteredAndroidProps}
      hidden={negate(isVisible)}
      backButtonHidden={negate(backButtonVisible)}
      backButtonTintColorNormal={backButtonIconTintColorNormal}
      backButtonTintColorPressed={backButtonIconTintColorPressed}
      backButtonTintColorFocused={backButtonIconTintColorFocused}
      liftOnScroll={liftsOnScroll}
      contentInsetStart={toolbarContentInsetStart}
      contentInsetEnd={toolbarContentInsetEnd}
      maxLines={expandedTitleMaxLines}
      titleColor={titleFontColor}
      subtitleColor={subtitleFontColor}
      expandedTitleColor={expandedTitleFontColor}
      collapsedTitleColor={collapsedTitleFontColor}
      expandedSubtitleColor={expandedSubtitleFontColor}
      collapsedSubtitleColor={collapsedSubtitleFontColor}
      {...fontWeightProps}
      {...backButtonIconProps}
      {...overflowIconProps}
      {...scrollFlagProps}>
      {/*
        Please note that the order of the subviews MUST match
        the order in native StackHeaderConfig.getConfigSubviewAt.
        */}
      {backgroundSubview && (
        <StackHeaderSubview
          type="background"
          collapseMode={backgroundSubview.collapseMode}>
          {backgroundSubview.render()}
        </StackHeaderSubview>
      )}
      {leadingSubview && (
        <StackHeaderSubview type="leading">
          {leadingSubview.render()}
        </StackHeaderSubview>
      )}
      {centerSubview && (
        <StackHeaderSubview type="center">
          {centerSubview.render()}
        </StackHeaderSubview>
      )}
      {trailingSubview && (
        <StackHeaderSubview type="trailing">
          {trailingSubview.render()}
        </StackHeaderSubview>
      )}
    </StackHeaderConfigAndroidNativeComponent>
  );
}

function fontWeightToNative(
  fontWeight: TextStyle['fontWeight'],
): string | undefined {
  return fontWeight == null ? undefined : String(fontWeight);
}

function parseBackButtonIconToNativeProps(
  icon: StackHeaderConfigPropsAndroid['backButtonIcon'],
): Pick<
  StackHeaderConfigAndroidNativeComponentProps,
  'backButtonImageIconResource' | 'backButtonDrawableIconResourceName'
> {
  const parsed = parseAndroidIconToNativeProps(icon);

  return {
    backButtonImageIconResource: parsed.imageIconResource,
    backButtonDrawableIconResourceName: parsed.drawableIconResourceName,
  };
}

function parseOverflowIconToNativeProps(
  icon: StackHeaderConfigPropsAndroid['overflowIcon'],
): Pick<
  StackHeaderConfigAndroidNativeComponentProps,
  'overflowIconImageIconResource' | 'overflowIconDrawableIconResourceName'
> {
  const parsed = parseAndroidIconToNativeProps(icon);

  return {
    overflowIconImageIconResource: parsed.imageIconResource,
    overflowIconDrawableIconResourceName: parsed.drawableIconResourceName,
  };
}

type ScrollFlagFields = {
  scrollFlagScroll: boolean;
  scrollFlagEnterAlways: boolean;
  scrollFlagEnterAlwaysCollapsed: boolean;
  scrollFlagExitUntilCollapsed: boolean;
  scrollFlagSnap: boolean;
};

const SCROLL_FLAG_DEFAULTS_BY_TYPE: Record<
  StackHeaderConfigTypeAndroid,
  ScrollFlagFields
> = {
  small: {
    scrollFlagScroll: false,
    scrollFlagEnterAlways: false,
    scrollFlagEnterAlwaysCollapsed: false,
    scrollFlagExitUntilCollapsed: false,
    scrollFlagSnap: false,
  },
  medium: {
    scrollFlagScroll: true,
    scrollFlagEnterAlways: false,
    scrollFlagEnterAlwaysCollapsed: false,
    scrollFlagExitUntilCollapsed: true,
    scrollFlagSnap: true,
  },
  large: {
    scrollFlagScroll: true,
    scrollFlagEnterAlways: false,
    scrollFlagEnterAlwaysCollapsed: false,
    scrollFlagExitUntilCollapsed: true,
    scrollFlagSnap: true,
  },
};

function resolveScrollFlags(
  type: StackHeaderConfigTypeAndroid | undefined,
  overrides: Pick<
    StackHeaderConfigPropsAndroid,
    `${keyof ScrollFlagFields}Enabled`
  >,
): ScrollFlagFields {
  const defaults = SCROLL_FLAG_DEFAULTS_BY_TYPE[type ?? 'small'];
  return {
    scrollFlagScroll:
      overrides.scrollFlagScrollEnabled ?? defaults.scrollFlagScroll,
    scrollFlagEnterAlways:
      overrides.scrollFlagEnterAlwaysEnabled ?? defaults.scrollFlagEnterAlways,
    scrollFlagEnterAlwaysCollapsed:
      overrides.scrollFlagEnterAlwaysCollapsedEnabled ??
      defaults.scrollFlagEnterAlwaysCollapsed,
    scrollFlagExitUntilCollapsed:
      overrides.scrollFlagExitUntilCollapsedEnabled ??
      defaults.scrollFlagExitUntilCollapsed,
    scrollFlagSnap: overrides.scrollFlagSnapEnabled ?? defaults.scrollFlagSnap,
  };
}

function useHeaderConfigRef(forwardedRef: StackHeaderConfigProps['ref']) {
  const ref =
    useRef<ComponentRef<typeof StackHeaderConfigAndroidNativeComponent>>(null);

  useImperativeHandle(forwardedRef, () => ({
    android: {
      updateToolbarMenuElements: updates => {
        if (!ref.current) {
          console.warn(
            '[RNScreens] Reference to native header config component has not been updated yet.',
          );
          return;
        }

        const updatesArray: StackHeaderConfigToolbarMenuElementUpdateAndroid[] =
          Array.isArray(updates) ? updates : [updates];

        const nativeUpdates = updatesArray.map(({ id, options }) => ({
          id,
          ...parseToolbarMenuElementOptionsToNativeProps(options),
        }));

        StackHeaderConfigAndroidNativeCommands.updateToolbarMenuElements(
          ref.current,
          nativeUpdates,
        );
      },
    },
  }));

  return ref;
}

function findToolbarMenuGroupById(
  menu: StackHeaderConfigToolbarMenuBaseAndroid | undefined,
  groupId: string,
): StackHeaderConfigToolbarMenuGroupAndroid | null {
  if (!menu) {
    return null;
  }
  for (const group of menu.groups ?? []) {
    if (group.groupID === groupId) {
      return group;
    }
  }
  for (const element of menu.children ?? []) {
    if (element.type === 'menu') {
      const found = findToolbarMenuGroupById(element, groupId);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function findToolbarMenuElementById(
  elements: StackHeaderConfigToolbarMenuElementAndroid[] | undefined,
  id: string,
): StackHeaderConfigToolbarMenuElementAndroid | null {
  if (!elements) {
    return null;
  }
  for (const element of elements) {
    if (element.id === id) {
      return element;
    }
    if (element.type === 'menu') {
      const found = findToolbarMenuElementById(element.children, id);
      if (found) {
        return found;
      }
    }
  }
  return null;
}

function parseToolbarMenuToNativeProps(
  menu: StackHeaderConfigToolbarMenuBaseAndroid | undefined,
): NativeToolbarMenuBaseAndroid | undefined {
  if (!menu?.children?.length) {
    return undefined;
  }
  assertUniqueItemIds(menu.children);
  assertUniqueGroupIds(menu);
  assertGroupIdReferencesExist(menu);
  assertRadioInitialSelection(menu);
  return {
    groups: parseGroupsToNativeProps(menu.groups),
    children: menu.children.map(parseElementToNativeProps),
  };
}

function parseGroupsToNativeProps(
  groups: StackHeaderConfigToolbarMenuGroupAndroid[] | undefined,
) {
  if (!groups?.length) {
    return undefined;
  }
  return groups.map(({ groupID, usesSingleSelection }) => ({
    groupId: groupID,
    singleSelection: usesSingleSelection,
  }));
}

function parseElementToNativeProps(
  element: StackHeaderConfigToolbarMenuElementAndroid,
): NativeToolbarMenuElementAndroid {
  if (element.type === 'menu') {
    const { type, children, groups, ...baseProps } = element;
    return {
      type,
      ...parseBaseItemToNativeProps(baseProps),
      groups: parseGroupsToNativeProps(groups),
      children: children?.map(parseElementToNativeProps),
    };
  }

  assertItemTypeGroupIdConsistency(element);
  assertNoOnPressOnToggleItem(element);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { type, onPress, groupID, itemType, defaultToggled, ...baseProps } =
    element;
  return {
    type,
    groupId: groupID,
    itemType,
    initialToggleState: defaultToggled,
    ...parseBaseItemToNativeProps(baseProps),
  };
}

function assertUniqueItemIds(
  elements: StackHeaderConfigToolbarMenuElementAndroid[],
  seen: Set<string> = new Set(),
): void {
  for (const element of elements) {
    if (seen.has(element.id)) {
      throw new Error(
        `[RNScreens] Duplicate toolbar menu item id: '${element.id}'. ` +
          `Item IDs must be unique across the entire menu.`,
      );
    }
    seen.add(element.id);
    if (element.type === 'menu' && element.children) {
      assertUniqueItemIds(element.children, seen);
    }
  }
}

function assertUniqueGroupIds(
  menu: StackHeaderConfigToolbarMenuBaseAndroid,
  seen: Set<string> = new Set(),
): void {
  if (menu.groups) {
    for (const group of menu.groups) {
      if (seen.has(group.groupID)) {
        throw new Error(
          `[RNScreens] Duplicate toolbar menu group id: '${group.groupID}'. ` +
            `Group IDs must be unique across the entire menu.`,
        );
      }
      seen.add(group.groupID);
    }
  }
  if (menu.children) {
    for (const element of menu.children) {
      if (element.type === 'menu') {
        assertUniqueGroupIds(element, seen);
      }
    }
  }
}

function assertGroupIdReferencesExist(
  menu: StackHeaderConfigToolbarMenuBaseAndroid,
): void {
  const localGroupIds = new Set(menu.groups?.map(g => g.groupID));
  if (menu.children) {
    for (const element of menu.children) {
      if (element.type === 'menuItem' && element.groupID != null) {
        if (!localGroupIds.has(element.groupID)) {
          throw new Error(
            `[RNScreens] Menu item '${element.id}' references group ` +
              `'${element.groupID}' which is not defined at the same ` +
              `menu level. Groups cannot span submenus.`,
          );
        }
      }
      if (element.type === 'menu') {
        assertGroupIdReferencesExist(element);
      }
    }
  }
}

function assertRadioInitialSelection(
  menu: StackHeaderConfigToolbarMenuBaseAndroid,
): void {
  if (menu.groups && menu.children) {
    for (const group of menu.groups) {
      if (!group.usesSingleSelection) {
        continue;
      }
      let count = 0;
      for (const element of menu.children) {
        if (
          element.type === 'menuItem' &&
          element.groupID === group.groupID &&
          element.defaultToggled
        ) {
          count++;
        }
      }
      if (count > 1) {
        throw new Error(
          `[RNScreens] Radio group '${group.groupID}' has ${count} items ` +
            `with defaultToggled=true. At most 1 is allowed for ` +
            `single-selection groups.`,
        );
      }
    }
  }
  if (menu.children) {
    for (const element of menu.children) {
      if (element.type === 'menu') {
        assertRadioInitialSelection(element);
      }
    }
  }
}

function assertItemTypeGroupIdConsistency(
  element: StackHeaderConfigToolbarMenuItemAndroid,
): void {
  if (element.itemType === 'toggle' && element.groupID == null) {
    throw new Error(
      `[RNScreens] Menu item '${element.id}' has itemType='toggle' ` +
        `but no groupID. Toggle items must belong to a group.`,
    );
  }

  if (element.itemType === 'action' && element.groupID != null) {
    throw new Error(
      `[RNScreens] Menu item '${element.id}' has itemType='action' ` +
        `and belongs to group '${element.groupID}'. ` +
        `Action items cannot belong to groups.`,
    );
  }
}

function assertNoOnPressOnToggleItem(
  element: StackHeaderConfigToolbarMenuItemAndroid,
): void {
  if (!element.onPress) {
    return;
  }

  const effectiveItemType = element.itemType ?? 'automatic';

  if (effectiveItemType === 'toggle') {
    throw new Error(
      `[RNScreens] Menu item '${element.id}' has itemType='toggle' and defines onPress. ` +
        `Toggle items do not emit press events. Use onSelectionChange on the group instead.`,
    );
  }

  if (effectiveItemType === 'automatic' && element.groupID != null) {
    throw new Error(
      `[RNScreens] Menu item '${element.id}' belongs to group '${element.groupID}' ` +
        `and defines onPress. Items in a group behave as toggles and do not emit press events. ` +
        `Use onSelectionChange on the group instead.`,
    );
  }
}

function parseBaseItemToNativeProps({
  icon,
  iconTintColorNormal,
  iconTintColorPressed,
  iconTintColorFocused,
  iconTintColorDisabled,
  isVisible,
  isEnabled,
  ...rest
}: StackHeaderConfigToolbarMenuElementBaseAndroid) {
  return {
    ...rest,
    hidden: negate(isVisible),
    disabled: negate(isEnabled),
    ...parseAndroidIconToNativeProps(icon),
    iconTintColorNormal: processColor(iconTintColorNormal),
    iconTintColorPressed: processColor(iconTintColorPressed),
    iconTintColorFocused: processColor(iconTintColorFocused),
    iconTintColorDisabled: processColor(iconTintColorDisabled),
  };
}

function parseToolbarMenuElementOptionsToNativeProps(
  options: StackHeaderConfigToolbarMenuElementOptionsAndroid,
): NativeToolbarMenuElementOptionsAndroid {
  const nativeOptions: NativeToolbarMenuElementOptionsAndroid =
    Object.fromEntries(
      Object.entries(options).flatMap(([key, value]): [string, unknown][] => {
        const typedKey =
          key as keyof StackHeaderConfigToolbarMenuElementOptionsAndroid;

        switch (typedKey) {
          case 'iconTintColorNormal':
          case 'iconTintColorPressed':
          case 'iconTintColorFocused':
          case 'iconTintColorDisabled':
            return [
              [
                key,
                processColor(
                  value as StackHeaderConfigToolbarMenuElementOptionsAndroid[typeof typedKey],
                ) ?? null,
              ],
            ];

          case 'icon': {
            const iconValue =
              value as StackHeaderConfigToolbarMenuElementOptionsAndroid['icon'];

            // Explicit `undefined` means "reset the icon". The native side treats
            // an absent key as "no change", so to clear the icon we must send every
            // native icon key explicitly as `null`.
            if (iconValue === undefined) {
              const noIcon: Pick<
                NativeToolbarMenuElementOptionsAndroid,
                'imageIconResource' | 'drawableIconResourceName'
              > = {
                imageIconResource: null,
                drawableIconResourceName: null,
              };
              return Object.entries(noIcon);
            }

            return Object.entries(parseAndroidIconToNativeProps(iconValue));
          }

          // Explicit `undefined` means "reset", see below.
          case 'isVisible':
            return [['hidden', value === undefined ? null : !value]];

          case 'isEnabled':
            return [['disabled', value === undefined ? null : !value]];

          case 'isToggled':
            return [['checked', value === undefined ? null : value]];
        }

        if (
          typeof value === 'object' &&
          value !== null &&
          !Array.isArray(value)
        ) {
          throw new Error(`[RNScreens] Unexpected nested object.`);
        }

        return [
          [
            key,
            // We need to replace explicit `undefined` with `null`
            // so that we're able to read that information on the native side.
            value === undefined ? null : value,
          ],
        ];
      }),
    );

  return nativeOptions;
}

export default StackHeaderConfig;
