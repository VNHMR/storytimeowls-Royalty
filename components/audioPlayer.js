import * as NitroSound from "react-native-nitro-sound";

const {
  AVEncoderAudioQualityIOSType,
  AVEncodingOption,
  AudioEncoderAndroidType,
  AudioSet,
  AudioSourceAndroidType,
  PlayBackType,
  RecordBackType,
} = NitroSound;

// Use the default export directly as the player instance
const AudioRecorderPlayer = NitroSound.default;

import {
  Dimensions,
  PermissionsAndroid,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  View,
  Alert,
  Linking,
  InteractionManager,
  AppState,
} from "react-native";
import React, { Component } from "react";
import RNBackgroundDownloader from "@kesha-antonov/react-native-background-downloader";
import { em, hm, W, H, icons, COLORS, SIZES } from "../constants";
import { componentSizes } from "../constants/theme/theme";
import { isTablet } from "../utils/responsive";
import Button from "./button";
import RNFS from "react-native-fs";
import config from "../config.json";
import common from "../services/common";
import {
  check,
  request,
  PERMISSIONS,
  RESULTS,
  checkMultiple,
  requestMultiple,
} from "react-native-permissions";
const screenWidth = Dimensions.get("screen").width;
const OsVer = Platform.constants["Release"];
var timer = null;

const { width: visibleWidth, height: visibleHeight } = Dimensions.get("window");

// const aspectRatio = visibleHeight / visibleWidth;
// const isTablet = aspectRatio < 1.6; // || (visibleWidth >= 768 && visibleHeight >= 1024); // Adjusted threshold for tablets
class AudioPlayer extends Component {
  constructor(props) {
    super(props);
    this.interaction = null;
    this.audioRecorderPlayer = undefined;
    this.refPlayer = React.createRef();
    this.state = {
      isAutoPlay: props.isAutoPlay,
      isLoggingIn: false,
      recordSecs: 0,
      recordTime: "00:00:00",
      currentPositionSec: 0,
      currentDurationSec: 0,
      playTime: "00:00:00",
      duration: "00:00:00",
      isRecording: props.isRecording,
      isRecorded: false,
      isPlaying: props.isPlaying,
      playImage: icons.pause,
      pauseImage: icons.play,
      recordImage: icons.mic1,
      playPauseImage: icons.play,
      fileName: `${props.fileName}.m4a`,
      musicImage: icons.music_icon,
      resetPlayer: props.resetPlayer,
      isPlayerPaused: false,
      bookName: props.bookName,
      recRequestor: props.recordToName,
      recRequestee: props.recordFromName,
      previousPosition: 0,
      prevlog: "",
      relFilePath: Platform.select({
        ios:
          config.iOSRelRecPath +
          props.bookName +
          "/" +
          props.recordFromName +
          "/" +
          props.recordToName +
          "/" +
          `${props.fileName}.m4a`,
        android:
          RNBackgroundDownloader.directories.documents +
          config.androidRecPath +
          props.bookName +
          "/" +
          props.recordFromName +
          "/" +
          props.recordToName +
          "/" +
          `${props.fileName}.m4a`,
      }),
      dirPath: Platform.select({
        ios:
          RNFS.DocumentDirectoryPath +
          config.iOSRecPath +
          props.bookName +
          "/" +
          props.recordFromName +
          "/" +
          props.recordToName +
          "/",
        android:
          "file://" +
          RNBackgroundDownloader.directories.documents +
          config.androidRecPath +
          props.bookName +
          "/" +
          props.recordFromName +
          "/" +
          props.recordToName +
          "/",
      }),
      fullFilePath: Platform.select({
        ios:
          RNFS.DocumentDirectoryPath +
          config.iOSRecPath +
          props.bookName +
          "/" +
          props.recordFromName +
          "/" +
          props.recordToName +
          "/" +
          `${props.fileName}.m4a`,
        android:
          "file://" +
          RNBackgroundDownloader.directories.documents +
          config.androidRecPath +
          props.bookName +
          "/" +
          props.recordFromName +
          "/" +
          props.recordToName +
          "/" +
          `${props.fileName}.m4a`,
      }),
    };
    this.audioRecorderPlayer = AudioRecorderPlayer; // ✅ use existing instance
    //this.audioRecorderPlayer = new AudioRecorderPlayer();
    this.audioRecorderPlayer.setSubscriptionDuration(0.1);

    // Initialize directory and check for recordings asynchronously
    this.ensureDirectoryAndCheckRecorded();
  }

