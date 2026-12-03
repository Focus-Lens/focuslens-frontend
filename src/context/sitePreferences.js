import { createContext, useContext } from "react";

export const SitePreferencesContext = createContext(null);

export function useSitePreferences() {
  return useContext(SitePreferencesContext);
}
