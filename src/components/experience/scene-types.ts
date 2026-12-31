import type { QualityLevel } from "./quality";

/** Scene ids registered in the shared canvas. Extend as new worlds arrive. */
export type SceneId = "home-hero";

export interface SceneProps {
  quality: QualityLevel;
  /** Call once textures/geometry for this scene are ready. */
  onReady: () => void;
}
