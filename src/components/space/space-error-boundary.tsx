"use client";

import { Component, type ReactNode } from "react";

interface SpaceErrorBoundaryProps {
  children: ReactNode;
}

interface SpaceErrorBoundaryState {
  hasError: boolean;
}

/**
 * If anything inside the WebGL scene fails (context loss, texture error,
 * unsupported GPU feature), we swallow it and render nothing so the static CSS
 * starfield in the layout stays visible and the page keeps working.
 */
export class SpaceErrorBoundary extends Component<SpaceErrorBoundaryProps, SpaceErrorBoundaryState> {
  state: SpaceErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): SpaceErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: unknown) {
    // Surface the failure so it can be debugged; the UI silently falls back
    // to the static CSS starfield.
    console.error("[space] 3D background disabled:", error);
  }

  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}
