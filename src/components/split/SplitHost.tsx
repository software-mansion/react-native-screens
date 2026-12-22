import React from 'react';
import { StyleSheet } from 'react-native';
import SplitHostNativeComponent, {
  Commands as SplitHostNativeCommands,
} from '../../fabric/split/SplitHostNativeComponent';
import type {
  SplitHostColumnMetricsIOS,
  SplitHostDisplayModeIOS,
  SplitHostSplitBehaviorIOS,
} from './SplitHost.ios.types';
import type { SplitHostProps } from './SplitHost.types';
import SplitScreen from './SplitScreen';

type NativeRef = React.ComponentRef<typeof SplitHostNativeComponent>;
type NativeProps = React.ComponentProps<typeof SplitHostNativeComponent>;

// According to the UIKit documentation: https://developer.apple.com/documentation/uikit/uisplitviewcontroller/displaymode-swift.enum
// Only specific pairs for displayMode - splitBehavior are valid and others may lead to unexpected results.
// Therefore, we're adding check on the JS side to return a feedback to the client when that pairing isn't valid.
// However, we're not blocking these props to be set on the native side, because it doesn't crash, just the result or transitions may not work as expected.
const displayModeForSplitCompatibilityMap: Record<
  SplitHostSplitBehaviorIOS,
  SplitHostDisplayModeIOS[]
> = {
  tile: ['secondaryOnly', 'oneBesideSecondary', 'twoBesideSecondary'],
  overlay: ['secondaryOnly', 'oneOverSecondary', 'twoOverSecondary'],
  displace: ['secondaryOnly', 'oneBesideSecondary', 'twoDisplaceSecondary'],
  automatic: [], // placeholder for satisfying types; we'll handle it specially in logic
};

const isValidDisplayModeForSplitBehavior = (
  displayMode: SplitHostDisplayModeIOS,
  splitBehavior: SplitHostSplitBehaviorIOS,
) => {
  if (splitBehavior === 'automatic') {
    // for automatic we cannot easily verify the compatibility, because it depends on the system preference for display mode, therefore we're assuming that 'automatic' has only valid combinations
    return true;
  }
  return displayModeForSplitCompatibilityMap[splitBehavior].includes(
    displayMode,
  );
};

function SplitHost({ ref, ios, ...props }: SplitHostProps) {
  const {
    onDisplayModeWillChange,
    inspectorVisible,
    secondaryToggleButtonVisible,
    primaryColumnBackgroundStyle,
    primaryColumnEdge,
    columnMetrics,
    ...iosProps
  } = ios ?? {};
  const { preferredDisplayMode, preferredSplitBehavior } = iosProps;
  const nativeRef = React.useRef<NativeRef>(null);

  React.useImperativeHandle(
    ref,
    () => ({
      ios: {
        show: column => {
          if (nativeRef.current) {
            SplitHostNativeCommands.showColumn(nativeRef.current, column);
          } else {
            console.warn(
              '[RNScreens] Reference to native SplitHost component has not been updated yet',
            );
          }
        },
        hide: column => {
          if (nativeRef.current) {
            SplitHostNativeCommands.hideColumn(nativeRef.current, column);
          } else {
            console.warn(
              '[RNScreens] Reference to native SplitHost component has not been updated yet',
            );
          }
        },
      },
    }),
    [],
  );

  React.useEffect(() => {
    if (preferredDisplayMode && preferredSplitBehavior) {
      const isValid = isValidDisplayModeForSplitBehavior(
        preferredDisplayMode,
        preferredSplitBehavior,
      );
      if (!isValid) {
        const validDisplayModes =
          displayModeForSplitCompatibilityMap[preferredSplitBehavior];
        console.warn(
          `Invalid display mode "${preferredDisplayMode}" for split behavior "${preferredSplitBehavior}".` +
            `\nValid modes for "${preferredSplitBehavior}" are: ${validDisplayModes.join(
              ', ',
            )}.`,
        );
      }
    }
  }, [preferredDisplayMode, preferredSplitBehavior]);

  const children = React.Children.toArray(props.children);

  const columns = children.filter(
    // @ts-ignore - type is valid attribute for child
    child => child.type === SplitScreen.Column,
  );

  const inspectors = children.filter(
    // @ts-ignore - type is valid attribute for child
    child => child.type === SplitScreen.Inspector,
  );

  return (
    <SplitHostNativeComponent
      ref={nativeRef}
      // UISplitViewController requires the number of columns to be specified at initialization and it cannot be changed dynamically later.
      // By using a specific key in this form, we can detect changes in the number of React children.
      // This enables us to fully recreate the Split when necessary, ensuring the correct column configuration is always applied.
      key={`columns-${columns.length}-inspectors-${inspectors.length}`}
      {...props}
      {...iosProps}
      showInspector={inspectorVisible}
      showSecondaryToggleButton={secondaryToggleButtonVisible}
      primaryBackgroundStyle={
        primaryColumnBackgroundStyle === 'automatic'
          ? 'default'
          : primaryColumnBackgroundStyle
      }
      primaryEdge={primaryColumnEdge}
      columnMetrics={mapColumnMetricsToNative(columnMetrics)}
      // The native spec types the display modes as strings, see the TODO there.
      onDisplayModeWillChange={
        onDisplayModeWillChange as NativeProps['onDisplayModeWillChange']
      }
      style={styles.container}>
      {props.children}
    </SplitHostNativeComponent>
  );
}

function mapColumnMetricsToNative(
  metrics: SplitHostColumnMetricsIOS | undefined,
): NativeProps['columnMetrics'] {
  return (
    metrics && {
      minimumPrimaryColumnWidth: metrics.primaryColumnMinimumWidth,
      maximumPrimaryColumnWidth: metrics.primaryColumnMaximumWidth,
      preferredPrimaryColumnWidthOrFraction:
        metrics.primaryColumnPreferredWidthOrFraction,
      minimumSupplementaryColumnWidth: metrics.supplementaryColumnMinimumWidth,
      maximumSupplementaryColumnWidth: metrics.supplementaryColumnMaximumWidth,
      preferredSupplementaryColumnWidthOrFraction:
        metrics.supplementaryColumnPreferredWidthOrFraction,
      minimumSecondaryColumnWidth: metrics.secondaryColumnMinimumWidth,
      preferredSecondaryColumnWidthOrFraction:
        metrics.secondaryColumnPreferredWidthOrFraction,
      minimumInspectorColumnWidth: metrics.inspectorColumnMinimumWidth,
      maximumInspectorColumnWidth: metrics.inspectorColumnMaximumWidth,
      preferredInspectorColumnWidthOrFraction:
        metrics.inspectorColumnPreferredWidthOrFraction,
    }
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});

export default SplitHost;
