// 技術全景與專利地圖是兩個 HTML 檔，但共用同一份側欄、章節選單與錨點；這裡把跨頁的錨點補上檔名，並寫入章節選項。
export const PATENT_CHAPTER = 'patent-maps';
const PATENT_CHAPTER_AFTER = 'ip-lineage';
// 專利地圖的錨點樣式。site-language.js 以同一條規則把舊網址轉到專利地圖頁；建置時核對兩邊一致。
export const PATENT_ANCHOR = /^(?:patent-maps$|vendor-|family-|discovery-|nvm-map-|nvm-discovery-|nvm-priority-timeline|nvm-entity-nav$|nvm-candidate-|nvm-company-disclosures$)/;

export const anchorIds = html => new Set([...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]));
const plainText = html => html.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();

export function linkAnchors(html, ownIds, otherIds, otherFile) {
  return html.replace(/href="#([^"]+)"/g, (link, id) => {
    if (ownIds.has(id)) return link;
    if (!otherIds.has(id)) throw new Error(`找不到錨點 #${id}`);
    return `href="${otherFile}#${id}"`;
  });
}

function chaptersOf(page) {
  const contents = page.html.match(/<nav id="nvm-contents"[\s\S]*?<\/nav>/)[0];
  return [...page.html.matchAll(/<article\b[^>]*\sdata-nvm-panel(?=[\s>])[^>]*>/g)].map(match => {
    const id = match[0].match(/\sid="([^"]+)"/)[1];
    const label = contents.match(new RegExp(`<a\\b[^>]*href="#${id}"[^>]*>([\\s\\S]*?)</a>`))?.[1]
      || page.html.slice(match.index).match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/)[1];
    return {id, label: plainText(label), file: page.file};
  });
}

export function linkAtlasPages([atlas, patents]) {
  const atlasIds = anchorIds(atlas.html), patentIds = anchorIds(patents.html);
  const chapters = chaptersOf(atlas), [patentChapter, ...extra] = chaptersOf(patents);
  if (patentChapter?.id !== PATENT_CHAPTER || extra.length) throw new Error('專利地圖頁只能有一個章節');
  chapters.splice(chapters.findIndex(chapter => chapter.id === PATENT_CHAPTER_AFTER) + 1, 0, patentChapter);
  const patentOnly = [...patents.html.match(/<main\b[\s\S]*<\/main>/)[0].matchAll(/\sid="([^"]+)"/g)].map(match => match[1]).filter(id => id !== 'main-content');
  const mismatched = [...patentOnly.filter(id => !PATENT_ANCHOR.test(id)), ...[...atlasIds].filter(id => PATENT_ANCHOR.test(id))];
  if (mismatched.length) throw new Error(`錨點不符合專利地圖的轉址規則：${mismatched.slice(0, 5).join('、')}`);
  return [[atlas, atlasIds, patentIds, patents], [patents, patentIds, atlasIds, atlas]].map(([page, own, other, target]) => {
    const current = chapters.findIndex(chapter => chapter.file === page.file);
    const options = chapters.map(chapter => `<option value="${chapter.id}"${chapter.file === page.file ? '' : ` data-page="${chapter.file}"`}>${chapter.label}</option>`).join('');
    return linkAnchors(page.html, own, other, target.file)
      .replace('__NVM_CHAPTER_OPTIONS__', () => options)
      .replace('1/__NVM_PANEL_COUNT__', `${current + 1}/${chapters.length}`);
  });
}
