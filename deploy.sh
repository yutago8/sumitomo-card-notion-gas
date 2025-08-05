#!/bin/bash

# Notion LINE GAS 自動デプロイスクリプト

echo "🚀 Notion LINE GAS 自動デプロイ開始"

# 1. 現在の状態確認
echo "📋 現在の状態確認..."
npx clasp status

# 2. GASに変更をプッシュ
echo "📤 GASに変更をプッシュ中..."
npx clasp push

if [ $? -eq 0 ]; then
    echo "✅ プッシュ成功"
    
    # 3. GASエディタを開く（必要に応じて）
    echo "🌐 GASエディタを開きますか？ (y/n)"
    read -r response
    if [[ "$response" =~ ^([yY][eE][sS]|[yY])$ ]]; then
        npx clasp open
    fi
    
    echo "🎉 デプロイ完了！"
    echo ""
    echo "📝 次のステップ:"
    echo "1. GASエディタで関数を確認"
    echo "2. テスト関数を実行: quickEmailParsingTest()"
    echo "3. 本格運用: main() または processEmailsFromPreviousDay()"
    
else
    echo "❌ プッシュ失敗"
    echo "エラーを確認してください"
    exit 1
fi