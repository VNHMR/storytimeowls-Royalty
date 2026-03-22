import React, { createContext, useContext, useState, useCallback } from "react";
import { COLORS } from "../theme";

type ActionBarContextType = {
  actionBarColor: string;
  setActionBarColor: (color: string) => void;
  resetActionBarColor: () => void;
};

// Default action bar color
const DEFAULT_ACTION_BAR_COLOR = COLORS.lightBlue4;

const ActionBarContext = createContext<ActionBarContextType>({
  actionBarColor: DEFAULT_ACTION_BAR_COLOR,
  setActionBarColor: () => {},
  resetActionBarColor: () => {},
});

export const ActionBarProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [actionBarColor, setActionBarColorState] = useState(
    DEFAULT_ACTION_BAR_COLOR
  );

  const setActionBarColor = useCallback((color: string) => {
    setActionBarColorState(color);
  }, []);

  const resetActionBarColor = useCallback(() => {
    setActionBarColorState(DEFAULT_ACTION_BAR_COLOR);
  }, []);

  return (
    <ActionBarContext.Provider
      value={{ actionBarColor, setActionBarColor, resetActionBarColor }}
    >
      {children}
    </ActionBarContext.Provider>
  );
};

export const useActionBar = () => {
  const context = useContext(ActionBarContext);
  if (context === undefined) {
    throw new Error("useActionBar must be used within an ActionBarProvider");
  }
  return context;
};

// Export the default color for reference
export const DEFAULT_ACTION_BAR = DEFAULT_ACTION_BAR_COLOR;
export const HOME_SCREEN_ACTION_BAR = COLORS.newUI.action_bar;