  // Ensure directory exists before checking for recordings
  ensureDirectoryAndCheckRecorded = async () => {
    try {
      // For Android, RNFS functions may need path without "file://" prefix for directory operations
      let dirPathToCheck = this.state.dirPath;
      if (Platform.OS === "android" && dirPathToCheck.startsWith("file://")) {
        dirPathToCheck = dirPathToCheck.replace("file://", "");
      }

      // Check if directory exists
      const dirExists = await RNFS.exists(dirPathToCheck);

      if (!dirExists) {
        try {
          // Create directory (RNFS.mkdir should handle nested paths)
          await RNFS.mkdir(dirPathToCheck);
          console.log("Directory created: ", dirPathToCheck);

          // Small delay to ensure directory is fully created
          await new Promise((resolve) => setTimeout(resolve, 100));
        } catch (mkdirError) {
          // If mkdir fails, check if directory was created by another process
          const stillNotExists = await RNFS.exists(dirPathToCheck);
          if (stillNotExists === false) {
            console.error("Failed to create directory:", mkdirError);
            throw mkdirError;
          }
          // Directory exists now (race condition with another process), continue
          console.log(
            "Directory exists after mkdir error (race condition):",
            dirPathToCheck
          );
        }
      }

      // Now that directory is confirmed to exist, check for recordings
      // Add a small delay to ensure file system is ready
      await new Promise((resolve) => setTimeout(resolve, 50));
      await this.checkRecorded();
    } catch (err) {
      console.error("Error ensuring directory exists:", err);
      // Still try to check for recordings even if directory creation fails
      // (might be a permission issue, but file could still exist)
      try {
        await this.checkRecorded();
      } catch (checkError) {
        console.error("Error checking for recordings:", checkError);
      }
    }
  };

  componentDidMount() {
    // Re-check for recordings after mount in case they were created between constructor and mount
    this.ensureDirectoryAndCheckRecorded().then(() => {
      this.interaction = InteractionManager.runAfterInteractions(() => {
        if (this.state.isAutoPlay) {
          this.playRecording();
        }
      });
    });

    // Listen for app state changes (home button press / app going to background)
    this.appStateSubscription = AppState.addEventListener(
      "change",
      this.handleAppStateChange
    );
  }

  handleAppStateChange = (nextAppState) => {
    // When app goes to background or becomes inactive (home button pressed)
    if (nextAppState === "background" || nextAppState === "inactive") {
      console.log("🏠 AudioPlayer: App went to background - stopping audio");

      // Stop playback if playing and update UI state
      if (this.state.isPlaying) {
        this.onStopPlayOnBackground();
      }

      // Stop recording if recording and update UI state
      // if (this.state.isRecording) {
      //   this.onStopRecordOnBackground();
      // }
    }
  };

  // Safe method to stop playback when app goes to background
  // Updates icon state immediately before stopping the player
  onStopPlayOnBackground = async () => {
    try {
      console.log(
        "🏠 onStopPlayOnBackground called, isPlaying:",
        this.state.isPlaying
      );

      // CRITICAL: Remove playback listener FIRST to prevent it from
      // resetting isPlaying back to true when it sees position updates
      this.audioRecorderPlayer.removePlayBackListener();

      // Update UI state to show play button
      this.setState({
        isPlaying: false,
        isPlayerPaused: true,
        currentPositionSec: 0,
        playTime: "00:00:00",
      });

      // Then safely stop the player - catch any errors silently
      await this.audioRecorderPlayer
        .stopPlayer()
        .then()
        .catch((err) => console.log("stopPlayer (background) error:", err));

      console.log("🏠 Audio playback stopped due to app going to background");
    } catch (err) {
      // Don't show error to user for background stop operations - just log
      console.log("onStopPlayOnBackground error:", err);
      // Still ensure UI state is updated to show play button
      this.setState({
        isPlaying: false,
        isPlayerPaused: false,
      });
    } finally {
      this.setState({
        isPlaying: false,
        isPlayerPaused: true,
        currentPositionSec: 0,
        playTime: "00:00:00",
      });
    }
  };

  componentDidUpdate(prevProps) {
    // Re-check for recordings if fileName or other path-related props changed
    const fileNameChanged = prevProps.fileName !== this.props.fileName;
    const bookNameChanged = prevProps.bookName !== this.props.bookName;
    const recordFromChanged =
      prevProps.recordFromName !== this.props.recordFromName;
    const recordToChanged = prevProps.recordToName !== this.props.recordToName;

    if (
      fileNameChanged ||
      bookNameChanged ||
      recordFromChanged ||
      recordToChanged
    ) {
      // Update state paths if props changed
      const newState = {
        fileName: `${this.props.fileName}.m4a`,
        bookName: this.props.bookName,
        recRequestor: this.props.recordToName,
        recRequestee: this.props.recordFromName,
        relFilePath: Platform.select({
          ios:
            config.iOSRelRecPath +
            this.props.bookName +
            "/" +
            this.props.recordFromName +
            "/" +
            this.props.recordToName +
            "/" +
            `${this.props.fileName}.m4a`,
          android:
            RNBackgroundDownloader.directories.documents +
            config.androidRecPath +
            this.props.bookName +
            "/" +
            this.props.recordFromName +
            "/" +
            this.props.recordToName +
            "/" +
            `${this.props.fileName}.m4a`,
        }),
        dirPath: Platform.select({
          ios:
            RNFS.DocumentDirectoryPath +
            config.iOSRecPath +
            this.props.bookName +
            "/" +
            this.props.recordFromName +
            "/" +
            this.props.recordToName +
            "/",
          android:
            "file://" +
            RNBackgroundDownloader.directories.documents +
            config.androidRecPath +
            this.props.bookName +
            "/" +
            this.props.recordFromName +
            "/" +
            this.props.recordToName +
            "/",
        }),
        fullFilePath: Platform.select({
          ios:
            RNFS.DocumentDirectoryPath +
            config.iOSRecPath +
            this.props.bookName +
            "/" +
            this.props.recordFromName +
            "/" +
            this.props.recordToName +
            "/" +
            `${this.props.fileName}.m4a`,
          android:
            "file://" +
            RNBackgroundDownloader.directories.documents +
            config.androidRecPath +
            this.props.bookName +
            "/" +
            this.props.recordFromName +
            "/" +
            this.props.recordToName +
            "/" +
            `${this.props.fileName}.m4a`,
        }),
        isRecorded: false, // Reset recording status when props change
      };

      this.setState(newState, () => {
        // Re-check for recordings after state update
        this.ensureDirectoryAndCheckRecorded();
      });
    }

    // Handle autoplay when isAutoPlay prop changes
    if (this.props.isAutoPlay && !prevProps.isAutoPlay) {
      this.interaction = InteractionManager.runAfterInteractions(() => {
        this.playRecording();
      });
    }
  }

