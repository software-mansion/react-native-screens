#import "RNSStackHeaderItemComponentView.h"
#import "RNSConversions-Stack.h"
#import "RNSConversions.h"
#import "RNSDefines.h"
#import "RNSStackHeaderIconMapper.h"
#import "RNSStackHeaderItemEventEmitter.h"
#import "RNSStackHeaderItemShadowStateProxy.h"
#import "RNSStackHeaderMenuCoordinator.h"
#import "RNSStackHeaderMenuData.h"
#import "RNSStackHeaderMenuMapper.h"
#import "RNSStackHeaderMenuToggleStateTracker.h"

#import <React/RCTConversions.h>
#import <React/RCTLog.h>
#import <react/renderer/components/rnscreens/Props.h>
#import <react/renderer/components/rnscreens/RCTComponentViewHelpers.h>
#import <react/renderer/components/rnscreens/RNSStackHeaderItemComponentDescriptor.h>

namespace react = facebook::react;

@implementation RNSStackHeaderItemComponentView {
  BOOL _didSetHeaderItemPlacement;

  std::shared_ptr<const react::RNSStackHeaderItemShadowNode::ConcreteState> _state;
  RNSStackHeaderItemShadowStateProxy *_Nonnull _shadowStateProxy;
  RNSStackHeaderItemEventEmitter *_Nonnull _headerItemEventEmitter;
}

- (instancetype)initWithFrame:(CGRect)frame
{
  if (self = [super initWithFrame:frame]) {
    static const auto defaultProps = std::make_shared<const react::RNSStackHeaderItemIOSProps>();
    _props = defaultProps;
    _menuToggleStateTracker = [RNSStackHeaderMenuToggleStateTracker new];
    [self resetProps];
    _shadowStateProxy = [[RNSStackHeaderItemShadowStateProxy alloc] initWithHeaderItemView:self];
    _headerItemEventEmitter = [RNSStackHeaderItemEventEmitter new];

    // For custom items (header subviews), we rely on `intrinsicContentSize`
    // which passes correct view size from layoutMetrics to iOS
    // `intrinsicContentSize` is queried only when opted out of default constraints
    self.translatesAutoresizingMaskIntoConstraints = NO;
  }
  return self;
}

- (void)resetProps
{
  _itemId = nil;
  _identifier = nil;
  [self setTitleProp:nil];
  [self setIconProp:nil];
  [self setMenuProp:nil];
  [self setMenuRepresentationProp:nil];
  _placement = RNSHeaderItemPlacementTrailing;
  _didSetHeaderItemPlacement = NO;
  _style = UIBarButtonItemStylePlain;
  _itemTintColor = nil;
  _disabled = NO;
  _respondsToOnPress = NO;
  _hidesSharedBackground = NO;
  _visibilityPriority = RNSHeaderItemVisibilityPriorityStandard;
  _axisBehavior = RNSHeaderItemAxisBehaviorAutomatic;
  _paddingRemoved = NO;
}

- (void)setTitleProp:(NSString *)titleProp
{
  _titleProp = titleProp;
  _title = titleProp;
}

- (void)setIconProp:(RNSStackHeaderIconData *)iconProp
{
  _iconProp = iconProp;
  _icon = iconProp;
}

- (void)setMenuProp:(RNSStackHeaderMenuData *)menuProp
{
  _menuProp = menuProp;
  _menu = menuProp;
}

- (void)setMenuRepresentationProp:(RNSStackHeaderMenuData *)menuRepresentationProp
{
  _menuRepresentationProp = menuRepresentationProp;
  _menuRepresentation = menuRepresentationProp;
}

- (void)emitOnPress
{
  [_headerItemEventEmitter emitOnPress];
}

- (void)updateMenuElementWithId:(NSString *)elementId
                    withElement:(id<RNSStackHeaderMenuElement>)newElement
                     parentMenu:(nullable RNSStackHeaderMenuData *)parentMenu
           inMenuRepresentation:(BOOL)inMenuRepresentation
{
  if (inMenuRepresentation) {
    if (parentMenu == nil) {
      _menuRepresentation = (RNSStackHeaderMenuData *)newElement;
    } else {
      _menuRepresentation = [RNSStackHeaderMenuCoordinator menu:_menuRepresentation
                                           replacingChildWithId:elementId
                                                    withElement:newElement];
    }
  } else {
    if (parentMenu == nil) {
      _menu = (RNSStackHeaderMenuData *)newElement;
    } else {
      _menu = [RNSStackHeaderMenuCoordinator menu:_menu replacingChildWithId:elementId withElement:newElement];
    }
  }
  [_invalidationDelegate headerItemMenuDidUpdateFromCommand:self];
}

#pragma mark - RNSStackHeaderItemDataProviding

- (nullable UIView *)customView
{
  return self.subviews.count > 0 ? self : nil;
}

