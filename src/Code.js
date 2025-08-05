/**
 * 三井住友カード メール→Notion 自動化システム
 * 
 * 機能:
 * 1. Gmailから三井住友カードの利用通知メールを取得
 * 2. メール内容を解析して購入情報を抽出
 * 3. Notionデータベースに自動登録
 * 4. 結果をLINEに通知
 */

// ===========================================
// メイン処理
// ===========================================

/**
 * 前日のクレジットカードメール処理（メイン関数）
 */
function processEmailsFromPreviousDay() {
  console.log('📧 メール処理開始:', new Date().toLocaleString('ja-JP'));
  
  try {
    const properties = PropertiesService.getScriptProperties();
    const notionToken = properties.getProperty('NOTION_TOKEN');
    const notionDatabaseId = properties.getProperty('NOTION_DATABASE_ID');
    const lineAccessToken = properties.getProperty('LINE_ACCESS_TOKEN');
    const lineGroupId = properties.getProperty('LINE_GROUP_ID');
    
    // 必須設定チェック
    if (!notionToken || !notionDatabaseId) {
      throw new Error('Notion設定が不足しています。setupProperties()を実行してください。');
    }
    
    // 日本時間で前日の日付計算（シンプル版）
    const now = new Date();
    
    // GASのタイムゾーンを利用（appsscript.jsonでAsia/Tokyoに設定済み）
    const today = Utilities.formatDate(now, 'Asia/Tokyo', 'yyyy-MM-dd');
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = Utilities.formatDate(yesterday, 'Asia/Tokyo', 'yyyy-MM-dd');
    
    console.log(`🕘 現在の日本時間: ${Utilities.formatDate(now, 'Asia/Tokyo', 'yyyy/MM/dd HH:mm:ss')}`);
    console.log(`📅 今日: ${today}`);
    console.log(`📅 検索対象日: ${yesterdayStr}`);
    
    // ===== まず既存のNotionデータを取得 =====
    console.log('📊 既存のNotionデータを取得中...');
    const existingNotionData = getPreviousDayNotionData(notionToken, notionDatabaseId, yesterdayStr);
    console.log(`📋 既存Notion件数: ${existingNotionData.length}件`);
    
    // Gmail検索クエリ
    const searchQueries = [
      `from:statement@vpass.ne.jp newer_than:1d`,
      `subject:"ご利用のお知らせ【三井住友カード】" newer_than:1d`,
      `"三井住友カード" "利用" newer_than:2d`
    ];
    
    let allThreads = [];
    
    // メール検索
    for (const query of searchQueries) {
      console.log(`🔍 検索: ${query}`);
      const threads = GmailApp.search(query);
      console.log(`📨 見つかったスレッド: ${threads.length}件`);
      
      threads.forEach(thread => {
        if (!allThreads.find(t => t.getId() === thread.getId())) {
          allThreads.push(thread);
        }
      });
    }
    
    console.log(`📬 合計メール数: ${allThreads.length}`);
    
    let processedCount = 0;
    let successCount = 0;
    const processedEntries = [];
    
    // メール処理
    for (const thread of allThreads) {
      const messages = thread.getMessages();
      
      for (const message of messages) {
        const subject = message.getSubject();
        const body = message.getPlainBody();
        
        // 三井住友カードメールかチェック
        if (subject.includes('ご利用のお知らせ【三井住友カード】') || 
            (body.includes('ご利用内容') && body.includes('ご利用日時'))) {
          
          console.log(`📧 処理中: ${subject}`);
          
          const parsedData = parseEmailContent(body);
          
          if (parsedData && parsedData.date === yesterdayStr) {
            processedCount++;
            
            // 重複チェック
            const isDuplicate = checkDuplicateEntry(notionToken, notionDatabaseId, parsedData);
            if (isDuplicate) {
              console.log(`⚠️ 重複スキップ: ${parsedData.store} ${parsedData.amount}円`);
              continue;
            }
            
            // Notion登録
            const result = addToNotion(notionToken, notionDatabaseId, parsedData);
            
            if (result.success) {
              successCount++;
              processedEntries.push(parsedData);
              console.log(`✅ 登録成功: ${parsedData.store} ${parsedData.amount}円`);
            } else {
              console.error(`❌ 登録失敗: ${result.error}`);
            }
          }
        }
      }
    }
    
    console.log(`✅ メール処理完了: 処理${processedCount}件, 登録${successCount}件`);
    
    // ===== 既存Notionデータ + メール処理結果を統合 =====
    console.log('📊 データを統合してLINE通知を作成中...');
    const resultMessage = createCombinedSummaryMessage(
      yesterdayStr, 
      existingNotionData, 
      processedEntries, 
      successCount
    );
    
    // LINE通知
    if (lineAccessToken && lineGroupId) {
      sendLineMessage(lineAccessToken, lineGroupId, resultMessage);
    }
    
    console.log('📱 前日サマリー送信完了');
    return { 
      success: true, 
      processed: processedCount, 
      registered: successCount,
      existingNotionEntries: existingNotionData.length,
      totalEntries: existingNotionData.length + successCount
    };
    
  } catch (error) {
    console.error('❌ メール処理エラー:', error.message);
    
    // エラー通知
    const properties = PropertiesService.getScriptProperties();
    const lineAccessToken = properties.getProperty('LINE_ACCESS_TOKEN');
    const lineGroupId = properties.getProperty('LINE_GROUP_ID');
    
    if (lineAccessToken && lineGroupId) {
      const errorMessage = `🚨 メール処理エラー\n\n${error.message}`;
      sendLineMessage(lineAccessToken, lineGroupId, errorMessage);
    }
    
    throw error;
  }
}

