import React, { Component } from "react";
import {
  ImageBackground,
  Text,
  View,
  Image,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StyleSheet,
} from "react-native";
import { hm, em, W, H } from "../config/uivar";
import animationService from "../services/animationService";
import AnimationFactory from "../utlis/animationFactory";

export default class DemoScreen extends Component {
  constructor() {
    super();
    this.animation = new AnimationFactory();
    this.state = {
      renderComp: [],
    };
  }

  componentDidMount() {
    this.getAnimationComp();
  }

  getAnimationComp = async () => {
    const comp = this.animation.loadAnimation();
    comp.then((cmp) => {
      console.log(
        "🚀 ~ file: demoScreen.js ~ line 35 ~ DemoScreen ~ comp.then ~ cmp",
        cmp
      );
      this.setState({ renderComp: cmp });
    });
  };

  goToStory(index) {
    this.props.navigation.navigate("story");
  }
  render() {
    return (
      <View>
        <Text>Anki</Text>
        {this.state.renderComp && this.state.renderComp != 0
          ? this.state.renderComp.map((item, index) => (
              <View key={index}>{item}</View>
            ))
          : null}
      </View>
    );
  }
}
