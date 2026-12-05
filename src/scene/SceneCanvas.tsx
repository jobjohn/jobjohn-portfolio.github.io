import { Component, type ReactNode } from "react";
import { Canvas } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import { mobileQuery } from "../sceneState";
import { Halftone } from "./HalftoneEffect";
import { World } from "./World";

/** GPU 無効・ドライバ不調などで WebGL が落ちても、ページ本体は表示し続ける */
class SceneErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("3D scene disabled:", error);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function SceneCanvas() {
  const isMobile = mobileQuery.matches;
  return (
    <div
      className="scene"
      aria-hidden="true"
    >
      <SceneErrorBoundary>
        <Canvas
          dpr={[1, isMobile ? 1.5 : 2]}
          camera={{ fov: 45, position: [0, 0, 9], near: 0.1, far: 120 }}
          gl={{ antialias: true, powerPreference: "high-performance" }}
          style={{ pointerEvents: "none" }}
          fallback={null}
        >
          <color
            attach="background"
            args={["#05060a"]}
          />
          <fogExp2
            attach="fog"
            args={["#05060a", 0.045]}
          />
          <World />
          <EffectComposer>
            <Bloom
              mipmapBlur
              intensity={1.7}
              luminanceThreshold={0.12}
              luminanceSmoothing={0.3}
              radius={0.85}
            />
            {/* 網点スクリーン（参考: 印刷物／LED パネルのようなドット表現） */}
            <Halftone
              cellSize={isMobile ? 4 : 4.5}
              strength={0.85}
              grain={0.04}
              vignette={1.1}
            />
          </EffectComposer>
        </Canvas>
      </SceneErrorBoundary>
    </div>
  );
}