// ===========================================
// メール解析
// ===========================================

/**
 * メール内容を解析して購入情報を抽出
 */
function parseEmailContent(emailBody) {
  try {
    console.log('📝 メール解析開始');
    
    let date = '';
    let store = '';
    let amount = 0;
    
    // HTMLメール解析を優先
    if (emailBody.includes('<!DOCTYPE') || emailBody.includes('<html')) {
      const htmlResult = parseHTMLEmail(emailBody);
      if (htmlResult) return htmlResult;
    }
    
    // プレーンテキスト解析
    const lines = emailBody.split('\n');
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // 日時検索: "2025/06/10 21:09"
      const dateMatch = line.match(/(\d{4}\/\d{2}\/\d{2})\s+(\d{2}:\d{2})/);
      if (dateMatch && !date) {
        date = dateMatch[1].replace(/\//g, '-');
        time = dateMatch[2];
        console.log(`📅 日付発見: ${date} ${time}`);
      }
      
      // 店舗名検索: 英数字の店舗名
      if (/[A-Z]{3,}/.test(line) && !line.includes('円')) {
        const storeMatch = line.match(/([A-Z][A-Z0-9\-\s]+)/);
        if (storeMatch && !store) {
          const candidate = storeMatch[1].trim();
          if (candidate.length >= 3 && candidate !== 'SEVEN') {
            store = candidate;
            console.log(`🏪 店舗発見: ${store}`);
          }
        }
      }
      
      // 金額検索: "690円"
      if (line.includes('円')) {
        const amountMatch = line.match(/(\d{1,3}(?:,\d{3})*)円/);
        if (amountMatch && !amount) {
          amount = parseInt(amountMatch[1].replace(/,/g, ''), 10);
          console.log(`💰 金額発見: ${amount}円`);
        }
      }
      
      // 必要な情報が揃ったら終了
      if (date && store && amount) break;
    }
    
    if (date && store && amount) {
      console.log(`✅ 解析成功: ${store} ${amount}円 ${date} ${time || ''}`);
      return {
        store: store,
        amount: amount,
        date: date,
        time: time || null,
        payer: 'Yuta' // デフォルト
      };
    } else {
      console.log('❌ 解析失敗 - 必要な情報が不足');
      return null;
    }
    
  } catch (error) {
    console.error('❌ メール解析エラー:', error.message);
    return null;
  }
}

/**
 * HTMLメール解析
 */
