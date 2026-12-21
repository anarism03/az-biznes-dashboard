import { createRoot } from "react-dom/client";
import { StrictMode, useState } from "react";
import { Reload } from "./feeds";
import { App } from "./app/App";
import { upgradeLegacyUrl } from "./app/navigation";
import { applyDocumentLanguage, loadLanguage } from "./i18n";
import { localizeMetrics } from "./model";
import "@fontsource-variable/onest";
import "./index.css";
import "./current.css";
import "./illustrations.css";
import "./styles/forms.css";
import "./styles/motion.css";
import "./styles/layers.css";
import { finishIntro, startReveal } from "./shared/motion";

function Root() {
  const [reload, set] = useState(0);
  return (
    <Reload.Provider value={reload}>
      <App refresh={() => set((n) => n + 1)} />
    </Reload.Provider>
  );
}

upgradeLegacyUrl();
if (import.meta.env.PROD && "serviceWorker" in navigator)
  addEventListener("load", () => navigator.serviceWorker.register("/sw.js").catch(() => {}));
applyDocumentLanguage();
// Azerbaijani renders at once; English and Russian wait for their dictionary chunk.
loadLanguage()
  .catch(() => {}) // without a dictionary the interface falls back to Azerbaijani
  .then(() => {
    localizeMetrics();
    const root = document.getElementById("root")!;
    createRoot(root).render(
      <StrictMode>
        <Root />
      </StrictMode>,
    );
    startReveal(root);
    requestAnimationFrame(() => requestAnimationFrame(finishIntro));
  });
