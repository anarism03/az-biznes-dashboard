import { useEffect, useRef, type Ref, useImperativeHandle } from "react";
import { getLang } from "../i18n";
import { mountScene, type SceneControl, type SceneText } from "./engine.js";
import { loadPack } from "./pack";
import "./engine.css";

type Dictionary = Record<string, string>;

async function translator(): Promise<SceneText> {
  const lang = getLang();
  if (lang === "az") return (text) => text;
  const file = lang === "en" ? await import("./text.en.json") : await import("./text.ru.json");
  const words: Dictionary = file.default;
  return (text) => words[text] ?? text;
}

export default function Scene({
  visible,
  full,
  ready,
  fail,
  control,
}: {
  visible: boolean;
  full: boolean;
  ready: () => void;
  fail: () => void;
  control: Ref<Pick<SceneControl, "böyüt">>;
}) {
  const root = useRef<HTMLDivElement>(null);
  const scene = useRef<SceneControl | null>(null);
  const state = useRef({ visible, full, ready, fail });
  state.current = { visible, full, ready, fail };

  useImperativeHandle(control, () => ({ böyüt: (factor) => scene.current?.böyüt(factor) }));

  useEffect(() => {
    const stop = new AbortController();
    const run = async () => {
      const [country, translate] = await Promise.all([loadPack("olke", stop.signal), translator()]);
      if (stop.signal.aborted) return;
      const mounted = mountScene(root.current!, country, (name) => loadPack(name), translate);
      scene.current = mounted;
      await mounted.hazır;
      if (stop.signal.aborted) return;
      mounted.göstər(state.current.visible);
      mounted.genişlət(state.current.full);
      state.current.ready();
    };
    run().catch((error: unknown) => {
      if (stop.signal.aborted) return;
      console.error("AzərDash 3D scene failed:", error);
      state.current.fail();
    });
    return () => {
      stop.abort();
      scene.current?.bağla();
      scene.current = null;
    };
  }, []);
  useEffect(() => scene.current?.göstər(visible), [visible]);
  useEffect(() => scene.current?.genişlət(full), [full]);

  return <div className="scene3d" ref={root} />;
}
