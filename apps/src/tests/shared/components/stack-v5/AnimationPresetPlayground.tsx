import React from 'react';
import { Platform, StyleSheet, Text, View } from 'react-native';
import type {
  StackDirection,
  StackScreenAnimation,
} from 'react-native-screens';
import {
  StackContainerWithDynamicRouteConfigs,
  useStackNavigationContext,
  useStackRouteConfigContext,
} from '@apps/shared/containers/stack';
import { CenteredLayoutView } from '@apps/shared/CenteredLayoutView';
import { SettingsPicker, SettingsSwitch } from '@apps/shared';
import { Colors } from '@apps/shared/styling';
import { StackNavigationButtons } from './StackNavigationButtons';

const DIRECTION_OPTIONS = [
  'ltr',
  'rtl',
  'inherit',
] as const satisfies readonly StackDirection[];
type DirectionOption = (typeof DIRECTION_OPTIONS)[number];

// One swatch per screen colour, so whichever screen is underneath has its match here.
const REFERENCE_COLORS = [
  Colors.YellowLight100,
  Colors.BlueLight100,
  Colors.RedLight100,
];

/**
 * A picker entry. A preset name is its own label; the object form needs one, because the
 * picker shows strings only.
 */
export type AnimationPresetOption =
  | Extract<StackScreenAnimation, string>
  | { label: string; animation: StackScreenAnimation };

type LabeledAnimation = { label: string; animation: StackScreenAnimation };

function toLabeled(option: AnimationPresetOption): LabeledAnimation {
  return typeof option === 'string'
    ? { label: option, animation: option }
    : option;
}

type PlaygroundConfig = {
  animationOptions: readonly LabeledAnimation[];
  initialAnimation: LabeledAnimation;
  hasDirectionPicker: boolean;
  direction: DirectionOption;
  setDirection: (direction: DirectionOption) => void;
  hasHeaderPicker: boolean;
};

const PlaygroundContext = React.createContext<PlaygroundConfig>({
  animationOptions: [],
  initialAnimation: { label: 'default', animation: 'default' },
  hasDirectionPicker: false,
  direction: 'ltr',
  setDirection: () => {},
  hasHeaderPicker: false,
});

/**
 * A three-screen stack whose `animation` can be switched from any screen, shared by the
 * per-family animation preset tests. `animationOptions` is the subset of the library's union
 * the pickers offer, so a scenario never exercises a value it does not check;
 * `initialAnimation` is the label of the option every screen starts with. Every screen has a
 * hidden header with its name as the title, so the iOS back button menu lists it by name. With
 * `withHeaderPicker`, "next push header hidden" picks whether pushed screens show their header;
 * Home never does. `backgroundColor` fills the area behind the screens, so a scenario can name the
 * color that shows through a screen that fades out.
 */
