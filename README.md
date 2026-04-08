# Hong Kong School Information App (香港學校資訊應用程式)

A minimalist cross-platform mobile application built with React Native and Expo to search and filter Hong Kong school data.
一個基於 React Native 和 Expo 開發的跨平台移動應用程式，用於搜尋和篩選香港學校資料。

---

## 🚀 Key Features (主要功能)

* **Real-time Search**: Search schools by English or Chinese names.
    **即時搜尋**：可透過中英文名稱搜尋學校。
* **Dual-Filter System**: Filter by District and School Category.
    **雙重篩選**：按分區和學校類別進行篩選。
* **Bilingual Interface**: Support for instant English/Chinese toggling.
    **雙語介面**：支援中英文即時切換。
* **Interactive Details**: Direct links to phone calls, Google Maps, and school websites.
    **互動詳情**：提供撥打電話、Google 地圖導航及開啟學校網站功能。

## 🛠️ Tech Stack (技術棧)

* **Framework**: Expo (React Native)
* **Routing**: Expo Router
* **Language**: TypeScript
* **Data Source**: Hong Kong EDB Open Data (JSON API)

## 📦 Installation & Setup (安裝與啟動)

1.  **Extract the project zip file**
    解壓縮專案壓縮檔
2.  **Install dependencies (安裝依賴項)**
    ```bash
    npm install
    ```
3.  **Start the application (啟動程式)**
    ```bash
    npx expo start
    ```
4.  **Run on Device (在手機運行)**
    * Scan the QR code with **Expo Go** app (Android/iOS).
    * 使用 **Expo Go** 應用程式掃描 QR code。

## 📁 Project Structure (專案結構)

* `/app`: Contains navigation layout and the main index screen. (包含路由佈局與主畫面)
* `/assets`: Images and icons used in the app. (應用程式圖示與資源)
* `app.json`: Expo configuration file. (Expo 設定檔)
* `package.json`: Project dependencies and scripts. (專案套件與腳本)

---
*Developed for 3132GP Mobile Application Project.*