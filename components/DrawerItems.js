import React from "react";
import { FONTS, COLORS, SIZES, icons } from "../constants";
import { em, hm, W, H } from "../constants/uivar";
//import ProfileManagement from "../screens/ProfileManagement";
import Settings from "../screens/Settings";
export default [
  {
    name: "Profile Management",
    // iconType:'Material',
    iconName: icons.user_icon,
  },
  // {
  //   name: "Profile Selection",
  //   // iconType:'Material',
  //   iconName: icons.user_icon,
  // },
  {
    name: "Invite Guest Reader",
    // iconType:'FontAwesome5',
    iconName: icons.read_icon,
  },
  {
    name: "Notification Settings",
    // iconType:'Feather',
    iconName: icons.notification_icon,
  },
  {
    name: "Settings",
    // iconType:'Feather',
    iconName: icons.notification_icon,
  },
  {
    name: "Forever Books",
    // iconType:'Material',
    iconName: icons.bookmark_icon,
  },
  {
    name: "Share App",
    // iconType:'Material',
    iconName: icons.dashboard_icon,
  },
  {
    name: "Give Feedback",
    //  iconType:'FontAwesome5',
    iconName: icons.claim_icon,
  },
];