export function AnimationPresetPlayground({
  animationOptions,
  initialAnimation,
  withDirectionPicker = false,
  withColorReference = false,
  withHeaderPicker = false,
  backgroundColor,
}: {
  animationOptions: readonly AnimationPresetOption[];
  initialAnimation: string;
  withDirectionPicker?: boolean;
  withColorReference?: boolean;
  withHeaderPicker?: boolean;
  backgroundColor?: string;
}) {
  const [direction, setDirection] = React.useState<DirectionOption>('ltr');

  const labeledOptions = React.useMemo(
    () => animationOptions.map(toLabeled),
    [animationOptions],
  );
  const initial = labeledOptions.find(
    option => option.label === initialAnimation,
  );
  if (initial === undefined) {
    throw new Error(
      `AnimationPresetPlayground: initialAnimation '${initialAnimation}' is not one of animationOptions`,
    );
  }

  const config = React.useMemo<PlaygroundConfig>(
    () => ({
      animationOptions: labeledOptions,
      initialAnimation: initial,
      hasDirectionPicker: withDirectionPicker,
      direction,
      setDirection,
      hasHeaderPicker: withHeaderPicker,
    }),
    [labeledOptions, initial, withDirectionPicker, direction, withHeaderPicker],
  );

  const optionsFor = (name: string) => ({
    animation: initial.animation,
    headerConfig: { title: name, hidden: true },
  });

  return (
    <PlaygroundContext value={config}>
      <View style={[styles.background, { backgroundColor }]}>
        <StackContainerWithDynamicRouteConfigs
          direction={direction}
          routeConfigs={[
            {
              name: 'Home',
              element: (
                <PresetScreen
                  name="Home"
                  color={Colors.YellowLight100}
                  isPopEnabled={false}
                  routeNames={['Blue', 'Red']}
                  hasColorReference={withColorReference}
                />
              ),
              options: optionsFor('Home'),
            },
            {
              name: 'Blue',
              element: (
                <PresetScreen
                  name="Blue"
                  color={Colors.BlueLight100}
                  isPopEnabled={true}
                  routeNames={['Red']}
                  hasColorReference={withColorReference}
                />
              ),
              options: optionsFor('Blue'),
            },
            {
              name: 'Red',
              element: (
                <PresetScreen
                  name="Red"
                  color={Colors.RedLight100}
                  isPopEnabled={true}
                  routeNames={['Blue']}
                  hasColorReference={withColorReference}
                />
              ),
              options: optionsFor('Red'),
            },
          ]}
        />
      </View>
    </PlaygroundContext>
  );
}

/**
 * "next push" and "next push header hidden" are written into the route configs, so they apply to
 * screens pushed from now on; the header switch skips Home, which is never pushed, and reads its
 * value from the pushed routes. "this screen" updates the current route's options, which drives
 * its own pop (button and predictive back gesture). "direction" is the host's layout direction.
 */
function AnimationControls() {
  const { routeKey, routeOptions, setRouteOptions } =
    useStackNavigationContext();
  const { routeConfigs, updateRouteConfigWithOptions } =
    useStackRouteConfigContext();
  const {
    animationOptions,
    initialAnimation,
    hasDirectionPicker,
    direction,
    setDirection,
    hasHeaderPicker,
  } = React.useContext(PlaygroundContext);

  // Every value comes from `animationOptions`, the initial one included, so identity is enough
  // for the object forms.
  const labelOf = (animation: StackScreenAnimation | undefined) =>
    animationOptions.find(option => option.animation === animation)?.label ??
    initialAnimation.label;
  const animationOf = (label: string) =>
    animationOptions.find(option => option.label === label)?.animation ??
    initialAnimation.animation;
  const labels = animationOptions.map(option => option.label);
  const pushedRouteConfigs = routeConfigs.filter(
    config => config.name !== 'Home',
  );

  return (
    <View style={styles.controls}>
      <SettingsPicker<string>
        label="next push"
        value={labelOf(routeConfigs[0]?.options?.animation)}
        onValueChange={label =>
          routeConfigs.forEach(config =>
            updateRouteConfigWithOptions(config.name, {
              animation: animationOf(label),
            }),
          )
        }
        items={labels}
      />
      <SettingsPicker<string>
        label="this screen"
        value={labelOf(routeOptions.animation)}
        onValueChange={label =>
          setRouteOptions(routeKey, { animation: animationOf(label) })
        }
        items={labels}
      />
      {hasHeaderPicker ? (
        <SettingsSwitch
          label="next push header hidden"
          value={pushedRouteConfigs[0]?.options?.headerConfig?.hidden ?? true}
          onValueChange={hidden =>
            pushedRouteConfigs.forEach(config =>
              updateRouteConfigWithOptions(config.name, {
                headerConfig: { title: config.name, hidden },
              }),
            )
          }
        />
      ) : null}
      {hasDirectionPicker ? (
        <>
          <SettingsPicker<DirectionOption>
            label="direction"
            value={direction}
            onValueChange={setDirection}
            items={[...DIRECTION_OPTIONS]}
          />
          {Platform.OS === 'android' ? <ContentDirectionMarker /> : null}
        </>
      ) : null}
    </View>
  );
}

