# 🚀 GitHub-GAS連携セットアップガイド

## 📋 現在の状況

clasp CLI認証の問題を回避して、GitHub-GAS連携環境を構築しました。

### ✅ 完了済み
- clasp CLI インストール (v3.0.6-alpha)
- GitHubリポジトリ構造作成
- GitHub Actions自動デプロイ設定
- プロジェクト構成ファイル準備

### 🔧 ファイル構成
```
/home/ubuntu/
├── .clasp.json          # clasp設定ファイル
├── .github/
│   └── workflows/
│       └── deploy.yml   # GitHub Actions設定
├── src/
│   ├── Code.js          # メインGASコード
│   └── appsscript.json  # GAS設定ファイル
├── README.md            # プロジェクト説明
└── .gitignore          # Git除外設定
```

## 🎯 次のステップ

### 1. clasp認証の完了
```bash
# 手動でclasp認証を完了
clasp login

# 既存のGASプロジェクトに接続、または新規作成
clasp create --type standalone --title "Notion-LINE-Gmail Integration"
```

### 2. GitHubリポジトリ作成
```bash
# GitHubでリポジトリ作成後
git remote add origin https://github.com/[username]/notion-line-gas.git
git add .
git commit -m "Initial commit: GitHub-GAS integration setup"
git push -u origin devin/1749351648-github-gas-integration
```

### 3. GitHub Secrets設定
GitHubリポジトリの Settings > Secrets で以下を設定：
- `CLASP_CREDENTIALS`: ~/.clasprc.json の内容

### 4. 自動デプロイテスト
```bash
# コード変更をプッシュしてテスト
git add src/Code.js
git commit -m "Update: test auto-deployment"
git push
```

## 🔄 代替認証方法

### 方法1: ブラウザ認証
1. `clasp login --no-localhost` を実行
2. 表示されたURLをブラウザで開く
3. 認証コードをコピーしてターミナルに貼り付け

### 方法2: 手動設定
1. Google Cloud Consoleでサービスアカウント作成
2. 認証情報をダウンロード
3. `clasp login --creds [credentials.json]`

### 方法3: 既存プロジェクト接続
1. GASエディタでスクリプトIDを取得
2. `.clasp.json`にscriptIdを設定
3. `clasp pull`でコード同期

## 🎊 完成後の機能

### 🔄 自動化ワークフロー
1. **ローカル開発**: VSCode + clasp CLI
2. **バージョン管理**: Git + GitHub
3. **自動デプロイ**: GitHub Actions → GAS
4. **Devin連携**: コード修正 → PR作成 → 自動デプロイ

### 📱 実現される機能
- **リアルタイム開発**: ローカル変更が即座にGASに反映
- **チーム開発**: GitHub経由での共同開発
- **バージョン管理**: 全変更履歴の追跡
- **自動テスト**: GitHub Actionsでのテスト実行
- **Devin自動修正**: AIによる自動コード修正・デプロイ

## 🚨 トラブルシューティング

### clasp認証エラー
```bash
# キャッシュクリア
rm -rf ~/.clasprc.json
clasp login
```

### GitHub Actions失敗
- Secretsの設定確認
- clasp認証情報の有効性確認
- GASプロジェクトの権限確認

**完全自動化された開発環境の実現まであと一歩！** 🎉