  async componentWillUnmount() {
    try {
      // Remove AppState listener
      if (this.appStateSubscription) {
        this.appStateSubscription.remove();
      }

      // Clear any pending recording timer
      if (timer != null) {
        clearTimeout(timer);
        timer = null;
      }

      // Cleanup audio player/recorder
      // Note: We catch and silently ignore errors here because:
      // 1. React state may not match native MediaPlayer state due to race conditions
      // 2. IllegalStateException is expected if player is in error/uninitialized state
      // 3. These are benign during component teardown - the component is being destroyed anyway
      if (this.audioRecorderPlayer) {
        // Remove listeners first to prevent callbacks during cleanup
        this.audioRecorderPlayer.removePlayBackListener();
        this.audioRecorderPlayer.removeRecordBackListener();

        // Attempt to stop player - silently ignore errors
        await this.audioRecorderPlayer.stopPlayer().catch(() => {});

        // Attempt to stop recorder if recording was in progress - silently ignore errors
        if (this.state.isRecording) {
          await this.audioRecorderPlayer.stopRecorder().catch(() => {});
        }
      }

      // Cancel any pending interactions
      if (this.interaction) {
        this.interaction.cancel();
      }
    } catch (err) {
      console.log("Error during AudioPlayer cleanup:", err);
    }
  }

  showBlockedAlertWithSettings = (permissionHeaderText, message) => {
    return new Promise((resolve) => {
      Alert.alert(
        permissionHeaderText,
        message,
        [
          { text: "OK", onPress: () => resolve() },
          {
            text: "Settings",
            onPress: () => {
              Linking.openSettings();
              resolve();
            },
          },
        ],
        { cancelable: false }
      );
    });
  };

  showBlockedAlert = (permissionHeaderText, message) => {
    return new Promise((resolve) => {
      Alert.alert(
        permissionHeaderText,
        message,
        [{ text: "OK", onPress: () => resolve() }],
        { cancelable: false }
      );
    });
  };

  handlePermission = async (permission, permissionText) => {
    try {
      let status = await check(permission);
      console.log("Camera permission check", status);
      if (status === RESULTS.DENIED) {
        // Permission is denied but not blocked, request it
        status = await request(permission);
        console.log("Camera permission request", status);
      }

      switch (status) {
        case RESULTS.GRANTED:
          console.log(permissionText + " Permission granted");
          return true;

        case RESULTS.DENIED:
          // Permission denied, inform the user
          await this.showBlockedAlert(
            permissionText + " Permission Denied",
            "This app needs access to proceed. Please grant the permission."
          );
          return false;

        case RESULTS.BLOCKED:
          // Permission blocked, inform the user and open settings
          await this.showBlockedAlertWithSettings(
            permissionText + " Permission Blocked",
            "This app needs access to proceed. Please go to settings and grant the permission."
          );
          return false;

        case RESULTS.UNAVAILABLE:
          // Permission not available on this device
          await this.showBlockedAlert(
            permissionText + " Permission Unavailable",
            "This permission is not available on this device."
          );
          return false;

        case RESULTS.LIMITED:
          // Permission granted with limitations (iOS only)
          // Alert.alert(
          //   permissionText + ' Permission Limited',
          //   'Permission granted but with limitations. Please adjust your settings.',
          //   [{ text: 'OK' }]
          // );
          return true;

        default:
          console.log("Unknown permission status:", status);
          return false;
      }
    } catch (error) {
      await this.showBlockedAlert(
        permissionText + " Permission Error",
        "Error checking/requesting permission. Please adjust your device settings or try later."
      );
      console.error("Error checking/requesting permission:", error);
      return false;
    }
  };

  checkAndRequestMicrophonePermissions = async () => {
    const permission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.MICROPHONE
        : PERMISSIONS.ANDROID.RECORD_AUDIO;

    const hasPermission = await this.handlePermission(permission, "Microphone");

    if (hasPermission) {
      // Launch camera or proceed as needed
      console.log("Mic permission is granted");
      return true;
    } else {
      console.log("Mic permission is not granted or unavailable");
      return false;
    }
  };