/**
 * The card, the pickers and the buttons are all centred, so a change of the host's layout
 * direction leaves them where they are. This row is laid out by Yoga, so START and END swap
 * sides with the direction and make it readable. Android only: on iOS the stack's `direction`
 * reaches only the native container and the screen content follows `I18nManager`, so the row
 * would never flip there.
 */
function ContentDirectionMarker() {
  return (
    <View style={styles.marker}>
      <Text style={styles.markerLabel}>START</Text>
      <Text style={styles.markerLabel}>END</Text>
    </View>
  );
}

/**
 * Three stacked reference swatches flush with each side edge. A dim scrim covers a whole
 * screen, its own swatches included, so a screen can never reference itself; the comparison is
 * made across the seam, between the covered screen's background and the matching swatch on the
 * screen drawn over it. The seam is the leading edge of the moving screen — its left edge for
 * the `*FromRight` presets, its right edge for the `*FromLeft` ones — hence a column on both
 * sides, and stacking all three colours at one x keeps the matching one at the seam whichever
 * screen is underneath.
 */
function ColorReferenceSwatches() {
  return (
    <>
      <View
        pointerEvents="none"
        style={[styles.swatchColumn, styles.swatchColumnLeft]}>
        <ColorReferenceColumn />
      </View>
      <View
        pointerEvents="none"
        style={[styles.swatchColumn, styles.swatchColumnRight]}>
        <ColorReferenceColumn />
      </View>
    </>
  );
}

function ColorReferenceColumn() {
  return (
    <>
      {REFERENCE_COLORS.map(color => (
        <View key={color} style={[styles.swatch, { backgroundColor: color }]} />
      ))}
    </>
  );
}

/**
 * The frame at the screen edge makes travel distances and scale changes visible; the bordered
 * card makes fades and the dim scrim visible against the pastel background.
 */
function PresetScreen({
  name,
  color,
  isPopEnabled,
  routeNames,
  hasColorReference,
}: {
  name: string;
  color: string;
  isPopEnabled: boolean;
  routeNames: string[];
  hasColorReference: boolean;
}) {
  return (
    <CenteredLayoutView style={{ backgroundColor: color }}>
      <View pointerEvents="none" style={styles.frame} />
      {hasColorReference ? <ColorReferenceSwatches /> : null}
      <View style={styles.card}>
        <Text style={styles.title}>{name}</Text>
        <AnimationControls />
        <StackNavigationButtons
          isPopEnabled={isPopEnabled}
          routeNames={routeNames}
        />
      </View>
    </CenteredLayoutView>
  );
}

const styles = StyleSheet.create({
  background: {
    flex: 1,
  },
  frame: {
    position: 'absolute',
    top: 12,
    bottom: 12,
    left: 12,
    right: 12,
    borderWidth: 4,
    borderColor: Colors.NavyDark100,
  },
  marker: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: Colors.NavyDark100,
    padding: 8,
    marginTop: 4,
  },
  markerLabel: {
    fontWeight: 'bold',
    color: Colors.NavyDark100,
  },
  swatchColumn: {
    position: 'absolute',
    top: 56,
  },
  swatchColumnLeft: {
    left: 0,
  },
  swatchColumnRight: {
    right: 0,
  },
  swatch: {
    width: 48,
    height: 28,
    borderWidth: 1,
    borderColor: Colors.NavyDark100,
  },
  card: {
    alignSelf: 'stretch',
    marginHorizontal: 32,
    padding: 16,
    borderWidth: 4,
    borderRadius: 16,
    borderColor: Colors.NavyDark100,
    backgroundColor: 'white',
  },
  title: {
    fontSize: 40,
    fontWeight: 'bold',
    color: Colors.NavyDark100,
    textAlign: 'center',
    marginBottom: 12,
  },
  controls: {
    alignSelf: 'stretch',
    marginBottom: 12,
  },
});