#pragma mark - RNSViewFrameChangeDelegate

- (void)viewFrameDidChange:(nonnull UIView *)view
{
  if (_state == nullptr || self.superview == nil) {
    return;
  }

  CGRect frameInNavBar = [self convertRect:self.bounds toView:view];
  [_shadowStateProxy updateShadowStateWithFrame:frameInNavBar];
}

#pragma mark - RCTComponentViewProtocol

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [super mountChildComponentView:childComponentView index:index];

  // An existing item may have transitioned from label-only to custom view.
  [_invalidationDelegate headerItemDidInvalidate:self];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [super unmountChildComponentView:childComponentView index:index];

  // An existing item may have transitioned from custom view to label-only.
  [_invalidationDelegate headerItemDidInvalidate:self];
}

- (void)updateState:(const react::State::Shared &)state oldState:(const react::State::Shared &)oldState
{
  _state = std::static_pointer_cast<const react::RNSStackHeaderItemShadowNode::ConcreteState>(state);
}

- (react::RNSStackHeaderItemShadowNode::ConcreteState::Shared)state
{
  return _state;
}

// (adapted from #3489)
// UIKit controls our position in the navigation bar for all placements.
// Do NOT call super — it would set the full frame (including the shadow node's
// origin correction) and fight with UIKit's positioning.
RNS_IGNORE_SUPER_CALL_BEGIN
- (void)updateLayoutMetrics:(const react::LayoutMetrics &)layoutMetrics
           oldLayoutMetrics:(const react::LayoutMetrics &)oldLayoutMetrics
{
  CGRect frame = RCTCGRectFromRect(layoutMetrics.frame);
  if (!std::isfinite(frame.size.width) || !std::isfinite(frame.size.height)) {
    return;
  }

  BOOL sizeHasChanged = _layoutMetrics.frame.size != layoutMetrics.frame.size;
  if (sizeHasChanged) {
    // Store layout metrics for `intrinsicContentSize`
    _layoutMetrics = layoutMetrics;
    [self invalidateIntrinsicContentSize];
    // Update view bounds. Irrespective of intrinsic content size, this seems to be required
    // for largeTitle to be laid out correctly within its host _UINavigationBarLargeTitleView
    // and for UINavigationBar height to acknowledge the subview
    self.bounds = CGRect(CGPointZero, frame.size);
  }
}
RNS_IGNORE_SUPER_CALL_END

- (CGSize)intrinsicContentSize
{
  // UIKit queries this value for views that opted out of `translateAutoresizingMaskIntoContraints` - all custom header
  // items. Native views use this property to communicate their size when UIKit is not able to guess correctly. We
  // leverage this to return the size from the most recent `layoutMetrics`.
  return RCTCGSizeFromSize(_layoutMetrics.frame.size);
}

