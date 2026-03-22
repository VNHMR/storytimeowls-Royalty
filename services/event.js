// events.js
import { DeviceEventEmitter } from "react-native";

export const emitPurchaseSuccess = () => {
  DeviceEventEmitter.emit("PURCHASE_SUCCESS");
};

export const emitPurchaseFailure = () => {
  DeviceEventEmitter.emit("PURCHASE_FAILURE");
};

export const emitActiveSubscription = () => {
  DeviceEventEmitter.emit("ACTIVE_SUBSCRIPTION");
};
