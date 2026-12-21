import { createRoot } from "react-dom/client";
import { StrictMode, useState } from "react";
import { Reload } from "./feeds";
import { App } from "./app/App";
import { upgradeLegacyUrl } from "./app/navigation";
import "@fontsource-variable/onest";
import "./index.css";
import "./current.css";
import "./illustrations.css";

function Root() {
  const [reload, set] = useState(0);
  return (
    <Reload.Provider value={reload}>
      <App refresh={() => set((n) => n + 1)} />
    </Reload.Provider>
  );
}

upgradeLegacyUrl();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
);
