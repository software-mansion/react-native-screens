#pragma once

#import "RNSReactBaseView.h"

NS_ASSUME_NONNULL_BEGIN

/**
 * Registers itself in `RNSSheetSourceViewRegistry` under its `sourceViewId` while it is in a window, so a sheet
 * with a matching `sourceViewId` anchors to it.
 */
@interface RNSSheetSourceViewComponentView : RNSReactBaseView

@end

NS_ASSUME_NONNULL_END
