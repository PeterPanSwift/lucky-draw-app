# 🎲 幸運抽獎應用程式

一個美觀、功能完整的線上抽獎應用程式，支援 CSV 檔案上傳、多人抽獎、重複資料過濾等功能。

## ✨ 功能特色

- 📤 **檔案上傳**：支援拖拉或點擊上傳 CSV 檔案
- 🎯 **多人抽獎**：一次可抽取 1-100 位中獎者
- 🔄 **重複過濾**：自動過濾重複的參與者資料
- 📊 **即時統計**：顯示參與者人數和中獎者統計
- 🎨 **美觀介面**：現代化的響應式設計
- 📱 **手機適配**：完美支援行動裝置
- 🏆 **歷史記錄**：保存所有中獎者的歷史記錄
- ⚙️ **彈性設定**：可選擇中獎後是否從名單移除

## 🚀 線上使用

**⚠️ 需要手動啟用 GitHub Pages**

請依照以下步驟啟用：

### 📋 啟用步驟：
1. 前往 [儲存庫設定](https://github.com/PeterPanSwift/lucky-draw-app/settings/pages)
2. 在 **Source** 選擇：`Deploy from a branch`
3. 選擇分支：`main` 
4. 選擇資料夾：`/ (root)`
5. 點擊 **Save**

### 🌐 啟用後網址：
**https://peterpanswift.github.io/lucky-draw-app/**

## 🛠️ 本地運行

1. 下載專案檔案
2. 直接用瀏覽器開啟 `index.html` 檔案
3. 上傳 CSV 檔案開始抽獎！

## 📋 CSV 檔案格式

支援標準的 CSV 格式，第一列為欄位名稱：

```csv
姓名,部門,員工編號
張三,資訊部,001
李四,行銷部,002
王五,業務部,003
```

## 🎮 使用方法

1. **上傳檔案**：點擊或拖拉 CSV 檔案到上傳區域
2. **設定選項**：
   - 選擇是否在中獎後從名單移除
   - 選擇是否過濾重複資料
   - 設定要抽取的人數（1-100人）
3. **開始抽獎**：點擊「開始抽獎」按鈕
4. **查看結果**：系統會顯示中獎者資訊和歷史記錄

## 🔧 技術架構

- **純前端**：HTML5 + CSS3 + JavaScript (ES6+)
- **CSV 解析**：Papa Parse 函式庫
- **工具函式**：Lodash 函式庫
- **響應式設計**：支援各種螢幕尺寸
- **現代瀏覽器**：支援所有主流瀏覽器

## 📁 檔案結構

```
lucky-draw-app/
├── index.html          # 主頁面
├── styles.css         # 樣式檔案
├── script.js          # JavaScript 功能
├── sample.csv         # 示例資料
├── README.md          # 說明文件
└── LICENSE           # 授權條款
```

## 📄 授權

本專案採用 MIT 授權條款 - 詳見 [LICENSE](LICENSE) 檔案

## 🤝 貢獻

歡迎提交 Issue 和 Pull Request！

## 🚨 重要提醒

**目前 GitHub Pages 尚未啟用，需要手動設定**

請點擊 [這裡](https://github.com/PeterPanSwift/lucky-draw-app/settings/pages) 前往設定頁面啟用 GitHub Pages。

---

**開發者**: [PeterPanSwift](https://github.com/PeterPanSwift)  
**建立時間**: 2025年9月