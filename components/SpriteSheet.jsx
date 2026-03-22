import React, { useEffect, useRef, useCallback } from "react";
import { View, StyleSheet } from "react-native";
import SpriteSheet from "rn-sprite-sheet";
import { COLORS } from "../constants";

const EggHatchSpriteSheet = ({
  width = 200,
  autoPlay = true,
  fps = 18,
  loop = true,
}) => {
  const spriteRef = useRef(null);

  const play = useCallback(
    (type, isLoop = false) => {
      spriteRef.current?.play({
        type,
        fps,
        loop: isLoop,
        resetAfterFinish: !isLoop,
      });
    },
    [fps]
  );

  // Sequence controller – plays idle -> crack -> hatch then loops if enabled
  const startSequence = useCallback(() => {
    // Calculate durations based on actual frame counts for smoother animation
    const idleFrames = 17; // [0..16] = 17 frames
    const crackFrames = 16; // [17..32] = 16 frames
    const hatchFrames = 15; // [33..47] = 15 frames
    const frameMs = 500 / fps;
    const idleMs = Math.max(1, Math.round(idleFrames * frameMs));
    const crackMs = Math.max(1, Math.round(crackFrames * frameMs));
    const hatchMs = Math.max(1, Math.round(hatchFrames * frameMs));

    play("idle", false);
    const t1 = setTimeout(() => play("crack", false), idleMs);
    const t2 = setTimeout(() => play("hatch", false), idleMs + crackMs);
    const t3 = setTimeout(() => {
      if (loop) {
        startSequence();
      }
    }, idleMs + crackMs + hatchMs + 100); // Slightly longer pause between loops

    return [t1, t2, t3];
  }, [fps, loop, play]);

  useEffect(() => {
    if (!autoPlay) return;
    // Play full sequence: idle -> crack -> hatch; loop if requested
    const timers = startSequence();
    return () => {
      timers?.forEach((t) => clearTimeout(t));
    };
  }, [autoPlay, startSequence]);

  return (
    <View style={styles.container}>
      <SpriteSheet
        ref={spriteRef}
        source={require("../assets/icons/spritesheet4.jpg")}
        columns={8}
        rows={6}
        width={width}
        imageStyle={{ marginTop: 0, borderRadius: 12 }}
        style={styles.spriteSheet}
        animations={{
          idle: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15],
          crack: [
            16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31,
          ],
          hatch: [
            32, 33, 34, 35, 36, 37, 38, 39, 40, 41, 42, 43, 44, 45, 46, 47,
          ],
        }}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: "center",
    justifyContent: "center",
    width: 200,
    height: 200,
    borderRadius: 12,
    backgroundColor: COLORS.white,
    overflow: "hidden",
  },
  spriteSheet: {
    borderRadius: 12,
  },
});

export default EggHatchSpriteSheet;
