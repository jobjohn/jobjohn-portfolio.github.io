// 作品ごとの 3D モチーフ（ネオンのワイヤーフレーム）を組み立てる
import * as THREE from "three";

export const COLORS = {
  cyan: 0x3df5ff,
  pink: 0xff3d9a,
  lime: 0xb6ff3d,
  amber: 0xffb43d,
  violet: 0x9d6bff,
  bg: 0x05060a,
} as const;

/** 毎フレーム呼ばれるアニメーション関数と、フェード制御用マテリアル一覧を持つ Group */
export type AnimatedGroup = THREE.Group & {
  userData: {
    animate?: (t: number) => void;
    mats: THREE.Material[];
    fade: number;
    spin: number;
  };
};

type FadeMaterial = THREE.Material & { userData: { base: number; mix?: number } };

function track<M extends THREE.Material>(mat: M, base: number): M {
  mat.userData.base = base;
  return mat;
}

function neon(geometry: THREE.BufferGeometry, color: number, opacity = 1, wire = false) {
  const geo = wire ? new THREE.WireframeGeometry(geometry) : new THREE.EdgesGeometry(geometry, 1);
  const mat = track(new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }), opacity);
  return new THREE.LineSegments(geo, mat);
}

function ghost(geometry: THREE.BufferGeometry, color: number, opacity = 0.05) {
  const mat = track(
    new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, side: THREE.DoubleSide }),
    opacity,
  );
  return new THREE.Mesh(geometry, mat);
}

function circleLine(radius: number, color: number, opacity = 0.5, segments = 96) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < segments; i++) {
    const a = (i / segments) * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(a) * radius, 0, Math.sin(a) * radius));
  }
  const mat = track(new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false }), opacity);
  return new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
}

/** group 配下のマテリアルを集め、フェード係数で一括制御できるようにする */
function finalize(group: THREE.Group, animate?: (t: number) => void): AnimatedGroup {
  const mats: THREE.Material[] = [];
  group.traverse((o) => {
    const m = (o as THREE.Mesh).material as THREE.Material | undefined;
    if (m) {
      if (m.userData.base === undefined) m.userData.base = m.opacity;
      mats.push(m);
    }
  });
  const g = group as AnimatedGroup;
  g.userData = { animate, mats, fade: 0, spin: Math.random() * Math.PI * 2 };
  return g;
}

export function applyFade(group: AnimatedGroup, fade: number) {
  for (const m of group.userData.mats as FadeMaterial[]) {
    m.opacity = m.userData.base * fade * (m.userData.mix ?? 1);
  }
}

// W-01 Wiki: 積み重なるページ
export function makeWiki() {
  const g = new THREE.Group();
  const plateGeo = new THREE.BoxGeometry(1.6, 0.06, 1.15);
  const plates: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const p = new THREE.Group();
    p.add(neon(plateGeo, COLORS.cyan, 0.95), ghost(plateGeo, COLORS.cyan, 0.07));
    for (let k = 0; k < 3; k++) {
      const w = 1.1 - k * 0.25;
      const lineGeo = new THREE.BufferGeometry().setFromPoints([
        new THREE.Vector3(-0.65, 0.04, -0.3 + k * 0.25),
        new THREE.Vector3(-0.65 + w, 0.04, -0.3 + k * 0.25),
      ]);
      p.add(new THREE.LineSegments(lineGeo, new THREE.LineBasicMaterial({ color: COLORS.cyan, transparent: true, opacity: 0.45 })));
    }
    g.add(p);
    plates.push(p);
  }
  g.rotation.x = 0.35;
  return finalize(g, (t) => {
    plates.forEach((p, i) => {
      const spread = 0.32 + Math.sin(t * 0.9) * 0.08;
      p.position.y = (i - 1.5) * spread;
      p.rotation.y = Math.sin(t * 0.6 + i * 0.5) * 0.15;
    });
  });
}