  checkAndRequestPhotoLibraryPermissions = async () => {
    const permission =
      Platform.OS === "ios"
        ? PERMISSIONS.IOS.PHOTO_LIBRARY
        : PERMISSIONS.ANDROID.READ_EXTERNAL_STORAGE;

    const hasPermission = await this.handlePermission(
      permission,
      "Photo Library"
    );

    if (hasPermission) {
      // Launch camera or proceed as needed
      console.log("Photo Library permission is granted");
      return true;
    } else {
      console.log("Photo Library permission is not granted or unavailable");
      return false;
    }
  };

  playRecording = async () => {
    try {
      await this.checkRecorded();
      if (this.state.isRecorded && !this.state.isPlaying) {
        this.onStartPlay();
      }
    } catch (err) {
      common.showAlertMsg("ERROR", err, "warning", 3000);
      const log = await common.callWriteLog(
        err,
        "AudioPlayer-playRecording Failed"
      );
    }
  };
  onStartRecord = async () => {
    console.log("### Android Version →", OsVer);
    try {
      let grants;
      this.state.isRecorded = false;
      this.setState({ isRecording: true });
      console.log("Start recording…");

      if (Platform.OS === "android") {
        const androidVersion = Platform.Version;
        let permissionsToRequest = [
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        ];

        if (androidVersion >= 33) {
          // Android 13+
          permissionsToRequest.push(
            PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO
          );
        } else {
          // Android 12 and below
          permissionsToRequest.push(
            PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE
          );
        }

        const res = await PermissionsAndroid.requestMultiple(
          permissionsToRequest
        );
        console.log("PERMISSIONS →", res);

        const recordGranted =
          res["android.permission.RECORD_AUDIO"] ===
          PermissionsAndroid.RESULTS.GRANTED;
        const storageGranted =
          androidVersion >= 33
            ? res["android.permission.READ_MEDIA_AUDIO"] ===
              PermissionsAndroid.RESULTS.GRANTED
            : res["android.permission.READ_EXTERNAL_STORAGE"] ===
              PermissionsAndroid.RESULTS.GRANTED;

        if (!recordGranted || !storageGranted) {
          console.warn("All required permissions not granted");
          common.showAlertMsg(
            "Warning",
            "All required permissions are not granted. Modify App settings to grant required permissions.",
            "warning",
            5000
          );
          // Reset isRecording since we can't actually record
          this.setState({ isRecording: false });
          this.props.onPermissionGranted(false);
          return;
        }

        timer = setTimeout(() => {
          this.onStopRecord();
        }, 45000);
      } else {
        // iOS
        const hasMic = await this.checkAndRequestMicrophonePermissions();
        const hasStorage = await this.checkAndRequestPhotoLibraryPermissions();
        if (!hasMic || !hasStorage) {
          common.showAlertMsg(
            "Warning",
            "All required permissions are not granted. Modify App settings to grant required permissions.",
            "warning",
            5000
          );
          // Reset isRecording since we can't actually record
          this.setState({ isRecording: false });
          this.props.onPermissionGranted(false);
          return;
        }

        timer = setTimeout(() => this.onStopRecord(), 45000);
      }

      // ✅ FIXED audioSet
      const audioSet = {
        AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
        AudioSourceAndroid: AudioSourceAndroidType.MIC,
        AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
        AVNumberOfChannelsKeyIOS: 2,
        AVFormatIDKeyIOS: "aac", // <— use plain string or NitroSound.OutputFormatAndroidType.AAC
        //AVSampleRateKey:  44100,
        //AVLinearPCMBitDepthKey : 16
        AVSampleRateKeyIOS: 44100,
        // AVFormatIDKeyIOS: AVEncodingOption.aac,
        // AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
        AVNumberOfChannelsKeyIOS: 2,
        AVModeIOS: "measurement",
      };

      // ✅ FIX: Use absolute path for iOS, relative path for Android
      // iOS native modules require absolute paths, Android can handle relative paths
      const recordingPath = Platform.select({
        ios: this.state.fullFilePath, // ✅ Absolute path required for iOS
        android: this.state.relFilePath, // Relative path works for Android
      });

      // ✅ FIX: Ensure directory exists before starting recorder
      await this.ensureDirectoryAndCheckRecorded();

      //  console.log("CUSTOM PATH IS -", customPath);
      const uri = await this.audioRecorderPlayer
        .startRecorder(recordingPath, audioSet, true)
        .then()
        .catch((err) => {
          console.log(err);
        });
      console.log("FILE PATH IS -", this.state.fullFilePath);
      //console.log("DIR SET IS - ", this.state.soundDir);
      console.log("RECORDER STARTED at - ", uri);

      this.audioRecorderPlayer.addRecordBackListener((e) => {
        this.setState({
          recordSecs: e.currentPosition,
          recordTime: this.audioRecorderPlayer.mmssss(
            Math.floor(e.currentPosition)
          ),
        });
      });
    } catch (err) {
      common.showAlertMsg("ERROR", err.message || err, "warning", 3000);
      await common.callWriteLog(err, "Start Recording Button Failed");
    }
  };

