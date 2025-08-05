/**
 * Notion Page Updater
 * 合宿企画ページを詳細化するためのスクリプト
 */

const { Client } = require('@notionhq/client');

// Notion設定
const notion = new Client({
  auth: 'secret_2r3ovqAisznE3rb3nyZy79LALtR6FtE16xE7MvrKpPo',
});

const CAMP_PAGE_ID = '1d3c4ed5a70b4a4e88630439deefe362';

/**
 * 合宿企画ページに詳細コンテンツを追加
 */
async function updateCampPlanningPage() {
  try {
    console.log('=== 合宿企画ページ更新開始 ===');
    
    // 現在のページ内容を取得
    const page = await notion.pages.retrieve({
      page_id: CAMP_PAGE_ID,
    });
    
    console.log(`ページタイトル: ${page.properties.title?.title?.[0]?.plain_text || 'タイトル未設定'}`);
    
    // 詳細コンテンツを追加
    await addDetailedContent();
    
    console.log('✅ ページ更新完了');
    
  } catch (error) {
    console.error('❌ エラー:', error.message);
  }
}

/**
 * 詳細コンテンツをページに追加
 */
async function addDetailedContent() {
  const detailedBlocks = [
    // 合宿概要セクション
    {
      object: 'block',
      type: 'heading_1',
      heading_1: {
        rich_text: [{ type: 'text', text: { content: '🎯 合宿概要' } }]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: { content: '正式名称: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: 'ウルトラAI合宿キャンプ 2025' } }
        ]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: { content: '開催期間: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: '2025年7月19日（土）〜21日（月・祝）' } }
        ]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: { content: '参加者数: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: '8-12名（チーム制：3-4名×3チーム）' } }
        ]
      }
    },
    {
      object: 'block',
      type: 'paragraph',
      paragraph: {
        rich_text: [
          { type: 'text', text: { content: '最終目標: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: '月100万円売上のAIプロダクト開発' } }
        ]
      }
    },
    
    // 事前準備チェックリスト
    {
      object: 'block',
      type: 'heading_1',
      heading_1: {
        rich_text: [{ type: 'text', text: { content: '📋 事前準備チェックリスト' } }]
      }
    },
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: { content: '✅ 参加者必須スキル' } }]
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'プログラミング基礎（HTML/CSS/JavaScript）' } }],
        checked: false
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'AI/機械学習基本概念理解' } }],
        checked: false
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'ビジネス企画・マーケティング基礎' } }],
        checked: false
      }
    },
    
    // 技術環境セットアップ
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: { content: '💻 技術環境セットアップ' } }]
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'ノートPC持参（メモリ8GB以上推奨）' } }],
        checked: false
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'Node.js 18+ インストール' } }],
        checked: false
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'Claude Code導入' } }],
        checked: false
      }
    },
    {
      object: 'block',
      type: 'to_do',
      to_do: {
        rich_text: [{ type: 'text', text: { content: 'Cursor エディタ' } }],
        checked: false
      }
    },
    
    // 使用技術スタック
    {
      object: 'block',
      type: 'heading_1',
      heading_1: {
        rich_text: [{ type: 'text', text: { content: '🛠️ 使用技術スタック詳細' } }]
      }
    },
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: { content: 'ノーコード・ローコード開発' } }]
      }
    },
    {
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: {
        rich_text: [
          { type: 'text', text: { content: 'Bubble: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: 'Webアプリフロントエンド・バックエンド' } }
        ]
      }
    },
    {
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: {
        rich_text: [
          { type: 'text', text: { content: 'Dify: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: 'AIワークフロー・チャットボット構築' } }
        ]
      }
    },
    {
      object: 'block',
      type: 'bulleted_list_item',
      bulleted_list_item: {
        rich_text: [
          { type: 'text', text: { content: 'Bolt: ' }, annotations: { bold: true } },
          { type: 'text', text: { content: '高速プロトタイピング・デプロイ' } }
        ]
      }
    }
  ];
  
  // ブロックを分割して追加（APIの制限対応）
  const chunkSize = 100;
  for (let i = 0; i < detailedBlocks.length; i += chunkSize) {
    const chunk = detailedBlocks.slice(i, i + chunkSize);
    
    await notion.blocks.children.append({
      block_id: CAMP_PAGE_ID,
      children: chunk
    });
    
    console.log(`ブロック ${i + 1}-${Math.min(i + chunkSize, detailedBlocks.length)} 追加完了`);
    
    // API制限回避のため少し待機
    await new Promise(resolve => setTimeout(resolve, 100));
  }
}

/**
 * ページの現在の内容を確認
 */
async function checkCurrentContent() {
  try {
    console.log('=== ページ内容確認 ===');
    
    const blocks = await notion.blocks.children.list({
      block_id: CAMP_PAGE_ID,
    });
    
    console.log(`現在のブロック数: ${blocks.results.length}`);
    
    blocks.results.forEach((block, index) => {
      console.log(`${index + 1}. ${block.type}: ${getBlockText(block)}`);
    });
    
  } catch (error) {
    console.error('❌ エラー:', error.message);
  }
}

/**
 * ブロックからテキストを抽出
 */
function getBlockText(block) {
  switch (block.type) {
    case 'paragraph':
      return block.paragraph.rich_text.map(t => t.plain_text).join('');
    case 'heading_1':
      return block.heading_1.rich_text.map(t => t.plain_text).join('');
    case 'heading_2':
      return block.heading_2.rich_text.map(t => t.plain_text).join('');
    case 'heading_3':
      return block.heading_3.rich_text.map(t => t.plain_text).join('');
    case 'bulleted_list_item':
      return block.bulleted_list_item.rich_text.map(t => t.plain_text).join('');
    case 'to_do':
      return block.to_do.rich_text.map(t => t.plain_text).join('');
    default:
      return `[${block.type}]`;
  }
}

/**
 * スケジュールテーブルを追加
 */
async function addScheduleTable() {
  console.log('スケジュールテーブルを追加中...');
  
  const scheduleBlocks = [
    {
      object: 'block',
      type: 'heading_1',
      heading_1: {
        rich_text: [{ type: 'text', text: { content: '📅 詳細タイムテーブル' } }]
      }
    },
    {
      object: 'block',
      type: 'heading_2',
      heading_2: {
        rich_text: [{ type: 'text', text: { content: '🌅 Day1 (7/19) - アイデア創出・企画フェーズ' } }]
      }
    },
    {
      object: 'block',
      type: 'table',
      table: {
        table_width: 3,
        has_column_header: true,
        has_row_header: false,
        children: [
          {
            object: 'block',
            type: 'table_row',
            table_row: {
              cells: [
                [{ type: 'text', text: { content: '時間' } }],
                [{ type: 'text', text: { content: '内容' } }],
                [{ type: 'text', text: { content: '詳細' } }]
              ]
            }
          },
          {
            object: 'block',
            type: 'table_row',
            table_row: {
              cells: [
                [{ type: 'text', text: { content: '09:00-09:30' } }],
                [{ type: 'text', text: { content: 'オープニング・チェックイン' } }],
                [{ type: 'text', text: { content: '自己紹介・目標共有・ルール説明' } }]
              ]
            }
          },
          {
            object: 'block',
            type: 'table_row',
            table_row: {
              cells: [
                [{ type: 'text', text: { content: '09:30-11:00' } }],
                [{ type: 'text', text: { content: 'アイデア出しワークショップ' } }],
                [{ type: 'text', text: { content: 'ブレインストーミング・問題発見セッション' } }]
              ]
            }
          },
          {
            object: 'block',
            type: 'table_row',
            table_row: {
              cells: [
                [{ type: 'text', text: { content: '11:15-12:30' } }],
                [{ type: 'text', text: { content: '市場調査・競合分析' } }],
                [{ type: 'text', text: { content: '各アイデアの実現性・収益性検討' } }]
              ]
            }
          }
        ]
      }
    }
  ];
  
  await notion.blocks.children.append({
    block_id: CAMP_PAGE_ID,
    children: scheduleBlocks
  });
  
  console.log('✅ スケジュールテーブル追加完了');
}

// 実行関数
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'update';
  
  switch (command) {
    case 'check':
      await checkCurrentContent();
      break;
    case 'update':
      await updateCampPlanningPage();
      break;
    case 'schedule':
      await addScheduleTable();
      break;
    default:
      console.log('使用方法:');
      console.log('  node notion_page_updater.js check    # 現在の内容確認');
      console.log('  node notion_page_updater.js update   # 詳細内容追加');
      console.log('  node notion_page_updater.js schedule # スケジュール追加');
  }
}

if (require.main === module) {
  main().catch(console.error);
}

module.exports = {
  updateCampPlanningPage,
  checkCurrentContent,
  addScheduleTable
};