function parseHTMLEmail(htmlContent) {
  try {
    const lines = htmlContent.split('\n');
    let date = '', store = '', amount = 0;
    
    for (const line of lines) {
      const cleanLine = line.replace(/<[^>]*>/g, '').trim();
      
      // 日時: "ご利用日時：2025/06/10 21:09"
      if (cleanLine.includes('ご利用日時：')) {
        const dateMatch = cleanLine.match(/ご利用日時：(\d{4}\/\d{2}\/\d{2})\s+(\d{2}:\d{2})/);
        if (dateMatch) {
          date = dateMatch[1].replace(/\//g, '-');
          time = dateMatch[2];
        }
      }
      
      // 店舗名
      if (cleanLine.includes('SEVEN-ELEVEN') || /[A-Z]{3,}/.test(cleanLine)) {
        const storeMatch = cleanLine.match(/([A-Z][A-Z0-9\-\s]+)/);
        if (storeMatch && !store) {
          store = storeMatch[1].trim();
        }
      }
      
      // 金額
      if (cleanLine.includes('円')) {
        const amountMatch = cleanLine.match(/(\d{1,3}(?:,\d{3})*)円/);
        if (amountMatch && !amount) {
          amount = parseInt(amountMatch[1].replace(/,/g, ''), 10);
        }
      }
      
      if (date && store && amount) break;
    }
    
    if (date && store && amount) {
      return { store, amount, date, time: time || null, payer: 'Yuta' };
    }
    return null;
    
  } catch (error) {
    console.error('HTML解析エラー:', error.message);
    return null;
  }
}

// ===========================================
// Notion操作
// ===========================================

/**
 * Notionにデータを追加
 */
function addToNotion(token, databaseId, data) {
  const url = 'https://api.notion.com/v1/pages';
  
  // 日時を組み合わせる
  let dateTimeStr = data.date;
  if (data.time) {
    // ISO 8601形式で日時を組み合わせ（例: 2025-08-05T21:09:00+09:00）
    dateTimeStr = `${data.date}T${data.time}:00+09:00`;
  }
  
  const properties = {
    Name: {
      title: [{ text: { content: data.store } }]
    },
    Price: {
      number: data.amount
    },
    Date: {
      date: { start: dateTimeStr }
    },
    支払者: {
      select: { name: data.payer }
    }
  };
  
  const payload = {
    parent: { database_id: databaseId },
    properties: properties
  };
  
  const options = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(payload)
  };
  
  try {
    const response = UrlFetchApp.fetch(url, options);
    const responseData = JSON.parse(response.getContentText());
    
    if (response.getResponseCode() === 200) {
      return { success: true, data: responseData };
    } else {
      return { success: false, error: responseData.message || 'Notion登録エラー' };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * 重複エントリーをチェック
 */
function checkDuplicateEntry(token, databaseId, data) {
  const url = `https://api.notion.com/v1/databases/${databaseId}/query`;
  
  const options = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify({
      filter: {
        and: [
          { property: 'Name', title: { equals: data.store } },
          { property: 'Price', number: { equals: data.amount } },
          { property: 'Date', date: { equals: data.date } }
        ]
      }
    })
  };
  
  try {
    const response = UrlFetchApp.fetch(url, options);
    const responseData = JSON.parse(response.getContentText());
    return responseData.results && responseData.results.length > 0;
  } catch (error) {
    console.error('重複チェックエラー:', error.message);
    return false;
  }
}

/**
 * 前日のNotionデータを全て取得
 */
function getPreviousDayNotionData(token, databaseId, dateStr) {
  const url = `https://api.notion.com/v1/databases/${databaseId}/query`;
  
  const options = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Notion-Version': '2022-06-28',
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify({
      filter: {
        property: 'Date',
        date: {
          equals: dateStr
        }
      },
      sorts: [
        {
          property: 'Price',
          direction: 'descending'
        }
      ]
    })
  };
  
  try {
    const response = UrlFetchApp.fetch(url, options);
    const responseData = JSON.parse(response.getContentText());
    return responseData.results || [];
  } catch (error) {
    console.error('前日データ取得エラー:', error.message);
    return [];
  }
}

// ===========================================
// LINE通知
// ===========================================

/**
 * LINEメッセージを送信
 */
function sendLineMessage(accessToken, groupId, message) {
  const url = 'https://api.line.me/v2/bot/message/push';
  
  const payload = {
    to: groupId,
    messages: [{ type: 'text', text: message }]
  };
  
  const options = {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json'
    },
    payload: JSON.stringify(payload)
  };
  
  try {
    UrlFetchApp.fetch(url, options);
    console.log('📱 LINE通知送信完了');
  } catch (error) {
    console.error('❌ LINE送信エラー:', error.message);
  }
}

