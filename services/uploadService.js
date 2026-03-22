import React, { useState } from "react";
import http from "./httpService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import config from "../config.json";
import { showMessage, hideMessage } from "react-native-flash-message";
import { em, hm, W, H, RW, RH, PR } from "../constants/uivar";
import RNFS from "react-native-fs";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { zip, unzip, unzipAssets, subscribe } from "react-native-zip-archive";
import coreService from "./coreService";
import common from "./common";
import { PermissionsAndroid, Platform } from "react-native";

const uploadBundle = async (item, bookPageList, token) => {
  // VALIDATE whether all pages with text are recorded
  console.log("UploadBundle- ", item?.BookName);
  try {
    // Validate required fields before proceeding
    if (!item || !item.BookName || !item.REQUESTEE || !item.REQUESTOR) {
      console.error("Invalid item - missing required properties:", {
        BookName: item?.BookName,
        REQUESTEE: item?.REQUESTEE,
        REQUESTOR: item?.REQUESTOR,
      });
      return {
        success: false,
        missingPages: [],
        error:
          "Invalid recording data - missing BookName, REQUESTEE, or REQUESTOR",
      };
    }

    var missingPages = await validateBundle(item, bookPageList);

    // Handle case where validateBundle returns undefined (e.g., due to an error)
    if (missingPages === undefined || missingPages === null) {
      console.error(
        "validateBundle returned undefined/null - likely an internal error"
      );
      return {
        success: false,
        missingPages: [],
        error: "Failed to validate recording bundle. Please try again.",
      };
    }

    if (missingPages === "") {
      //NO FILES ARE MISSING FROM RECORDING

      await zipBundle(item);
      // console.log("zip complete");
      await saveFileOnServer(item, token);
      // console.log("upload complete");
      await RNFS.unlink(
        RNBackgroundDownloader.directories.documents +
          "/Recordings/" +
          item.BookName +
          "-" +
          item.REQUESTEE.trim() +
          "-" +
          item.REQUESTOR.trim() +
          ".zip"
      );
      // await coreService.updateTokenStatusToExhausted(
      //   token,
      //   item.RequestId
      // );
      common.showAlertMsg(
        "SUCCESS: (" + item.REQUESTOR + ")",
        "UPLOAD SUCCESSFUL ",
        "success",
        3000
      );
      return { success: true, missingPages: [] };
    } else {
      // Return missing pages information instead of showing message
      const missingPagesList = missingPages
        .split(", ")
        .filter((page) => page.trim() !== "");
      return { success: false, missingPages: missingPagesList };
    }
  } catch (error) {
    console.log("ERROR in uploadBundle:", error);
    common.callWriteLog(error, "uploadBundle error");
    return { success: false, missingPages: [], error: error.message };
  }
};

const zipBundle = async (item) => {
  console.log("INSIDE ZIP BUNDLE");

  // Validate required properties
  if (!item || !item.BookName || !item.REQUESTEE || !item.REQUESTOR) {
    console.error("zipBundle: Invalid item - missing required properties");
    throw new Error("Invalid item - missing BookName, REQUESTEE, or REQUESTOR");
  }

  var recPath =
    RNBackgroundDownloader.directories.documents +
    "/Recordings/" +
    item.BookName +
    "/" +
    item.REQUESTEE.trim() +
    "/" +
    item.REQUESTOR.trim() +
    "/";
  await zip(
    recPath,
    RNBackgroundDownloader.directories.documents +
      "/Recordings/" +
      item.BookName +
      "-" +
      item.REQUESTEE.trim() +
      "-" +
      item.REQUESTOR.trim() +
      ".zip"
  )
    .then((path) => {
      console.log(path);
    })
    .catch((error) => {
      console.log("Error in Zip Bundle:  ", error);
      const log = common.callWriteLog(error, "BookContent");
      throw error; // Re-throw to propagate the error
    });
};

