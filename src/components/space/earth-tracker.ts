import * as THREE from "three";
import { EARTH_SPEC } from "./solar-config";

/**
 * Shared Earth state written by the SolarSystem and read by the near-Earth
 * asteroid field, so the rocks can travel with Earth across component
 * boundaries.
 */
export const earthWorld = {
  position: new THREE.Vector3(),
  /** Earth radius in world units. */
  radius: EARTH_SPEC.bodyRadius,
  ready: false,
};
