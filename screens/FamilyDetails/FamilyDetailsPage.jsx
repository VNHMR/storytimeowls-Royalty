import {
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  Image,
  TouchableOpacity,
} from "react-native";
import React, { useEffect, useRef } from "react";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import { isTablet } from "../../utils/responsive";
import Strings from "../../services/strings";
import { typography } from "../../constants/theme/theme";
import { COLORS } from "../../constants";
import config from "../../config.json";
import { useNavigation } from "@react-navigation/native";
import common from "../../services/common";
import coreService from "../../services/coreService";
import Orientation from "react-native-orientation-locker";

const FamilyDetailsPage = ({
  familyName,
  avatarId,
  children,
  setChildren,
  prevStep,
  edit,
  setEdit,
  isCustomImage,
  childCustomImages,
}) => {
  const { width, height } = useWindowDimensions();
  const navigation = useNavigation();
  const scrollRef = useRef(null);
  const isLandscape = width > height;

  const userImagePath = config.rapidServerPath + config.UserImagePath;

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const loggedUser = await common.getAsyncVal("LoggedUser");
    const familyAdminData = await common.getAsyncVal("FamilyAdminData");
    await getFamilyDetails(loggedUser.token, familyAdminData.FamilyID);
  };

  const getFamilyDetails = async (Token, FamilyID) => {
    try {
      console.log("Inside New FamilyDetails");
      await coreService
        .getFamilyDetails(Token, FamilyID)
        .then(async (apiResponse) => {
          //  console.log("Whole Family Details  ---   ", apiResponse.data);
          await common.setAsyncVal("CompleteFamilyDetail", apiResponse.data);
          const familyDetails = apiResponse.data.filter(
            (obj) => obj.IsACTIVE == 1
          );
          await common.setAsyncVal("FamilyDetails", familyDetails);

          const childItems = familyDetails.filter(
            (familyDetails) =>
              familyDetails.IsChildren == 1 && familyDetails.IsACTIVE == 1
          );
          await common.setAsyncVal("ChildrenData", childItems);
          setChildren(
            childItems.map((child) => ({
              name: child.FullName || "",
              nickname: child.NickName || "",
              avatarId: child.AvatarID || "",
              MemberUserID: child.MemberUserID || "",
              dateOfBirth: child.DOB || "",
            }))
          );
        });
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };

  const renderParent = () => (
    <View style={styles.parentContainer}>
      <View style={styles.parentAvatarContainer}>
        {avatarId ? (
          <Image
            style={styles.parentAvatar}
            resizeMode={isCustomImage ? "cover" : "contain"}
            source={{ uri: userImagePath + avatarId }}
          />
        ) : (
          <View
            style={[
              styles.circle,
              {
                backgroundColor: COLORS.white,
              },
            ]}
          >
            <Image
              style={styles.avatarPlaceholder}
              source={require("../../constants/icons").add_avatar}
            />
          </View>
        )}
      </View>
      <Text style={styles.familyNameLabel}>Family name</Text>
      <Text style={styles.familyNameText}>{familyName}</Text>
    </View>
  );

  const renderChild = () => (
    <View>
      {children &&
        children.length > 0 &&
        children.map((child, idx) => (
          <View key={idx}>
            <View style={styles.h_line} />
            <View style={styles.childContainer}>
              <View style={styles.childAvatarContainer}>
                {child.avatarId ? (
                  <Image
                    style={styles.childAvatar}
                    source={{ uri: userImagePath + child.avatarId }}
                    resizeMode={childCustomImages[idx] ? "cover" : "contain"}
                  />
                ) : (
                  <View
                    style={[
                      styles.circle,
                      {
                        backgroundColor: COLORS.white,
                        marginBottom: 25,
                      },
                    ]}
                  >
                    <Image
                      style={styles.avatarPlaceholder}
                      source={require("../../constants/icons").add_avatar}
                    />
                  </View>
                )}
              </View>
              <View style={styles.childInfoRow}>
                <View>
                  <Text style={styles.familyNameLabel}>Child name</Text>
                  <Text style={styles.familyNameText}>{child.name}</Text>
                </View>
                <View>
                  <Text style={styles.familyNameLabel}>Date of Birth</Text>
                  <Text style={styles.familyNameText}>
                    {child.dateOfBirth || "Not specified"}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        ))}
    </View>
  );

  return (
    <View style={styles.mainContainer}>
      <KeyboardAwareScrollView
        style={{ flex: 1 }}
        contentContainerStyle={styles.inner_container}
        enableOnAndroid={true}
        extraScrollHeight={100}
        enableResetScrollToCoords={false}
        keyboardOpeningTime={0}
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={
            !isLandscape
              ? !isTablet()
                ? styles.container
                : styles.container_tablet
              : !isTablet()
              ? styles.container_landscape
              : styles.container_landscape_tablet
          }
        >
          <Text style={styles.heading}>{Strings.familyDetails.title}</Text>
          <View style={styles.box_container}>
            {renderParent()}
            {renderChild()}
          </View>
        </View>
      </KeyboardAwareScrollView>

      {/* Fixed Bottom Buttons */}
      <View style={styles.bottomButtonsContainer}>
        <TouchableOpacity
          style={[styles.active_button_outline]}
          onPress={() => {
            setEdit(true);
            prevStep();
          }}
        >
          <Text style={styles.buttonText2}>Edit Details</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.active_button]}
          onPress={() => {
            // if (Strings.HomePageScreenName === "ParentHome") {
            //   Orientation.lockToLandscape();
            // }
            navigation.navigate(Strings.HomePageScreenName);
          }}
        >
          <Text style={styles.buttonText}>Move To Home</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default FamilyDetailsPage;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
  },
  inner_container: {
    flexGrow: 1,
    width: "100%",
    paddingBottom: 20, // Add some padding at bottom for better spacing
  },
  container: {
    flexGrow: 1,
    paddingTop: 16,
    paddingRight: 16,
    paddingLeft: 16,
    paddingBottom: 16,
  },
  container_tablet: {
    flex: 1,
    paddingTop: 70,
    width: "70%",
    //alignItems: "center",
    alignSelf: "center",
  },
  container_landscape: {
    flexGrow: 1,
    paddingTop: 16,
    paddingRight: 16,
    paddingLeft: 16,
    width: "60%",
    alignSelf: "center",
  },
  container_landscape_tablet: {
    flex: 1,
    paddingTop: 60,
    // alignItems: "center",
    width: "60%",
    alignSelf: "center",
  },
  heading: {
    textAlign: "center",
    fontFamily: typography.fontFamily.bold,
    color: COLORS.text2,
    fontSize: 24,
    marginTop: 24,
  },
  box_container: {
    borderWidth: 1,
    borderStyle: "dashed",
    borderRadius: 16,
    borderColor: COLORS.progressBar,
    padding: 24,
    marginTop: 32,
    backgroundColor: COLORS.lightBlue4,
  },
  parentContainer: {
    // marginBottom: 24,
  },
  parentAvatarContainer: {
    height: 104,
    width: 104,
    backgroundColor: COLORS.transparent,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 12,
  },
  parentAvatar: {
    height: 104,
    width: 104,
    borderRadius: 199,
  },
  circle: {
    height: 104,
    width: 104,
    borderRadius: 999,

    alignSelf: "center",
    marginTop: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarPlaceholder: {
    height: 24,
    width: 24,
  },
  familyNameLabel: {
    fontFamily: typography.fontFamilySecondary.medium,
    fontSize: 16,
    color: COLORS.modalTextDesc,
    marginBottom: 4,
  },
  familyNameText: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    color: COLORS.text2,
  },
  h_line: {
    width: "100%",
    height: 1,
    alignSelf: "center",
    marginTop: 24,
    marginBottom: 24,
    backgroundColor: COLORS.h_line,
  },
  childContainer: {},
  childAvatarContainer: {
    height: 88,
    width: 88,
    borderRadius: 999,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  childAvatar: {
    height: 84,
    width: 84,
    borderRadius: 99,
  },
  childInfoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 16,
  },
  childName: {
    fontFamily: typography.fontFamily.bold,
    fontSize: 16,
    color: COLORS.text2,
  },
  childAge: {
    fontFamily: typography.fontFamilySecondary.regular,
    fontSize: 16,
    color: COLORS.text2,
  },
  bottomButtonsContainer: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    gap: 12,
    width: "100%",
    alignSelf: "center",
  },
  active_button: {
    justifyContent: "center",
    backgroundColor: "rgba(56, 171, 254, 1)",
    borderRadius: 8,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
  },
  active_button_outline: {
    justifyContent: "center",
    borderRadius: 8,
    borderColor: COLORS.progressBar,
    borderWidth: 1,
    height: 56,
    paddingVertical: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#ffffff",
    fontWeight: "600",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
  buttonText2: {
    color: COLORS.progressBar,
    fontWeight: "600",
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.semibold,
  },
});
