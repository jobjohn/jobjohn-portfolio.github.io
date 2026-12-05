// DOM（スクロール位置）と 3D シーンの橋渡し。
// 3D 側は毎フレーム読むだけなので、React の再レンダーを起こさないミュータブルな値にしている。

export type Phase = "hero" | "about" | "work" | "skills" | "contact";

export const sceneState: { phase: Phase; focus: number } = {
  phase: "hero",
  focus: -1,
};

export const reduceMotion =
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const mobileQuery = window.matchMedia("(max-width: 900px)");