  // onStartRecord = async () => {
  //   console.log("### Android Version-  ", OsVer);
  //   try {
  //     //  var prmsn =  await PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.RECORD_AUDIO);
  //     var grants;
  //     this.state.isRecorded = false;
  //     console.log("start recording...");
  //     this.setState({
  //       isRecording: true,
  //     });
  //     if (
  //       Platform.OS === "android" &&
  //       OsVer <= 12
  //       // && prmsn === false
  //     ) {
  //       //  await setUpAndroid();
  //       try {
  //         grants = await PermissionsAndroid.requestMultiple([
  //           PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  //           PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //           PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
  //         ]).then(async (res) => {
  //           console.log("PERMISSIONS-  ", res);
  //           if (
  //             res["android.permission.RECORD_AUDIO"] ===
  //               PermissionsAndroid.RESULTS.GRANTED &&
  //             res["android.permission.WRITE_EXTERNAL_STORAGE"] ===
  //               PermissionsAndroid.RESULTS.GRANTED &&
  //             res["android.permission.READ_EXTERNAL_STORAGE"] ===
  //               PermissionsAndroid.RESULTS.GRANTED
  //           ) {
  //             console.log("All permissions granted");
  //             timer = setTimeout(() => {
  //               this.onStopRecord();
  //             }, 45000);
  //           } else {
  //             console.log("All required permissions are not granted");
  //             common.showAlertMsg(
  //               "Warning",
  //               "All required permissions are not granted, so recording options may not be available. Modify App settings to grant required permissions.",
  //               "warning",
  //               5000
  //             );
  //             this.props.onPermissionGranted(false);
  //             return false;
  //           }
  //         });
  //         // console.log("#PERMISSIONS- ", grants);
  //         // timer = setTimeout(() => {
  //         //   this.onStopRecord();
  //         // }, 45000);
  //       } catch (err) {
  //         console.warn(err);
  //         const log = await common.callWriteLog(err, "onStartRecord");
  //         return;
  //       }
  //     } else if (
  //       Platform.OS === "android" &&
  //       OsVer >= 13 &&
  //       Platform.Version >= 33
  //       // && prmsn === false
  //     ) {
  //       //  await setUpAndroid();
  //       try {
  //         grants = await PermissionsAndroid.requestMultiple([
  //           PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  //           PermissionsAndroid.PERMISSIONS.READ_MEDIA_AUDIO,
  //         ]).then(async (res) => {
  //           console.log("Grants PERMISSIONS-  ", res);
  //           if (
  //             res["android.permission.RECORD_AUDIO"] ===
  //               PermissionsAndroid.RESULTS.GRANTED &&
  //             res["android.permission.READ_MEDIA_AUDIO"] ===
  //               PermissionsAndroid.RESULTS.GRANTED
  //           ) {
  //             console.log(
  //               "All permissions granted-  ",
  //               res["android.permission.RECORD_AUDIO"] +
  //                 "    " +
  //                 res["android.permission.READ_MEDIA_AUDIO"]
  //             );

  //             timer = setTimeout(() => {
  //               this.onStopRecord();
  //             }, 45000);
  //             return true;
  //           } else {
  //             console.log("All required permissions are not granted ");
  //             common.showAlertMsg(
  //               "Warning",
  //               "All required permissions are not granted, so recording options may not be available. Modify App settings to grant required permissions.",
  //               "warning",
  //               5000
  //             );
  //             this.props.onPermissionGranted(false);
  //             timer = setTimeout(() => {
  //               this.onStopRecord();
  //             }, 0);
  //             return false;
  //           }
  //         });
  //       } catch (err) {
  //         console.warn(err);
  //         const log = await common.callWriteLog(err, "onStartRecord");
  //         return;
  //       }
  //     } else {
  //       console.log("#IOS Triggered- ");
  //       hasCameraPermission = await this.checkAndRequestMicrophonePermissions();
  //       hasStoragePermission =
  //         await this.checkAndRequestPhotoLibraryPermissions();
  //       if (hasCameraPermission === true && hasStoragePermission === true) {
  //         timer = setTimeout(() => {
  //           this.onStopRecord();
  //         }, 45000);
  //       } else {
  //         console.log("All required permissions are not granted ");
  //         common.showAlertMsg(
  //           "Warning",
  //           "All required permissions are not granted, so recording options may not be available. Modify App settings to grant required permissions.",
  //           "warning",
  //           5000
  //         );
  //         this.props.onPermissionGranted(false);
  //         timer = setTimeout(() => {
  //           this.onStopRecord();
  //         }, 0);
  //         return false;
  //       }
  //     }

  //     const audioSet = {
  //       AudioEncoderAndroid: AudioEncoderAndroidType.AAC,
  //       AudioSourceAndroid: AudioSourceAndroidType.MIC,
  //       AVEncoderAudioQualityKeyIOS: AVEncoderAudioQualityIOSType.high,
  //       AVNumberOfChannelsKeyIOS: 2,
  //       AVFormatIDKeyIOS: AVEncodingOption.aac,
  //       //AVSampleRateKey:  44100,
  //       //AVLinearPCMBitDepthKey : 16
  //     };

