import UIKit
import React

@objc(ScreenBrightness)
class ScreenBrightness: NSObject {
  @objc
  static func requiresMainQueueSetup() -> Bool {
    true
  }

  @objc(setBrightness:resolver:rejecter:)
  func setBrightness(
    _ value: NSNumber,
    resolver resolve: @escaping RCTPromiseResolveBlock,
    rejecter reject: @escaping RCTPromiseRejectBlock
  ) {
    DispatchQueue.main.async {
      let clamped = min(1, max(0, value.doubleValue))
      UIScreen.main.brightness = CGFloat(clamped)
      resolve(nil)
    }
  }
}
