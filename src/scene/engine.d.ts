export type SceneText = (text: string) => string;
export type ScenePack = { [key: string]: unknown };
export type SceneControl = {
  hazır: Promise<void>;
  göstər: (visible: boolean) => void;
  böyüt: (factor: number) => void;
  genişlət: (full: boolean) => void;
  bağla: () => void;
};
export function mountScene(root: HTMLElement, country: ScenePack, openCity: (name: string) => Promise<ScenePack>, translate: SceneText): SceneControl;
