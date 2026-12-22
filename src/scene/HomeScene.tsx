import { Component, lazy, Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Expand, Minus, Play, Plus, Shrink } from "lucide-react";
import { t } from "../i18n";
import { motionAllowed } from "../shared/motion";
import { canRender3D } from "../three/support";
import type { SceneControl } from "./engine.js";
import poster from "../art/poster.webp";
import posterSmall from "../art/poster-small.webp";
import "./home.css";

const Scene = lazy(() => import("./Scene"));
const SETTLE_MS = 1200;

type Device = Navigator & { connection?: { saveData?: boolean; effectiveType?: string }; deviceMemory?: number };

function strongDevice() {
  const device = navigator as Device;
  if (!motionAllowed() || matchMedia("(pointer: coarse)").matches) return false;
  if (device.connection?.saveData || /2g|3g/.test(device.connection?.effectiveType ?? "")) return false;
  if ((device.deviceMemory ?? 8) < 4 || navigator.hardwareConcurrency < 4) return false;
  return !!document.createElement("canvas").getContext("webgl2", { failIfMajorPerformanceCaveat: true });
}

class Guard extends Component<{ children: ReactNode; fail: () => void }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Stage = "poster" | "loading" | "ready" | "failed";

export function HomeScene() {
  const box = useRef<HTMLElement>(null);
  const control = useRef<Pick<SceneControl, "böyüt">>(null);
  const [stage, setStage] = useState<Stage>("poster");
  const [visible, setVisible] = useState(false);
  const [full, setFull] = useState(false);
  const [hint, setHint] = useState(false);

  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    seen.observe(box.current!);
    return () => seen.disconnect();
  }, []);
  useEffect(() => {
    if (stage !== "poster" || !visible) return;
    let idle = 0;
    const timer = setTimeout(() => {
      const start = () => strongDevice() && setStage("loading");
      if ("requestIdleCallback" in window) idle = requestIdleCallback(start, { timeout: 3000 });
      else start();
    }, SETTLE_MS);
    return () => {
      clearTimeout(timer);
      if (idle) cancelIdleCallback(idle);
    };
  }, [stage, visible]);
  useEffect(() => {
    if (!full) return;
    const close = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [full]);
  useEffect(() => {
    if (!hint) return;
    const timer = setTimeout(() => setHint(false), 1600);
    return () => clearTimeout(timer);
  }, [hint]);

  const live = stage === "loading" || stage === "ready";
  return (
    <section
      ref={box}
      className={"homeScene " + stage + (full ? " full" : "")}
      aria-label={t("Azərbaycanın 3D xəritəsi")}
      onWheelCapture={(e) => stage === "ready" && !full && !e.ctrlKey && !e.metaKey && setHint(true)}
    >
      {live && (
        <Guard fail={() => setStage("failed")}>
          <Suspense fallback={null}>
            <Scene visible={visible || full} full={full} ready={() => setStage("ready")} fail={() => setStage("failed")} control={control} />
          </Suspense>
        </Guard>
      )}
      <picture>
        <source media="(max-width: 640px)" srcSet={posterSmall} />
        <img src={poster} width={1795} height={686} alt={t("Azərbaycanın 3D xəritəsi")} decoding="async" />
      </picture>
      {stage === "poster" && canRender3D() && (
        <button className="sceneStart" onClick={() => setStage("loading")}>
          <Play aria-hidden />
          {t("3D xəritəni aç")}
        </button>
      )}
      {stage === "loading" && (
        <p className="sceneNote" role="status">
          {t("3D xəritə hazırlanır…")}
        </p>
      )}
      {stage === "failed" && (
        <p className="sceneNote" role="status">
          {t("3D xəritə açılmadı, şəkil göstərilir.")}
        </p>
      )}
      {stage === "ready" && (
        <>
          <div className="sceneTools" role="group" aria-label={t("Xəritəni idarə et")}>
            <button aria-label={full ? t("Tam ekrandan çıx") : t("Tam ekran")} aria-pressed={full} onClick={() => setFull(!full)}>
              {full ? <Shrink /> : <Expand />}
            </button>
            <button aria-label={t("Yaxınlaşdır")} onClick={() => control.current?.böyüt(0.65)}>
              <Plus />
            </button>
            <button aria-label={t("Uzaqlaşdır")} onClick={() => control.current?.böyüt(1.5)}>
              <Minus />
            </button>
          </div>
          <p className={hint ? "sceneNote wheel on" : "sceneNote wheel"} aria-hidden>
            {t("Böyütmək üçün Ctrl basıb təkəri fırladın")}
          </p>
        </>
      )}
    </section>
  );
}
