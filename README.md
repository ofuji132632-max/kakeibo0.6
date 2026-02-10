# 家計簿アプリ (Kakeibo)

保守性・拡張性・可読性を重視した個人利用向け家計簿アプリケーション。

## 技術スタック

- **フロントエンド**: React 18 + TypeScript
- **ビルドツール**: Vite
- **状態管理**: Zustand
- **スタイリング**: Tailwind CSS
- **アイコン**: Lucide React
- **日付処理**: date-fns
- **永続化**: LocalStorage (将来的にクラウド対応予定)

## プロジェクト構成

```
kakeibo/
├── src/
│   ├── components/          # UIコンポーネント
│   │   ├── TransactionForm.tsx    # 取引登録フォーム
│   │   ├── TransactionList.tsx    # 取引一覧表示
│   │   └── MonthSelector.tsx      # 月選択コンポーネント
│   ├── lib/                 # ユーティリティ関数
│   │   ├── constants.ts           # 定数定義
│   │   ├── storage.ts            # ストレージ操作
│   │   └── utils.ts              # 汎用ユーティリティ
│   ├── stores/              # 状態管理
│   │   └── useTransactionStore.ts # 取引データストア
│   ├── types/               # 型定義
│   │   └── index.ts
│   ├── App.tsx              # メインアプリケーション
│   ├── main.tsx             # エントリーポイント
│   └── index.css            # グローバルスタイル
├── package.json             # 依存関係
├── tsconfig.json           # TypeScript設定
├── vite.config.ts          # Vite設定
├── tailwind.config.js      # Tailwind設定
└── README.md              # このファイル
```

## 開発環境のセットアップ

### 前提条件

- Node.js (v18以上)
- npm または yarn

### インストール手順

1. リポジトリをクローン
```bash
git clone <repository-url>
cd kakeibo
```

2. 依存関係をインストール
```bash
npm install
```

3. 開発サーバーを起動
```bash
npm run dev
```

4. ブラウザで `http://localhost:5173` にアクセス

## Phase 1: 最小実用機能（MVP）

### 実装済み機能

✅ 支出/収入の登録  
✅ 日付選択  
✅ 金額入力  
✅ カテゴリ選択（デフォルトカテゴリ付き）  
✅ 月単位での表示  
✅ 合計表示（収入、支出、収支）  
✅ データ永続化（LocalStorage）  
✅ 取引の編集・削除  

### デフォルトカテゴリ

**支出カテゴリ**:
- 電気、ガス、水道、家賃、スマホ、食費、日用品、その他

**収入カテゴリ**:
- 給与、賞与、その他収入

## 今後の開発フェーズ

### Phase 2: 固定費の自動計上
- 固定費テンプレート登録機能
- 月初での自動生成
- 自動生成分の識別と手動修正

### Phase 3: 統計の常時計算
- 日平均・月平均支出
- 前月比
- カテゴリ別割合
- グラフ表示

### Phase 4: 予測機能
- 今月の最終支出予測
- 年間見込み
- 機械学習モデルの導入

### Phase 5: UX向上
- 入力補助
- よく使う項目のサジェスト
- レスポンス高速化

## アーキテクチャ設計

### 責務分離
- **UI層**: Reactコンポーネント
- **状態管理**: Zustandストア
- **データ層**: ストレージ抽象化レイヤー
- **ビジネスロジック**: ユーティリティ関数

### 拡張性
- ストレージインターフェースによりクラウド移行が容易
- コンポーネント指向により機能追加が容易
- 型安全な設計により保守性が高い

## テスト

```bash
# 単体テスト実行
npm run test

# ビルドテスト
npm run build

# リントチェック
npm run lint
```

## ライセンス

MIT License
