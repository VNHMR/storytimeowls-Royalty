import {
  ActivityIndicator,
  ActivityIndicatorBase,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
  Platform,
  TouchableOpacity,
  Image,
} from "react-native";
import React, { useEffect, useState, useRef } from "react";
import Video from "react-native-video";
// import Orientation from "react-native-orientation-locker";
import { COLORS, videos, icons } from "../constants";
import { welcomeVideoUrl } from "../constants/videos";

const VideoPlayerComponent = ({
  videoRef,
  isPlaying,
  handleSetPlaying,
  isLoading,
  handleSetLoading,
  isFullscreen,
  setIsFullscreen,
}) => {
  // const [isFullscreen, setIsFullscreen] = useState(false);
  const videoUrl = welcomeVideoUrl;
  const { width, height } = useWindowDimensions();
  const isLandscape = width > height;
  
  // Use refs to track state and prevent race conditions
  const actualPlayingStateRef = useRef(false);
  const videoEndedRef = useRef(false);
  const isUpdatingRef = useRef(false); // Flag to prevent race conditions
  const [showPlayButton, setShowPlayButton] = useState(true);

  // Derive play button visibility from actual playing state
  // This ensures single source of truth
  const updatePlayButtonVisibility = (playing, forceUpdate = false) => {
    // Prevent race conditions - only update if not already updating
    if (isUpdatingRef.current && !forceUpdate) {
      return;
    }
    
    isUpdatingRef.current = true;
    actualPlayingStateRef.current = playing;
    setShowPlayButton(!playing);
    
    // Reset flag after a short delay to allow state to settle
    setTimeout(() => {
      isUpdatingRef.current = false;
    }, 100);
  };

  // Sync with prop changes (when parent updates isPlaying) - but only if not from internal update
  useEffect(() => {
    // Only sync if state actually differs and we're not in the middle of an update
    if (!isUpdatingRef.current && actualPlayingStateRef.current !== isPlaying) {
      updatePlayButtonVisibility(isPlaying, true);
    }
  }, [isPlaying]);

  // Handle play button press - with proper video restart logic
  const handlePlayPress = async () => {
    // If video has ended, seek to start first
    if (videoEndedRef.current) {
      videoEndedRef.current = false;
      try {
        // Seek to beginning before playing
        if (videoRef.current) {
          await videoRef.current.seek(0);
          // Small delay to ensure seek completes
          await new Promise(resolve => setTimeout(resolve, 100));
        }
      } catch (error) {
        console.log('Seek error:', error);
      }
    }
    
    // Update state and start playing
    updatePlayButtonVisibility(true, true);
    handleSetPlaying(true);
  };

  return (
    <View style={styles.videoContainer}>
      <Video
        ref={videoRef}
        source={videoUrl}
        style={styles.video}
        controls={true}
        paused={!isPlaying}
        fullscreen={isFullscreen}
        fullscreenOrientation="landscape"
        fullscreenAutorotate={false}
        // Essential props for control visibility across devices
        resizeMode="contain"
        playInBackground={false}
        playWhenInactive={false}
        ignoreSilentSwitch="ignore"
        // Platform-specific props for better control rendering
        progressUpdateInterval={250}
        // iOS-specific props
        {...(Platform.OS === 'ios' && {
          allowsExternalPlayback: true,
          pictureInPicture: false,
        })}
        // Android-specific props
        {...(Platform.OS === 'android' && {
          bufferConfig: {
            minBufferMs: 15000,
            maxBufferMs: 50000,
            bufferForPlaybackMs: 2500,
            bufferForPlaybackAfterRebufferMs: 5000,
          },
        })}
        onLoadStart={() => {
          handleSetLoading(true);
          // Reset state when loading new video
          videoEndedRef.current = false;
          updatePlayButtonVisibility(false, true);
        }}
        onLoad={() => {
          handleSetLoading(false);
          // Ensure play button is visible when video loads (video starts paused)
          videoEndedRef.current = false;
          updatePlayButtonVisibility(false, true);
        }}
        // onPlay fires when video starts playing (including via native controls)
        onPlay={() => {
          // Prevent race condition - check if we're already updating
          if (isUpdatingRef.current) return;
          
          videoEndedRef.current = false;
          updatePlayButtonVisibility(true, true);
          handleSetPlaying(true);
        }}
        // onPause fires when video is paused (including via native controls)
        onPause={() => {
          // Prevent race condition - check if we're already updating
          if (isUpdatingRef.current) return;
          
          // Only update if video hasn't ended (onEnd will handle that case)
          if (!videoEndedRef.current) {
            updatePlayButtonVisibility(false, true);
            handleSetPlaying(false);
          }
        }}
        // onPlaybackRateChange is a fallback for devices that don't fire onPlay/onPause reliably
        onPlaybackRateChange={({ playbackRate }) => {
          // Prevent race condition
          if (isUpdatingRef.current) return;
          
          const playing = playbackRate !== 0;
          // Only update if state actually changed (prevents unnecessary re-renders)
          if (actualPlayingStateRef.current !== playing) {
            videoEndedRef.current = false;
            updatePlayButtonVisibility(playing, true);
            handleSetPlaying(playing);
          }
        }}
        // Track when video ends to show play button again
        onEnd={() => {
          videoEndedRef.current = true;
          updatePlayButtonVisibility(false, true);
          handleSetPlaying(false);
        }}
        // Handle seek events - if user seeks while paused, keep play button visible
        onSeek={(data) => {
          // If video was paused before seek, keep it paused
          // Reset ended flag if seeking (user might be rewinding)
          if (data.currentTime > 0) {
            videoEndedRef.current = false;
          }
          if (!actualPlayingStateRef.current) {
            updatePlayButtonVisibility(false, true);
          }
        }}
      />

      {/* Custom Play Button Overlay - Always visible when paused */}
      {showPlayButton && !isLoading && (
        <View style={styles.playButtonOverlay} pointerEvents="box-none">
          <TouchableOpacity
            style={styles.playButtonContainer}
            onPress={handlePlayPress}
            activeOpacity={0.7}
          >
            <Image
              source={icons.play_icon}
              style={styles.playButtonIcon}
              resizeMode="contain"
            />
          </TouchableOpacity>
        </View>
      )}

      {/* Loading Overlay */}
      {isLoading && (
        <View style={styles.loaderOverlay}>
          <ActivityIndicator size="large" color="#FFFFFF" />
        </View>
      )}
    </View>
  );
};

