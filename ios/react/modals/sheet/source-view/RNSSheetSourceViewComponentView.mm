#import "RNSSheetSourceViewComponentView.h"
#import "RNSSheetSourceViewRegistry.h"

#import <React/RCTConversions.h>
#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/Props.h>

namespace react = facebook::react;

@implementation RNSSheetSourceViewComponentView {
  NSString *_Nullable _sourceViewId;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    [self resetProps];
  }
  return self;
}

- (void)resetProps
{
  static const auto defaultProps = std::make_shared<const react::RNSSheetSourceViewProps>();
  _props = defaultProps;
  _sourceViewId = nil;
}

#pragma mark - Registration

- (void)registerIfInWindow
{
  if (_sourceViewId != nil && self.window != nil) {
    [RNSSheetSourceViewRegistry.sharedRegistry registerSourceView:self withId:_sourceViewId];
  }
}

- (void)unregister
{
  if (_sourceViewId != nil) {
    [RNSSheetSourceViewRegistry.sharedRegistry unregisterSourceView:self withId:_sourceViewId];
  }
}

- (void)didMoveToWindow
{
  [super didMoveToWindow];
  if (self.window != nil) {
    [self registerIfInWindow];
  } else {
    [self unregister];
  }
}

#pragma mark - RCTComponentViewProtocol

- (void)updateProps:(const facebook::react::Props::Shared &)props
           oldProps:(const facebook::react::Props::Shared &)oldProps
{
  const auto &oldComponentProps = *std::static_pointer_cast<const react::RNSSheetSourceViewProps>(_props);
  const auto &newComponentProps = *std::static_pointer_cast<const react::RNSSheetSourceViewProps>(props);

  if (oldComponentProps.sourceViewId != newComponentProps.sourceViewId) {
    [self unregister];
    _sourceViewId =
        newComponentProps.sourceViewId.empty() ? nil : RCTNSStringFromString(newComponentProps.sourceViewId);
    [self registerIfInWindow];
  }

  [super updateProps:props oldProps:oldProps];
}

- (void)invalidate
{
  // `didMoveToWindow` does not run when the window goes away first.
  [self unregister];
}

+ (BOOL)shouldBeRecycled
{
  return NO;
}

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSSheetSourceViewComponentDescriptor>();
}

#pragma mark - Dynamic frameworks support

// Needed because of this: https://github.com/facebook/react-native/pull/37274
#ifdef RCT_DYNAMIC_FRAMEWORKS
+ (void)load
{
  [super load];
}
#endif // RCT_DYNAMIC_FRAMEWORKS

@end

Class<RCTComponentViewProtocol> RNSSheetSourceViewCls(void)
{
  return RNSSheetSourceViewComponentView.class;
}
