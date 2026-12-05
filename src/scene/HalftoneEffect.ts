// 網点（ハーフトーン）スクリーン + フィルムグレイン + ビネットのポストエフェクト。
// 画面を 45° 傾けた細かいドット格子で覆い、明るい所ほどドットを大きくする。
import { Effect } from "postprocessing";
import { Uniform, type WebGLRenderer } from "three";
import { createEffectComponent } from "@react-three/postprocessing";

const fragmentShader = /* glsl */ `
uniform float cellSize;   // ドット間隔（CSS px）
uniform float pixelRatio;
uniform float strength;   // 0 = 効果なし, 1 = 完全な網点
uniform float grain;      // フィルムグレインの強さ
uniform float vignette;   // 周辺減光の強さ

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void mainImage(const in vec4 inputColor, const in vec2 uv, out vec4 outputColor) {
  vec2 frag = uv * resolution;
  float cell = cellSize * pixelRatio;

  // 45° 回転した格子上で、セル中心からの距離を求める
  const float s = 0.70710678;
  vec2 p = mat2(s, -s, s, s) * frag / cell;
  float d = length(fract(p) - 0.5);

  // 明るいほどドットを大きく（暗部でも小さな点を残す）
  float lum = clamp(max(max(inputColor.r, inputColor.g), inputColor.b), 0.0, 1.0);
  float radius = mix(0.12, 0.56, sqrt(lum));
  float aa = 1.0 / cell;
  float dotMask = 1.0 - smoothstep(radius - aa, radius + aa, d);

  // ドットで覆われる面積が減る分、明るさを持ち上げて補う
  vec3 col = inputColor.rgb * mix(1.0, dotMask * 2.3, strength);

  // フィルムグレイン（毎フレーム変化）
  col += (hash(frag + fract(time) * 173.0) - 0.5) * grain;

  // ビネット
  vec2 q = uv - 0.5;
  col *= 1.0 - dot(q, q) * vignette;

  outputColor = vec4(max(col, 0.0), inputColor.a);
}
`;

type Options = { cellSize?: number; strength?: number; grain?: number; vignette?: number };

export class HalftoneEffectImpl extends Effect {
  constructor({ cellSize = 4.5, strength = 0.85, grain = 0.04, vignette = 1.1 }: Options = {}) {
    super("HalftoneEffect", fragmentShader, {
      uniforms: new Map<string, Uniform>([
        ["cellSize", new Uniform(cellSize)],
        ["pixelRatio", new Uniform(1)],
        ["strength", new Uniform(strength)],
        ["grain", new Uniform(grain)],
        ["vignette", new Uniform(vignette)],
      ]),
    });
  }

  override update(renderer: WebGLRenderer) {
    this.uniforms.get("pixelRatio")!.value = renderer.getPixelRatio();
  }

  get cellSize() {
    return this.uniforms.get("cellSize")!.value as number;
  }
  set cellSize(v: number) {
    this.uniforms.get("cellSize")!.value = v;
  }
  get strength() {
    return this.uniforms.get("strength")!.value as number;
  }
  set strength(v: number) {
    this.uniforms.get("strength")!.value = v;
  }
  get grain() {
    return this.uniforms.get("grain")!.value as number;
  }
  set grain(v: number) {
    this.uniforms.get("grain")!.value = v;
  }
  get vignette() {
    return this.uniforms.get("vignette")!.value as number;
  }
  set vignette(v: number) {
    this.uniforms.get("vignette")!.value = v;
  }
}

export const Halftone = createEffectComponent<typeof HalftoneEffectImpl, Options>(HalftoneEffectImpl);