  //     //  console.log("CUSTOM PATH IS -", customPath);
  //     const uri = await this.audioRecorderPlayer
  //       .startRecorder(this.state.relFilePath, audioSet)
  //       .then()
  //       .catch((err) => {
  //         console.log(err);
  //       });
  //     console.log("FILE PATH IS -", this.state.fullFilePath);
  //     //console.log("DIR SET IS - ", this.state.soundDir);
  //     console.log("RECORDER STARTED at - ", uri);

  //     this.audioRecorderPlayer.addRecordBackListener((e) => {
  //       this.setState({
  //         recordSecs: e.currentPosition,
  //         recordTime: this.audioRecorderPlayer.mmssss(
  //           Math.floor(e.currentPosition)
  //         ),
  //       });
  //       console.log(`Recorded Secs: `, e.currentPosition);
  //     });
  //     // common.showAlertMsg("Success", "Recording Started", "info", 3000);
  //   } catch (err) {
  //     common.showAlertMsg("ERROR", err, "warning", 3000);
  //     const log = await common.callWriteLog(
  //       err,
  //       "Start Recording  Button Failed"
  //     );
  //   }
  // };

  onStartPlay = async () => {
    const recordingPath = Platform.select({
      ios: this.state.fullFilePath, // ✅ Absolute path required for iOS
      android: this.state.relFilePath, // Relative path works for Android
    });
    console.log("onStartPlay");
    try {
      // RECORDING PATH - THIS HAS TO BE RELATIVE PATH FOR iOS - Add platform code here
      const msg = await this.audioRecorderPlayer
        .startPlayer(recordingPath)
        .then(() => {})
        .catch((err) => {
          console.log(err);
          this.onStopPlay();
        });
      const volume = await this.audioRecorderPlayer.setVolume(1.0);

      this.audioRecorderPlayer.addPlayBackListener((e) => {
        var log =
          "onStartPlayOld " +
          e.currentPosition +
          " " +
          e.duration +
          " " +
          this.state.isPlaying +
          " " +
          this.state.isPlayerPaused;
        if (this.state.prevlog !== log) {
          //  console.log(log);
          this.setState({
            prevlog: log,
          });
        }

        if (e.currentPosition >= e.duration - 100) {
          console.log("finished playing => " + this.state.fileName);
          //this.audioRecorderPlayer.stopPlayer();
          this.onStopPlay();
          this.setState({
            previousPosition: 0,
          });
        }
        // else if (e.currentPosition > 0)
        // {
        //   this.setState({
        //     isPlaying: true,
        //   });
        // }
        else {
          if (
            this.state.previousPosition < e.currentPosition &&
            e.currentPosition !== 0 &&
            this.state.isPlaying === false
          ) {
            this.setState({
              isPlaying: true,
              isPlayerPaused: false,
            });
          } else if (
            this.state.previousPosition === e.currentPosition &&
            e.currentPosition !== 0 &&
            this.state.isPlaying === true
          ) {
            this.setState({
              isPlaying: false,
            });
          }
          // else if (this.state.isPlaying === false)
          // {
          //   this.setState({
          //     isPlaying: true,
          //   });
          // }
        }

        this.setState({
          previousPosition: e.currentPosition,
        });
      });
      //common.showAlertMsg("Success", "Player Started ", "info", 3000);
    } catch (err) {
      common.showAlertMsg("ERROR", err, "warning", 3000);
      const log = await common.callWriteLog(
        err,
        "AudioPlayer-Play Button Failed"
      );
    }
  };

  onPausePlay = async () => {
    try {
      this.setState({
        isPlaying: false,
        isPlayerPaused: true,
      });
      //var recordingPath = this.state.fullFilePath;
      console.log("Player is =Paused");
      var retval = await this.audioRecorderPlayer
        .pausePlayer()
        .then()
        .catch((err) => {
          console.log(err);
          this.onStopPlay();
          // this.audioRecorderPlayer.stopPlayer().then()
          // .catch((err) => {
          //   console.log(err);
          // });
        });
      console.log("Player is =Paused and returned ", retval);
    } catch (err) {
      console.log("await this.audioRecorderPlayer.pausePlayer();", err);
      common.showAlertMsg("ERROR", err, "warning", 3000);
      const log = await common.callWriteLog(
        err,
        "AudioPlayer-Pause Button Failed"
      );
    }
  };

  onStopPlay = async () => {
    try {
      // Update UI state first to show play button
      this.setState({
        isPlaying: false,
        isPlayerPaused: false,
      });

      // Safely stop the player - catch any errors silently
      await this.audioRecorderPlayer
        .stopPlayer()
        .then()
        .catch((err) => console.log("stopPlayer error:", err.message));

      this.audioRecorderPlayer.removePlayBackListener();
      console.log("stop play triggered");
    } catch (err) {
      // Don't show error to user for stop operations - just log
      console.log("onStopPlay error:", err);
    }
  };

