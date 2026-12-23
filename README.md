# 小小超市 Little Supermarket

給國小學生的 3D 數學教育遊戲。學生扮演購物顧客、收銀員或店長，在虛擬超市裡練習四則運算、付款找零、預算、折扣、比價與利潤。

## 執行方式

這是純靜態網頁，不需要編譯，也不需要 API Key。

```bash
python3 -m http.server 8000
```

接著用瀏覽器開啟 `http://localhost:8000`。直接點兩下 `index.html` 無法執行，因為瀏覽器不允許從檔案載入 JavaScript 模組。

### 用 GitHub Pages 發布

到儲存庫的 Settings → Pages，Source 選 **Deploy from a branch**，分支選 `main`、資料夾選 `/ (root)`，按 Save。

## 操作

| 動作 | 鍵盤與滑鼠 | 觸控 |
| --- | --- | --- |
| 走路 | W A S D、方向鍵，或點地板 | 左下角搖桿，或點地板 |
| 轉動視角 | 拖曳畫面，或 Q、R | 拖曳畫面 |
| 縮放 | 滾輪 | 雙指 |
| 互動 | E | 畫面下方按鈕 |
| 放下或推購物車 | F | 無 |

## 內容

- 六大商品區、36 種商品、三種角色身分
- 低、中、高年級各八種題型，依錯誤類型提供線索與三層提示
- 現金、信用卡、行動支付模擬（不需要輸入真實資料）
- 每日任務、集章、料理、角色造型、賣場佈置、自動存檔
- 前測、後測與學習紀錄

## 資料與隱私

- 不需要帳號，不詢問姓名。進度與學習紀錄只存在瀏覽器的 localStorage。
- 學習助理「算算」以關鍵字比對內建教材，不呼叫任何 AI 服務，也不傳送學生輸入的內容。
- 頁面會從 Google Fonts 載入字型；無法連線時改用系統字型。
- 若要接上真正的 AI 服務，金鑰必須放在自己的伺服器，不要寫進這個專案。

## 檔案

| 檔案 | 用途 |
| --- | --- |
| `js/data.js` | 商品、價格、食譜、獎勵、任務 |
| `js/learn.js` | 題型、提示、錯誤診斷、助理教材、學習紀錄 |
| `js/state.js` | 遊戲狀態、每日清單、存檔 |
| `js/world.js` | 3D 場景、顧客、鏡頭、操作 |
| `js/models.js` | 商品與角色模型 |
| `js/physics.js` | Rapier 碰撞 |
| `js/ui.js` | 介面與遊戲流程 |

## 第三方套件

- [three.js](https://threejs.org) 0.170（MIT，`lib/LICENSE-three.txt`）
- [Rapier](https://rapier.rs) 0.14（Apache-2.0，`lib/LICENSE-rapier.txt`）
