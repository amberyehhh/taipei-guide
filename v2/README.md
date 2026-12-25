# v2 墨熊版

還沒上線的改版，線上網站仍是根目錄的 `index.html`。

- `index.html`：成品，由 `python3 build.py` 產生，不要直接改
- `page.html`、`app.js`、`bears.json`：版面、程式、小熊圖
- `check_layout.mjs zh`／`vi`、`check_flow.mjs`：版面和功能檢查（需要 Playwright）

要上線時把 `v2/index.html` 放到根目錄，才找得到 `ibon.jpg`、`ibon.mp4`、`sw.js`。