  onResumePlay = async () => {
    try {
      this.setState({
        isPlaying: false,
        isPlayerPaused: false,
      });
      //var recordingPath = this.state.fullFilePath;
      console.log("Player is Resumed");
      await this.audioRecorderPlayer
        .resumePlayer()
        .then()
        .catch((err) => {
          console.log(err);
          this.onStopPlay();
          // this.audioRecorderPlayer.stopPlayer().then()
          // .catch((err) => {
          //   console.log(err);
          // });
        });
    } catch (err) {
      common.showAlertMsg("ERROR", err, "warning", 3000);
      const log = await common.callWriteLog(
        err,
        "AudioPlayer-Resume Button Failed"
      );
    }
  };

  checkRecorded = async () => {
    try {
      // Handle Android path format - RNFS.exists might need path without "file://" prefix
      let filePathToCheck = this.state.fullFilePath;
      if (Platform.OS === "android" && filePathToCheck.startsWith("file://")) {
        filePathToCheck = filePathToCheck.replace("file://", "");
      }

      const fileExists = await RNFS.exists(filePathToCheck);

      this.setState({
        isRecorded: fileExists,
      });

      console.log(
        "CHECKING IS FILE EXISTS WITH NAME - " +
          this.state.fileName +
          " at LOCATION - " +
          filePathToCheck +
          " and isPathExists was -" +
          fileExists
      );

      return fileExists;
    } catch (err) {
      console.error("Error in checkRecorded:", err);
      // Set to false on error to avoid showing play button when file doesn't actually exist
      this.setState({
        isRecorded: false,
      });
      const log = await common.callWriteLog(err, "AudioPlayer-checkRecorded");
      return false;
    }
  };

  guid = () => {
    var S4 = function () {
      return (((1 + Math.random()) * 0x10000) | 0).toString(16).substring(1);
    };
    return (
      S4() +
      S4() +
      "-" +
      S4() +
      "-" +
      S4() +
      "-" +
      S4() +
      "-" +
      S4() +
      S4() +
      S4()
    );
  };

  // setUpAndroid = async () => {
  //   try {
  //     const grants = await PermissionsAndroid.requestMultiple([
  //       PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
  //       PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
  //       PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
  //     ]);

  //     console.log("write external stroage", grants);

  //     if (
  //       grants["android.permission.WRITE_EXTERNAL_STORAGE"] ===
  //         PermissionsAndroid.RESULTS.GRANTED &&
  //       grants["android.permission.READ_EXTERNAL_STORAGE"] ===
  //         PermissionsAndroid.RESULTS.GRANTED &&
  //       grants["android.permission.RECORD_AUDIO"] ===
  //         PermissionsAndroid.RESULTS.GRANTED
  //     ) {
  //       console.log("permissions granted");
  //     } else {
  //       console.log("All required permissions not granted");
  //       return;
  //     }
  //     timer = setTimeout(() => {
  //       this.onStopRecord();
  //     }, 45000);
  //   } catch (err) {
  //     console.warn(err);
  //     const log = await common.callWriteLog(err, "Cart");
  //     return;
  //   }
  // };

  onPauseRecord = async () => {
    try {
      // AudioPlayer.pause();
    } catch (err) {
      console.log("pauseRecord", err);
    }
  };

  onResumeRecord = async () => {
    //AudioPlayer.resume();
  };

  onStopRecord = async () => {
    try {
      console.log("onStopRecord called, isRecording:", this.state.isRecording);

      // Guard: Only stop recorder if recording is actually in progress
      // This prevents the "Recorder not started" error when:
      // 1. Timer fires after user manually stopped recording
      // 2. Stop is called when recorder never started (e.g., permission denied)
      if (!this.state.isRecording) {
        console.log("Recording not in progress, skipping stopRecorder");
        if (timer != null) clearTimeout(timer);
        return;
      }

      if (timer != null) clearTimeout(timer);
      this.setState({
        isRecording: false,
      });
      const result = await this.audioRecorderPlayer
        .stopRecorder()
        .then()
        .catch((err) => {
          console.log("stopRecorder error:", err);
        });
      this.audioRecorderPlayer.removeRecordBackListener();
      this.setState({
        recordSecs: 0,
        isRecorded: true,
      });
      if (this.props.onStopRecording) {
        this.props.onStopRecording(result);
      }
      //common.showAlertMsg("Success", "Recording Stopped", "info", 3000);
    } catch (err) {
      common.showAlertMsg("ERROR", err, "warning", 3000);
      const log = await common.callWriteLog(err, "Play Button Failed");
    }
  };

  // Helper function to get responsive image sizes
  getResponsiveImageSizes = () => {
    const tablet = isTablet();
    return tablet
      ? componentSizes.audioPlayerImage.tablet
      : componentSizes.audioPlayerImage.mobile;
  };

