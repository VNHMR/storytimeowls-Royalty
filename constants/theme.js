import { Dimensions } from "react-native";
import { em, hm, W, H } from "../constants/uivar";
const { width, height } = Dimensions.get("window");

export const COLORS = {
  // base colors
  primary: "#F96D41",
  secondary: "#25282F",

  // colors
  black: "#1E1B26",
  white: "#FFFFFF",
  lightGray: "#64676D",
  lightGray2: "#EFEFF0",
  lightGray3: "#D4D5D6",
  lightGray4: "#7D7E84",
  orange: "#2D3038",
  lightorange: "#ff9900",
  gray: "#2D3038",
  gray1: "#282C35",
  darkRed: "#31262F",
  lightRed: "#C5505E",
  red: "rgba(255, 71, 71, 1)",
  darkBlue: "#22273B",
  cardBorder: "rgba(96, 188, 254, 1)",
  lightBlue: "#424BAF",
  lightBlue2: "#rgba(215, 238, 255, 1)",
  lightBlue3: "#rgb(189, 226, 255)",
  lightBlue4: "rgba(235, 247, 255, 1)",
  lightBlue5: "rgba(175, 221, 255, 1)",
  lightBlue6: "rgb(208, 236, 255)",
  inputBorder: "rgba(195, 230, 255, 1)",
  darkGreen: "#213432",
  lightGreen: "#31Ad66",
  amazonGreen: "#04d546",
  grouponGreen: "#53a318",
  royalBlue: "#007AFF",
  inputTitle: "rgba(26, 26, 29, 1)",
  textTitle: "rgba(22, 73, 110, 1)",
  textTitle2: "rgba(11, 41, 62, 1)",
  text: "rgba(51, 52, 54, 1)",
  text2: "rgba(26, 26, 29, 1)",
  text3: "rgba(2, 13, 20, 1)",
  textFooter: "rgba(233, 97, 0, 1)",
  cardBorder: "rgba(56, 171, 254, 1)",
  progressBar: "rgba(56, 171, 254, 1)",
  add: "rgba(34, 106, 158, 1)",
  textError: "rgba(255, 71, 71, 1)",
  modalTextDesc: "rgba(102, 103, 104, 1)",
  btn: "rgba(77, 77, 79, 1)",
  edit: "rgba(102, 103, 104, 1)",
  transparent: "#00000000",
  success: "#22bb33",
  error: "#bb2124",
  activeInputBorderColor: "rgba(56, 171, 254, 1)",
  errorInputBorderColor: "rgba(195, 13, 0, 1)",
  inactiveBtn: "rgba(105, 105, 105, 0.65)",
  inactiveText: "rgba(231, 231, 231, 0.7)",
  placeholderText: "rgba(153, 153, 155, 1)",
  placeholderText2: "rgba(179, 179, 180, 1)",
  horizontal_bar: "rgba(204, 204, 205, 1)",
  h_line: "rgb(174, 221, 255)",
  h_line2: "rgb(223, 223, 223)",
  h_d_line: "rgb(168, 168, 168)",

  // NEW SCREENS COLORs USED
  newUI: {
  grey: "#666",
  black: "#000000",
  white: "#FFFFFF",
  blueButton: "#38ABFE",
  redButton: "#FF4747",
  horizontal_bar: "#ccc",
  circle: "#f0f0f0",
  border: "#e0e0e0",
  borderColor: "#ddd",
  blue_background: "#EBF7FF",
  white_overlay: "rgba(255, 255, 255, 0.8)",
  action_bar: "rgba(2, 103, 49, 0.8)"
  }
};

export const SIZES = {
  // global sizes
  low: 5,
  base: 8,
  font: 14,
  textFont: 18,
  radius: 12,
  radiusLow: 7,
  paddingLow: 16,
  padding: 24,
  padding2: 36,
  padding3: 45,
  padding4: 60,
  margin: 7,
  margin2: 13,
  margin3: 19,

  // font sizes
  largeTitle: 50,
  h1: 30,
  h1_1: 25,
  h2: 22,
  h2_1: 21,
  h3: 16,
  h3_1: 15,
  h4: 14,
  body1: 30,
  body2: 20,
  body3: 16,
  body4: 14,
  h3_3: 16 * em,
  h4_4: 14 * em,

  // app dimensions
  width,
  height,
};

export const FONTS = {
  largeTitle: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.largeTitle,
    lineHeight: 55,
  },
  h1: { fontFamily: "Roboto-Black", fontSize: SIZES.h1, lineHeight: 36 },
  h1_1: { fontFamily: "Roboto-Black", fontSize: SIZES.h1_1, lineHeight: 32 },
  h2: { fontFamily: "Roboto-Bold", fontSize: SIZES.h2, lineHeight: 30 },
  h2_1: { fontFamily: "Roboto-Black", fontSize: SIZES.h2_1, lineHeight: 27 },
  h3: { fontFamily: "Roboto-Bold", fontSize: SIZES.h3, lineHeight: 22 },
  h3_1: { fontFamily: "Roboto-regular", fontSize: SIZES.h3_1, lineHeight: 22 },
  h4: { fontFamily: "Roboto-Bold", fontSize: SIZES.h4, lineHeight: 22 },
  body1: {
    fontFamily: "Roboto-Regular",
    fontSize: SIZES.body1,
    lineHeight: 36,
  },
  body2: {
    fontFamily: "Roboto-Regular",
    fontSize: SIZES.body2,
    lineHeight: 30,
  },
  body3: {
    fontFamily: "Roboto-Regular",
    fontSize: SIZES.body3,
    lineHeight: 22,
  },
  body4: {
    fontFamily: "Roboto-Regular",
    fontSize: SIZES.body4,
    lineHeight: 22,
  },
  storyLine: {
    fontFamily: "Futura-Book-font",
    fontSize: 20 * em,
  },
};

const appTheme = { COLORS, SIZES, FONTS };

export default appTheme;
