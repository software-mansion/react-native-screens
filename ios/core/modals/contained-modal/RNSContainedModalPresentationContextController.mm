#import "RNSContainedModalPresentationContextController.h"
#import "RNSContainedModalPresentationContextView.h"

@implementation RNSContainedModalPresentationContextController

- (instancetype)init
{
  if (self = [super init]) {
    self.definesPresentationContext = YES;
  }
  return self;
}

- (void)loadView
{
  self.view = [RNSContainedModalPresentationContextView new];
}

@end
