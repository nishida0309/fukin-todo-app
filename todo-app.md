# Project: ZeroFocus (最強のTODOアプリ仕様書)

「意思決定をゼロにする」をコンセプトに、AIがユーザーの状況に合わせて「今やるべき一選」を提示する伴走型TODOアプリケーション。

---

## 1. ビジョン
現代人は「何から手をつけるべきか」という選択に脳のリソースを消費しすぎている。本アプリは、ユーザーのタスク、締切、そして現在の「エネルギー（体力・精神状態）」を考慮し、最適なタスクを自動でリコメンドすることで、実行にのみ集中できる環境を提供する。

## 2. 技術スタック（完全無料枠運用）

| レイヤー | 技術 | 選定理由 |
| :--- | :--- | :--- |
| **Frontend** | **Next.js (App Router)** | 高速な描画とAPI Routesの統合。 |
| **Styling** | **Tailwind CSS + shadcn/ui** | モダンで一貫性のあるUIを爆速で構築。 |
| **Database/Auth** | **Supabase** | PostgreSQL、Auth、リアルタイム同期を無料で利用。 |
| **AI (Core)** | **Gemini 1.5 Flash API** | 自然言語解析とタスク推論（無料枠が非常に大きい）。 |
| **Deployment** | **Vercel** | Next.jsとの親和性が高く、ホスティングが無料。 |
| **Platform** | **PWA** | ストア手数料を回避し、スマホのホーム画面で動作。 |

## 3. 機能要件

### 3.1. 摩擦ゼロのインプット
- **NLP（自然言語処理）追加:** - 適当な文章から「タイトル」「締切」「所要時間」「場所」を抽出。
  - 例：「今日19時から1時間、スーパーで買い出し」
- **ボイス・コマンド:** 外出先でも音声でタスクを投げ込める機能。

### 3.2. インテリジェント・プライオリティ
- **エネルギー設定:** タスクごとに「脳のリソース消費量（1:楽 〜 5:重い）」を設定。
- **動的ソートアルゴリズム:** 以下の計算式に基づき、タスクを自動で並び替える。
  $$Score = (Urgency \times 0.5) + (Importance \times 0.3) - (EnergyRequired \times 0.2)$$
- **タスクの賞味期限:** 3日間手付かずの低優先タスクは自動で「ペンディングリスト」へ移動。

### 3.3. フォーカス・エクスペリエンス
- **シングルタスク・ビュー:** 今やるべきタスク1つだけを画面いっぱいに表示。
- **自動通知ブロック:** 集中モード中はWeb Push通知を制限。
- **完了フィードバック:** 完了時に心地よい振動と視覚エフェクト。

## 4. データベース設計 (PostgreSQL)

```sql
-- tasks: タスク本体
create table tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users not null,
  title text not null,
  description text,
  priority int default 3,        -- 1:最高, 5:最低
  energy_required int default 3, -- 1:楽, 5:重い
  estimated_minutes int,         -- 予想工数
  due_date timestamp with time zone,
  status text default 'todo',    -- todo, doing, done, archived
  created_at timestamp with time zone default now()
);

-- profiles: ユーザー設定
create table profiles (
  id uuid primary key references auth.users,
  current_energy_level int default 3, -- ユーザーの今の元気度
  work_start_time time,
  work_end_time time
);