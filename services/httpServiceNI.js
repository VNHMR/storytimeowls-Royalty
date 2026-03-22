import axios from "axios";
import config from "../config.json";
import React, { Component } from "react";
import { View, component, Platform } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import { useState } from "react";
import Loader from "../screens/loader";
//import { dns } from "dns/promises"

const axiosInstance = axios.create({
  baseURL: config.rapidServerPath,
});

const checkConnectivity = () => {
  return new Promise((resolve) => {
    if (Platform.OS === "android") {
      // For Android devices
      NetInfo.fetch().then((state) => {
        resolve(state.isInternetReachable);
      });
    } else {
      // For iOS devices
      const unsubscribe = NetInfo.addEventListener((state) => {
        unsubscribe();
        resolve(state.isInternetReachable);
      });
    }
  });
};

const AppAxios = (props) => {
  const [showLoader, setShowLoader] = useState(false);
  // axiosInstance.interceptors.request.use(function (request) {
  //   setShowLoader(true);
  //  // console.log(request.url);
  //   return request;
  // });

  // axiosInstance.interceptors.response.use(function (response) {
  //   setShowLoader(false);
  //   return response;
  // });

  axiosInstance.interceptors.response.use(null, (error) => {
    //setShowLoader(false);
    const expectedError =
      error.response &&
      error.response.status > 399 &&
      error.response.status < 500 &&
      (error.response.status == 405 ||
      error.response.status == 401 || //SHOW SERVER RETURNED MESSAGES
        error.response.status == 400 ||
        error.response.status == 404 ||
        error.response.status == 412);
    console.log("SERVICE LAYER ERROR - ", expectedError, error.response);
    if (expectedError) {
      console.log("An unexpected error occurrred.", error.response);
      props.showErrorMessage(error.response.data.error);
      return Promise.reject(error);
    } else {
      // const hasInternetAccess = checkConnectivity();
      // if (!hasInternetAccess) {
      //   props.showErrorMessage("Internet not connected.");
      //}
      //else
      props.showErrorMessage(error.message);
      return Promise.reject(error);
    }
    console.log("HTTP SERVICE LAYER ERROR - " + error);
  });
  return <View>{/* <Loader visible={showLoader} /> */}</View>;
};

export default {
  get: axiosInstance.get,
  post: axiosInstance.post,
  put: axiosInstance.put,
  delete: axiosInstance.delete,
  patch: axiosInstance.patch,
  AppAxios: AppAxios,
};
