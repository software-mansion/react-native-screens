#if !RNS_USE_SCENE_DELEGATE

  import ReactAppDependencyProvider
  import React_RCTAppDelegate
  import UIKit

  @main
  class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    var reactNativeDelegate: ReactNativeDelegate?
    var reactNativeFactory: RCTReactNativeFactory?

    func application(
      _ application: UIApplication,
      didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
      let delegate = ReactNativeDelegate()
      let factory = RCTReactNativeFactory(delegate: delegate)
      delegate.dependencyProvider = RCTAppDependencyProvider()

      reactNativeDelegate = delegate
      reactNativeFactory = factory

      window = UIWindow(frame: UIScreen.main.bounds)

      factory.startReactNative(
        withModuleName: "FabricExample",
        in: window,
        launchOptions: launchOptions
      )

      return true
    }
  }

#else

  import React_RCTAppDelegate
  import UIKit

  // The link from the `-deepLink <url>` launch argument, see guides/DEEP_LINKS.md.
  // Only the argument domain is read, so a stored `deepLink` default has no effect.
  private func deepLinkLaunchArgument() -> URL? {
    let arguments = UserDefaults.standard.volatileDomain(forName: UserDefaults.argumentDomain)
    return (arguments["deepLink"] as? String).flatMap { URL(string: $0) }
  }

  @main
  class AppDelegate: UIResponder, UIApplicationDelegate {
    var window: UIWindow?

    // A URL the app was launched with through the app delegate instead of the scene's
    // connection options (Detox does this for `launchApp({url})`), or the `-deepLink`
    // launch argument. `SceneDelegate` passes it to React Native as the launch URL.
    static private var launchURL: URL?

    // Returns the launch URL once: only the first scene was launched with it, a scene
    // connected later (e.g. a second iPad window) must open the examples list.
    static func takeLaunchURL() -> URL? {
      defer { launchURL = nil }
      return launchURL
    }

    // Under the scene lifecycle the React Native factory is owned by `SceneDelegate`.
    // Tooling that resolves the React host through `UIApplication.shared.delegate`
    // (e.g. Detox's `reloadReactNative`, which reads `reactNativeFactory` via KVC)
    // still expects it here, so expose a read-only proxy to the active scene's factory.
    @objc var reactNativeFactory: RCTReactNativeFactory? {
      // Pick the foreground-active scene and fall back to any connected one (e.g. while the
      // app is backgrounded); this mirrors how RN's own `RCTKeyWindow()` resolves a scene.
      let scenes = UIApplication.shared.connectedScenes.filter { $0.delegate is SceneDelegate }
      let scene = scenes.first(where: { $0.activationState == .foregroundActive }) ?? scenes.first
      return (scene?.delegate as? SceneDelegate)?.reactNativeFactory
    }

    func application(
      _ application: UIApplication,
      didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?
    ) -> Bool {
      // A launch URL wins over the `-deepLink` argument.
      AppDelegate.launchURL = launchOptions?[.url] as? URL ?? deepLinkLaunchArgument()
      return true
    }

    // MARK: UISceneSession Lifecycle

    func application(
      _ application: UIApplication,
      configurationForConnecting connectingSceneSession: UISceneSession,
      options: UIScene.ConnectionOptions
    ) -> UISceneConfiguration {
      // Called when a new scene session is being created.
      // Use this method to select a configuration to create the new scene with.
      return UISceneConfiguration(
        name: "Default Configuration", sessionRole: connectingSceneSession.role)
    }

    func application(
      _ application: UIApplication, didDiscardSceneSessions sceneSessions: Set<UISceneSession>
    ) {
      // Called when the user discards a scene session.
      // If any sessions were discarded while the application was not running, this will be called shortly after application:didFinishLaunchingWithOptions.
      // Use this method to release any resources that were specific to the discarded scenes, as they will not return.
    }

  }

#endif  // !RNS_USE_SCENE_DELEGATE