const validateBundle = async (item, bookPageList) => {
  try {
    console.log("INSIDE validateBundle-  ");
    // console.log(RNBackgroundDownloader.directories.documents);

    // Validate required properties before proceeding
    if (!item || !item.BookName || !item.REQUESTEE || !item.REQUESTOR) {
      console.error(
        "validateBundle: Invalid item - missing required properties:",
        {
          BookName: item?.BookName,
          REQUESTEE: item?.REQUESTEE,
          REQUESTOR: item?.REQUESTOR,
        }
      );
      throw new Error(
        "Invalid item - missing BookName, REQUESTEE, or REQUESTOR"
      );
    }

    var missingPages = "";
    var fromName = item.TYPE == "INCOMING" ? item.REQUESTOR : item.REQUESTEE;
    var retVal = 0;
    var recPath =
      RNBackgroundDownloader.directories.documents +
      "/Recordings/" +
      item.BookName +
      "/" +
      item.REQUESTEE.trim() +
      "/" +
      item.REQUESTOR.trim() +
      "/";
    console.log("recPath-------  ", recPath);

    var recPages = bookPageList.filter(
      (obj) => obj.BookText != null && obj.BookText.length > 0
    );
    console.log("recPages-------  ", recPages);
    //FOR LOOP HERE
    for (var i = 0; i < recPages.length; i++) {
      var result = await checkFileExists(
        recPath,
        recPages[i].PageName,
        "m4a"
        //Platform.select({ ios: "m4a", android: "mp3" })
      );
      missingPages += result ? result + ", " : "";
    }

    console.log("MISSING RECORDING (" + item.REQUESTOR + "):", missingPages);
    return missingPages;
  } catch (error) {
    console.log("ERROR IN validateBundle-- ", error);
    await common.callWriteLog(error, "Reading Corner");
    // Re-throw the error so uploadBundle can catch it and handle it properly
    throw error;
  }
};

const saveFileOnServer = async (item, token) => {
  console.log(item, "item---------");
  console.log("Inside saveFileOnServer");

  // Validate required properties
  if (!item || !item.BookName || !item.REQUESTEE || !item.REQUESTOR) {
    console.error(
      "saveFileOnServer: Invalid item - missing required properties"
    );
    throw new Error("Invalid item - missing BookName, REQUESTEE, or REQUESTOR");
  }

  var appDocPath =
    Platform.select({
      ios: "",
      android: "file://",
    }) +
    RNBackgroundDownloader.directories.documents +
    "/";
  var appRecPath = appDocPath + "Recordings/";
  var fileFullPath =
    appRecPath +
    item.BookName +
    "-" +
    item.REQUESTEE.trim() +
    "-" +
    item.REQUESTOR.trim() +
    ".zip";
  var form = new FormData();
  if (await RNFS.exists(fileFullPath)) {
    if (Platform.OS === "android") {
      const grants = await PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      ]);
    }
    await RNFS.readFile(fileFullPath, "base64").then(async (file) => {
      form.append("file", file);
      const resp = await coreService.SaveRecordingsToS3(
        form,
        item.BookName +
          "-" +
          item.REQUESTEE.trim() +
          "-" +
          item.REQUESTOR.trim() +
          ".zip",
        "Recordings"
      );
      if (resp.status === 200) {
        await updateRequestStatus(item.RequestId, "7", "Completed", token);
        await coreService.updateTokenStatusToExhausted(token, item.RequestId);
        await common.showAlertMsg(
          "SUCCESS: (" + item.REQUESTOR + ")",
          "UPLOAD SUCCESSFUL ",
          "success",
          3000
        );
      }
    });
  } else {
    console.log("file doesnt exists");
  }
};

var updateRequestStatus = async (
  requestID,
  reqStatus,
  reqStatusText,
  token
) => {
  try {
    console.log(
      "INSIDE UPDATE STATUS  -- ",
      requestID,
      reqStatus,
      reqStatusText
    );

    if (requestID) {
      var apiResponse = await coreService.updateRequestStatus(
        token,
        requestID,
        reqStatus,
        reqStatusText
      );
      if (apiResponse.data.isSuccess === true) {
        // showAlertMsg("Success", "Request Cancelled", "info", 3000);
        //  getAllReadRequest( token, userData);
        //  getAllWishlist();
      }
    }
  } catch (error) {
    console.log("ERROR IN updateRequest:" + error);
    const log = await common.callWriteLog(
      error,
      "BookContent: updateRequestStatus()"
    );
    if (!(error.response.status == 200)) {
      common.showAlertMsg("ERROR", error.response.data.error, "warning", 3000);
    }
  }
};

const checkFileExists = async (filePath, fileName, extension) => {
  var retVal;
  await RNFS.exists(filePath + fileName + "." + extension).then((res) => {
    //  console.log("CHECKING -", filePath + fileName + "." + extension +" RESULT => EXISTS - "+ res );
    retVal = res ? "" : fileName;
  });
  return retVal;
};

