import { lazy, Suspense, type CSSProperties } from "react";
import { GITHUB_URL, skills, works } from "./data/content";
import { usePhaseTracking, useReveal } from "./hooks";

// three.js 一式は重いので、本文を先に表示してから読み込む
const SceneCanvas = lazy(() => import("./scene/SceneCanvas").then((m) => ({ default: m.SceneCanvas })));

const ext = { target: "_blank", rel: "noopener" } as const;

export function App() {
  const activeWork = usePhaseTracking();
  useReveal(".section .eyebrow, .section h2, .section-lede, .trait, .stat, .skill-card");

  return (
    <>
      <Suspense fallback={<div className="scene" />}>
        <SceneCanvas />
      </Suspense>
      <div
        className="scene-shade"
        aria-hidden="true"
      />

      <Header />

      <main id="top">
        <Hero />
        <About />

        <section
          id="works"
          className="section works"
        >
          <div className="inner">
            <p className="eyebrow mono">02 / Works</p>
            <h2>公開している作品</h2>
            <p className="section-lede">
              5 つの作品は、それぞれ Web・Windows・クロスプラットフォーム・3D ツール・クリエイティブコーディングと、別のジャンルです。
            </p>
          </div>
          <div className="inner work-list">
            {works.map((w, i) => (
              <article
                key={w.id}
                className={`work-card${activeWork === i ? " is-active" : ""}`}
                data-phase="work"
                data-work={i}
                style={{ "--accent": `var(--c-${w.accent})` } as CSSProperties}
              >
                <p className="work-meta mono">
                  <span>{w.id}</span> {w.category}
                </p>
                <h3>{w.title}</h3>
                <p className="work-summary">{w.summary}</p>
                <ul className="work-points">
                  {w.points.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
                <Chips items={w.tech} />
                <div className="work-links">
                  {w.links.map((l) => (
                    <a
                      key={l.href}
                      href={l.href}
                      {...ext}
                    >
                      {l.label} ↗
                    </a>
                  ))}
                </div>
              </article>
            ))}
          </div>
        </section>

        <section
          id="skills"
          className="section"
          data-phase="skills"
        >
          <div className="inner">
            <p className="eyebrow mono">03 / Skills</p>
            <h2>使っている技術</h2>
            <div className="skill-grid">
              {skills.map((s) => (
                <article
                  key={s.title}
                  className="skill-card"
                >
                  <h3 className="mono">{s.title}</h3>
                  <Chips items={s.items} />
                </article>
              ))}
            </div>
          </div>
        </section>

        <section
          id="contact"
          className="section section-contact"
          data-phase="contact"
        >
          <div className="inner contact-box">
            <p className="eyebrow mono">04 / Contact</p>
            <h2>一緒に作りましょう。</h2>
            <p className="section-lede">作品の詳しい話や、お仕事のご相談は GitHub からどうぞ。</p>
            <a
              className="btn btn-primary"
              href={GITHUB_URL}
              {...ext}
            >
              github.com/jobjohn ↗
            </a>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="inner footer-row mono">
          <span>© jobjohn</span>
          <span>React + Vite + React Three Fiber で制作</span>
        </div>
      </footer>
    </>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <ul className="chips">
      {items.map((t) => (
        <li key={t}>{t}</li>
      ))}
    </ul>
  );
}

function Header() {
  return (
    <header className="site-header">
      <div className="inner header-row">
        <a
          className="logo"
          href="#top"
        >
          jobjohn<span className="logo-cursor">_</span>
        </a>
        <nav className="nav">
          <a href="#about">About</a>
          <a href="#works">Works</a>
          <a href="#skills">Skills</a>
          <a
            href={GITHUB_URL}
            className="btn btn-ghost"
            {...ext}
          >
            GitHub
          </a>
        </nav>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section
      className="section-hero"
      data-phase="hero"
    >
      <div className="inner">
        <p className="eyebrow mono">// PORTFOLIO — jobjohn</p>
        <h1 className="hero-title">
          Web{" "}も、デスクトップも、3D{" "}も。
          <br />
          <span className="grad">作りたいものを、最後まで作る。</span>
        </h1>
        <p className="lede">
          TypeScript・C#・Rust・Python を行き来しながら、Web アプリ、Windows / クロスプラットフォームのデスクトップアプリ、Blender
          アドオンまで、必要な道具を自分で設計して、配布できる形まで仕上げます。
        </p>
        <div className="hero-actions">
          <a
            className="btn btn-primary"
            href="#works"
          >
            作品を見る
          </a>
          <a
            className="btn btn-secondary"
            href={GITHUB_URL}
            {...ext}
          >
            GitHub を見る
          </a>
        </div>
      </div>
      <a
        className="scroll-hint mono"
        href="#about"
      >
        scroll ↓
      </a>
    </section>
  );
}

const traits = [
  {
    no: "A",
    title: "幅広く作れる",
    body: "ブラウザ、Windows ネイティブ、Rust 製デスクトップ、Blender の中まで。それぞれの環境に合った方法で作ります。",
  },
  {
    no: "B",
    title: "使える状態まで仕上げる",
    body: "README、インストーラー、リリース、Docker の起動手順まで。作って終わりにせず、人が使える状態にして公開します。",
  },
  {
    no: "C",
    title: "AI と一緒に速く作る",
    body: "Claude Code や Codex を開発の相棒にし、自作アプリには MCP サーバーを組み込んで、AI から使える形にもしています。",
  },
];

const stats = [
  { value: "5", label: "ジャンル" },
  { value: "6+", label: "言語" },
  { value: "2013", label: "GitHub 利用開始" },
];

function About() {
  return (
    <section
      id="about"
      className="section"
      data-phase="about"
    >
      <div className="inner about-grid">
        <div>
          <p className="eyebrow mono">01 / About</p>
          <h2>
            領域をまたいで、
            <br />
            ひとりで作りきる。
          </h2>
          <p className="section-lede">
            「この作業、もっと楽にできるはず」と思ったら、まず道具を作ります。技術は目的に合わせて選ぶので、Web でもネイティブでも 3D
            ツールでも、作るものに合った方法で形にします。
          </p>
        </div>
        <div className="trait-list">
          {traits.map((t) => (
            <article
              key={t.no}
              className="trait"
            >
              <span className="trait-no mono">{t.no}</span>
              <div>
                <h3>{t.title}</h3>
                <p>{t.body}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="inner stat-row">
        {stats.map((s) => (
          <div
            key={s.label}
            className="stat"
          >
            <span className="stat-value mono">{s.value}</span>
            <span className="stat-label">{s.label}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
