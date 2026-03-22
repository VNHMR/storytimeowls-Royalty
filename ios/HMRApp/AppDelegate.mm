#import "AppDelegate.h"
#import "Orientation.h"
#import <React/RCTBundleURLProvider.h>

@implementation AppDelegate

- (BOOL)application:(UIApplication *)application didFinishLaunchingWithOptions:(NSDictionary *)launchOptions
{
  // Set module name and initial props BEFORE calling super
  self.moduleName = @"HMRApp";
  self.initialProps = @{};

  // Call super to let RCTAppDelegate handle bridge creation properly
  // This will automatically create the bridge and root view
  BOOL result = [super application:application didFinishLaunchingWithOptions:launchOptions];
  
  // Set background color after super creates the root view
  if (self.window && self.window.rootViewController && self.window.rootViewController.view) {
    self.window.rootViewController.view.backgroundColor = [[UIColor alloc] initWithRed:1.0f green:1.0f blue:1.0f alpha:1];
  }

  return result;
}

- (NSURL *)sourceURLForBridge:(RCTBridge *)bridge
{
#if DEBUG
  return [[RCTBundleURLProvider sharedSettings] jsBundleURLForBundleRoot:@"index"];
#else
  return [[NSBundle mainBundle] URLForResource:@"main" withExtension:@"jsbundle"];
#endif
}

- (UIInterfaceOrientationMask)application:(UIApplication *)application supportedInterfaceOrientationsForWindow:(UIWindow *)window {
  return [Orientation getOrientation];
}

@end