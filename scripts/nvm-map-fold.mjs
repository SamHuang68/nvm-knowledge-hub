/**
 * 專利地圖的預設收合區塊（v2.15.0）：公報、廠商案卷與參考區塊共用。
 * 使用原生 details，未載入程式時仍可展開；連結、篩選、列印與閱讀位置由 nvm-technology-atlas.js 處理。
 * label 與 body 都是已跳脫的 HTML。
 */
export const mapFold = (kind, label, body) =>
  `<details class="nvm-map-fold nvm-map-fold-${kind}" data-map-fold="${kind}"><summary>${label}</summary>${body}</details>`;
