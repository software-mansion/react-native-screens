import { device, expect, element, by } from 'detox';
import { selectSingleFeatureTestsScreen } from '@e2e/app/test-screen-navigation';
import {
  chevronFor,
  dismissContextMenu,
  menuRow,
  openHeaderItemMenu,
} from '@e2e/framework/context-menu-ios';
import {
  expectHeaderItemShown,
  headerTitle,
} from '@e2e/framework/header-items-ios';
import {
  CLASS_NAME_UI_CONTEXT_MENU_HEADER_VIEW,
  CLASS_NAME_UI_CONTEXT_MENU_SUBMENU_TITLE_VIEW,
  CLASS_NAME_UI_IMAGE_VIEW,
} from '@e2e/framework/native-classes-ios';
import { describeIfIOS } from '@e2e/framework/platform';
import { expect as jestExpect } from '@jest/globals';
import { IosElementAttributes } from 'detox/detox';

/**
 * UIKit exposes no way to query a presented menu, so structure and layout are
 * checked indirectly: `by.id(...)` on an image matches the SF Symbol name;
 * a row's chevron tells a collapsed submenu from an inlined one; and icon
 * frames tell a horizontal palette from a vertical list.
 */
const OPTIONS_MENU_TITLE = 'Options';
const PALETTE_MENU_TITLE = 'Palette';

/** The palette submenu title's chevron — its own class, not a menu row. */
const paletteTitleChevron = element(
  by
    .id('chevron.forward')
    .withAncestor(by.type(CLASS_NAME_UI_CONTEXT_MENU_SUBMENU_TITLE_VIEW)),
);

/** A palette item rendered as an icon, matched by its SF Symbol name. */
function paletteIcon(iconId: string) {
  return element(by.type(CLASS_NAME_UI_IMAGE_VIEW).and(by.id(iconId)));
}

/** Top edge of a palette icon in screen coordinates; smaller y is higher up. */
async function getPaletteIconTopY(iconId: string) {
  const attrs = await paletteIcon(iconId).getAttributes();
  return (attrs as IosElementAttributes).frame.y;
}

/** Taps a toggle and asserts the label it settles on. */
async function toggleAndExpectLabel(testID: string, expectedLabel: string) {
  await element(by.id(testID)).tap();
  await expect(element(by.id(testID))).toHaveLabel(expectedLabel);
}

