import animationService from "./animationService";
import RotatingView from "../components/roatate";
import AnimationLeftView from "../components/left";
import React from "react";
const bottleImage = require("../images/1(75).png");
const rexImage = require("../images/Rex.gif");
import { em, hm, W, H } from "../constants/uivar";

class AnimationFactory {
  findItemByName = (list, name) => {
    return (
      list && list.length && list.find((item) => item["ParamName"] == name)
    );
  };

  readItemValue = (list, name) => {
    //console.clear();
    console.log(list.find((item) => item["ParamName"] == name).ParamValue);
    return (
      list &&
      list.length &&
      list.find((item) => item["ParamName"] == name).ParamValue
    );
  };

  loadAnimation = async (bookId = 1, pageId = 1) => {
    try {
      console.log("erri");
      // THIS LINE FETCHES ANIMATION LIST FROM DB
      const {
        data: pageAnimationList,
      } = await animationService.getPageAnimation(pageId);
      console.log("LIST OF ANIMATIONS");
      console.log(pageAnimationList);
      console.log(
        "🚀 ~ file: animationFactory.js => line 22 => loadAnimation( bookId : " +
          bookId +
          ", pageId : " +
          pageId +
          " => FETCHES - pageAnimationList - VALUES -",
        pageAnimationList
      );
      if (pageAnimationList) {
        let animationList = [];
        await Promise.all(
          pageAnimationList.length &&
            pageAnimationList.map(async (item) => {
              //THIS LINE FETCHES PARAM VALUES
              const {
                data: pageAnimation,
              } = await animationService.getAnimationBasedOnAnimationID(
                item.AnimationID
              );
              console.log(
                "🚀 ~ file: animationFactory.js ~ line 27 ~ AnimationFactory ~ awaitPromise.all ~ pageAnimation",
                pageAnimation
              );
              if (pageAnimation && pageAnimation.length) {
                let animationPageValues;
                let animationLtoRValues;
                const animationType = this.findItemByName(
                  pageAnimation,
                  "rotate_direction"
                );
                const animationDuration = this.findItemByName(
                  pageAnimation,
                  "rotate_duration"
                );
                const animationTypeForLeftToRight = this.findItemByName(
                  pageAnimation,
                  "distance"
                );
                const animationDurationForLeftToRight = this.findItemByName(
                  pageAnimation,
                  "duration"
                );

                //TODO: Convert it to a function
                if (
                  animationType &&
                  animationDuration &&
                  animationType.AnimationType == "Rotation"
                ) {
                  animationPageValues = {
                    rotate: animationType.ParamValue,
                    duration: +animationDuration.ParamValue,
                    runOnLoad: animationType.runOnLoad
                      ? animationType.runOnLoad
                      : false,
                    imageUrl: animationType.ImageURL
                      ? animationType.ImageURL
                      : bottleImage,
                    //left: this.readItemValue(pageAnimation, 'duration'),
                    // top: animationTop.ParamValue,
                    // height: animationHeight.ParamValue,
                    // width: animationWidth.ParamValue,
                  };
                  console.log("########");
                  console.log(animationPageValues);
                  animationList.push(
                    <RotatingView
                      // style={{
                      //     left: 300*em, //animationPageValues.left,
                      //     top: 400*hm, //readItemValue(pageAnimation, 'top'),
                      //     height: 40*em, //readItemValue(pageAnimation, 'height'),
                      //     width: 30*hm //readItemValue(pageAnimation, 'width'),
                      // }}
                      duration={animationPageValues.duration}
                      rotateType={animationPageValues.rotate}
                      runOnLoad={animationPageValues.runOnLoad}
                      imageUrl={animationPageValues.imageUrl}
                    ></RotatingView>
                  );
                }
                //TODO: Convert it to a function
                if (
                  animationTypeForLeftToRight &&
                  animationDurationForLeftToRight &&
                  animationDurationForLeftToRight.AnimationType == "LeftToRight"
                ) {
                  animationLtoRValues = {
                    rotate: animationTypeForLeftToRight.ParamValue,
                    duration: +animationDurationForLeftToRight.ParamValue,
                    runOnLoad: animationTypeForLeftToRight.runOnLoad
                      ? animationTypeForLeftToRight.runOnLoad
                      : false,
                    imageUrl: animationTypeForLeftToRight.ImageURL
                      ? animationTypeForLeftToRight.ImageURL
                      : rexImage,
                  };
                  animationList.push(
                    <AnimationLeftView
                      xDeg={0}
                      duration={animationLtoRValues.duration}
                      yDeg={animationLtoRValues.distance}
                      runOnLoad={animationLtoRValues.runOnLoad}
                      imageUrl={animationLtoRValues.imageUrl}
                    />
                  );
                }
                //TODO: Convert it to a function
                //MORE ANIMATION TYPE HANDLER TO BE ADDED HERE LATER
                console.log(animationPageValues, "rotationProps");
              }
            })
        );
        console.log(animationList, "animationList");
        return animationList;
      }
    } catch (err) {
      console.log(err, "err");
    }
  };
}

export default AnimationFactory;
