// import { Dimensions } from "react-native";
// import { PixelRatio } from "react-native";

// export let W = Dimensions.get("window").width;
// export let H = Dimensions.get("window").height;
// export let em = W / 720;
// export let hm = H / 720;

// export let SW = Dimensions.get("screen").width;
// export let SH = Dimensions.get("screen").height;
// export let PR = PixelRatio.get();
// export let RW = SW * PR;
// export let RH = SH * PR;

// export const recalculateLayoutConstants = () => {
//   let window = Dimensions.get("window");
//   let screen = Dimensions.get("screen");
//   console.log("Recalculate: ", window, screen);
//   W = window.width;
//   H = window.height;
//   em = W / 720;
//   hm = H / 720;

//   SW = screen.width;
//   SH = screen.height;
//   PR = PixelRatio.get();
//   RW = SW * PR;
//   RH = SH * PR;
// };


import { Dimensions, PixelRatio } from "react-native";

// Helper function to simulate landscape mode
const normalizeToLandscape = ({ width, height }) => {
  return width > height
    ? { width, height } // already landscape
    : { width: height, height: width }; // swap for landscape
};

// Initial calculation
let window = normalizeToLandscape(Dimensions.get("window"));
let screen = normalizeToLandscape(Dimensions.get("screen"));
let pixelRatio = PixelRatio.get();

export let W = window.width;
export let H = window.height;
export let em = W / 720;
export let hm = H / 720;

export let SW = screen.width;
export let SH = screen.height;
export let PR = pixelRatio;
export let RW = SW * PR;
export let RH = SH * PR;

// Recalculate function (e.g. call on orientation change or manually)
export const recalculateLayoutConstants = () => {
  const rawWindow = Dimensions.get("window");
  const rawScreen = Dimensions.get("screen");

  const window = normalizeToLandscape(rawWindow);
  const screen = normalizeToLandscape(rawScreen);
  const pixelRatio = PixelRatio.get();

  console.log("Recalculating layout constants as landscape:", window, screen);

  W = window.width;
  H = window.height;
  em = W / 720;
  hm = H / 720;

  SW = screen.width;
  SH = screen.height;
  PR = pixelRatio;
  RW = SW * PR;
  RH = SH * PR;
};