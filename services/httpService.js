import axios from "axios";
import config from "../config.json";
import React, { Component } from "react";
import { View, component, Platform } from "react-native";
import NetInfo from "@react-native-community/netinfo";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useState, useEffect, useRef } from "react";
import Loader from "../screens/loader";
//import common from "./common";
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
  const interceptorsSetup = useRef(false); // useRef to maintain the flag across renders

  useEffect(() => {
    // Global error handler
    ErrorUtils.setGlobalHandler((error, isFatal) => {
      setShowLoader(false);
      console.log("Global Error Handler:", error);
      props.showErrorMessage("An unexpected error occurred.");
    });

    // Network connectivity listener
    const unsubscribeNetInfo = NetInfo.addEventListener((state) => {
      if (!state.isConnected) {
        setShowLoader(false);
        props.showErrorMessage("Internet connection lost.");
      }
    });

    // Setup interceptors
    if (!interceptorsSetup.current) {
      setupInterceptors();
      interceptorsSetup.current = true; // Mark interceptors as set up
    }

    return () => {
      unsubscribeNetInfo();
    };
  }, []);

  const setupInterceptors = () => {
    axiosInstance.interceptors.request.use(
      (request) => {
        setShowLoader(true);
        //console.log("FIRED # ", request.url);
        return request;
      },
      (error) => {
        setShowLoader(false);
        return Promise.reject(error);
      },
      (config) => {
        // You can modify the request configuration here
        //console.log('Request made with config:', config);
        return config;
      }
    );

    axiosInstance.interceptors.response.use(
      (response) => {
        //console.log("RESPONDED #", response.config.url);
        setShowLoader(false);
        return response;
      },
      (error) => {
        setShowLoader(false);
        const expectedError =
          error.response &&
          error.response.status > 399 &&
          error.response.status < 500 &&
          (error.response.status == 405 ||
            error.response.status == 401 || //SHOW SERVER RETURNED MESSAGES
            error.response.status == 400 ||
            error.response.status == 404 ||
            error.response.status == 412);
        if (expectedError) {
          console.log("SERVICE LAYER ERROR EXP - ", error.response.status);
          props.showErrorMessage(error.response.data.error);
          //callWriteLog(error.response.data.error, "API Calling");
          return Promise.reject(error);
        } else {
          // const hasInternetAccess = checkConnectivity();
          // if (!hasInternetAccess) {
          //   props.showErrorMessage("Internet not connected.");
          //}
          //else
          console.log(
            "SERVICE LAYER ERROR NON EXP httpService file- " +
              JSON.stringify(error.message)
          );
          props.showErrorMessage(error.message);
          //callWriteLog(error.message, "API Calling");
          return Promise.reject(error);
        }
      }
    );
  };
  // const getAsyncVal = async (key) => {
  //   try {
  //     //  console.log("GET key is -  ", key);
  //     var retVal;
  //     await AsyncStorage.getItem(key)
  //       .then((val) => {
  //         retVal = val ? JSON.parse(val) : null; // data;
  //       })
  //       .catch((err) => {
  //         console.log("LOCAL STORAGE MISSSING - HANDLER CODE FIRED - KEY is " + key + ". ERROR in getAsyncVal of local Storage - " + err);
  //         retVal = AsyncStorage.getItem(key).then((val) => (val ? val : null));
  //       });
  //     return retVal;
  //   } catch (err) {
  //     console.log("KEY is " + key + ". Error in GET VALUE --- " + err);
  //   }
  // };
  const writeLog = (token, logData) => {
    var url = config.AuthErrorLog;
    try {
      return http.post(
        url,
        {
          Email: logData.Email,
          DeviceId: logData.DeviceId ? logData.DeviceId : null,
          DeviceName: logData.DeviceName ? logData.DeviceName : null,
          DeviceResolution: logData.DeviceResolution,
          Type: logData.Type,
          ScreenName: logData.ScreenName,
          Message: logData.Message,
          Details: logData.Details,
        },
        {
          headers: {
            authorization: token,
            Apikey: "XYZ",
          },
        }
      );
    } catch (err) {
      console.log(err);
    }
  };

  const callWriteLog = async (error, screen) => {
    try {
      //  enum type {error = 1, warning, info, debug, };
      //  Enumerator = [error, warning, info, debug];
      // const loggedUser = await getAsyncVal("LoggedUser");
      // const loggedUserData = await getAsyncVal("LoggedUserData");
      // const deviceResln = await getAsyncVal("RESOLUTION");

      const errorLog = {
        //Email: loggedUserData.Email,
        DeviceId: null,
        DeviceName: null,
        //DeviceResolution: deviceResln,
        Type: "Error",
        ScreenName: screen,
        Message: String(error),
        Details: String(error),
      };
      // await writeLog(loggedUser.token, errorLog)
      //   .then((res) => {
      //     console.log("LOGs - " + JSON.stringify(res.data));
      //     return res.data;
      //   })
      //   .catch((err) => console.log(err));
    } catch (err) {
      console.log("ERROR :" + err);
    }
  };
  // axiosInstance.interceptors.response.use(null, (error) => {
  //   setShowLoader(false);
  //   const expectedError =
  //     error.response &&
  //     error.response.status > 399 &&
  //     error.response.status < 500 &&
  //     (error.response.status == 405 ||
  //     error.response.status == 401 || //SHOW SERVER RETURNED MESSAGES
  //       error.response.status == 400 ||
  //       error.response.status == 404 ||
  //       error.response.status == 412);
  //   if (expectedError) {
  //     console.log("SERVICE LAYER ERROR EXP - ", expectedError, error.response);
  //     props.showErrorMessage(error.response.data.error);
  //     callWriteLog(error.response.data.error, "API Calling");
  //     return Promise.reject(error);
  //   } else {
  //     // const hasInternetAccess = checkConnectivity();
  //     // if (!hasInternetAccess) {
  //     //   props.showErrorMessage("Internet not connected.");
  //     //}
  //     //else
  //     console.log("SERVICE LAYER ERROR NON EXP - " + JSON.stringify(error.message));
  //     props.showErrorMessage(error.message);
  //     callWriteLog(error.message, "API Calling");
  //     return Promise.reject(error);
  //   }
  // });
  return <View>{<Loader visible={showLoader} />}</View>;
};

export default {
  get: axiosInstance.get,
  post: axiosInstance.post,
  put: axiosInstance.put,
  delete: axiosInstance.delete,
  patch: axiosInstance.patch,
  AppAxios: AppAxios,
};
