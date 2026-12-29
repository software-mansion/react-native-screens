import type { TabsScreenPropsBase } from './TabsScreen.types';

type MappedProps =
  | 'tabBarItemTitle'
  | 'tabBarItemBadgeValue'
  | 'preventsNativeSelection'
  | 'specialEffects';

/**
 * Maps the shared props of `Tabs.Screen` to the names used by the native
 * components.
 */
export function mapTabsScreenPropsToNative({
  tabBarItemTitle,
  tabBarItemBadgeValue,
  preventsNativeSelection,
  specialEffects,
}: Pick<TabsScreenPropsBase, MappedProps>) {
  const repeatedTabSelection = specialEffects?.repeatedTabSelection;

  return {
    title: tabBarItemTitle,
    badgeValue: tabBarItemBadgeValue,
    preventNativeSelection: preventsNativeSelection,
    specialEffects: specialEffects && {
      repeatedTabSelection: repeatedTabSelection && {
        popToRoot: repeatedTabSelection.popsToRoot,
        scrollToTop: repeatedTabSelection.scrollsToTop,
      },
    },
  };
}
