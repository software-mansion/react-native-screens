import React
import React_RCTAppDelegate
// Checks that RNScreens is importable from Swift. CocoaPods only, since what SPM exposes
// as public headers is not settled yet.
#if COCOAPODS
  import RNScreens
#endif

class ReactNativeDelegate: RCTDefaultReactNativeFactoryDelegate {
  override func bundleURL() -> URL? {
    #if DEBUG
      RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
    #else
      Bundle.main.url(forResource: "main", withExtension: "jsbundle")
    #endif
  }
}
