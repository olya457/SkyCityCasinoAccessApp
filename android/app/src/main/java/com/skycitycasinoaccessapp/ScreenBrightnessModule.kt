package com.skycitycasinoaccessapp

import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod

class ScreenBrightnessModule(
  reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

  override fun getName(): String = "ScreenBrightness"

  @ReactMethod
  fun setBrightness(value: Double, promise: Promise) {
    val activity = currentActivity
    if (activity == null) {
      promise.reject("NO_ACTIVITY", "No active activity available")
      return
    }

    activity.runOnUiThread {
      val attributes = activity.window.attributes
      attributes.screenBrightness = value.coerceIn(0.0, 1.0).toFloat()
      activity.window.attributes = attributes
      promise.resolve(null)
    }
  }
}