  render() {
    let playWidth =
      (this.state.currentPositionSec / this.state.currentDurationSec) *
      (screenWidth - 56);

    if (!playWidth) {
      playWidth = 0;
    }

    // Get responsive image sizes
    const imageSizes = this.getResponsiveImageSizes();

    return (
      <View
        style={{
          // width: 70,
          // height: 80,
          // marginBottom: 30,
          marginLeft: Platform.OS === "ios" ? 18 : -28,
          //  flexDirection: "row"                        // for horizontal setup
        }}
        ref={this.refPlayer}
      >
        {/* <View>
          {!this.state.isPlaying && (
            <Text style={{ color: "#fff" }}>{this.state.recordTime}</Text>
          )}
          {this.state.isPlaying && (
            <Text style={{ color: "#fff" }}>
              {this.state.playTime} / {this.state.duration}
            </Text>
          )}
        </View>  */}
        {/* RECORD START BUTTON - MIC */}
        <View style={{ flexDirection: "row" }}>
          {!this.state.isRecording && this.props.mode == "Record" ? (
            //<MaterialCommunityIcons onPress={this.onStartRecord} name="record-circle-outline" color="#fff" size={40} style={{ marginRight: 20 }} />
            <TouchableOpacity
              onPress={this.onStartRecord}
              style={{
                zIndex: 300,
                marginLeft: 16,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //  android: { elevation: 300 },
                }),
                //backgroundColor: COLORS.darkRed,
              }}
            >
              <Image
                style={[
                  styles.imageStyle,
                  {
                    width: imageSizes.width,
                    height: imageSizes.height,
                  },
                ]}
                source={this.state.recordImage}
              />
            </TouchableOpacity>
          ) : (
            <View></View>
          )}

          {/* RECORDING STOP BUTTON - RED DOT */}
          {this.state.isRecording && this.props.mode == "Record" ? (
            //<Feather onPress={this.onStopRecord} name="stop-circle" color="#fff" size={40} style={{ marginRight:20 }} />
            <TouchableOpacity
              onPress={this.onStopRecord}
              style={{
                zIndex: 300,
                marginLeft: 16,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //  android: { elevation: 300 },
                }),
                //backgroundColor: "gray",
              }}
            >
              <Image
                style={[
                  styles.imageStyle,
                  {
                    width: imageSizes.width,
                    height: imageSizes.height,
                  },
                ]}
                source={this.state.pauseImage}
              />
            </TouchableOpacity>
          ) : (
            <View></View>
          )}

          {/* PLAY BUTTON - SHOW ONLY WHEN RECORDING IS AVAILABLE */}

          {this.state.isRecorded && !this.state.isPlaying ? (
            //<EvilIcons onPress={this.onStartPlay} name="play" color="#fff" size={50} style={{ flexGrow: 1 }} /> */}
            <TouchableOpacity
              onPress={this.onStartPlay}
              style={{
                zIndex: 300,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //  android: { elevation: 300 },
                }),
                //backgroundColor: "gray",
              }}
            >
              <Image
                style={[
                  styles.imageStyle,
                  {
                    width: imageSizes.width,
                    height: imageSizes.height,
                  },
                ]}
                source={this.state.playImage}
              />
            </TouchableOpacity>
          ) : (
            <View></View>
          )}

          {/* PAUSE BUTTON - SHOW ONLY WHEN isPlaying */}
          {this.state.isRecorded && this.state.isPlaying ? (
            <TouchableOpacity
              //  ADD LOGIC TO FLIP PLAY PAUSE BUTTON
              onPress={
                this.state.isPlayerPaused ? this.onResumePlay : this.onPausePlay
              }
              style={{
                zIndex: 300,
                radius: 50,
                ...Platform.select({
                  ios: { zIndex: 350 },
                  //  android: { elevation: 300 },
                }),
                //backgroundColor: "gray",
              }}
            >
              <Image
                style={[
                  styles.imageStyle,
                  {
                    width: imageSizes.width,
                    height: imageSizes.height,
                  },
                ]}
                source={this.state.playPauseImage}
              />
            </TouchableOpacity>
          ) : (
            <View></View>
          )}
        </View>
      </View>
    );
  }
}

//export default forwardRef(AudioPlayer);
export default AudioPlayer;

const styles = StyleSheet.create({
  textInput: {
    height: 90 * hm,
    width: 230 * em,
    marginTop: 20 * hm,
    backgroundColor: COLORS.white,
    textAlign: "left",
    paddingLeft: 12 * em,
    alignSelf: "center",
    borderRadius: SIZES.radius,
  },
  text: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.textFont,
    color: COLORS.white,
    textAlign: "center",
    fontWeight: "600",
  },
  text_reg: {
    fontFamily: "Roboto-regular",
    fontSize: SIZES.font,
    color: COLORS.black,
    fontWeight: "900",
  },
  customButton: {
    height: 90 * hm,
    backgroundColor: COLORS.royalBlue,
    padding: 21 * hm,
    marginLeft: 30 * em,
    marginTop: 20 * hm,
    width: 100 * em,
    borderRadius: SIZES.radiusLow,
    // marginBottom:0
  },
  containerRow: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "row",
    flexWrap: "nowrap",
    width: W,
    height: H,
    margin: 0 * em,
    left: 0 * em,
  },
  containerCol: {
    backgroundColor: COLORS.black,
    flex: 1,
    flexDirection: "column",
    justifyContent: "flex-start",
    alignItems: "flex-start",
    width: 250 * em,
    height: 250 * hm,
    margin: 20 * em,
  },
  imageStyle: {
    borderColor: "transparent",
    borderWidth: 3,
    borderRadius: 99,
    marginLeft: 16,
    ...Platform.select({
      ios: { zIndex: 350 },
      //   android: { elevation: 300 },
    }),
  },
});
