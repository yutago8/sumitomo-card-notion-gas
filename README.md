# 三井住友カード → Notion 自動化システム

## 📋 概要

三井住友カードの利用通知メールを自動でNotionデータベースに登録し、前日の支出をLINEで通知するGoogle Apps Script（GAS）システムです。

## ✨ 機能

- **📧 自動メール処理**: 三井住友カードの利用通知メールを自動検索・解析
- **🤖 AI解析**: メール内容から店舗名、金額、利用日時を自動抽出
- **📝 Notion自動登録**: 解析結果をNotionデータベースに自動保存（重複チェック付き）
- **📱 LINE通知**: 前日の支出合計と内訳をLINEグループに毎日通知
- **🕘 日本時間対応**: 日本時間での正確な日付処理
- **🔄 データ統合**: メール経由・手動入力・他システム経由の全データを統合

## 🎯 通知例

```
📅 2025-08-04のデータ

【合計】
48,373円

【内訳】
セブ航空券　48,031円
AEON GROUP　342円
```

## 🏗️ システム構成

```
Gmail API → メール検索・取得
     ↓
メール解析（HTML/プレーンテキスト対応）
     ↓
Notion API → データベース登録
     ↓
既存Notionデータと統合
     ↓
LINE Messaging API → グループ通知
```

## 📁 ファイル構成

```
src/
├── Code.js           # メイン処理（556行）
└── appsscript.json   # GAS設定（Gmail API有効化）
```

## 🚀 セットアップ

### 1. GASプロジェクト作成

1. [Google Apps Script](https://script.google.com/) にアクセス
2. 新しいプロジェクトを作成
3. `Code.js` の内容をコピー&ペースト
4. `appsscript.json` の内容を置き換え

### 2. 権限設定

```javascript
// 実行順序
1. requestGmailPermissions()  // Gmail読み取り権限
2. setupProperties()          // 設定値登録
```

### 3. 環境変数設定

スクリプトプロパティで以下を設定：

```javascript
LINE_ACCESS_TOKEN      // LINE Bot のアクセストークン
LINE_GROUP_ID         // 送信先のLINEグループID
NOTION_TOKEN          // Notion APIトークン
NOTION_DATABASE_ID    // NotionデータベースID
```

### 4. Notionデータベース設定

以下のプロパティを持つデータベースを作成：

| プロパティ名 | タイプ | 説明 |
|------------|--------|------|
| Name | タイトル | 店舗名 |
| Price | 数値 | 金額 |
| Date | 日付 | 利用日時（時刻含む） |
| 支払者 | セレクト | 支払者（Yuta/Mana等） |

### 5. 自動実行設定

**トリガー設定**:
- 関数: `processEmailsFromPreviousDay`
- イベント: 時間主導型 → 日タイマー
- 時刻: 午前9:00〜10:00（推奨）

## 🔧 使用方法

### 手動実行

```javascript
processEmailsFromPreviousDay() // メール処理実行
```

### 初回設定

```javascript
setupProperties()              // 設定値登録
requestGmailPermissions()      // Gmail権限取得
```

## 📊 処理フロー詳細

### 1. 前日データ取得
- Notionから前日分のデータを先に取得
- 既存の支出データを確保

### 2. メール検索・処理
```javascript
// 検索クエリ例
"from:statement@vpass.ne.jp newer_than:1d"
"subject:\"ご利用のお知らせ【三井住友カード】\" newer_than:1d"
```

### 3. メール解析
- **HTMLメール**: `ご利用日時：2025/08/05 21:09` 形式
- **プレーンテキスト**: ISO-2022-JPエンコーディング対応
- **抽出項目**: 日付、時刻、店舗名、金額

### 4. Notion登録
```javascript
// 日時をISO 8601形式で保存
"2025-08-05T21:09:00+09:00"
```

### 5. データ統合とLINE通知
- 既存Notionデータ + 新規メール処理結果を統合
- 金額順（降順）でソート
- LINE Messaging APIで通知送信

## 🔄 データ統合の特徴

### 問題解決
- **タイムラグ対応**: Notion登録直後の検索で取得できない問題を解決
- **完全性保証**: 全ての登録経路（メール・手動・他システム）のデータを含む
- **リアルタイム統合**: メール処理結果を即座に既存データと統合

### 処理順序
```
1. 既存Notionデータ取得
2. メール検索・解析
3. Notion登録
4. データ統合（既存 + 新規）
5. LINE通知送信
```

## 🛡️ セキュリティ機能

- **重複防止**: 店舗名・金額・日付での重複チェック
- **エラーハンドリング**: 包括的なエラー処理とLINE通知
- **データ検証**: 必須項目の存在確認

## 📈 ログ出力

```
🕘 現在の日本時間: 2025/08/05 09:00:00
📊 既存のNotionデータを取得中...
📋 既存Notion件数: 3件
🔍 検索: from:statement@vpass.ne.jp newer_than:1d
📨 見つかったスレッド: 1件
📧 処理中: ご利用のお知らせ【三井住友カード】
✅ 解析成功: AEON GROUP 342円 2025-08-04 15:30
✅ 登録成功: AEON GROUP 342円
📊 データを統合してLINE通知を作成中...
📱 前日サマリー送信完了
```

## 🔧 カスタマイズ

### メール検索の調整
```javascript
const searchQueries = [
  'from:statement@vpass.ne.jp newer_than:1d',
  'subject:"ご利用のお知らせ【三井住友カード】" newer_than:1d',
  // 追加検索条件
];
```

### 通知形式の変更
`createCombinedSummaryMessage()` 関数で通知フォーマットをカスタマイズ可能

## 📄 ライセンス

MIT License

## 🤝 コントリビューション

1. このリポジトリをフォーク
2. 機能ブランチを作成 (`git checkout -b feature/amazing-feature`)
3. 変更をコミット (`git commit -m 'Add amazing feature'`)
4. ブランチにプッシュ (`git push origin feature/amazing-feature`)
5. プルリクエストを作成

## 📞 サポート

- **Issues**: バグ報告や機能要望
- **Discussions**: 使用方法の質問や相談

## 🎉 更新履歴

### v1.0.0 (2025-08-05)
- 初回リリース
- 三井住友カードメール自動処理機能
- Notion統合とLINE通知
- 日本時間対応
- データ統合機能

---

**🚀 毎日の支出管理を自動化して、お金の流れを見える化しましょう！**