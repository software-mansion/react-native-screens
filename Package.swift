// swift-tools-version: 6.0
import Foundation
import PackageDescription

// Same switch as in RNScreens.podspec: with `RNS_GAMMA_ENABLED=1` the sources in `ios/gamma` are
// compiled, without it the stubs in `ios/stubs` take their place. The variable has to be set in the
// environment of the process that resolves the package graph (`xcodebuild`, `react-native run-ios`).
let gammaProjectEnabled = Context.environment["RNS_GAMMA_ENABLED"] == "1"

// Header search paths for quoted cross-directory imports (SPM has no CocoaPods header maps).
// Keep in sync when adding new ios/ subdirectories that contain headers.
let commonHeaderSearchPaths: [String] = [
    "ios",
    "ios/bridging",
    "ios/conversion",
    "ios/events",
    "ios/helpers/container",
    "ios/helpers/image",
    "ios/helpers/scroll-view",
    "ios/integrations",
    "ios/safe-area",
    "ios/tabs",
    "ios/tabs/bottom-accessory",
    "ios/tabs/extensions",
    "ios/tabs/host",
    "ios/tabs/screen",
    "ios/utils",
    "ios/utils/extensions",
    "common/cpp",
    "cpp",
]

let gammaHeaderSearchPaths: [String] = [
    "ios/gamma/modals/form-sheet",
    "ios/gamma/modals/utils",
    "ios/gamma/scroll-to-top-guard",
    "ios/gamma/scroll-view-marker",
    "ios/gamma/split",
    "ios/gamma/stack",
    "ios/gamma/stack/header",
    "ios/gamma/stack/host",
    "ios/gamma/stack/screen",
]

let headerSearchPaths = commonHeaderSearchPaths + (gammaProjectEnabled ? gammaHeaderSearchPaths : ["ios/stubs"])

// Every top-level entry that is not a source root. SwiftPM walks the whole target `path` (".")
// and `sources` only selects what gets compiled, so in a `link:`-ed checkout it would otherwise
// crawl node_modules, the example apps and the symlinks that lead back here on every package
// resolution, and take the resource files it finds there as resources of this target.
let excludedPaths: [String] = ([
    "DerivedData",
    "FabricExample",
    "TVOSExample",
    "android",
    "apps",
    "build",
    "docs",
    "experimental",
    "gesture-handler",
    "guides",
    "ios/RNScreens.xcodeproj",
    "lib",
    "node_modules",
    "private",
    "react-navigation",
    "reanimated",
    "scripts",
    "src",
    "windows",
] + [gammaProjectEnabled ? "ios/stubs" : "ios/gamma"])
    .filter { FileManager.default.fileExists(atPath: "\(Context.packageDirectory)/\($0)") }

let gammaDefines: [String] = gammaProjectEnabled ? ["RNS_GAMMA_ENABLED"] : []

let cSettings: [CSetting] = gammaDefines.map { .define($0, to: "1") }
    + headerSearchPaths.map { .headerSearchPath($0) }

let cxxSettings: [CXXSetting] = [
    .define("DEBUG", .when(configuration: .debug)),
    .define("NDEBUG", .when(configuration: .release)),
] + gammaDefines.map { .define($0, to: "1") }
    + headerSearchPaths.map { .headerSearchPath($0) }

let package = Package(
    name: "RNScreens",
    platforms: [.iOS(.v15)],
    products: [
        .library(name: "RNScreens", targets: ["RNScreens"]),
    ],
    dependencies: [
        // Resolved from the autolinker symlink `<app>/ios/build/generated/autolinking/libs/RNScreens`,
        // not from node_modules: `../../../../xcframeworks` -> `<app>/ios/build/xcframeworks`,
        // `../../../ios` -> `<app>/ios/build/generated/ios`. Same layout `npx react-native spm scaffold` emits.
        // Making this self-contained (remote RN package URL + shipping our own codegen output) is blocked
        // on RN publishing a remote SPM package and would require `codegenConfig.includesGeneratedCode`, see:
        // https://github.com/react/react-native/blob/v0.87.1/packages/react-native/scripts/spm/__docs__/spm-header-paths-contract.md#hand-authored-community-library-contract
        .package(name: "ReactNative", path: "../../../../xcframeworks"),
        .package(name: "React-GeneratedCode", path: "../../../ios"),
    ],
    targets: [
        .target(
            name: "RNScreens",
            dependencies: [
                .product(name: "ReactHeaders", package: "ReactNative"),
                .product(name: "ReactNativeHeaders", package: "ReactNative"),
                .product(name: "ReactNativeDependenciesHeaders", package: "ReactNative"),
                .product(name: "ReactAppHeaders", package: "React-GeneratedCode"),
            ],
            path: ".",
            exclude: excludedPaths,
            sources: ["ios", "common/cpp", "cpp"],
            publicHeadersPath: "ios",
            cSettings: cSettings,
            cxxSettings: cxxSettings,
            linkerSettings: [
                .linkedFramework("UIKit"),
                .linkedFramework("Foundation"),
            ]
        ),
    ],
    cxxLanguageStandard: .cxx20
)