describeIfIOS('Stack Header Menu Options (iOS)', () => {
  beforeAll(async () => {
    await device.reloadReactNative();
    await selectSingleFeatureTestsScreen(
      'Stackv5',
      'test-stack-header-menu-options-ios',
    );
  });

  it('should display the header with Options and Palette trailing items', async () => {
    await expect(element(headerTitle('Menu Options'))).toExist();
    await expectHeaderItemShown(OPTIONS_MENU_TITLE);
    await expectHeaderItemShown(PALETTE_MENU_TITLE);
  });

  describe('Options menu: displaysInline on nested submenus', () => {
    it('starts with both toggles set to false', async () => {
      await expect(element(by.id('toggle-display-inline-sort-by'))).toHaveLabel(
        'displaysInline (Sort By): false',
      );
      await expect(element(by.id('toggle-display-inline-rating'))).toHaveLabel(
        'displaysInline (Rating): false',
      );
    });

    it('shows Copy, Paste, Share, Sort By, Delete at the top level', async () => {
      await openHeaderItemMenu(OPTIONS_MENU_TITLE);
      await expect(element(by.text('Copy'))).toBeVisible();
      await expect(element(by.text('Paste'))).toBeVisible();
      await expect(element(by.text('Share'))).toBeVisible();
      await expect(element(by.text('Sort By'))).toBeVisible();
      await expect(chevronFor('Sort By')).toBeVisible();
      await expect(element(by.text('Delete'))).toBeVisible();
    });

    it('opens a nested submenu with Name, Date, Size, Rating when tapping Sort By', async () => {
      await menuRow('Sort By').tap();
      await expect(element(by.text('Name'))).toBeVisible();
      await expect(element(by.text('Date'))).toBeVisible();
      await expect(element(by.text('Size'))).toBeVisible();
      await expect(element(by.text('Rating'))).toBeVisible();
      await expect(chevronFor('Rating')).toBeVisible();
      // Rating's children are not yet inlined into this submenu.
      await expect(element(by.text('Best Reviews'))).not.toExist();
    });

    it('opens a nested submenu with Best Reviews, Most Reviews, Highest Rated when tapping Rating', async () => {
      await element(by.text('Rating')).tap();
      await expect(element(by.text('Best Reviews'))).toBeVisible();
      await expect(element(by.text('Most Reviews'))).toBeVisible();
      await expect(element(by.text('Highest Rated'))).toBeVisible();
    });

    it('dismisses the Sort By and Rating submenus without selecting an item', async () => {
      await dismissContextMenu();
      await expect(
        element(by.id('toggle-display-inline-rating')),
      ).toBeVisible();
    });

    it('toggles displaysInline (Rating) to true', async () => {
      await toggleAndExpectLabel(
        'toggle-display-inline-rating',
        'displaysInline (Rating): true',
      );
    });

    it('still shows the same top-level items after inlining Rating', async () => {
      await openHeaderItemMenu(OPTIONS_MENU_TITLE);
      await expect(element(by.text('Copy'))).toBeVisible();
      await expect(element(by.text('Paste'))).toBeVisible();
      await expect(element(by.text('Share'))).toBeVisible();
      await expect(element(by.text('Sort By'))).toBeVisible();
      await expect(chevronFor('Sort By')).toBeVisible();
      await expect(element(by.text('Delete'))).toBeVisible();
    });

    it('inlines Best Reviews, Most Reviews, Highest Rated alongside Name, Date, Size under Sort By', async () => {
      await menuRow('Sort By').tap();
      await expect(element(by.text('Name'))).toBeVisible();
      await expect(element(by.text('Date'))).toBeVisible();
      await expect(element(by.text('Size'))).toBeVisible();
      await expect(element(by.text('Best Reviews'))).toBeVisible();
      await expect(element(by.text('Most Reviews'))).toBeVisible();
      await expect(element(by.text('Highest Rated'))).toBeVisible();
      // Rating submenu is gone as a row once its children are inlined.
      await expect(chevronFor('Rating')).not.toExist();
    });

    it('dismisses the Sort By submenu with Rating inlined', async () => {
      await dismissContextMenu();
      await expect(
        element(by.id('toggle-display-inline-rating')),
      ).toBeVisible();
    });

    it('toggles displaysInline (Rating) back to false and displaysInline (Sort By) to true', async () => {
      await toggleAndExpectLabel(
        'toggle-display-inline-rating',
        'displaysInline (Rating): false',
      );
      await toggleAndExpectLabel(
        'toggle-display-inline-sort-by',
        'displaysInline (Sort By): true',
      );
    });

    it('inlines Name, Date, Size, Rating alongside Copy, Paste, Share, Delete at the top level', async () => {
      await openHeaderItemMenu(OPTIONS_MENU_TITLE);
      await expect(element(by.text('Copy'))).toBeVisible();
      await expect(element(by.text('Paste'))).toBeVisible();
      await expect(element(by.text('Share'))).toBeVisible();
      await expect(element(by.text('Name'))).toBeVisible();
      await expect(element(by.text('Date'))).toBeVisible();
      await expect(element(by.text('Size'))).toBeVisible();
      await expect(element(by.text('Rating'))).toBeVisible();
      await expect(element(by.text('Delete'))).toBeVisible();
      // Sort By is flattened away as a row, while Rating stays collapsed.
      await expect(chevronFor('Rating')).toExist();
      await expect(chevronFor('Sort By')).not.toExist();
    });

    it('still opens Rating as a collapsed nested submenu', async () => {
      await element(by.text('Rating')).tap();
      await expect(element(by.text('Best Reviews'))).toBeVisible();
      await expect(element(by.text('Most Reviews'))).toBeVisible();
      await expect(element(by.text('Highest Rated'))).toBeVisible();
    });

    it('dismisses the top-level menu with Sort By inlined', async () => {
      await dismissContextMenu();
      await expect(
        element(by.id('toggle-display-inline-rating')),
      ).toBeVisible();
    });

    it('toggles displaysInline (Rating) to true again', async () => {
      await toggleAndExpectLabel(
        'toggle-display-inline-rating',
        'displaysInline (Rating): true',
      );
    });

    it('fully flattens every item into a single top-level list when both displaysInline flags are true', async () => {
      await openHeaderItemMenu(OPTIONS_MENU_TITLE);
      await expect(element(by.text('Copy'))).toBeVisible();
      await expect(element(by.text('Paste'))).toBeVisible();
      await expect(element(by.text('Share'))).toBeVisible();
      await expect(element(by.text('Name'))).toBeVisible();
      await expect(element(by.text('Date'))).toBeVisible();
      await expect(element(by.text('Size'))).toBeVisible();
      await expect(element(by.text('Best Reviews'))).toBeVisible();
      await expect(element(by.text('Most Reviews'))).toBeVisible();
      await expect(element(by.text('Highest Rated'))).toBeVisible();
      await expect(element(by.text('Delete'))).toBeVisible();

      // Neither submenu survives as a row: every item sits at the top level.
      await expect(chevronFor('Rating')).not.toExist();
      await expect(chevronFor('Sort By')).not.toExist();

      await dismissContextMenu();
    });
  });

  describe('Palette menu: displaysAsPalette on the submenu', () => {
    it('starts with both palette toggles set to false', async () => {
      await expect(element(by.id('toggle-display-as-palette'))).toHaveLabel(
        'displaysAsPalette (Text Style): false',
      );
      await expect(
        element(by.id('toggle-display-inline-text-style')),
      ).toHaveLabel('displaysInline (Text Style): false');
    });

    it('shows Text Style and Reset Formatting at the top level', async () => {
      await openHeaderItemMenu(PALETTE_MENU_TITLE);
      await expect(element(by.text('Text Style'))).toBeVisible();
      await expect(chevronFor('Text Style')).toBeVisible();
      await expect(element(by.text('Reset Formatting'))).toBeVisible();
    });

    it('opens a regular vertical list with Bold, Italic, Underline, Strikethrough', async () => {
      await element(by.text('Text Style')).tap();
      await expect(element(by.text('Bold'))).toBeVisible();
      await expect(element(by.text('Italic'))).toBeVisible();
      await expect(element(by.text('Underline'))).toBeVisible();
      await expect(element(by.text('Strikethrough'))).toBeVisible();

      // Stacked vertically: Bold sits above Strikethrough.
      jestExpect(await getPaletteIconTopY('bold')).toBeLessThan(
        await getPaletteIconTopY('strikethrough'),
      );
    });

    it('dismisses the Text Style submenu', async () => {
      await dismissContextMenu();
      await expect(element(by.id('toggle-display-as-palette'))).toBeVisible();
    });

    it('toggles displaysAsPalette (Text Style) to true', async () => {
      await toggleAndExpectLabel(
        'toggle-display-as-palette',
        'displaysAsPalette (Text Style): true',
      );
    });

    it('still shows Text Style as a collapsed submenu at the top level', async () => {
      await openHeaderItemMenu(PALETTE_MENU_TITLE);
      await expect(element(by.text('Text Style'))).toBeVisible();
      await expect(chevronFor('Text Style')).toBeVisible();
      await expect(element(by.text('Reset Formatting'))).toBeVisible();
    });

    it('renders Bold, Italic, Underline, Strikethrough as icons in a horizontal palette row', async () => {
      await element(by.text('Text Style')).tap();
      await expect(paletteTitleChevron).toBeVisible();

      // A palette drops the text labels and shows icons only.
      await expect(element(by.text('Bold'))).not.toBeVisible();
      await expect(element(by.text('Italic'))).not.toBeVisible();
      await expect(element(by.text('Underline'))).not.toBeVisible();
      await expect(element(by.text('Strikethrough'))).not.toBeVisible();

      await expect(paletteIcon('bold')).toBeVisible();
      await expect(paletteIcon('italic')).toBeVisible();
      await expect(paletteIcon('underline')).toBeVisible();
      await expect(paletteIcon('strikethrough')).toBeVisible();

      // Horizontal: first and last icon share a row. Precision 0 allows ±0.5pt,
      // as the top edges differ by a fraction of a point.
      jestExpect(await getPaletteIconTopY('bold')).toBeCloseTo(
        await getPaletteIconTopY('strikethrough'),
        0,
      );
    });

    it('dismisses the palette submenu', async () => {
      await dismissContextMenu();
      await expect(element(by.id('toggle-display-as-palette'))).toBeVisible();
    });

    it('toggles displaysInline (Text Style) to true', async () => {
      await toggleAndExpectLabel(
        'toggle-display-inline-text-style',
        'displaysInline (Text Style): true',
      );
    });

    it('inlines Bold, Italic, Underline, Strikethrough alongside Reset Formatting at the top level', async () => {
      await openHeaderItemMenu(PALETTE_MENU_TITLE);
      await expect(element(by.text('Bold'))).not.toBeVisible();
      await expect(element(by.text('Italic'))).not.toBeVisible();
      await expect(element(by.text('Underline'))).not.toBeVisible();
      await expect(element(by.text('Strikethrough'))).not.toBeVisible();

      await expect(paletteIcon('bold')).toBeVisible();
      await expect(paletteIcon('italic')).toBeVisible();
      await expect(paletteIcon('underline')).toBeVisible();
      await expect(paletteIcon('strikethrough')).toBeVisible();

      // The palette keeps its horizontal layout once inlined (±0.5pt, as above).
      jestExpect(await getPaletteIconTopY('bold')).toBeCloseTo(
        await getPaletteIconTopY('strikethrough'),
        0,
      );

      await expect(element(by.text('Reset Formatting'))).toBeVisible();
      // Text Style is promoted from a row to a section header once inlined.
      await expect(
        element(
          by
            .label('Text Style')
            .withAncestor(by.type(CLASS_NAME_UI_CONTEXT_MENU_HEADER_VIEW)),
        ),
      ).toBeVisible();

      await dismissContextMenu();
    });
  });
});
