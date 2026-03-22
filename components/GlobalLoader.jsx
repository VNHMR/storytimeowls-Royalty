import React, { useEffect, useState } from "react";
import { View, StyleSheet, Pressable, Text } from "react-native";
import { typography } from "../constants/theme/theme";
import { COLORS } from "../constants";
import EggHatchSpriteSheet from "./SpriteSheet";

// Lightweight global event store for loader visibility
const listeners = new Set();
let currentState = { visible: false, width: 200, fps: 18, backdrop: true, text: "Loading" };

const notify = () => {
  listeners.forEach((cb) => {
    try {
      cb(currentState);
    } catch (_) {}
  });
};

export const showGlobalLoader = (options = {}) => {
  currentState = {
    ...currentState,
    visible: true,
    ...options, // width, fps, backdrop
  };
  notify();
};

export const hideGlobalLoader = () => {
  if (!currentState.visible) return;
  currentState = { ...currentState, visible: false };
  notify();
};

/**
 * Place <GlobalLoaderPortal /> once near your app root (e.g., in App.jsx).
 * Then call showGlobalLoader()/hideGlobalLoader() anywhere with minimal params.
 *
 * Example:
 *   showGlobalLoader({ width: 220, fps: 20 })
 *   // ...do work
 *   hideGlobalLoader()
 */
const GlobalLoaderPortal = () => {
  const [state, setState] = useState(currentState);

  useEffect(() => {
    const cb = (s) => setState(s);
    listeners.add(cb);
    return () => listeners.delete(cb);
  }, []);

  if (!state.visible) return null;

  return (
    <View style={styles.overlay} pointerEvents="box-none">
      {state.backdrop ? (
        <Pressable style={styles.backdrop} onPress={() => {}} />
      ) : null}
      <View style={styles.container} pointerEvents="none">
        <EggHatchSpriteSheet width={state.width} fps={state.fps} autoPlay loop />
      </View>
      {!!state.text && (
        <Text style={styles.loadingText}>{state.text}</Text>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 9999,
    alignItems: "center",
    justifyContent: "center",
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0,0,0,0.45)",
  },
  container: {
    padding: 16,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingText: {
    marginTop: 12,
    color: COLORS.black,
    fontFamily: typography.fontFamily.bold,
    fontSize: 24,
    textAlign: "center",
  },
});

export default GlobalLoaderPortal;