// W-02 PDF Manga Viewer: めくれる本
export function makeBook() {
  const g = new THREE.Group();
  const pageGeo = new THREE.BoxGeometry(1.1, 1.5, 0.02);
  pageGeo.translate(0.55, 0, 0); // 綴じ目（x=0）を回転軸に
  const panelDefs = [
    [0.32, 0.38, 0.42, 0.6],
    [0.8, 0.38, 0.42, 0.6],
    [0.56, -0.36, 0.9, 0.62],
  ];
  const makePage = (rotY: number, alpha = 1) => {
    const pivot = new THREE.Group();
    pivot.add(neon(pageGeo, COLORS.pink, 0.95 * alpha), ghost(pageGeo, COLORS.pink, 0.025 * alpha));
    for (const [x, y, w, h] of panelDefs) {
      const panel = neon(new THREE.PlaneGeometry(w, h), COLORS.pink, 0.5 * alpha);
      panel.position.set(x, y, 0.015);
      pivot.add(panel);
    }
    pivot.rotation.y = rotY;
    g.add(pivot);
    return pivot;
  };
  const open = 0.35;
  makePage(open);
  makePage(Math.PI - open);
  const flip = makePage(open, 0.8);
  g.rotation.set(-0.2, 0, 0);
  return finalize(g, (t) => {
    const cycle = (t * 0.35) % 1;
    const k = THREE.MathUtils.smootherstep(cycle, 0.15, 0.75);
    flip.rotation.y = open + k * (Math.PI - 2 * open);
  });
}

// W-03 Password Manager: 開閉する錠前
export function makeLock() {
  const g = new THREE.Group();
  const bodyGeo = new THREE.BoxGeometry(1.3, 1.0, 0.45);
  const body = new THREE.Group();
  body.add(neon(bodyGeo, COLORS.lime, 0.95), ghost(bodyGeo, COLORS.lime, 0.07));
  const hole = neon(new THREE.CircleGeometry(0.12, 20), COLORS.lime, 0.9);
  hole.position.set(0, 0.05, 0.23);
  const slot = neon(new THREE.PlaneGeometry(0.06, 0.25), COLORS.lime, 0.9);
  slot.position.set(0, -0.14, 0.23);
  body.add(hole, slot);
  body.position.y = -0.3;

  const shackle = new THREE.Group();
  const arc = neon(new THREE.TorusGeometry(0.42, 0.06, 4, 18, Math.PI), COLORS.lime, 0.8, true);
  arc.position.y = 0.45;
  const legGeo = new THREE.CylinderGeometry(0.06, 0.06, 0.45, 6);
  const legL = neon(legGeo, COLORS.lime, 0.8);
  const legR = neon(legGeo, COLORS.lime, 0.8);
  legL.position.set(-0.42, 0.225, 0);
  legR.position.set(0.42, 0.225, 0);
  shackle.add(arc, legL, legR);

  g.add(body, shackle);
  return finalize(g, (t) => {
    shackle.position.y = Math.max(0, Math.sin(t * 0.9)) ** 2 * 0.28;
  });
}

// W-04 Bake Tool: ハイポリ ⇄ ローポリ
export function makeBake() {
  const g = new THREE.Group();
  const low = neon(new THREE.IcosahedronGeometry(0.95, 0), COLORS.amber, 1);
  const high = neon(new THREE.IcosahedronGeometry(1.0, 3), COLORS.amber, 0.55, true);
  const core = ghost(new THREE.IcosahedronGeometry(0.93, 0), COLORS.amber, 0.08);
  g.add(low, high, core);
  return finalize(g, (t) => {
    // high → low へ焼き込むイメージでクロスフェード
    const k = (Math.sin(t * 0.8) + 1) / 2;
    high.material.userData.mix = k;
    low.material.userData.mix = 1 - k * 0.7;
    high.scale.setScalar(1 + (1 - k) * 0.08);
  });
}

