import React from "react";
import { useEffect, useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ScrollView,
} from "react-native";
import common from "../services/common";
import { COLORS, SIZES } from "../constants";
import Icon from "react-native-vector-icons/MaterialIcons";

const Help = () => {
  var [deviceResln, setDeviceResln] = useState();
  //var [deviceActualResln, setDeviceActualResln] = useState();
  const [currentGeneralIndex, setCurrentGeneralIndex] = React.useState(null);
  const [currentLoginIndex, setCurrentLoginIndex] = React.useState(null);

  const generaldata = [
    {
      id: 1,
      category: "General",
      subCategories: [
        { key: 1, title: "General Questions?", subtitle: "General Answers" },
        {
          key: 2,
          title: "General Other Questions?",
          subtitle: "Yes. Still it is",
        },
      ],
    },
  ];

  const logindata = [
    {
      id: 2,
      category: "Login",
      subCategories: [
        { key: 1, title: "General Questions?", subtitle: "General Answers" },
        {
          key: 2,
          title: "General Other Questions?",
          subtitle: "Yes. Still it is",
        },
      ],
    },
  ];

  useEffect(() => {
    async function fetchData() {
      deviceResln = await common.getAsyncVal("RESOLUTION");
      setDeviceResln(deviceResln);
      // RW = await common.getAsyncVal("RW");
      // RH = await common.getAsyncVal("RH");
      // setDeviceActualResln(RH + "X" + RW);
    }
    fetchData();
  }, []);

  return (
    <ScrollView style={{ flex: 1, marginHorizontal: 40 }}>
      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 20,
          paddingTop: 20,
        }}
      >
        <Text
          style={{
            fontSize: 20,
            color: COLORS.white,
            fontWeight: "bold",
            marginLeft: SIZES.padding2,
            marginBottom: 4,
          }}
        >
          Device Resolution
        </Text>

        <Text
          style={{
            fontSize: 14,
            opacity: 0.5,
            paddingTop: 5,
            color: COLORS.white,
            fontWeight: "bold",
            marginLeft: SIZES.padding2,
            marginBottom: 4,
          }}
        >
          {deviceResln}
        </Text>

        <View style={{ height: 0.5, backgroundColor: COLORS.white }} />
      </View>
    </ScrollView>
  );
  // return (
  //   <View>
  //     <View
  //       style={styles.container}
  //       contentContainerStyle={{ justifyContent: "center" }}
  //     >
  //       <Text style={styles.topheading}> Troubleshooting Guide</Text>
  //       {generaldata.map(({ id, category, subCategories }, index) => {
  //         return (
  //           <TouchableOpacity
  //             key={id}
  //             onPress={() => {
  //               setCurrentGeneralIndex(
  //                 index === currentGeneralIndex ? null : index
  //               );
  //             }}
  //             style={styles.cardContainer}
  //             activeOpacity={0.9}
  //           >
  //             <View style={[styles.card]}>
  //               <Text style={[styles.heading]}>
  //                 {category}
  //                 <Icon
  //                   name={
  //                     currentGeneralIndex === index
  //                       ? "keyboard-arrow-up"
  //                       : "keyboard-arrow-down"
  //                   }
  //                   size={30}
  //                   color={COLORS.gray}
  //                 />
  //               </Text>
  //               {index === currentGeneralIndex && (
  //                 <View>
  //                   <View
  //                     style={{
  //                       borderBottomColor: "white",
  //                       borderBottomWidth: 1,
  //                       marginHorizontal: SIZES.padding,
  //                     }}
  //                   />
  //                   <View style={styles.subCategoriesList}>
  //                     {subCategories.map(({ key, title, subtitle }) => (
  //                       <Text key={key} style={[styles.body]}>
  //                         {title}
  //                         <Text style={[styles.subtitle]}>{subtitle}</Text>
  //                       </Text>
  //                     ))}
  //                   </View>
  //                 </View>
  //               )}
  //             </View>
  //           </TouchableOpacity>
  //         );
  //       })}
  //       <View style={{ padding: 4 }}></View>

  //       {logindata.map(({ id, category, subCategories }, index) => {
  //         return (
  //           <TouchableOpacity
  //             key={id}
  //             onPress={() => {
  //               setCurrentLoginIndex(
  //                 index === currentLoginIndex ? null : index
  //               );
  //             }}
  //             style={styles.cardContainer}
  //             activeOpacity={0.9}
  //           >
  //             <View style={[styles.card]}>
  //               <Text style={[styles.heading]}>
  //                 {category}
  //                 <Icon
  //                   style={{ marginLeft: SIZES.margin }}
  //                   name={
  //                     currentLoginIndex === index
  //                       ? "keyboard-arrow-up"
  //                       : "keyboard-arrow-down"
  //                   }
  //                   size={30}
  //                   color={COLORS.gray}
  //                 />
  //               </Text>
  //               {index === currentLoginIndex && (
  //                 <View style={styles.subCategoriesList}>
  //                   {subCategories.map(({ key, title, subtitle }) => (
  //                     <Text key={key} style={[styles.body]}>
  //                       {title}
  //                       <Text>{subtitle}</Text>
  //                     </Text>
  //                   ))}
  //                 </View>
  //               )}
  //             </View>
  //           </TouchableOpacity>
  //         );
  //       })}
  //     </View>
  //     <View style={{}}>
  //       <Text style={[styles.topheading]}> Contact Information</Text>
  //     </View>
  //   </View>
  // );
};
export default Help;
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    marginHorizontal: SIZES.padding4,
    overflow: "hidden",
  },
  cardContainer: {
    flexGrow: 1,
    paddingVertical: SIZES.padding,
    backgroundColor: "#00000055",
    borderColor: "transparent",
    borderWidth: 2,
    borderRadius: SIZES.radius,
  },
  card: {
    alignItems: "center",
    justifyContent: "center",
  },
  heading: {
    flexDirection: "column",
    fontSize: SIZES.h2,
    color: COLORS.white,
  },
  topheading: {
    paddingTop: SIZES.margin,
    paddingBottom: SIZES.padding,
    fontSize: SIZES.h1,
    letterSpacing: -2,
    color: COLORS.white,
    textAlign: "center",
  },
  category: {
    fontSize: SIZES.h2,
    lineHeight: 20 * 1.5,
    textAlign: "center",
    color: COLORS.white,
  },
  subtitle: {
    color: COLORS.white,
  },
  body: {
    alignItems: "center",
    color: COLORS.white,
  },
  subCategoriesList: {
    paddingHorizontal: SIZES.padding,
    backgroundColor: "red",
  },
});
