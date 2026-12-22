import { Suspense, useEffect, useRef, useState } from "react";
import { t, tk } from "../i18n";
import { ErrorBoundary } from "../shared/ErrorBoundary";
import { ModelStage } from "./lazy";
import { canRender3D } from "./support";

const MODELS = ["towers", "maiden", "platform", "pump"];
const CHOICES = [
  ["", tk("Hamısı")],
  ["towers", tk("Alov qüllələri")],
  ["maiden", tk("Qız qalası")],
  ["platform", tk("Dəniz platforması")],
  ["pump", tk("Mancanaq")],
];

export function useNear<Element extends HTMLElement>() {
  const ref = useRef<Element>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    if (!ref.current || near) return;
    const seen = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: "200px" });
    seen.observe(ref.current);
    return () => seen.disconnect();
  }, [near]);
  return [ref, near] as const;
}

export function Landmarks() {
  const [focus, setFocus] = useState("");
  const [failed, fail] = useState(false);
  const [box, near] = useNear<HTMLElement>();
  if (failed || (near && !canRender3D())) return null;
  return (
    <section className="panel landmarks" ref={box}>
      <h2>{t("Azərbaycan 3D-də")}</h2>
      <div className="stageBox">
        {near && (
          <ErrorBoundary name="landmarks">
            <Suspense fallback={<div className="stageWait">{t("3D yüklənir…")}</div>}>
              <ModelStage names={MODELS} focus={focus} label={t("Azərbaycanın simvollarının 3D modelləri")} fail={() => fail(true)} />
            </Suspense>
          </ErrorBoundary>
        )}
      </div>
      <div className="chips" role="group" aria-label={t("3D model seçimi")}>
        {CHOICES.map(([id, name]) => (
          <button key={id} aria-pressed={focus === id} onClick={() => setFocus(id)}>
            {t(name)}
          </button>
        ))}
      </div>
    </section>
  );
}
