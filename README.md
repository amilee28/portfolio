# Lee Hoi Ching’s Portfolio

[線上探索小島](https://amilee28.github.io/portfolio/)

手機建議打橫瀏覽。左邊可以拖曳旋轉、雙指縮放和點選物件，右邊可以捲動閱讀作品。直向也能使用，點 × 即可關閉提示。

離線瀏覽時，在支援 WebGL 2 的新版 Chrome 開啟 `index.html`。場景、58 張作品預覽、9 張貼紙、兩頁展板與音效都在網頁檔內。連到原作品才需要網絡。

![不如說愛展覽與長椅上的小貓](preview.jpg)

## 在島上逛逛

- 拖曳旋轉，滾輪或雙指縮放，按住 Shift 拖曳可平移。點小屋回到預設視角。游標掠過水面會產生漣漪。
- 點「不如說愛 展覽」進入長椅、郵筒與相機的近景。點「萬物皆紙紮」進入手作桌，選紙紮洋樓或研究展板。按 Esc 或「全島」離開近景。
- 點開作品後可以繼續轉動小島，點另一件作品直接切換。同系列可從作品頁上方切換。手機的作品頁可上下捲動。
- 點縮圖、左右箭頭或在相簿內用方向鍵直接換相。點大圖放大，再按一次可檢視細節。全螢幕閱讀時可以用左右方向鍵，按 Esc 返回。
- LOVE-ti 的 9 張角色貼紙可拖到小島、海面或 LOVE-ti 作品頁上。按住已貼好的角色可以換位置，輕點便會收回。點「全部收回」可重設貼紙，縮放後找不到某張貼紙時也可以這樣做。留在貼紙簿內的角色可輕點交換。
- 貼紙位置會保存在本機瀏覽器，匯出新版網頁時也會一併帶走。
- 首次點擊後開始播放背景音樂及海浪。喇叭控制靜音。長椅上的橘白幼貓會舔爪、打瞌睡和甩尾。點貓會讓牠歪頭並顯示「喵喵」氣泡，左下角可以切換日夜。若系統偏好減少動態，可用播放鍵恢復島上動畫。

《港島冥勝》第 4 至 11 張為《鬼故有跡》實機畫面。LOVE-ti 第 3 張為分享面板，第 4 至 6 張為試玩結果分享卡。夜間幽靈放大 20%。已移除貓叫，音樂和海浪保留。

## 管理作品

從鉛筆按鈕進入，輸入管理密碼後即可管理作品；關閉管理視窗或返回作品集會重新上鎖。這是靜態網頁的本機操作防護，而非伺服器帳戶認證；網站內容仍可公開瀏覽，修改只儲存在本機。新作品可沿用現有物件，同一物件關聯多件作品時會列出清單。作品可新增多張 JPG、PNG 或 WebP 圖片，點編輯畫面中的縮圖會移除該張。研究展板沿用兩頁放大閱讀。變更先存於目前瀏覽器，移動檔案、清除瀏覽器資料或更換裝置前請按「匯出新版網頁」備份。

## 建置

在 src 目錄執行 npm ci，再執行 npm run build。網站入口會更新至根目錄的 `index.html`。data.json 保存作品文案與圖片索引，gallery 內為作品預覽，mascots 內為角色圖。瀏覽器的本機修改會優先顯示。要查看新預設內容，可將 HTML 另存新檔再開啟。

Blender 3.6.4 模型在 `model/`。可從倉庫根目錄執行 blender -b --factory-startup --python src/model.py 重新建模。此程序會重置場景並覆寫 .blend 和 scene.glb，請先備份手動修改。網頁的動態、貼圖、海面與聲音請在 HTML 體驗。即時著色和描邊在 ink.js，動物和海浪由 kitty.js、app.js 和 ocean.js 控制。

## 素材

音樂沿用提供的 Gentle Waves 錄音，保留海浪、風鈴、翻頁及撥弦音效。LOVE-ti 圖檔取自提供的 mascots 資料夾。作品預覽截自提供的作品頁，《不如說愛 IG》展示轉發頁六張靜態封面。手機直向時可點大圖右側的六張縮圖切換。原始貼文依相簿順序如下。

1. [@thevoice_hk](https://www.instagram.com/thevoice_hk/p/DhZ-xdogHPL/)
2. [@excohk](https://www.instagram.com/excohk/p/DhJ8n7cBT-P/)
3. [@deerforest.exa](https://www.instagram.com/deerforest.exa/p/DhHiphDnycE/)
4. [@eatonfoodhall](https://www.instagram.com/eatonfoodhall/p/DhCpgsnDycm/)
5. [@\_\_miniverse\_\_](https://www.instagram.com/__miniverse__/p/DhCQsJAESZY/)
6. [@not_a.love.story](https://www.instagram.com/not_a.love.story/reel/DhC6lycSFAV/)（Reel 封面）

貼紙使用提供的 React Bits StickerPeel 組件，以共用 WebGL 畫布繪製，按拖動距離控制撕角。相簿使用靜態圖片。React、React DOM、Scheduler 和 Three.js 的授權檔隨附。
