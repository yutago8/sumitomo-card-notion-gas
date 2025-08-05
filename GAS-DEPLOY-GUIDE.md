# GAS自動デプロイガイド

## 🚀 自動デプロイの使い方

### 基本コマンド

```bash
# 1. クイックデプロイ（推奨）
npm run quick-deploy

# 2. フルデプロイ（対話式）
npm run deploy

# 3. リアルタイム監視デプロイ
npm run watch

# 4. GASエディタを開く
npm run open
```

### 手順

1. **コード修正後の即座反映**
   ```bash
   cd notion-line-gas
   npm run quick-deploy
   ```

2. **GASエディタでテスト実行**
   ```bash
   npm run open
   ```
   - GASエディタが開く
   - `quickEmailParsingTest()` 関数を実行してテスト
   - `runCompleteFixTest()` で全機能テスト

3. **本格運用**
   - `main()` - 日次実行用メイン関数
   - `processEmailsFromPreviousDay()` - メール処理専用

## 📝 修正した内容

### メール解析機能の改善
- ✅ ISO-2022-JPエンコーディング対応
- ✅ 三井住友カードメール専用パターン解析
- ✅ SEVEN-ELEVEN 690円メールの正確な解析
- ✅ 強化されたエラーハンドリング

### 検索条件の拡張
- ✅ 複数の検索パターンでメール検出
- ✅ より包括的なクエリ条件
- ✅ 日付範囲の柔軟な設定

### テスト機能の追加
- ✅ `quickEmailParsingTest()` - メール解析テスト
- ✅ `runCompleteFixTest()` - 全機能テスト
- ✅ `testEmailProcessing()` - 実際のGmail処理テスト

## 🔧 トラブルシューティング

### エラー時の対処

1. **認証エラー**
   ```bash
   npx clasp login
   ```

2. **プッシュ失敗**
   ```bash
   npm run status
   npx clasp pull  # リモートの変更を取得
   npm run push
   ```

3. **デバッグ**
   ```bash
   npm run open
   # GASエディタで実行ログを確認
   ```

## 🎯 次回以降の使い方

**修正→テスト→デプロイの流れ：**

1. ローカルファイル編集
2. `npm run quick-deploy` で即座にGAS反映
3. GASエディタでテスト実行
4. 問題なければ本格運用

これで常に最新のコードがGASに反映されます！