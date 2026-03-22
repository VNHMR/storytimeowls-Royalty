import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  FlatList,
  Image,
  Dimensions,
  useWindowDimensions,
  ActivityIndicator,
  Platform,
} from "react-native";
import { COLORS } from "../../../constants";
import { typography } from "../../../constants/theme/theme";
import coreService from "../../../services/coreService";
import common from "../../../services/common";
import config from "../../../config.json";
import { useNavigation } from "@react-navigation/native";
import Orientation from "react-native-orientation-locker";

const SelectChildModal = ({
  visible,
  onClose,
  onSelectChild,
  excludeChildId,
  childsView,
}) => {
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isNavigating, setIsNavigating] = useState(false);
  const navigation = useNavigation();
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  const [familyDetails, setFamilyDetails] = useState(null);

  const userImagePath = config.rapidServerPath + config.UserImagePath;

  // Dynamic styles based on orientation
  const dynamicStyles = {
    modalContainer: {
      backgroundColor: COLORS.white,
      borderRadius: 8,
      width: isLandscape ? "80%" : "90%",
      height: isLandscape ? 360 : 440,
      maxWidth: isLandscape ? "80%" : "90%",
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "center",
      alignItems: "center",
      paddingTop: isLandscape ? 12 : 16,
      paddingLeft: isLandscape ? 12 : 16,
      paddingRight: isLandscape ? 12 : 16,
      paddingBottom: isLandscape ? 12 : 16,
      position: "relative",
    },
    modalTitle: {
      fontSize: isLandscape ? 24 : 24,
      fontFamily: typography.fontFamily.bold,
      color: COLORS.black,
    },
    modalContent: {
      flex: 1,
      padding: isLandscape ? 16 : 20,
    },
    childItem: {
      width: "48%",
      marginVertical: 10,
      alignItems: "center",
      borderWidth: 2,
      borderColor: COLORS.progressBar,
      backgroundColor: COLORS.lightBlue4,
      borderStyle: "dashed",
      borderRadius: 15,
      padding: 15,
    },
    childrenList: {
      paddingHorizontal: isLandscape ? 8 : 10,
      paddingBottom: isLandscape ? 16 : 20,
    },
  };

  useEffect(() => {
    if (visible) {
      getFamilyDetails();
      fetchChildren();
    }
  }, [visible]);

  const getFamilyDetails = async () => {
    try {
      setLoading(true);
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");
      const res = await coreService.getFamily(
        userData.token,
        userDetails.FamilyID
      );
      console.log("FAMILY DETAILS---", res.data[0]);
      setFamilyDetails(res.data[0]);
    } catch (error) {
      console.error("Error fetching family details:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchChildren = async () => {
    try {
      setLoading(true);
      const userData = await common.getAsyncVal("LoggedUser");
      const userDetails = await common.getAsyncVal("LoggedUserData");

      if (!userData || !userDetails) {
        console.error("User data not found");
        return;
      }

      const fCMemberItem = await coreService.getFamilyConnections(
        userData.token,
        userDetails.UserID
      );

      if (fCMemberItem?.data) {
        const filteredChildList = fCMemberItem.data.filter(
          (child) => child.FamilyID === userDetails.FamilyID
        );

        // Filter out the excluded child if excludeChildId is provided
        const finalChildList = excludeChildId
          ? filteredChildList.filter(
              (child) => child.MemberUserID !== excludeChildId
            )
          : filteredChildList;

        console.log("🚀 ~ fetchChildren ~ finalChildList:", finalChildList);
        setChildren(finalChildList);
      }
    } catch (error) {
      console.error("Error fetching children:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleChildSelection = async (item) => {
    if (isNavigating) return; // Prevent multiple taps

    setIsNavigating(true);

    try {
      // Call the onSelectChild callback if provided
      if (onSelectChild) {
        onSelectChild(item);
      }

      // On iOS, close modal BEFORE navigation to prevent overlay blocking touches
      // On Android, we can close after navigation
      if (Platform.OS === "ios") {
        onClose();
        // Small delay to ensure modal fully closes before navigation
        await new Promise((resolve) => setTimeout(resolve, 150));
      } else {
        onClose();
      }

      // Pre-lock orientation before navigation for smoother transition
      Orientation.lockToLandscape();

      // Small delay to allow orientation to start changing (only if not iOS)
      if (Platform.OS !== "ios") {
        await new Promise((resolve) => setTimeout(resolve, 100));
      }

      // Navigate to ChildsView with child details
      navigation.navigate("ChildsView", { childDetails: item });

      // Close the modal
      // onClose();
    } catch (error) {
      console.error("Error during child selection:", error);
      // Ensure modal closes even on error
      // if (Platform.OS === "android") {
      onClose();
      // }
    } finally {
      setIsNavigating(false);
      onClose();
    }
  };

  const renderChildItem = ({ item }) => (
    <TouchableOpacity
      style={[
        styles.childItem,
        dynamicStyles.childItem,
        isNavigating && styles.disabledItem,
      ]}
      onPress={() => handleChildSelection(item)}
      disabled={isNavigating}
    >
      <View style={styles.childImageContainer}>
        {item.AvatarID ? (
          <Image
            source={{ uri: userImagePath + item.AvatarID.trim() }}
            style={styles.childImage}
            resizeMode="cover"
          />
        ) : (
          <View style={styles.defaultChildImage}>
            <Text style={styles.defaultChildInitial}>
              {item.FullName && item.FullName.charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>
      <Text style={styles.childName} numberOfLines={2}>
        {item.NickName ? item.NickName : item.FullName.split(" ")[0]}
      </Text>
    </TouchableOpacity>
  );

  const renderEmptyState = () => (
    <View style={styles.emptyState}>
      {childsView === false &&
      familyDetails !== null &&
      familyDetails?.PIN?.length <= 0 ? (
        <>
          <Text style={styles.emptyStateText}>No family pin found</Text>
          <Text style={styles.emptyStateSubtext}>Please set a PIN</Text>
          <TouchableOpacity
            style={styles.addChildButton}
            onPress={() => {
              navigation.navigate("EditFamilyProfile", 
                {
                  familyDetails, 
                  AvatarID: familyDetails.FamilyAvatarID, 
                  //FamilyReaders: readerItem,                      // Not in use
                  flag : "EDIT"});
              onClose(); // Close the modal after navigation
            }}
          >
            <Text style={styles.addChildButtonText}>Set Pin</Text>
          </TouchableOpacity>
        </>
      ) : (
        childsView === false &&
        children?.length === 0 && (
          <>
            <Text style={styles.emptyStateText}>No children found</Text>
            <Text style={styles.emptyStateSubtext}>
              Add children to your family to get started
            </Text>
            <TouchableOpacity
              style={styles.addChildButton}
              onPress={() => {
                const params = { mode: "ADD" };
                navigation.navigate("AddEditChildProfile", params);
                onClose(); // Close the modal after navigation
              }}
            >
              <Text style={styles.addChildButtonText}>Add Child</Text>
            </TouchableOpacity>
          </>
        )
      )}
    </View>
  );

  if (!visible) {
    return null;
  }

  return (
    <View style={styles.modalOverlay} pointerEvents="box-none">
      <View
        style={[styles.modalContainer, dynamicStyles.modalContainer]}
        pointerEvents="auto"
      >
        {/* Header */}
        <View style={[styles.modalHeader, dynamicStyles.modalHeader]}>
          <Text style={[styles.modalTitle, dynamicStyles.modalTitle]}>
            {excludeChildId ? "Switch Profile" : "Select Child"}
          </Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeIcon}>✕</Text>
          </TouchableOpacity>
        </View>

        {/* Content */}
        <View style={[styles.modalContent, dynamicStyles.modalContent]}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.progressBar} />
              <Text style={styles.loadingText}>Loading children...</Text>
            </View>
          ) : isNavigating ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="large" color={COLORS.progressBar} />
              <Text style={styles.loadingText}>Switching to child view...</Text>
            </View>
          ) : children.length > 0 ? (
            <FlatList
              data={children}
              renderItem={renderChildItem}
              keyExtractor={(item) =>
                item.UserID?.toString() || Math.random().toString()
              }
              numColumns={2}
              columnWrapperStyle={styles.childRow}
              showsVerticalScrollIndicator={false}
              contentContainerStyle={[
                styles.childrenList,
                dynamicStyles.childrenList,
              ]}
              nestedScrollEnabled={true}
            />
          ) : (
            renderEmptyState()
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: 20,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    position: "relative",
  },
  modalTitle: {
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
  },
  closeButton: {
    position: "absolute",
    right: 16,
    width: 16,
    height: 16,
    borderRadius: 99,
    backgroundColor: "#F5F5F5",
    justifyContent: "center",
    alignItems: "center",
  },
  closeIcon: {
    fontSize: 12,
    color: "#666",
    fontWeight: "bold",
  },
  modalContent: {
    flex: 1,
  },
  contentText: {
    fontSize: 16,
    fontFamily: typography.fontFamily.regular,
    color: "#666",
  },
  childItem: {
    alignItems: "center",
    borderWidth: 2,
    borderColor: COLORS.progressBar,
    backgroundColor: COLORS.lightBlue4,
    borderStyle: "dashed",
    borderRadius: 15,
    padding: 15,
  },
  childImageContainer: {
    width: 56,
    height: 56,
    borderRadius: 99,
    overflow: "hidden",
    marginBottom: 10,
    backgroundColor: "#F0F0F0",
    justifyContent: "center",
    alignItems: "center",
  },
  childImage: {
    width: "100%",
    height: "100%",
  },
  defaultChildImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: COLORS.lightGray2,
    justifyContent: "center",
    alignItems: "center",
  },
  defaultChildInitial: {
    fontSize: 30,
    color: COLORS.lightGray,
    fontFamily: typography.fontFamily.bold,
  },
  childName: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.bold,
    color: COLORS.black,
    textAlign: "center",
    width: "100%",
    lineHeight: 18,
  },
  childRow: {
    justifyContent: "space-between",
    marginBottom: 10,
    gap: 10,
  },
  childrenList: {},
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    fontSize: 18,
    fontFamily: typography.fontFamily.medium,
    color: COLORS.black,
  },
  emptyState: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyStateText: {
    fontSize: 20,
    fontFamily: typography.fontFamily.bold,
    color: COLORS.black,
    marginBottom: 10,
  },
  emptyStateSubtext: {
    fontSize: 16,
    fontFamily: typography.fontFamily.regular,
    color: "#666",
    textAlign: "center",
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  addChildButton: {
    backgroundColor: COLORS.progressBar,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    marginTop: 10,
    width: "50%",
  },
  addChildButtonText: {
    fontSize: 16,
    fontFamily: typography.fontFamilySecondary.medium,
    color: COLORS.white,
    textAlign: "center",
  },
  disabledItem: {
    opacity: 0.6,
  },
});

export default SelectChildModal;
