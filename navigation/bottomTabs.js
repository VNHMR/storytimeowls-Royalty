import React from "react";
import { Image } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { icons, COLORS } from "../constants";
import { Wishlist } from "../screens";
import { Profile } from "../screens";

const Tab = createBottomTabNavigator();

// const tabOptions = {
// //   showLabel: false,
// //   style: {
// //     height: "5%",
// //  //   backgroundColor: COLORS.royalBlue,
// //   },
// // ----------------------------------------
// showLabel: false,
// showIcon: true,
// activeTintColor: COLORS.white,
// inactiveTintColor: COLORS.gray,
// activeBackgroundColor: COLORS.black,
// inactiveBackgroundColor: COLORS.black,
// style: {
//   backgroundColor: COLORS.black,
// },
// tabStyle: {
//   backgroundColor: COLORS.black,
// },
// };

const bottomTabs = () => {
  return (
    <Tab.Navigator
      // tabBarOptions={
      //   /* tabOptions */
      //   {
      //    showLabel:false,
      //   style: {
      //   //  height: 55,
      //    // backgroundColor: COLORS.black,
      //  } }}
      screenOptions={({ route }) => ({
        headerShown: false, // for bar header
        showLabel: false,
        tabBarInactiveTintColor: COLORS.lightGray4, // for text color
        tabBarActiveTintColor: COLORS.lightGray3, // for text color
        tabBarActiveBackgroundColor: COLORS.black, // for bar color
        tabBarInactiveBackgroundColor: COLORS.gray1, // for bar color
        tabBarIcon: ({ focused }) => {
          const tintColor = focused ? COLORS.lightGray3 : COLORS.lightGray4; // for icon color

          switch (route.name) {
            case "Available Books":
              return (
                <Image
                  source={icons.cart_icon}
                  resizeMode="contain"
                  style={{
                    // backgroundColor:COLORS.black,
                    tintColor: tintColor,
                    width: 25,
                    height: 25,
                  }}
                />
              );

            case "Read Request":
              return (
                <Image
                  source={icons.read_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: tintColor,
                    width: 25,
                    height: 25,
                  }}
                />
              );

            case "Wishlist":
              return (
                <Image
                  source={icons.notification_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: tintColor,
                    width: 25,
                    height: 25,
                  }}
                />
              );

            case "Profile":
              return (
                <Image
                  source={icons.menu_icon}
                  resizeMode="contain"
                  style={{
                    tintColor: tintColor,
                    width: 25,
                    height: 25,
                  }}
                />
              );
          }
        },
      })}
    >
      <Tab.Screen name="Available Books" component={ParentHome} />
      <Tab.Screen name="Read Request" component={ReadRequest} />
      <Tab.Screen name="Wishlist" component={Wishlist} />
      <Tab.Screen name="Profile" component={ParentHome} />
    </Tab.Navigator>
  );
};

export default bottomTabs;
