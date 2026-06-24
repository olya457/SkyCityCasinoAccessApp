#import <React/RCTBridgeModule.h>

@interface RCT_EXTERN_MODULE(ScreenBrightness, NSObject)

RCT_EXTERN_METHOD(setBrightness:(nonnull NSNumber *)value
                  resolver:(RCTPromiseResolveBlock)resolve
                  rejecter:(RCTPromiseRejectBlock)reject)

@end
