import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Animated,
  Dimensions,
  PanResponder,
} from "react-native";
import Icon from "react-native-vector-icons/AntDesign";
import { COLORS } from "../constants";

const SCREEN_HEIGHT = Dimensions.get("window").height;
const SCREEN_WIDTH = Dimensions.get("window").width;

const NotificationBanner = ({
  title,
  description,
  type = "success",
  position = "top",
}) => {
  const [visible, setVisible] = useState(false);
  const slideAnim = useRef(new Animated.Value(-SCREEN_WIDTH)).current;
  const translateX = useRef(new Animated.Value(0)).current;
  const timeoutRef = useRef(null);

  const hideBanner = () => {
    Animated.timing(slideAnim, {
      toValue: -SCREEN_WIDTH,
      duration: 300,
      useNativeDriver: true,
    }).start(() => setVisible(false));
  };

  useEffect(() => {
    if (title) {
      setVisible(true);

      slideAnim.setValue(-SCREEN_WIDTH);
      Animated.spring(slideAnim, {
        toValue: 0,
        useNativeDriver: true,
        friction: 6,
      }).start();

      timeoutRef.current = setTimeout(() => {
        hideBanner();
      }, 3000);
    }

    return () => clearTimeout(timeoutRef.current);
  }, [title]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return Math.abs(gestureState.dx) > 10;
      },
      onPanResponderMove: Animated.event([null, { dx: translateX }], {
        useNativeDriver: false,
      }),
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dx > 100) {
          Animated.timing(translateX, {
            toValue: SCREEN_WIDTH,
            duration: 200,
            useNativeDriver: true,
          }).start(() => setVisible(false));
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.banner,
        getPositionStyle(position),
        {
          transform: [{ translateX: Animated.add(slideAnim, translateX) }],
        },
        type === "error" ? styles.error : styles.success,
      ]}
      {...panResponder.panHandlers}
    >
      <View style={styles.circle}>
        <Icon name="checkcircle" size={25} color={COLORS.success} />
      </View>
      <View style={styles.textContainer}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.text}>{description}</Text>
      </View>
    </Animated.View>
  );
};

const getPositionStyle = (position) => {
  switch (position) {
    case "bottom":
      return { position: "absolute", bottom: 30 };
    case "center":
      return { position: "absolute", top: SCREEN_HEIGHT / 2 - 50 };
    case "top":
    default:
      return { position: "absolute", top: 10 };
  }
};

const styles = StyleSheet.create({
  banner: {
    left: "3%",
    right: "3%",
    paddingVertical: 12,
    paddingHorizontal: 16,
    zIndex: 9999,
    borderRadius: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  circle: {
    backgroundColor: "white",
    height: 25,
    width: 25,
    borderRadius: 30,
    justifyContent: "center",
    alignItems: "center",
  },
  textContainer: {
    flex: 1,
    flexShrink: 1,
    paddingRight: 8,
  },
  text: {
    color: "#fff",
    fontWeight: "400",
    marginTop: 4,
    lineHeight: 18,
  },
  title: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },
  success: {
    backgroundColor: "rgb(86, 209, 106)",
  },
  error: {
    backgroundColor: "#dc3545",
  },
});

export default NotificationBanner;
