import { Analytics } from "@vercel/analytics/react";
import { SpeedInsights } from "@vercel/speed-insights/react";
import AppRouter from "./router/AppRouter";
import SitePreferencesProvider from "./context/SitePreferencesProvider";

export default function App() {
  return (
    <>
      <SitePreferencesProvider>
        <AppRouter />
      </SitePreferencesProvider>
      <Analytics />
      <SpeedInsights />
    </>
  );
}