// ===========================================
// 設定・テスト関数
// ===========================================

/**
 * スクリプトプロパティ設定
 */
function setupProperties() {
  console.log('🔧 スクリプトプロパティ設定開始');
  
  const properties = PropertiesService.getScriptProperties();
  
  const settings = {
    'LINE_ACCESS_TOKEN': 'QUj9B17rCSBXsE0+6sX4I/DGpiJbGKUaYOhQDa1x9QkyYLqCBkv28jUvI1LFPkZ7Wzutk+NVnrDOFLxIhhMRh/99Iqzs93kNly6tCAtRoiL014v74p45JiUsfAG9djuRAtw1Jcga1n/9l5aI46dKPQdB04t89/1O/w1cDnyilFU=',
    'LINE_GROUP_ID': 'C7b20b238f2e83502477d1de7ec5f0f16',
    'NOTION_TOKEN': 'secret_2r3ovqAisznE3rb3nyZy79LALtR6FtE16xE7MvrKpPo',
    'NOTION_DATABASE_ID': '108d7616881880169b9fe0de369c3ad1'
  };
  
  properties.setProperties(settings);
  console.log('✅ 設定完了');
  
  // 設定確認
  Object.keys(settings).forEach(key => {
    const value = properties.getProperty(key);
    console.log(`${key}: ${value ? '✅' : '❌'}`);
  });
}

/**
 * Gmail権限設定
 */
function requestGmailPermissions() {
  GmailApp.search('from:me', 0, 1);
  console.log('📧 Gmail権限要求完了');
}

/**
 * 既存Notionデータ + メール処理結果を統合したサマリーメッセージ作成
 */
function createCombinedSummaryMessage(dateStr, existingNotionData, newEmailEntries, newEmailCount) {
  // 全データを統合
  const allEntries = [];
  
  // 既存のNotionデータを追加
  existingNotionData.forEach(item => {
    const name = item.properties.Name?.title?.[0]?.plain_text || '不明';
    const amount = item.properties.Price?.number || 0;
    const dateTime = item.properties.Date?.date?.start || '';
    
    // 時刻を抽出
    let timeStr = '';
    if (dateTime.includes('T')) {
      const timePart = dateTime.split('T')[1];
      if (timePart) {
        timeStr = timePart.substring(0, 5);
      }
    }
    
    allEntries.push({
      name: name,
      amount: amount,
      time: timeStr,
      source: 'existing'
    });
  });
  
  // 新規メール処理結果を追加
  newEmailEntries.forEach(entry => {
    allEntries.push({
      name: entry.store,
      amount: entry.amount,
      time: entry.time || '',
      source: 'new'
    });
  });
  
  // データがない場合
  if (allEntries.length === 0) {
    return `📅 ${dateStr}のデータ\n\nデータがありませんでした。`;
  }
  
  // 金額順でソート（大きい順）
  allEntries.sort((a, b) => b.amount - a.amount);
  
  // 合計金額を計算
  const totalAmount = allEntries.reduce((sum, entry) => sum + entry.amount, 0);
  
  // メッセージを整形
  let message = `📅 ${dateStr}のデータ\n\n`;
  message += `【合計】\n${totalAmount.toLocaleString()}円\n\n`;
  message += `【内訳】\n`;
  
  allEntries.forEach(entry => {
    message += `${entry.name}　${entry.amount.toLocaleString()}円\n`;
  });
  
  return message;
}