/**
 * Copies recording bundle from source child to target children
 */
const copyBundle = async (sourceItem, targetChildren, bookPageList) => {
  try {
    console.log("Starting copyBundle for:", sourceItem.BookName);

    // Validate inputs
    if (
      !sourceItem ||
      !sourceItem.BookName ||
      !sourceItem.REQUESTEE ||
      !sourceItem.REQUESTOR
    ) {
      throw new Error("Invalid source item provided");
    }

    if (!targetChildren || targetChildren.length === 0) {
      throw new Error("No target children provided");
    }

    // Build source path - use platform-specific paths
    const basePath = Platform.select({
      ios: RNFS.DocumentDirectoryPath + config.iOSRecPath,
      android:
        RNBackgroundDownloader.directories.documents + config.androidRecPath,
    });
    const sourcePath = `${basePath}${
      sourceItem.BookName
    }/${sourceItem.REQUESTEE.trim()}/${sourceItem.REQUESTOR.trim()}/`;

    console.log("Source path:", sourcePath);

    // Check if source directory exists
    const sourceExists = await RNFS.exists(sourcePath);
    if (!sourceExists) {
      throw new Error(`Source directory does not exist: ${sourcePath}`);
    }

    // Get all files in the source directory
    const sourceFiles = await RNFS.readDir(sourcePath);
    const filesToCopy = sourceFiles.filter((file) => file.isFile());

    console.log(`Found ${filesToCopy.length} files to copy`);

    const results = {
      successful: [],
      failed: [],
      total: targetChildren.length,
    };

    // Process each target child
    for (const child of targetChildren) {
      try {
        console.log(
          `Copying to child: ${child.FullName || child.NickName} (${
            child.MemberUserID
          })`
        );

        // Build target path for this child
        const childName = child.FullName;
        if (!childName) {
          throw new Error(
            `Child name is missing for child: ${JSON.stringify(child)}`
          );
        }
        const targetPath = `${basePath}${
          sourceItem.BookName
        }/${sourceItem.REQUESTEE.trim()}/${childName}/`;

        console.log("Target path:", targetPath);

        // Create target directory if it doesn't exist
        const targetExists = await RNFS.exists(targetPath);
        if (!targetExists) {
          await RNFS.mkdir(targetPath);
          console.log(`Created directory: ${targetPath}`);
        }

        // Copy all files from source to target
        let copiedFiles = 0;
        let failedFiles = 0;

        for (const file of filesToCopy) {
          const sourceFile = file.path;
          const targetFile = `${targetPath}${file.name}`;

          try {
            // Check if target file already exists and delete it to avoid "already exists" error
            const targetFileExists = await RNFS.exists(targetFile);
            if (targetFileExists) {
              console.log(`Target file exists, deleting: ${file.name}`);
              await RNFS.unlink(targetFile);
              console.log(`Deleted existing file: ${file.name}`);
            }

            // Copy file
            await RNFS.copyFile(sourceFile, targetFile);
            copiedFiles++;
            console.log(`Copied: ${file.name}`);
          } catch (fileError) {
            console.error(`Failed to copy ${file.name}:`, fileError);
            failedFiles++;
          }
        }

        // Record result for this child
        if (failedFiles === 0) {
          results.successful.push({
            child: child,
            copiedFiles: copiedFiles,
            message: `Successfully copied ${copiedFiles} files`,
          });
        } else {
          results.failed.push({
            child: child,
            copiedFiles: copiedFiles,
            failedFiles: failedFiles,
            message: `Partially copied: ${copiedFiles} success, ${failedFiles} failed`,
          });
        }
      } catch (childError) {
        console.error(
          `Failed to copy to child ${child.MemberUserID}:`,
          childError
        );
        results.failed.push({
          child: child,
          error: childError.message,
          message: `Failed to copy: ${childError.message}`,
        });
      }
    }

    // Log summary
    console.log("CopyBundle completed:", {
      total: results.total,
      successful: results.successful.length,
      failed: results.failed.length,
    });

    return results;
  } catch (error) {
    console.error("Error in copyBundle:", error);
    throw error;
  }
};

/**
 * Copies recording bundle to multiple children in parallel
 */
