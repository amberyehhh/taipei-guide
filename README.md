# taipei-guide

[![test](https://github.com/amberyehhh/taipei-guide/actions/workflows/test.yml/badge.svg)](https://github.com/amberyehhh/taipei-guide/actions/workflows/test.yml)

供不識中文者獨自搭乘台鐵使用的手機網頁指南，介面為越南文與中文。涵蓋取票、搭車、下車、問路與求助。

線上版（範例資料）：https://amberyehhh.github.io/taipei-guide/

## ✨ UI/UX 設計重構與產品思考 (Design Refactor & Product Thinking)

本次全面改版要解決的是**不識中文的越南籍旅客獨自搭台鐵時的認知負荷**：在月台趕車、手上提著行李，沒有餘裕讀滿版的雙語資訊。介面從車站指示牌風格改為黑白灰，並由同一隻小黑貓帶著使用者走完每一步。

* **資訊減法與單語化降噪 (Cognitive Load Reduction)**：預設模式下，操作按鈕與設定彈窗只顯示**越南文**，行高依上下重音符號調整。**繁體中文**只留在站名比對、車次、全螢幕問路卡與 SOS，供出示給台灣人看。
* **實體票券視覺階層與情感化設計 (Tactile Hierarchy & Emotional UX)**：冷灰白底（`#EFEFEF`）搭配半透明的白色玻璃票卡與純白主按鈕（`#FFFFFF`），文字為黑色（`#111111`）。整個介面的按鈕只有 `SOS` 是紅色（`#C93B3B`）。同一隻 3D 小黑貓出現在「取票、區間車、自強號、車上、出站」五個步驟。
* **情境防呆與離線優先架構 (Contextual Safety & Offline-First)**：`SOS` 點了直接出現，沒有進場動畫；連按主按鈕只會前進一步。維持零建置的單一 `index.html`，純函式有單元測試（`node test/run.mjs`）。連網開過一次後，Service Worker（`sw.js`）讓路線、車票、問路與 SOS 在斷網時照常打開；取票影片與家人同步仍需要網路。

### English Summary

* **Monolingual Noise Reduction**: Removed the bilingual slash labels from UI controls. The default interface is **Vietnamese-only**, with line heights tuned for diacritics. **Traditional Chinese** is reserved for station matching, train numbers, full-screen cards shown to staff, and SOS.
* **Tactile Ticket Hierarchy & Emotional UX**: An off-white canvas (`#EFEFEF`) carries translucent white glass ticket cards and a single white primary button (`#FFFFFF`) with black text (`#111111`). `SOS` is the only red button (`#C93B3B`). The same 3D black cat appears in all five steps.
* **Contextual Safety & Offline-First**: SOS opens with no entrance animation, and rapid taps on the primary button advance only one step. The app stays a zero-build single file with unit tests (`node test/run.mjs`). After one online visit, the Service Worker (`sw.js`) keeps the route, tickets, phrase cards and SOS available offline. The pickup video and family sync still need a connection.

### 新版：液態玻璃設計

| 主行程票卡 | 取票教學彈窗 | 全螢幕問路卡 | SOS 求助 |
| :---: | :---: | :---: | :---: |
| <img src="docs/images/01-main-card.png" width="200" alt="主行程票卡：09:00 臺南到臺北，5 車 10 號"> | <img src="docs/images/02-ticket-guide.png" width="200" alt="7-ELEVEN 取票教學的玻璃彈窗，附操作影片"> | <img src="docs/images/03-show-card.png" width="200" alt="全螢幕中文問路卡，出示給站務員看"> | <img src="docs/images/04-sos.png" width="200" alt="SOS 求助頁，大字寫著我迷路了"> |

截圖均為範例資料。

### 舊版：v1 車站牌風格

| 路線 | 下車提醒 | 問路卡 | SOS |
| :---: | :---: | :---: | :---: |
| <img src="docs/1-route.png" width="200" alt="v1 路線"> | <img src="docs/2-get-off.png" width="200" alt="v1 下車提醒"> | <img src="docs/3-cards.png" width="200" alt="v1 問路卡"> | <img src="docs/4-sos.png" width="200" alt="v1 SOS"> |

## 版本紀錄

| v1 | v2 | v3 | v4 |
| --- | --- | --- | --- |
| ![v1 車票頁](docs/version-v1.png) | ![v2 取票步驟](docs/version-v2.png) | ![v3 問路面板](docs/version-v3.png) | ![v4 墨綠版](docs/version-v4.png) |
| 2026-12-14 | 2026-12-26 | 2026-12-26 | 2026-12-26 |

| v5 | v6 | v7 | v8 |
| --- | --- | --- | --- |
| ![v5 霧霾藍版](docs/version-v5.png) | ![v6 霧灰純白版](docs/version-v6.png) | ![v7 場景版](docs/version-v7.png) | ![v8 滑動取票版](docs/version-v8.png) |
| 2026-12-26 | 2026-12-26 | 2026-12-26 | 2026-12-26 |

| v9 | v10 |
| --- | --- |
| ![v9 玻璃版](docs/version-v9.png) | ![v10 票卡版](docs/version-v10.png) |
| 2026-12-27 | 2026-12-27 |

**v1**：路線、車票、問路卡分成三個分頁，SOS 獨立一個按鈕。

**[v2](https://github.com/amberyehhh/taipei-guide/tree/v2.0/v2)**：重做畫面，功能沿用 v1。拿掉分頁，一個畫面只放現在這一步，每一步配一隻動作不同的黑熊。試用草稿時一時找不到問路，所以把「問路」移到主要按鈕旁邊，也刪掉多餘的標籤和說明。

**[v3](https://github.com/amberyehhh/taipei-guide/tree/v3.0/v3)**：步驟和文字與 v2 相同。問路改成從底部升起的半透明面板，點外面就關；按下打卡鈕會變成 ✓，飛到完成的那一步。

**[v4](https://github.com/amberyehhh/taipei-guide/tree/v4.0/v4)**：版面從零重畫。每一步是一張卡，只放一個大字和一張圖，例如 `4 [5] 6` 標出要上的車廂。問路時，點哪一句，那一句就放大成整頁。

**[v5](https://github.com/amberyehhh/taipei-guide/tree/v5.0/v5)**：功能和圖解沿用 v4。墨綠看起來刺眼，改成霧霾藍和象牙白，並加入小黑貓。

**[v6](https://github.com/amberyehhh/taipei-guide/tree/v6.0/v6)**：v5 的小方框還是太多，所以拿掉外框和底色，改用大字和細線分隔。黑貓只留在「取票」和「快到站」兩張卡。

**[v7](https://github.com/amberyehhh/taipei-guide/tree/v7.0/v7)**：v6 每張卡空白太多，換步驟也要等約 1.3 秒。改成上半部放 3D 黑貓場景，下半部集中放這一步的資訊，按鈕位置固定，約 0.3 秒換完。

**[v8](https://github.com/amberyehhh/taipei-guide/tree/v8.0/v8)**：v7 的取票資訊排成格子，看起來像表單。改成只突出訂票代碼，手續費縮成小字；取票要滑到底才算完成，避免誤按。SOS 拿掉紅色頂帶，加上目前車次和打電話給家人的按鈕（原型還不會撥出）。

**[v9](https://github.com/amberyehhh/taipei-guide/tree/v9.0/v9)**：v8 的貓佔掉半個畫面，改成右上角的小場景，版面留給車次和時間。返回、中文、SOS 和底部導覽改成浮起的玻璃按鈕，「第幾步」的文字換成頂端五段細線。問句可以按鈕唸出來。

**[v10](https://github.com/amberyehhh/taipei-guide/tree/v10.0/v10)**：v9 每一步有四到六個欄位要讀。改成一張白色票卡，上面一個大字，虛線下最多三項資訊。每一步的小黑貓姿勢不同，從票卡上緣探出來；換步驟時舊票抽走、新票滑入。

目前的線上版是 2026-12-28 的改版，也就是最上方介紹的版本；v2 到 v10 是過程中的原型，沒有上線。以下各節寫於 v1，與現況不同之處另外標明。線上版已在 iPhone 實機（Safari）檢查畫面、操作與中文語音。

## 背景

使用者為越南籍，不識中文，首次獨自搭乘台鐵（臺南 ↔ 臺北，來回各一趟）。行程中有三個主要障礙：

- 車票須先至超商 ibon 機台取票，操作畫面為中文。
- 月台、車次、下車站均以中文標示。
- 發生狀況時無法以中文詢問。

對應的做法：把行程拆成一次一步，取票附操作影片，要問人時直接把中文字卡給對方看。

## 架構

```mermaid
flowchart TD
  subgraph S["開啟與離線"]
    A["使用者打開專屬連結"] --> B["sw.js 先抓網路上的最新版"]
    B -- "成功" --> C["顯示頁面，並更新快取"]
    B -- "失敗或超過 3 秒" --> D["改用手機裡的快取"]
    C --> E["從網址 # 後面讀出行程<br>存進 localStorage"]
    D --> E
  end
  subgraph N["通知家人"]
    F["按「已上車」"] --> G["訊息先放進待送清單<br>localStorage"]
    G --> H{"送得出去嗎"}
    H -- "可以" --> I["ntfy.sh<br>以房號分頻道"]
    H -- "沒有網路" --> J["留在清單<br>重新連上後補送"]
    J --> H
    I -- "即時接收" --> K["家人的手機"]
    I -- "切回頁面時補抓 2 小時內的訊息" --> K
  end
  E --> F
```

`#` 後面的內容瀏覽器不會送到伺服器，所以行程和訂票代碼不會經過 GitHub Pages、快取或 ntfy.sh。

## 功能

- **路線**：將行程拆為逐步任務，一次顯示一步。使用者按「已上車」後，家人端即時收到進度。重置進度時，同步通知家人。
- **車票**：顯示車次、座位、訂票代碼，附 7-ELEVEN 取票步驟與 ibon 操作影片。已取票的車票改顯示提示，可隨時切回。
- **下車提醒**：搭乘自強號後，頁面顯示下車時間與大字站名比對（板橋 → 臺北）。
- **問路卡**：23 句中文常用句，分為車票、月台、車上、找路四組。點選後全螢幕放大並以中文朗讀。車次與車廂號依車票自動帶入。
- **SOS**：全螢幕顯示「我迷路了，請幫我跟家人說這裡是哪裡」，附目前車次與開啟 Zalo 的按鈕。
- **雙語切換**：越南文為預設，中文供對方閱讀。

## 使用

公開網址顯示**範例資料**（車次、座位、代碼均為虛構），左上角標示「Dữ liệu mẫu」（範例資料），且不會連線同步。

真實行程不放在本 repo。以本機檔案描述行程，再產生專屬連結：

```
node tools/make-link.mjs trip.local.json https://amberyehhh.github.io/taipei-guide/
```

`trip.local.json` 格式如下（`.gitignore` 已排除，不會進入版本控制）：

```json
{
  "room": "123456",
  "tickets": [
    { "code": "0000001", "dateZh": "6/15（二）", "dateVi": "15/6 · Thứ 3",
      "trainZh": "自強號 123 次", "trainVi": "Tàu Tze-Chiang số 123",
      "fromZh": "臺南", "fromVi": "Đài Nam", "toZh": "臺北", "toVi": "Đài Bắc",
      "departTime": "09:00", "arriveTime": "12:30", "prevZh": "板橋", "prevEn": "Banqiao", "toEn": "Taipei",
      "seatZh": "5 車 10 號", "seatVi": "Toa 5 · Ghế 10" },
    { "...": "第二張票，欄位相同（seat、prev、toEn 可省略）" }
  ]
}
```

工具輸出兩條連結：給使用者的（帶 `k=1`，隱藏通知設定）與給家人的。連結 `#d=` 後方為編碼後的行程，瀏覽器不會將 `#` 之後的內容送到伺服器。使用者開啟一次後，行程也會存在該手機內。家人端與使用者使用相同房號，即可收到打卡訊息。

## 設計決策

**行程資料不進 repo**
- 選擇：公開頁面只放範例；真實行程編碼後附在連結 `#` 之後。
- 理由：repo 公開，且會作為作品展示；訂票代碼、日期與座位屬於個人行程。
- 捨棄：改為私有 repo（作品無法公開展示）。

**SOS 不提供電話欄位**
- 選擇：第一行大字顯示求助句，完整說明縮小置於下方。
- 理由：使用者可透過母親的 Zalo 自行聯絡。
- 捨棄：撥號按鈕、家人電話欄。

**下車提醒僅做站名比對**
- 選擇：大字顯示「板橋 → 臺北」與一句指示。
- 理由：使用者以站名比對即可判斷，操作越少越好。
- 捨棄：只列到站時間，由使用者自行對照時間判斷。

**問路卡依情境分組，點選後放大**
- 選擇：四個情境分組，單句點選後全螢幕顯示。
- 理由：查找快速，展示給對方時字體足夠大。
- 捨棄：整句全部展開；依路段分組（四條路線的句子合併去重後，依路段分組會遺漏句子）。

**視覺採車站指示牌風格**（v1；改版後換成黑白灰與小黑貓，見最上方）
- 選擇：白底、藍色路線、細線清單，每個畫面一個主要按鈕。
- 理由：粉彩與貼紙風格試作後，使用者認為有 AI 生成感。
- 捨棄：吉祥物、積分顯示、漸層、色塊堆疊。

**單一 HTML，不用框架**
- 選擇：原生 JS 寫在一個 HTML 檔，樣式與動畫套件都內嵌；場景圖與語音是獨立檔案。
- 理由：使用者在外面用行動網路，離線時由 `sw.js` 存下頁面、圖片和語音檔就能打開。
- 效能：原本把 21 張 WebP 以 base64 內嵌，`index.html` 有 845 KB。抽到 `assets/scene/` 後剩 322 KB，壓縮後的下載量從約 490 KB 降到約 102 KB；圖片存進快取，之後打開不用重新下載。
- 代價：將近三千行，改一處要在同一個檔案裡找。下一步是把規則、同步、畫面拆成不同檔案。
- 捨棄：React 或 Vue（要多一套建置流程，畫面只有三個分頁加一個 SOS）。

**同步用 ntfy.sh，不自建後端**
- 選擇：公開的訊息服務，用六位數房號分頻道。
- 理由：只有家人之間使用，只傳「做到哪一步」，不需要帳號和資料庫。
- 代價：知道房號的人可以讀取或偽造訊息，所以訂票代碼不寫進訊息。
- 捨棄：自建伺服器與登入。

**通知僅供家人端使用**
- 選擇：使用者連結帶 `k=1`，不顯示通知設定。
- 理由：通知僅由家人端接收。
- 捨棄：兩端共用同一介面。

## 限制

| 項目 | 說明 |
|---|---|
| 離線使用 | 連網開過一次後，離線可重新打開（`sw.js`）；取票影片需要網路。聊天軟體內建的瀏覽器可能不支援，請用 Safari 或 Chrome 開 |
| 行程資料保存 | 行程存在連結與該手機內。瀏覽器清除網站資料後，須重新用連結開啟 |
| 前一站提示 | 需自行填入 `prevZh`（目的地的前一個停靠站），資料來源為臺鐵官網車次查詢；時刻異動時須人工更新 |
| 後端與登入 | 無。進度同步使用公開服務 ntfy.sh，以六位數房號分頻道 |
| 同步隱私 | 知道房號者可讀取或偽造打卡訊息；訂票代碼不寫入訊息 |
| 樣式 | Tailwind 已預先編譯並內嵌，repo 內沒有編譯流程。新增樣式請寫入既有的 CSS 區，不要依賴尚未編譯的 class |

## 開發

`index.html` 即原始碼，直接編輯。結構要點：

- `<pure>` 區塊：不碰畫面與網路的純函式（行程解析、問路卡產生、存檔清理、進度計算）。`test/run.mjs` 直接載入這一段。
- 同步經過 `transport`（`ntfyTransport`、`offlineTransport`），可用 `setSyncTransport()` 換成測試用實作。
- 打卡訊息以 `step.title` 比對步驟，修改標題文字會讓同步與舊訊息失效。

```
node test/run.mjs     # 純函式測試，不需安裝套件
node tools/voice.mjs  # 改了問路句後重新產生語音（需要 Mac），並把 sw.js 的 CACHE 版本號加一
```

## 驗證

自動測試（`test/run.mjs`，12 項）：行程編碼解碼與驗證、連結內容跳脫、問路卡產生、路線鍵檢查、存檔損毀處理、進度計算、選填欄位。

瀏覽器手動驗證（Playwright）：

- 範例模式不出現任何真實資料，也不對 ntfy.sh 發出請求。
- 帶入行程連結後，車票、問路卡、房號正確；再次不帶連結開啟仍使用該手機內存的行程。
- 網址帶不存在的方向、存檔欄位型別錯誤，頁面皆可正常開啟。
- 重置進度會送出取消訊息；各方向的重置時間分開計算；換房間後才回來的舊回應不套用；複製失敗時顯示失敗。
- 以越南文介面逐畫面掃描：無「只有中文、沒有越南文對照」的內容（字卡與 SOS 的中文為刻意設計，供出示給他人）；觸控目標均達 44 px。
- 停靠站已對照臺鐵官網（2026-12-14 查詢）。
- 文字對比掃描 0 筆不合格（為改版前執行，之後新增的元件未重跑）。
- 寬度 320、375、768 px 無橫向捲動。
- iOS 模擬器 Safari 版面正常（為改版前執行）。
- 改版後的畫面、操作，以及問路卡與 SOS 的中文語音，已在 iPhone 實機（Safari）檢查（2026-12-28）。實機上手機內建的網頁語音沒有聲音，所以改播預先錄好的音檔（`voice.json`）。

未驗證：實體手機的震動、飛航模式、戶外強光下的可讀性。

## 成果

待行程結束後補充：是否完成全程、卡關步驟、未使用的功能。資料來源為同步打卡紀錄與事後訪談。

## 技術

程式集中在單一 HTML 檔案，圖片與語音另外存放。Tailwind CSS 預先編譯後內嵌，GSAP 內嵌；對外連線僅用於字型與 ntfy.sh 同步。