- (void)updateProps:(const react::Props::Shared &)props oldProps:(const react::Props::Shared &)oldProps
{
  const auto &newItemProps = *std::static_pointer_cast<const react::RNSStackHeaderItemIOSProps>(props);
  const auto &oldItemProps = *std::static_pointer_cast<const react::RNSStackHeaderItemIOSProps>(_props);

  BOOL needsUpdate = NO;
  BOOL menuDidChange = NO;

  if (oldItemProps.itemId != newItemProps.itemId) {
    _itemId = RCTNSStringFromStringNilIfEmpty(newItemProps.itemId);
  }

  if (oldItemProps.identifier != newItemProps.identifier) {
    _identifier = RCTNSStringFromStringNilIfEmpty(newItemProps.identifier);
    needsUpdate = YES;
  }

  if (oldItemProps.placement != newItemProps.placement) {
    if (_didSetHeaderItemPlacement) {
      RCTLogWarn(@"[RNScreens] Changing header item placement at runtime is not supported");
    } else {
      _placement =
          rnscreens::conversion::RNSHeaderItemPlacementFromReactRNSStackHeaderItemIOSPlacement(newItemProps.placement);
    }
  }
  _didSetHeaderItemPlacement = YES;

  if (oldItemProps.title != newItemProps.title) {
    [self setTitleProp:RCTNSStringFromStringNilIfEmpty(newItemProps.title)];
    needsUpdate = YES;
  }

  if (oldItemProps.icon != newItemProps.icon) {
    [self setIconProp:[RNSStackHeaderIconMapper
                          iconFromDictionary:rnscreens::conversion::RNSConvertFollyDynamicToId(newItemProps.icon)]];
    needsUpdate = YES;
  }

  if (oldItemProps.menu != newItemProps.menu) {
    [self setMenuProp:[RNSStackHeaderMenuMapper
                          menuFromDictionary:rnscreens::conversion::RNSConvertFollyDynamicToId(newItemProps.menu)]];
    menuDidChange = YES;
  }

  if (oldItemProps.menuRepresentation != newItemProps.menuRepresentation) {
    [self setMenuRepresentationProp:[RNSStackHeaderMenuMapper
                                        menuFromDictionary:rnscreens::conversion::RNSConvertFollyDynamicToId(
                                                               newItemProps.menuRepresentation)]];
    // menu representation is applied together with the menu & shares its toggle state tracker,
    // so it follows the same invalidation path
    menuDidChange = YES;
  }

  if (oldItemProps.variant != newItemProps.variant) {
    _style = rnscreens::conversion::UIBarButtonItemStyleFromReactRNSStackHeaderItemIOSVariant(newItemProps.variant);
    needsUpdate = YES;
  }

  if (oldItemProps.tintColor != newItemProps.tintColor) {
    _itemTintColor = RCTUIColorFromSharedColor(newItemProps.tintColor);
    needsUpdate = YES;
  }

  if (oldItemProps.disabled != newItemProps.disabled) {
    _disabled = newItemProps.disabled;
    needsUpdate = YES;
  }

  if (oldItemProps.respondsToOnPress != newItemProps.respondsToOnPress) {
    _respondsToOnPress = newItemProps.respondsToOnPress;
    needsUpdate = YES;
  }

  if (oldItemProps.hidesSharedBackground != newItemProps.hidesSharedBackground) {
    _hidesSharedBackground = newItemProps.hidesSharedBackground;
    needsUpdate = YES;
  }

  if (oldItemProps.visibilityPriority != newItemProps.visibilityPriority) {
    _visibilityPriority =
        rnscreens::conversion::RNSHeaderItemVisibilityPriorityFromReactRNSStackHeaderItemIOSVisibilityPriority(
            newItemProps.visibilityPriority);
// tvOS and visionOS are excluded on purpose: `visibilityPriority` exists there, but the only
// supported value is `standard`, which is already the default.
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
    // The item is invalidated only on iOS 27+, where the priority is actually applied.
    if (@available(iOS 27.0, *)) {
      needsUpdate = YES;
    }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
  }

  if (oldItemProps.axisBehavior != newItemProps.axisBehavior) {
    _axisBehavior = rnscreens::conversion::RNSHeaderItemAxisBehaviorFromReactRNSStackHeaderItemIOSAxisBehavior(
        newItemProps.axisBehavior);
// tvOS and visionOS are excluded on purpose: `axisBehavior` exists there, but the only
// supported value is `automatic`, which is already the default.
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_1) && !TARGET_OS_TV && !TARGET_OS_VISION
    // The item is invalidated only on iOS 27.1+, where the axis behavior is actually applied.
    if (@available(iOS 27.1, *)) {
      needsUpdate = YES;
    }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_1) && !TARGET_OS_TV && !TARGET_OS_VISION
  }

  if (oldItemProps.paddingRemoved != newItemProps.paddingRemoved) {
    _paddingRemoved = newItemProps.paddingRemoved;
#if RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
    // The item is rebuilt only on iOS 27+, where the padding removal is actually applied.
    if (@available(iOS 27.0, *)) {
      needsUpdate = YES;
    }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0)
  }

  [super updateProps:props oldProps:oldProps];

  if (menuDidChange) {
    // The toggle state belongs to the menu configuration: a new menu or menu representation starts from
    // the initial state. The tracker is replaced here, not by the delegate, so that the reset also happens
    // while the item is detached from the header.
    _menuToggleStateTracker = [RNSStackHeaderMenuToggleStateTracker new];

    // Both menus share the tracker, so both go back to their props: what view commands changed in the menu
    // whose prop stayed the same is discarded together with its toggle state.
    _menu = _menuProp;
    _menuRepresentation = _menuRepresentationProp;
  }

  // The header applies both at the end of the mounting transaction. They are reported separately, because the menu
  // is applied again only when it changed: other props leave the menu, and what the user sees in it, alone.
  if (needsUpdate) {
    [_invalidationDelegate headerItemDidInvalidate:self];
  }

  if (menuDidChange) {
    [_invalidationDelegate headerItemMenuDidChange:self];
  }
}

- (void)updateEventEmitter:(const facebook::react::EventEmitter::Shared &)eventEmitter
{
  [super updateEventEmitter:eventEmitter];
  [_headerItemEventEmitter
      updateEventEmitter:std::static_pointer_cast<const react::RNSStackHeaderItemIOSEventEmitter>(eventEmitter)];
}

+ (react::ComponentDescriptorProvider)componentDescriptorProvider
{
  return react::concreteComponentDescriptorProvider<react::RNSStackHeaderItemComponentDescriptor>();
}

+ (BOOL)shouldBeRecycled
{
  return NO;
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

Class<RCTComponentViewProtocol> RNSStackHeaderItemComponentViewCls(void)
{
  return RNSStackHeaderItemComponentView.class;
}
