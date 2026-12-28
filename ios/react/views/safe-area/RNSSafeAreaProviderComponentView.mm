#import "RNSSafeAreaProviderComponentView.h"
#import <React/RCTConversions.h>
#import <React/RCTLog.h>
#import <react/renderer/components/rnscreens/ComponentDescriptors.h>
#import <react/renderer/components/rnscreens/Props.h>
#import "RNSSafeAreaViewNotifications.h"

namespace react = facebook::react;

@implementation RNSSafeAreaProviderComponentView

@synthesize safeAreaProviderId = _safeAreaProviderId;

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const react::RNSSafeAreaProviderProps>();
    _props = defaultProps;
  }
  return self;
}

#pragma mark - RNSSafeAreaProviding

- (UIEdgeInsets)providerSafeAreaInsets
{
  return self.safeAreaInsets;
}

- (void)dispatchSafeAreaDidChangeNotification
{
  [NSNotificationCenter.defaultCenter postNotificationName:RNSSafeAreaDidChange object:self userInfo:nil];
}

#pragma mark - RNSSafeAreaProviding related methods

- (void)safeAreaInsetsDidChange
{
  [super safeAreaInsetsDidChange];
  [self dispatchSafeAreaDidChangeNotification];
}

#pragma mark - RCTComponentViewProtocol

- (void)updateProps:(const react::Props::Shared &)props oldProps:(const react::Props::Shared &)oldProps
{
  const auto &oldComponentProps = *std::static_pointer_cast<const react::RNSSafeAreaProviderProps>(_props);
  const auto &newComponentProps = *std::static_pointer_cast<const react::RNSSafeAreaProviderProps>(props);

  if (oldComponentProps.safeAreaProviderId != newComponentProps.safeAreaProviderId) {
    if (_safeAreaProviderId == nil) {
      _safeAreaProviderId = RCTNSStringFromStringNilIfEmpty(newComponentProps.safeAreaProviderId);
    } else {
      RCTLogWarn(@"[RNScreens] safeAreaProviderId cannot be changed after it is set. The change is ignored.");
    }
  }

  [super updateProps:props oldProps:oldProps];
}

+ (BOOL)shouldBeRecycled
{
  return NO;
}

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSSafeAreaProviderComponentDescriptor>();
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

Class<RCTComponentViewProtocol> RNSSafeAreaProviderCls(void)
{
  return RNSSafeAreaProviderComponentView.class;
}
