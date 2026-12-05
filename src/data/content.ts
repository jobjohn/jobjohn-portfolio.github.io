// サイトに載せる内容（作品・スキル）。文言の修正はこのファイルだけで完結する。

export type Accent = "cyan" | "pink" | "lime" | "amber" | "violet";

export type Work = {
  id: string;
  category: string;
  title: string;
  summary: string;
  points: string[];
  tech: string[];
  links: { label: string; href: string }[];
  accent: Accent;
};

export const works: Work[] = [
  {
    id: "W-01",
    category: "Web / Full-stack",
    title: "Wiki",
    summary: "チームで使える、セルフホスト型の Wiki。Docker のコマンド1つで起動します。",
    points: [
      "フォルダ階層・Wiki リンク・日本語全文検索・変更履歴と差分表示",
      "同時編集を検知して、他人の変更を上書きしない保存処理",
      "二段階認証・ロール管理・SSRF 対策まで含めたセキュリティ設計",
      "MCP サーバーを内蔵し、AI クライアントから検索・参照できる",
    ],
    tech: ["Next.js 16", "React 19", "TypeScript", "Tailwind v4", "shadcn/ui", "Docker", "MCP"],
    links: [
      { label: "GitHub", href: "https://github.com/jobjohn/test-wiki" },
      { label: "Demo", href: "https://test-wiki-ten.vercel.app" },
    ],
    accent: "cyan",
  },
  {
    id: "W-02",
    category: "Windows Desktop",
    title: "PDF Manga Viewer",
    summary: "漫画を読むことに特化した、Windows 用の PDF / ZIP ビューワ。",
    points: [
      "PDF・ZIP・CBZ・画像フォルダに対応。パスワード付き PDF も開ける",
      "3 種類の見開き・右綴じ表示・前後の巻へ移動・続きから開く",
      "前後ページの先読みレンダリングと LRU キャッシュで、ページ送りが速い",
      "ランタイム同梱の MSI インストーラーで配布",
    ],
    tech: ["C#", ".NET 10", "WinUI 3", "Windows App SDK"],
    links: [
      { label: "GitHub", href: "https://github.com/jobjohn/pdf-manga-viewer" },
      { label: "Releases", href: "https://github.com/jobjohn/pdf-manga-viewer/releases" },
    ],
    accent: "pink",
  },
  {
    id: "W-03",
    category: "Cross-platform / Security",
    title: "Password Manager",
    summary: "データを外部に一切送らない、ローカル完結型のパスワード管理アプリ。",
    points: [
      "AES-256-GCM で暗号化し、鍵はマスターパスワードから Argon2id で導出",
      "一定時間操作がないと自動ロック。トレイに常駐してすぐ呼び出せる",
      "パスワード生成と、暗号化したままのバックアップ・移行",
    ],
    tech: ["Rust", "Tauri 2", "React 19", "TypeScript", "Zustand"],
    links: [{ label: "GitHub", href: "https://github.com/jobjohn/password-manager" }],
    accent: "lime",
  },
  {
    id: "W-04",
    category: "3D Tool / Blender",
    title: "Bake Tool",
    summary: "ハイポリからローポリへのノーマル / カラーのベイクを、ボタン1つで行う Blender アドオン。",
    points: [
      "ベイク結果を PNG で保存し、マテリアルへ自動で接続",
      "押し出し距離をモデルのサイズ差から自動で計算",
      "マテリアルや UV が無ければ自動で作成。設定はシーンに保存",
    ],
    tech: ["Python", "Blender 5.2 API", "3DCG"],
    links: [
      { label: "GitHub", href: "https://github.com/jobjohn/bake-tool" },
      { label: "Releases", href: "https://github.com/jobjohn/bake-tool/releases" },
    ],
    accent: "amber",
  },
  {
    id: "W-05",
    category: "Creative Coding / AI",
    title: "FABLE — 機械の寓話",
    summary:
      "設計から実装までを Claude に任せた、AI 協働の実験サイト。画像も外部ライブラリも使っていません。",
    points: [
      "墨流し・蛍・雨音の 3 作品を Canvas でリアルタイムに描画",
      "prefers-reduced-motion・キーボード操作・320px 幅に対応",
      "AI にどこまで任せられるかを検証するベンチマークとして作成",
    ],
    tech: ["HTML", "CSS", "JavaScript", "Canvas", "Claude"],
    links: [{ label: "GitHub", href: "https://github.com/jobjohn/fable-bench" }],
    accent: "violet",
  },
];

export const skills: { title: string; items: string[] }[] = [
  { title: "Frontend", items: ["TypeScript", "React", "Next.js", "Vite", "Tailwind CSS", "shadcn/ui", "three.js / R3F"] },
  { title: "Desktop", items: ["C# / .NET", "WinUI 3", "Rust / Tauri", "Swift"] },
  { title: "Backend / Infra", items: ["Node.js", "Docker", "Supabase", "Vercel", "GitHub Actions"] },
  { title: "3D / Game", items: ["Blender Python", "Unity", "Unreal Engine", "VRM"] },
  { title: "AI", items: ["Claude Code", "Codex", "MCP サーバー開発", "画像生成"] },
  { title: "Low-level", items: ["C", "Raspberry Pi Pico", "BLE HID"] },
];

export const GITHUB_URL = "https://github.com/jobjohn";
