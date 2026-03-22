import React, { useState } from "react";
import { TouchableOpacity } from "react-native-gesture-handler";
import Icon from "react-native-vector-icons/FontAwesome";
import { COLORS } from "../../constants";
import { em, hm, W, H } from "../../constants/uivar";

const usePasswordToggle = () => {
  const [visible, setVisiblity] = useState(false);

  const toggleIcon = (
    <TouchableOpacity onPress={() => setVisiblity((visiblity) => !visiblity)}>
      <Icon
        size={22 * em}
        color={COLORS.gray}
        name={visible ? "eye-slash" : "eye"}
      />
    </TouchableOpacity>
  );

  const InputType = visible ? false : true;

  return [InputType, toggleIcon];
};

export default usePasswordToggle;
