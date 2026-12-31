# 五十夜推理

第一人稱 3D 推理密室遊戲，共 10 章 50 關，在瀏覽器中執行（Three.js r128，由 CDN 載入）。

## 執行

```bash
python3 -m http.server 8765
```

開啟 http://localhost:8765 即可遊玩。

## 檔案

- `index.html`：頁面與樣式
- `cases.js`：50 案的劇情、證詞、證物與機關配方
- `logic.js`：謎題產生、房間佈局、道具規則、提示
- `world.js`：3D 房間、家具與機關
- `main.js`：操作、鏡頭、聲音、介面、存檔

## 測試

邏輯測試（macOS 內建 jsc，50 關可解性、唯一解、佈局重疊）：

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc cases.js logic.js tests/logic.test.js
```

線索測試（只讀線索文字獨立解題，再與機關答案比對）：

```bash
/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc cases.js logic.js tests/clues.test.js
```

畫面測試（轉輪數字、指針、書本等實際呈現的內容與機關答案比對）：載入 `tests/visual.test.js` 後執行 `await visualTest(1, 50)`。

介面測試：在遊戲頁面載入 `tests/ui.test.js` 後，於主控台執行 `await uiTest(1, 50)`。
窗簾拉上時擋住窗扇，會列出 `unreach window`，屬正常情形。
