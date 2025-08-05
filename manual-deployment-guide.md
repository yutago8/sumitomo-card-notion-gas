# 🚀 Manual Deployment Guide - GitHub-GAS Integration

## ✅ Current Status
- **Script ID configured**: `1fhFEeV8nmc6sdxTRq2PL-i09aVawjRTegrhtur3HV86m_vl32fZX22_v`
- **GitHub repository**: https://github.com/yutago8/notion-line-gas
- **Local code**: Sanitized and ready for deployment
- **Issue**: clasp authentication blocked due to localhost connectivity

## 🔧 Manual Deployment Steps

### Step 1: Copy Code to GAS Editor
1. **Open your GAS project**:
   - https://script.google.com/d/1fhFEeV8nmc6sdxTRq2PL-i09aVawjRTegrhtur3HV86m_vl32fZX22_v/edit

2. **Replace existing code**:
   - Select all existing code in Code.gs
   - Copy content from `src/Code.js` in this repository
   - Paste into GAS editor

3. **Update credentials**:
   ```javascript
   // Replace placeholders with actual values
   'LINE_ACCESS_TOKEN': 'QUj9B17rCSBXsE0+6sX4I/DGpiJbGKUaYOhQDa1x9QkyYLqCBkv28jUvI1LFPkZ7Wzutk+NVnrDOFLxIhhMRh/99Iqzs93kNly6tCAtRoiL014v74p45JiUsfAG9djuRAtw1Jcga1n/9l5aI46dKPQdB04t89/1O/w1cDnyilFU=',
   'LINE_GROUP_ID': 'C7b20b238f2e83502477d1de7ec5f0f16',
   'NOTION_TOKEN': 'secret_2r3ovqAisznE3rb3nyZy79LALtR6FtE16xE7MvrKpPo',
   'NOTION_DATABASE_ID': '108d7616881880169b9fe0de369c3ad1',
   'GEMINI_API_KEY': 'AIzaSyD3T5YaylhVW9dAcpBw3NTIogMmQvAP0Iw'
   ```

### Step 2: Configure Advanced Services
1. **Enable Gmail API**:
   - GAS Editor → Services → Gmail API → Add

2. **Set timezone**:
   - Project Settings → Time zone: Asia/Tokyo

### Step 3: Test Functions
Execute in order:
```javascript
1. setupPropertiesBasic()     // Set credentials
2. checkSetup()              // Verify configuration
3. quickTest()               // Test LINE integration
4. testGeminiAnalysis()      // Test AI analysis
5. troubleshoot()            // Full system check
```

### Step 4: Set Up Triggers
1. **Daily notification** (7:00 AM):
   - Function: `main`
   - Event: Time-driven
   - Day timer: Every day 7:00-8:00

2. **Email processing** (2:00 AM):
   - Function: `processEmailsFromPreviousDay`
   - Event: Time-driven
   - Day timer: Every day 2:00-3:00

3. **LINE webhook**:
   - Function: `doPost`
   - Event: From web
   - Deploy as web app with execute permissions for "Anyone"

## 🔄 Future Automation Options

### Option 1: GitHub Actions with API
- Use Google Apps Script API directly
- Bypass clasp CLI authentication issues
- Automated deployment on git push

### Option 2: Webhook Sync
- GAS receives GitHub webhook
- Auto-pulls latest code from repository
- Bidirectional synchronization

### Option 3: Manual Sync Workflow
- Periodic manual code updates
- Version control through GitHub
- Documentation-driven deployment

## 🎯 Expected Results

After manual deployment:
- ✅ LINE webhook responds to all messages
- ✅ Gemini AI analyzes and registers expenses
- ✅ Daily Notion data retrieval and notifications
- ✅ Credit card email processing
- ✅ 3-minute cancellation feature
- ✅ Comprehensive error handling and logging

## 🚨 Important Notes

1. **Security**: Never commit actual credentials to GitHub
2. **Testing**: Always test functions before setting up triggers
3. **Monitoring**: Check execution logs regularly
4. **Updates**: Manually sync code changes from GitHub

**This manual approach ensures full functionality while bypassing authentication issues!** 🎉
