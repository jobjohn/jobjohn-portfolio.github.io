import { useEffect, useState } from "react";
import { sceneState, type Phase } from "./sceneState";

/**
 * 画面中央に最も近い [data-phase] 要素から現在のフェーズを決め、3D シーンへ伝える。
 * 戻り値は現在アクティブな作品のインデックス（作品以外なら -1）。
 */
export function usePhaseTracking(): number {
  const [activeWork, setActiveWork] = useState(-1);

  useEffect(() => {
    const els = [...document.querySelectorAll<HTMLElement>("[data-phase]")];
    const update = () => {
      const mid = window.innerHeight * 0.5;
      let best: HTMLElement | null = null;
      let bestDist = Infinity;
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const d =
          r.top <= mid && r.bottom >= mid ? 0 : Math.min(Math.abs(r.top - mid), Math.abs(r.bottom - mid));
        if (d < bestDist) {
          bestDist = d;
          best = el;
        }
      }
      if (!best) return;
      sceneState.phase = best.dataset.phase as Phase;
      sceneState.focus = sceneState.phase === "work" ? Number(best.dataset.work) : -1;
      setActiveWork(sceneState.focus);
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return activeWork;
}

/** スクロールで現れる要素に .reveal / .is-visible を付ける */
export function useReveal(selector: string) {
  useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(selector);
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    targets.forEach((el) => {
      el.classList.add("reveal");
      io.observe(el);
    });
    return () => io.disconnect();
  }, [selector]);
}
