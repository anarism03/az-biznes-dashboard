import { lazy } from "react";
import "./three.css";

const views = () => import("./Views");
export const ReliefStage = lazy(() => views().then((m) => ({ default: m.ReliefStage })));
export const CityStage = lazy(() => views().then((m) => ({ default: m.CityStage })));
export const ModelStage = lazy(() => views().then((m) => ({ default: m.ModelStage })));
