import http from "./httpService";
import config from "../config.json";

const getAnimationParamsForLeftToRight = (id) => {
  return http.get(`/pagecontent/getAnimationParms/${id}`);
};
const getAnimationParamsForRotation = () => {
  return http.get(`/pagecontent/getAnimationParms/${id}`);
};
const getAnimationBasedOnAnimationID = (id) => {
  console.log(id, "id");
  return http.get(config.GetAnimParamPath + id, {
    headers: { APIKEY: "XYZ" },
  });
};
const getPageAnimation = (id) => {
  console.log("IN THE SERVICE getPageAnimation" + config);
  try {
    return http.get(config.GetAnimationsPath + id, {
      headers: { APIKEY: "XYZ" },
    });
  } catch (err) {
    console.log(err);
  }
};

export default {
  getAnimationParamsForLeftToRight,
  getAnimationParamsForRotation,
  getPageAnimation,
  getAnimationBasedOnAnimationID,
};
