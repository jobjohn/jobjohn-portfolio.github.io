import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { mobileQuery, reduceMotion, sceneState } from "../sceneState";
import {
  applyFade,
  makeBake,
  makeBook,
  makeCore,
  makeFable,
  makeLock,
  makeNebula,
  makeStars,
  makeWiki,
  type AnimatedGroup,
} from "./objects";

type Placement = [pos: THREE.Vector3, scale: number, fade: number];
type Targets = {
  core: Placement;
  ring: [center: THREE.Vector3, radius: number, scale: number, fade: number];
  focus?: Placement;
};

/** フェーズごとの配置。rx = 画面右寄りの x 座標、yOff = スマホ時の持ち上げ量 */
function targetsFor(rx: number, yOff: number, isMobile: boolean): Targets {
  const v = (x: number, y: number, z: number) => new THREE.Vector3(x, y + yOff, z);
  switch (sceneState.phase) {
    case "about":
      return { core: [v(rx + 0.3, 0.2, -2.5), 0.75, 0.6], ring: [v(rx + 0.3, 0.2, -2.5), 3.3, 0.45, 0.9] };
    case "work":
      return {
        core: [v(rx, 0, -9), 0.5, 0.2],
        ring: [v(rx, 0.4, -8), 4.5, 0.45, 0.3],
        focus: [v(rx, 0, 1.2), isMobile ? 1.0 : 1.35, 1],
      };
    case "skills":
      return { core: [v(rx * 0.5, -1.4, -4), 0.55, 0.6], ring: [v(rx * 0.5, -1.4, -4), 3.4, 0.55, 0.7] };
    case "contact":
      return { core: [v(rx, 0, 0.5), 1.15, 1], ring: [v(rx, 0, 0.5), 2.3, 0.3, 0.9] };
    default: // hero
      return { core: [v(rx + 1.1, 0.3, -1.8), 1, 1], ring: [v(rx + 1.1, 0.3, -1.8), 2.6, 0.32, 0.9] };
  }
}

export function World() {
  const isMobileAtStart = mobileQuery.matches;
  const { core, works, all, stars, grid, nebula } = useMemo(() => {
    const core = makeCore();
    const works = [makeWiki(), makeBook(), makeLock(), makeBake(), makeFable(isMobileAtStart ? 450 : 800)];
    const grid = new THREE.GridHelper(80, 80, 0x3a2f70, 0x3a2f70);
    const gm = grid.material as THREE.Material;
    gm.transparent = true;
    gm.opacity = 0.3;
    grid.position.y = -3.4;
    const nebula = makeNebula();
    return { core, works, all: [core, ...works], stars: makeStars(isMobileAtStart ? 600 : 1500), grid, nebula };
  }, [isMobileAtStart]);

  // マウスパララックス（canvas はクリックを受けないので window で拾う）
  const pointer = useRef(new THREE.Vector2());
  useEffect(() => {
    const onMove = (e: PointerEvent) =>
      pointer.current.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  const t = useRef(0);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  const timeScale = reduceMotion ? 0.15 : 1;

  useFrame(({ camera }, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    t.current += dt * timeScale;
    const time = t.current;
    const k = reduceMotion ? 1 : 1 - Math.exp(-dt * 3);

    // レイアウト: デスクトップは右半分、スマホは中央上寄せ
    const cam = camera as THREE.PerspectiveCamera;
    const isMobile = mobileQuery.matches;
    const halfW = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2)) * 9 * cam.aspect;
    const rx = isMobile ? 0 : halfW * 0.58;
    const yOff = isMobile ? 0.9 : 0;
    const tg = targetsFor(rx, yOff, isMobile);

    const [cPos, cScale, cFade] = tg.core;
    core.position.lerp(cPos, k);
    core.scale.setScalar(THREE.MathUtils.lerp(core.scale.x, cScale, k));
    core.userData.fade = THREE.MathUtils.lerp(core.userData.fade, cFade, k);

    const [rCenter, rRadius, rScale, rFade] = tg.ring;
    works.forEach((obj, i) => {
      let pos: THREE.Vector3;
      let scale: number;
      let fade: number;
      if (tg.focus && i === sceneState.focus) {
        [pos, scale, fade] = tg.focus;
      } else {
        const a = (i / works.length) * Math.PI * 2 + time * 0.18;
        pos = tmp.set(
          rCenter.x + Math.cos(a) * rRadius,
          rCenter.y + Math.sin(a * 2) * 0.075 * rRadius,
          rCenter.z + Math.sin(a) * rRadius * 0.6,
        );
        scale = rScale;
        fade = rFade;
      }
      obj.position.lerp(pos, k);
      obj.scale.setScalar(THREE.MathUtils.lerp(obj.scale.x, scale, k));
      obj.userData.fade = THREE.MathUtils.lerp(obj.userData.fade, fade, k);
    });

    for (const obj of all as AnimatedGroup[]) {
      obj.userData.animate?.(time);
      const focused = sceneState.phase === "work" && obj === works[sceneState.focus];
      obj.userData.spin += dt * timeScale * (focused ? 0.25 : 0.5);
      obj.rotation.y = obj.userData.spin + (focused ? pointer.current.x * 0.5 : 0);
      applyFade(obj, obj.userData.fade);
    }

    // 背景: グリッドはスクロールで前進、星は緩やかに回転
    const scrollP = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
    grid.position.z = (scrollY * 0.006 + time * 0.25) % 1;
    stars.rotation.y = time * 0.01 + scrollP * 0.6;
    // 光の雲はコアの後ろを追いかける
    nebula.userData.animate(time);
    nebula.position.x += (core.position.x - nebula.position.x) * k * 0.5;
    nebula.position.y += (core.position.y * 0.6 - scrollP * 1.5 - nebula.position.y) * k * 0.5;

    // カメラ
    const p = pointer.current;
    camera.position.x += (p.x * 0.35 - camera.position.x) * 0.05;
    camera.position.y += (-p.y * 0.25 - scrollP * 0.6 - camera.position.y) * 0.05;
    camera.lookAt(rx * 0.35, yOff * 0.5 - scrollP * 0.6, 0);
  });

  return (
    <>
      <primitive object={grid} />
      <primitive object={stars} />
      <primitive object={nebula} />
      {all.map((obj) => (
        <primitive
          key={obj.uuid}
          object={obj}
        />
      ))}
    </>
  );
}
