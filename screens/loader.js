// import React, { Component } from 'react';
// import {
//   StyleSheet,
//   View,
//   Modal,
//   Image,
//   ActivityIndicator
// } from 'react-native';

// export default class Loader extends Component {
//   constructor(props) {
//     console.log("Inside Loader Constructor")
//     super(props);
//     this.state = {
//       isLoading: this.props.isLoading
//     }
//   }

//   static getDerivedStateFromProps(nextProps) {
//     console.log("getDerivedStateFromProps");
//     return {
//       isLoading: nextProps.isLoading
//     };
//   }

//   render() {
//     console.log("Got it !!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!!");
//     return (
//       <Modal
//         transparent={true}
//         animationType={'none'}
//         visible={this.state.isLoading}
//         supportedOrientations={["portrait", "landscape"]}
//         style={{
//           ...Platform.select({
//             ios: { zIndex: 480 },
//             android: { elevation: 400 },
//           }),
//           color: "white",
//         }}
//         //style={{ zIndex: 1100 }}
//         onRequestClose={() => { }}>
//         <View style={styles.modalBackground}>
//           <View style={styles.activityIndicatorWrapper}>
//             <ActivityIndicator animating={this.state.isLoading} color="red" />

//             {/* If you want to image set source here */}
//             {/* <Image
//               source={require('../assets/images/loader.gif')}
//               style={{ height: 80, width: 80 }}
//               resizeMode="contain"
//               resizeMethod="resize"
//             /> */}
//           </View>
//         </View>
//       </Modal>
//     )
//   }
// }

// const styles = StyleSheet.create({
//   modalBackground: {
//     flex: 1,
//     alignItems: 'center',
//     flexDirection: 'column',
//     justifyContent: 'space-around',
//     backgroundColor: '#rgba(0, 0, 0, 0.5)',
//     zIndex: 1000
//   },
//   activityIndicatorWrapper: {
//     backgroundColor: '#FFFFFF',
//     height: 100,
//     width: 100,
//     borderRadius: 10,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-around'
//   }
// });

// //export default Loader

import React from "react";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  View,
  Image,
} from "react-native";
import { em, hm, W, H } from "../constants/uivar";
import { icons } from "../constants";
import { useEffect, useState } from "react";

let isModalPresented = false;

const Loader = (props) => {
  const [show, setShow] = useState(props.visible);
  useEffect(() => {
    //console.log("Effect triggered with visible: ", props.visible);
    let timer;
    if (props.visible) {
      if (!isModalPresented) {
        //console.log("Setting show to true and starting timeout Modal: Loader");
        setShow(true);
        isModalPresented = true;
        timer = setTimeout(
          () => {
            //console.log("Timeout reached, setting show to false:  Modal: Loader ");
            setShow(false);
            isModalPresented = false;
          },
          props.loadingOn ? 30000 : 10000
        );
      }
    } else {
      timer = setTimeout(() => {
        setShow(false);
        //console.log("Timeout reached else condition, setting show to false:  Modal: Loader ");
        isModalPresented = false;
      });
    }

    return () => {
      //console.log("Clearing timeout Modal: Loader ");
      clearTimeout(timer);
    };
  }, [props.visible]);

  // useEffect(() => {
  //   // Check if modal was already presented when effect triggers with props.visible true
  //   if (props.visible && isModalPresented && !show) {
  //     setShow(false);
  //     isModalPresented = false;
  //   }
  // }, [props.visible, show]);

  return (
    <Modal
      supportedOrientations={["portrait", "landscape"]}
      transparent={true}
      visible={show}
      onRequestClose={() => {
        setShow(false);
        isModalPresented = false;
      }}
      onDismiss={() => {
        setShow(false);
        isModalPresented = false;
      }}
    >
      <View style={[styles.container, styles.horizontal]}>
      <Image
        source={icons.loadingGIF}
        style={styles.loadingImage}
        resizeMode="contain"
        resizeMethod="resize"
        // onLoadStart={() => console.log("GIF loading...")}
        // onLoadEnd={() => console.log("GIF loaded")}
      />
        {/* <ActivityIndicator size="large" color="#00ff00" /> */}
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    opacity: 1,
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    // backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  horizontal: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    padding: 10,
  },
  loadingImage: {
    width: 50 * em,
    height: 50 * em,
  },
});

export default Loader;