const copyBundleParallel = async (sourceItem, targetChildren, bookPageList) => {
  try {
    console.log("Starting parallel copyBundle for:", sourceItem.BookName);

    // Validate inputs
    if (
      !sourceItem ||
      !sourceItem.BookName ||
      !sourceItem.REQUESTEE ||
      !sourceItem.REQUESTOR
    ) {
      throw new Error("Invalid source item provided");
    }

    if (!targetChildren || targetChildren.length === 0) {
      throw new Error("No target children provided");
    }

    // Build source path - use platform-specific paths
    const basePath = Platform.select({
      ios: RNFS.DocumentDirectoryPath + config.iOSRecPath,
      android:
        RNBackgroundDownloader.directories.documents + config.androidRecPath,
    });
    const sourcePath = `${basePath}${
      sourceItem.BookName
    }/${sourceItem.REQUESTEE.trim()}/${sourceItem.REQUESTOR.trim()}/`;

    console.log("Source path:", sourcePath);

    // Check if source directory exists
    const sourceExists = await RNFS.exists(sourcePath);
    if (!sourceExists) {
      throw new Error(`Source directory does not exist: ${sourcePath}`);
    }

    // Get all files in the source directory
    const sourceFiles = await RNFS.readDir(sourcePath);
    const filesToCopy = sourceFiles.filter((file) => file.isFile());

    console.log(`Found ${filesToCopy.length} files to copy`);
    console.log(
      "Source files:",
      filesToCopy.map((f) => f.name)
    );

    // Create copy promises for each child
    const copyPromises = targetChildren.map(async (child) => {
      try {
        console.log(
          `Copying to child: ${child.FullName || child.NickName} (${
            child.MemberUserID
          })`
        );
        console.log("Child data:", JSON.stringify(child, null, 2));

        // Build target path for this child
        const childName = child.FullName;
        if (!childName) {
          throw new Error(
            `Child name is missing for child: ${JSON.stringify(child)}`
          );
        }
        const targetPath = `${basePath}${
          sourceItem.BookName
        }/${sourceItem.REQUESTEE.trim()}/${childName}/`;

        console.log("Target path:", targetPath);

        // Create target directory if it doesn't exist
        const targetExists = await RNFS.exists(targetPath);
        console.log("Target directory exists:", targetExists);
        if (!targetExists) {
          await RNFS.mkdir(targetPath);
          console.log("Created target directory:", targetPath);
        }

        // Copy all files for this child
        const copyFilePromises = filesToCopy.map(async (file) => {
          const sourceFile = file.path;
          const targetFile = `${targetPath}${file.name}`;

          try {
            console.log(`Attempting to copy: ${sourceFile} -> ${targetFile}`);

            // Check if target file already exists and delete it to avoid "already exists" error
            const targetFileExists = await RNFS.exists(targetFile);
            if (targetFileExists) {
              console.log(`Target file exists, deleting: ${file.name}`);
              await RNFS.unlink(targetFile);
              console.log(`Deleted existing file: ${file.name}`);
            }

            // Now copy the file
            await RNFS.copyFile(sourceFile, targetFile);
            console.log(`Successfully copied: ${file.name}`);
            return { success: true, fileName: file.name };
          } catch (fileError) {
            console.error(`Failed to copy ${file.name}:`, fileError);
            return {
              success: false,
              fileName: file.name,
              error: fileError.message,
            };
          }
        });

        const fileResults = await Promise.all(copyFilePromises);
        const successful = fileResults.filter((r) => r.success).length;
        const failed = fileResults.filter((r) => !r.success).length;

        return {
          child: child,
          successful: successful,
          failed: failed,
          total: fileResults.length,
          details: fileResults,
        };
      } catch (childError) {
        console.error(
          `Failed to copy to child ${child.MemberUserID}:`,
          childError
        );
        return {
          child: child,
          successful: 0,
          failed: filesToCopy.length,
          total: filesToCopy.length,
          error: childError.message,
        };
      }
    });

    // Execute all copy operations in parallel
    const results = await Promise.all(copyPromises);

    // Summarize results
    const summary = {
      total: results.length,
      successful: results.filter((r) => r.failed === 0).length,
      failed: results.filter((r) => r.failed > 0).length,
      details: results,
    };

    console.log("Parallel copyBundle completed:", summary);
    return summary;
  } catch (error) {
    console.error("Error in copyBundleParallel:", error);
    throw error;
  }
};

module.exports = {
  uploadBundle: uploadBundle,
  copyBundle: copyBundle,
  copyBundleParallel: copyBundleParallel,
};
