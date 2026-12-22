import { Component, Suspense, useEffect, useState, type ReactNode } from "react";
import { TopicArt } from "../app/TopicArt";
import { ModelStage } from "./lazy";
import { canRender3D } from "./support";

const TOPICS = ["platform", "health", "school", "transport", "farm", "factory", "ship", "nature", "economy"];

type Connection = { connection?: { saveData?: boolean } };
const savesData = () => !!(navigator as Navigator & Connection).connection?.saveData;

class Fallback extends Component<{ children: ReactNode; art: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.art : this.props.children;
  }
}

export function TopicModel({ index }: { index: number }) {
  const [ready, setReady] = useState(false);
  const [failed, fail] = useState(false);
  useEffect(() => {
    if (savesData()) return;
    const timer = setTimeout(() => setReady(canRender3D()), 600);
    return () => clearTimeout(timer);
  }, []);
  const art = <TopicArt index={index} />;
  return (
    <div className="topicModel" aria-hidden>
      {ready && !failed && TOPICS[index] ? (
        <Fallback art={art}>
          <Suspense fallback={art}>
            <ModelStage names={[TOPICS[index]]} label="" still fail={() => fail(true)} />
          </Suspense>
        </Fallback>
      ) : (
        art
      )}
    </div>
  );
}
