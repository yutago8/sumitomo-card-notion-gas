# 三井住友カード→Notion自動化 GAS セットアップガイド

## 🚀 GASエディタでの設定手順

### 1. GASエディタを開く
```
https://script.google.com/d/1fhFEeV8nmc6sdxTRq2PL-i09aVawjRTegrhtur3HV86m_vl32fZX22_v/edit
```

### 2. Gmail APIスコープを追加
GASエディタで以下の手順：

1. **プロジェクト設定** → **スコープ**で以下が含まれているか確認:
   - `https://www.googleapis.com/auth/gmail.readonly`
   - `https://www.googleapis.com/auth/script.external_request`

2. 含まれていない場合、`Code.js`の先頭に以下を追加:
```javascript
/**
 * @OnlyCurrentDoc
 */

// Gmail API スコープを明示的に設定
function requestGmailPermissions() {
  GmailApp.search('from:me', 0, 1); // Gmail権限を要求
}
```

### 3. 必須設定プロパティ

**スクリプトプロパティ**で以下を設定：

```javascript
// setupProperties() 関数を実行して一括設定

// 手動設定する場合：
NOTION_TOKEN=your_notion_integration_token
NOTION_DATABASE_ID=your_notion_database_id  
LINE_ACCESS_TOKEN=your_line_access_token
LINE_GROUP_ID=your_line_group_id
GEMINI_API_KEY=your_gemini_api_key
```

### 4. 初回認証

1. `requestGmailPermissions()` 関数を実行
2. Gmail権限を承認
3. `testEmailProcessing()` でテスト実行

### 5. 自動実行トリガー設定

**トリガー**で以下を設定：
- 関数: `processEmailsFromPreviousDay`
- イベント: 時間主導型
- 時間間隔: 日タイマー
- 時刻: 午前9:00〜10:00

### 6. テスト実行

```javascript
// 1. 基本設定確認
checkSetup()

// 2. Gmail接続テスト  
testEmailProcessing()

// 3. HTML解析テスト
testHTMLEmailParsing()

// 4. 完全テスト
runCompleteFixTest()
```

## 🔧 トラブルシューティング

### Gmail権限エラー
```
「このアプリはGoogleで確認されていません」
→ 「詳細設定」→「安全ではないページに移動」をクリック
```

### スコープエラー
```
Code.jsに requestGmailPermissions() 関数を追加し実行
```

### メール取得失敗
```
三井住友カードメール送信者を確認:
- vpass@netbk.co.jp
- info@vpass.ne.jp  
```

## ✅ 完了後の動作

- **毎日9:00**: 前日の三井住友カードメール自動処理
- **メール発見**: Gemini AI解析→Notion登録→LINE通知
- **メールなし**: 「メールなし」をLINE通知

---

**現在のGASプロジェクト**: Gmail API有効化済み  
**最新コード**: 2025/06/11プッシュ済み