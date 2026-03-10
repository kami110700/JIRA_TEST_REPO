# オセロ (Othello / Reversi)

ブラウザで動作するオセロゲームです。サーバー不要 — `index.html` をそのまま開くだけで遊べます。

## 遊び方

1. `index.html` をブラウザで開く
2. 対戦モードと難易度を選択
3. 黒石を置いてゲーム開始

## 機能

- **対戦モード**: 人 vs 人 / 人 vs CPU / CPU vs 人
- **難易度**: やさしい (ランダム) / ふつう (ミニマックス深さ4) / むずかしい (ミニマックス深さ6)
- **AI**: ミニマックス法 + アルファベータ枝刈り + 位置重みテーブル
- 有効な手のハイライト表示
- パス処理・ゲーム終了判定
- レスポンシブ対応 (スマートフォン可)

## GitHub Pages での公開

1. リポジトリを GitHub にプッシュ
2. Settings → Pages → Source を `main` ブランチに設定
3. 自動的に `https://<user>.github.io/<repo>/` で公開される

## ファイル構成

```
othello/
├── index.html   # メインHTML
├── style.css    # スタイル
├── script.js    # ゲームロジック・AI
└── README.md
```