// W-05 FABLE: 渦巻く墨の粒子
export function makeFable(count: number) {
  const g = new THREE.Group();
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const a = new THREE.Color(COLORS.violet);
  const b = new THREE.Color(COLORS.pink);
  const c = new THREE.Color();
  for (let i = 0; i < count; i++) {
    const arm = i % 3;
    const r = Math.pow(Math.random(), 0.7) * 1.35;
    const ang = r * 3.2 + (arm * Math.PI * 2) / 3 + (Math.random() - 0.5) * 0.5;
    pos[i * 3] = Math.cos(ang) * r;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 0.22 * (1.5 - r);
    pos[i * 3 + 2] = Math.sin(ang) * r;
    c.lerpColors(a, b, r / 1.35);
    col.set([c.r, c.g, c.b], i * 3);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  const pts = new THREE.Points(
    geo,
    new THREE.PointsMaterial({
      size: 0.045,
      vertexColors: true,
      transparent: true,
      opacity: 1,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    }),
  );
  g.add(pts, circleLine(1.45, COLORS.violet, 0.35));
  g.rotation.x = 0.5;
  return finalize(g, (t) => {
    pts.rotation.y = -t * 0.5;
  });
}

// 中心のコア（ヒーロー）
export function makeCore() {
  const g = new THREE.Group();
  const outer = neon(new THREE.IcosahedronGeometry(1.35, 1), COLORS.cyan, 0.9);
  const inner = neon(new THREE.OctahedronGeometry(0.62, 0), COLORS.pink, 1);
  const innerFill = ghost(new THREE.OctahedronGeometry(0.6, 0), COLORS.pink, 0.05);
  const ring1 = circleLine(1.95, COLORS.violet, 0.5);
  const ring2 = circleLine(2.2, COLORS.cyan, 0.25);
  ring1.rotation.set(0.4, 0, 0.3);
  ring2.rotation.set(-0.3, 0, -0.5);
  g.add(outer, inner, innerFill, ring1, ring2);
  return finalize(g, (t) => {
    outer.rotation.set(t * 0.15, t * 0.2, 0);
    inner.rotation.set(-t * 0.5, -t * 0.4, 0);
    innerFill.rotation.copy(inner.rotation);
    ring1.rotation.y = t * 0.3;
    ring2.rotation.y = -t * 0.2;
  });
}

/** 背景の星屑 */
export function makeStars(count: number) {
  const pos = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 50;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 30;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 50 - 5;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  return new THREE.Points(
    geo,
    new THREE.PointsMaterial({ color: 0x8fa8ff, size: 0.035, transparent: true, opacity: 0.7, depthWrite: false }),
  );
}

/** 背後の柔らかい光の雲。網点エフェクトでドットの濃淡として見える */
export function makeNebula() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(0.35, "rgba(255,255,255,0.45)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);

  const g = new THREE.Group();
  const defs: [color: number, x: number, y: number, z: number, scale: number, opacity: number][] = [
    [COLORS.violet, -0.4, 0.8, -4, 9, 0.42],
    [COLORS.cyan, 1.8, -0.6, -5, 8, 0.3],
    [COLORS.pink, 0.2, -1.6, -3.5, 6, 0.3],
    [COLORS.amber, -1.6, -2.2, -6, 7, 0.16],
  ];
  const sprites = defs.map(([color, x, y, z, scale, opacity]) => {
    const s = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: tex,
        color,
        transparent: true,
        opacity,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        fog: false,
      }),
    );
    s.position.set(x, y, z);
    s.scale.setScalar(scale);
    s.userData.home = s.position.clone();
    g.add(s);
    return s;
  });
  g.userData.animate = (t: number) => {
    sprites.forEach((s, i) => {
      const home = s.userData.home as THREE.Vector3;
      s.position.set(home.x + Math.sin(t * 0.15 + i * 1.7) * 0.8, home.y + Math.cos(t * 0.12 + i) * 0.5, home.z);
    });
  };
  return g;
}