export default VideoPlayerComponent;

const styles = StyleSheet.create({
  videoContainer: {
    width: '100%',
    aspectRatio: 16 / 9,
    position: 'relative',
    backgroundColor: 'transparent',
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  video: {
    width: '100%',
    height: '100%',
    // Ensure controls are not clipped
    backgroundColor: 'transparent',
    // Platform-specific adjustments for control visibility
    ...(Platform.OS === 'android' && {
      // Android-specific: Ensure proper z-index and positioning
      elevation: 1, // Slight elevation for proper layering
    }),
    ...(Platform.OS === 'ios' && {
      // iOS-specific: Ensure proper rendering
      zIndex: 1,
    }),
  },
  // Custom Play Button Overlay - Always visible when paused
  playButtonOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.3)", // Semi-transparent overlay to distinguish from image
    zIndex: 10, // Above video but below native controls when they appear
    ...Platform.select({
      ios: {
        zIndex: 10,
      },
      android: {
        elevation: 10,
      },
    }),
  },
  playButtonContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: "rgba(0, 0, 0, 0.6)", // Dark semi-transparent background
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "rgba(255, 255, 255, 0.8)", // White border for visibility
    // Add shadow for better visibility
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 8,
      },
      android: {
        elevation: 8,
      },
    }),
  },
  playButtonIcon: {
    width: 40,
    height: 40,
    tintColor: "#FFFFFF", // White play icon
    marginLeft: 4, // Slight offset to center the play triangle visually
  },
  loaderOverlay: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    // Ensure loader is above play button but below native controls
    zIndex: 5,
    ...Platform.select({
      ios: {
        zIndex: 5,
      },
      android: {
        elevation: 5,
      },
    }),
  },
});