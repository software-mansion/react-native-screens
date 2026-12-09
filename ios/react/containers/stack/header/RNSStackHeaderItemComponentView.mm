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
#import "RNSSymbolEffectMapper.h"

#import <React/RCTConversions.h>
#import <React/RCTLog.h>
#import <react/renderer/components/rnscreens/Props.h>
#import <react/renderer/components/rnscreens/RCTComponentViewHelpers.h>
#import <react/renderer/components/rnscreens/RNSStackHeaderItemComponentDescriptor.h>

namespace react = facebook::react;

// An image source is never a symbol; an xcasset icon is one when it is a custom symbol.
static BOOL RNSIsSymbolIcon(RNSStackHeaderIconData *_Nullable icon)
{
  if (icon == nil) {
    return NO;
  }
  switch (icon.iconType) {
    case RNSStackHeaderIconTypeSfSymbol:
      return YES;
    case RNSStackHeaderIconTypeXcasset:
      return [UIImage imageNamed:icon.resourceName].isSymbolImage;
    case RNSStackHeaderIconTypeImageSource:
    case RNSStackHeaderIconTypeTemplateSource:
      return NO;
  }
}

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
  _symbolEffect = nil;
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
  [_invalidationDelegate headerItemMenuDidUpdateFromCommandWithId:_itemId];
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

  [_shadowStateProxy updateShadowStateWithFrame:[self frameInNavigationBar:view]];
}

// Ignores transforms inside the bar: iOS 26+ animates bar items with temporary transforms, without a callback.
// A view outside the bar (the large subtitle view lives in the scroll view of the screen) keeps them.
- (CGRect)frameInNavigationBar:(UIView *)navigationBar
{
  CGPoint origin = CGPointZero;
  for (UIView *view = self; view != navigationBar; view = view.superview) {
    if (view == nil) {
      return [self convertRect:self.bounds toView:navigationBar];
    }
    CALayer *layer = view.layer;
    origin.x += layer.position.x - layer.anchorPoint.x * layer.bounds.size.width - layer.bounds.origin.x;
    origin.y += layer.position.y - layer.anchorPoint.y * layer.bounds.size.height - layer.bounds.origin.y;
  }
  return CGRect{{origin.x - navigationBar.bounds.origin.x, origin.y - navigationBar.bounds.origin.y}, self.bounds.size};
}

#pragma mark - RCTComponentViewProtocol

- (void)mountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [super mountChildComponentView:childComponentView index:index];

  // An existing item may have transitioned from label-only to custom view,
  // and needs to be rebuilt.
  [_invalidationDelegate headerItemDidInvalidateWithId:_itemId];
}

- (void)unmountChildComponentView:(UIView<RCTComponentViewProtocol> *)childComponentView index:(NSInteger)index
{
  [super unmountChildComponentView:childComponentView index:index];

  // An existing item may have transitioned from custom view to label-only,
  // and needs to be rebuilt.
  [_invalidationDelegate headerItemDidInvalidateWithId:_itemId];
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

  if (oldItemProps.symbolEffect != newItemProps.symbolEffect) {
    _symbolEffect = [RNSSymbolEffectMapper
        symbolEffectFromDictionary:rnscreens::conversion::RNSConvertFollyDynamicToId(newItemProps.symbolEffect)];
    needsUpdate = YES;
  }

  if ((oldItemProps.symbolEffect != newItemProps.symbolEffect || oldItemProps.icon != newItemProps.icon) &&
      _symbolEffect != nil && !RNSIsSymbolIcon(_icon)) {
    RCTLogWarn(@"[RNScreens] symbolEffect of header item \"%@\" is ignored: its icon is not a symbol", _itemId);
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
    // The item is rebuilt only on iOS 27+, where the priority is actually applied.
    if (@available(iOS 27.0, *)) {
      needsUpdate = YES;
    }
#endif // RNS_IPHONE_OS_VERSION_AVAILABLE(27_0) && !TARGET_OS_TV && !TARGET_OS_VISION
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
    // Both menus share the toggle state tracker, which is reset below, so both go back to their props: what
    // view commands changed in the menu whose prop stayed the same is discarded together with its toggle state.
    _menu = _menuProp;
    _menuRepresentation = _menuRepresentationProp;
  }

  if (needsUpdate) {
    // rebuilds the item; needs to rebuilds the menu, but keeps its state
    [_invalidationDelegate headerItemDidInvalidateWithId:_itemId];
  }

  if (menuDidChange) {
    // there are 3 distinct cases for rebuilding the menu
    // 1. only menu changed -- no item rebuilding, menu state reset
    // 2. some different prop changed -- item rebuilds, but menu should keep its state
    // 3. both menu and some other prop changed -- both item and menu rebuilds + menu state should be reset
    // If we don't have separate if-s, we won't cover all cases,
    // but unfortunately we're rebuilding the menu twice for 3. case.
    [_invalidationDelegate headerItemMenuDidChangeWithId:_itemId];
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
