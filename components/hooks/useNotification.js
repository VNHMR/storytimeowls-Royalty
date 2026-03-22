import { useState, useCallback } from "react";

export default useNotification = () => {
  const [notification, setNotification] = useState(null);

  const showNotification = useCallback(
    (title, description, type = "success" | "error", position) => {
      setNotification({ title, description, type, position });
      // setTimeout(() => setNotification(null), 3000);
    },
    []
  );

  return {
    notification,
    showNotification,
  };
};
