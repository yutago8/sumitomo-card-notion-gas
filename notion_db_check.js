const { Client } = require('@notionhq/client');

const notion = new Client({
  auth: process.env.NOTION_API_KEY,
});

const DATABASE_ID = '108d7616881880169b9fe0de369c3ad1';

async function checkDatabase() {
  try {
    console.log('=== Notionデータベース構造確認 ===');
    console.log(`データベースID: ${DATABASE_ID}`);
    console.log(`URL: https://www.notion.so/ueno-te/${DATABASE_ID}`);
    
    // データベース情報を取得
    const database = await notion.databases.retrieve({
      database_id: DATABASE_ID,
    });
    
    console.log(`\nデータベース名: ${database.title[0]?.plain_text || 'Unknown'}`);
    console.log(`作成日時: ${database.created_time}`);
    console.log(`最終更新: ${database.last_edited_time}`);
    
    console.log('\n=== プロパティ構造 ===');
    for (const [name, property] of Object.entries(database.properties)) {
      console.log(`\n${name}:`);
      console.log(`  タイプ: ${property.type}`);
      
      if (property.type === 'select' && property.select?.options) {
        console.log(`  選択肢:`);
        property.select.options.forEach(option => {
          console.log(`    - ${option.name} (${option.color})`);
        });
      }
      
      if (property.type === 'number' && property.number?.format) {
        console.log(`  数値フォーマット: ${property.number.format}`);
      }
    }
    
    // 最新のデータを取得
    console.log('\n=== 最新データ (3件) ===');
    const response = await notion.databases.query({
      database_id: DATABASE_ID,
      sorts: [
        {
          timestamp: 'created_time',
          direction: 'descending'
        }
      ],
      page_size: 3
    });
    
    console.log(`総件数: ${response.results.length}件`);
    
    response.results.forEach((page, index) => {
      console.log(`\n${index + 1}. ${page.id}`);
      console.log(`   作成日: ${page.created_time}`);
      
      for (const [propName, propValue] of Object.entries(page.properties)) {
        let displayValue = '';
        
        switch (propValue.type) {
          case 'title':
            displayValue = propValue.title?.[0]?.plain_text || '';
            break;
          case 'number':
            displayValue = propValue.number || 0;
            break;
          case 'select':
            displayValue = propValue.select?.name || 'なし';
            break;
          case 'date':
            displayValue = propValue.date?.start || 'なし';
            break;
          case 'url':
            displayValue = propValue.url || 'なし';
            break;
          case 'rich_text':
            displayValue = propValue.rich_text?.[0]?.plain_text || '';
            break;
          default:
            displayValue = 'その他';
        }
        
        console.log(`   ${propName}: ${displayValue}`);
      }
    });
    
    console.log('\n=== GAS用プロパティマッピング提案 ===');
    const props = database.properties;
    
    const titleProp = Object.keys(props).find(key => props[key].type === 'title');
    const numberProp = Object.keys(props).find(key => props[key].type === 'number');
    const dateProp = Object.keys(props).find(key => props[key].type === 'date');
    const selectProps = Object.keys(props).filter(key => props[key].type === 'select');
    
    console.log('現在のGASコードで使用するプロパティ名:');
    console.log(`商品名: "${titleProp}" (title)`);
    console.log(`金額: "${numberProp}" (number)`);
    console.log(`日付: "${dateProp}" (date)`);
    
    if (selectProps.length > 0) {
      selectProps.forEach((selectProp, index) => {
        console.log(`セレクト${index + 1}: "${selectProp}" (select)`);
        if (props[selectProp].select?.options) {
          console.log(`  選択肢: ${props[selectProp].select.options.map(o => o.name).join(', ')}`);
        }
      });
    }
    
  } catch (error) {
    console.error('エラー:', error);
  }
}

checkDatabase();