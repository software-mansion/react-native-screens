#import "RNSStackAnimationCornerRadius.h"

@implementation RNSStackAnimationCornerRadius

- (instancetype)initWithIsSystem:(BOOL)isSystem points:(CGFloat)points
{
  if (self = [super init]) {
    _isSystem = isSystem;
    _points = points;
  }
  return self;
}

+ (instancetype)points:(CGFloat)points
{
  return [[self alloc] initWithIsSystem:NO points:points];
}

+ (RNSStackAnimationCornerRadius *)system
{
  static RNSStackAnimationCornerRadius *system;
  static dispatch_once_t onceToken;
  dispatch_once(&onceToken, ^{
    system = [[RNSStackAnimationCornerRadius alloc] initWithIsSystem:YES points:0];
  });
  return system;
}

@end
