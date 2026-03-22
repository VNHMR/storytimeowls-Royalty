import React, { Component } from "react";
import {
  StyleSheet,
  Text,
  Image,
  View,
  Animated,
  Easing,
  TouchableOpacity,
} from "react-native";
const IMG_URI = "https://webstockreview.net/images/clipart-sun-round-5.png";
const rexImage = require("../images/Rex.gif");
class AnimationLeftView extends Component {
  constructor() {
    super();
    this.animatedValue = new Animated.Value(0);
  }

  componentDidMount() {
    this.animate();
  }

  //animate method is call from componentDidMount
  animate() {
    this.animatedValue.setValue(this.props.xDeg);
    Animated.timing(this.animatedValue, {
      useNativeDriver: true,
      toValue: this.props.yDeg,
      duration: this.props.duration ? this.props.duration : 2000,
      easing: Easing.ease,
    }).start();
  }

  startAnimation = () => {
    console.log("animation");
    this.animate();
  };

  render() {
    return (
      <View style={styles.container}>
        <TouchableOpacity onPress={() => this.startAnimation()}>
          <Animated.View
            style={{
              transform: [{ translateX: this.animatedValue }],
            }}
          >
            <Image
              style={{ width: 200, height: 200 }}
              source={this.props.imageUrl}
            />
          </Animated.View>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 150,
  },
});
export default AnimationLeftView;
