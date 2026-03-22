/**
 * @format
 */

// Ensure React is imported first to initialize ReactSharedInternals before any library accesses it
import React from "react";

import { AppRegistry } from "react-native";
import App from "./App";
import { name as appName } from "./app.json";

import { gestureHandlerRootHOC } from "react-native-gesture-handler";

AppRegistry.registerComponent(appName, () => gestureHandlerRootHOC(App));

// If you want your app to work offline and load faster, you can change
// unregister() to register() below. Note this comes with some pitfalls.
// Learn more about service workers: https://bit.ly/CRA-PWA
//serviceWorker.unregister();
