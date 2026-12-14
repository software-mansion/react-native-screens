#import "NSArray+RNSUtility.h"

@implementation NSArray (RNSUtility)

- (BOOL)rnscreens_isEqualToSubarrayOfArray:(NSArray *)array inRange:(NSRange)range
{
  if (self.count != range.length || range.location > array.count || range.length > array.count - range.location) {
    return NO;
  }
  for (NSUInteger index = 0; index < range.length; ++index) {
    if (![self[index] isEqual:array[range.location + index]]) {
      return NO;
    }
  }
  return YES;
}

@end
