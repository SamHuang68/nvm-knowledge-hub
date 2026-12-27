import fs from 'node:fs';
import path from 'node:path';
import { renderVendorPatentMaps, vendorPatentMapsMarkdown, patentMapSearchEntries } from './nvm-vendor-patent-maps-ui.mjs';
import { englishInterface } from './nvm-interface-locale.mjs';
import { splitAtlasDiagrams } from './split-atlas-diagrams.mjs';
import { anchorIds, linkAnchors } from './atlas-page-links.mjs';

// The full build and bounded update apply exactly the same locale transforms.
export function formatAtlasHtml(html, language) {
  if (language !== 'en') return html;
  const preservedZhAttrs = [];
  html = html.replace(/\bdata-[a-z0-9-]+-zh="[^"]*"/gi, match => {
    const token = `__NVM_ATLAS_ZH_ATTR_${preservedZhAttrs.length}__`;
    preservedZhAttrs.push(match);
    return token;
  });
  html = html.replace(/(?:href|src|data-language-en|data-language-zh)="([^"]+)"/g, attribute => attribute.replace(/[\u3400-\u9fff]+/g, value => encodeURIComponent(value)));
  html = englishInterface(html).replaceAll('data/nvm-knowledge-data.json','data/nvm-knowledge-data-en.json').replaceAll('data/nvm-technology-topics.md','data/nvm-technology-topics-en.md');
  html = html.replaceAll('：', ': ').replaceAll(' ／ ', ' / ').replaceAll('／', ' / ').replaceAll('＋', '+').replaceAll('；', '; ')
    .replace(/data-search="([^"]*)"/g, (match, value) => `data-search="${value.replace(/[\u4e00-\u9fff\u3000-\u303f\uff01-\uff0f\uff1a-\uff20\uff3b-\uff40\uff5b-\uff65]+/gu, ' ').replace(/\s+/g, ' ').trim()}"`);
  for (let i = 0; i < preservedZhAttrs.length; i++) html = html.replaceAll(`__NVM_ATLAS_ZH_ATTR_${i}__`, preservedZhAttrs[i]);
  return html;
}
export function formatAtlasMarkdown(markdown, language) {
  return language === 'en'
    ? englishInterface(markdown).replace(/([.!?])。/g, '$1 ').replaceAll('。', '. ').replaceAll('；', '; ').replaceAll('：', ': ').replaceAll('／', '/').replaceAll('（', '(').replaceAll('）', ')').replace(/[ \t]+$/gm, '')
    : markdown;
}

const newlineOf = text => text.includes('\r\n') ? '\r\n' : '\n';
const skipSpace = (text, offset) => {
  while (offset < text.length && /\s/u.test(text[offset])) offset++;
  return offset;
};
function stringEnd(text, start) {
  if (text[start] !== '"') throw new Error('Expected JSON string');
  for (let offset = start + 1; offset < text.length; offset++) {
    if (text[offset] === '\\') offset++;
    else if (text[offset] === '"') return offset + 1;
  }
  throw new Error('Unterminated JSON string');
}
function valueEnd(text, start) {
  if (text[start] === '"') return stringEnd(text,start);
  if (text[start] === '{' || text[start] === '[') {
    const stack = [];
    for (let offset = start; offset < text.length; offset++) {
      const char = text[offset];
      if (char === '"') { offset = stringEnd(text,offset)-1; continue; }
      if (char === '{' || char === '[') stack.push(char);
      else if (char === '}' || char === ']') {
        if (stack.pop() !== (char === '}' ? '{' : '[')) throw new Error('Unbalanced JSON value');
        if (!stack.length) return offset + 1;
      }
    }
    throw new Error('Unterminated JSON value');
  }
  const scalar = text.slice(start).match(/^(?:true|false|null|-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?)/u);
  if (!scalar) throw new Error('Invalid JSON value');
  return start + scalar[0].length;
}
function one(items, label) {
  if (items.length !== 1) throw new Error(`${label}: expected one unique target, found ${items.length}`);
  return items[0];
}
function replaceRange(text, range, replacement) {
  return text.slice(0,range.start) + replacement + text.slice(range.end);
}
function articleRange(text, id = 'patent-maps') {
  if (!['patent-maps','panorama'].includes(id)) throw new Error('Unsupported bounded article target');
  const start = one([...text.matchAll(new RegExp(`<article id="${id}"(?=[\\s>])`,'gu'))], `${id} article`).index;
  const tags = /<\/?article\b(?:[^"'>]|"[^"]*"|'[^']*')*>/gu;
  tags.lastIndex = start;
  let depth = 0;
  for (let match; (match = tags.exec(text));) {
    depth += match[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return {start,end:tags.lastIndex};
    if (depth < 0) break;
  }
  throw new Error(`${id} article has no balanced closing tag`);
}
/** Replace only the unique panorama summary phrase, retaining its surrounding bytes. */
export function updatePanoramaPatentCount(text, totalPatents, language) {
  if (!Number.isSafeInteger(totalPatents) || totalPatents < 0) throw new Error('Panorama publication count must be a nonnegative safe integer');
  if (!['zh','en'].includes(language)) throw new Error('Unsupported panorama count language');
  const range = articleRange(text,'panorama');
  const article = text.slice(range.start,range.end);
  const pattern = language === 'en'
    ? /<small>([^<]* · )(patent map (?:0|[1-9]\d*) (?:patents|publications))<\/small>/gu
    : /<small>([^<]* · )(專利地圖 (?:0|[1-9]\d*) 件(?:公報)?)<\/small>/gu;
  const target = one([...article.matchAll(pattern)],'panorama publication count phrase');
  const replacement = language === 'en' ? `patent map ${totalPatents} publications` : `專利地圖 ${totalPatents} 件公報`;
  const start = range.start + target.index + '<small>'.length + target[1].length;
  return replaceRange(text,{start,end:start+target[2].length},replacement);
}
function propertyRange(text, property) {
  const parsed = JSON.parse(text);
  if (!parsed || Array.isArray(parsed) || typeof parsed !== 'object') throw new Error('Knowledge artifact must be a JSON object');
  let offset = skipSpace(text,0);
  if (text[offset++] !== '{') throw new Error('Knowledge JSON object start missing');
  const matches = [];
  while ((offset = skipSpace(text,offset)) < text.length && text[offset] !== '}') {
    const keyEnd = stringEnd(text,offset);
    const key = JSON.parse(text.slice(offset,keyEnd));
    offset = skipSpace(text,keyEnd);
    if (text[offset++] !== ':') throw new Error('Knowledge JSON colon missing');
    const start = skipSpace(text,offset), end = valueEnd(text,start);
    if (key === property) matches.push({start,end});
    offset = skipSpace(text,end);
    if (text[offset] === ',') offset++;
    else if (text[offset] !== '}') throw new Error('Knowledge JSON property boundary missing');
  }
  return one(matches,`knowledge.${property}`);
}
function knowledgeReplacement(text, data) {
  const range = propertyRange(text,'vendorPatentMaps');
  const keyLineStart = text.lastIndexOf('\n',range.start) + 1;
  const indent = text.slice(keyLineStart,range.start).match(/^[\t ]*/u)[0];
  const replacement = JSON.stringify(data,null,2).replaceAll('\n',newlineOf(text)+indent);
  return replaceRange(text,range,replacement);
}
function markdownReplacement(text, data, language, discoveryCatalog) {
  const heading = language === 'en' ? '## NVM Patent Maps · By Filing Company' : '## 具名機構核心專利地圖（By Filing Company 分析）';
  const headings = [...text.matchAll(/^#{1,2} [^\r\n]*$/gmu)];
  const target = one(headings.filter(match=>match[0]===heading),'final patent-map Markdown chapter');
  if (headings.at(-1).index !== target.index) throw new Error('Patent-map Markdown chapter must be last; refusing to alter later chapters');
  const generated = formatAtlasMarkdown(vendorPatentMapsMarkdown(data,undefined,language,discoveryCatalog),language).replace(/^\n+/u,'');
  if (!generated.startsWith(heading+'\n')) throw new Error('Generated patent-map Markdown heading changed');
  return replaceRange(text,{start:target.index,end:text.length},generated.replaceAll('\n',newlineOf(text)));
}
function isPatentMapEntry(entry) {
  if (typeof entry?.url !== 'string') return false;
  const prefix = 'nvm-patent-maps.html#';
  if (!entry.url.startsWith(prefix)) return false;
  const anchor = entry.url.slice(prefix.length);
  return anchor === 'patent-maps' || anchor === 'vendor-patent-matrix' || anchor.startsWith('vendor-') || anchor.startsWith('family-');
}
function searchReplacement(text, entries) {
  const prefix = 'window.NVMTopicIndex = ';
  const assignment = one([...text.matchAll(/window\.NVMTopicIndex = /gu)],'search index assignment');
  if (text.slice(0,assignment.index).trim()) throw new Error('Unexpected content before search index assignment');
  const start = skipSpace(text,assignment.index+prefix.length), end = valueEnd(text,start);
  if (!/^;\s*$/u.test(text.slice(end))) throw new Error('Unexpected search index suffix');
  const previous = JSON.parse(text.slice(start,end));
  if (!Array.isArray(previous)) throw new Error('Search index must be a JSON array');
  const spans = [];
  let offset = start + 1;
  while ((offset = skipSpace(text,offset)) < end && text[offset] !== ']') {
    const itemEnd = valueEnd(text,offset);
    spans.push({start:offset,end:itemEnd});
    offset = skipSpace(text,itemEnd);
    if (text[offset] === ',') offset++;
    else if (text[offset] !== ']') throw new Error('Search entry boundary missing');
  }
  if (spans.length !== previous.length) throw new Error('Search entry spans do not match parsed index');
  const selected = previous.map((entry,index)=>isPatentMapEntry(entry)?index:-1).filter(index=>index>=0);
  if (!selected.length || selected.at(-1)-selected[0]+1 !== selected.length) throw new Error('Patent-map search entries must form one contiguous block');
  for (const anchor of ['patent-maps','vendor-patent-matrix']) one(selected.filter(index=>previous[index].url===`nvm-patent-maps.html#${anchor}`),`search #${anchor}`);
  const urls = selected.map(index=>previous[index].url);
  if (new Set(urls).size !== urls.length) throw new Error('Duplicate existing patent-map search target');
  const replacement = JSON.stringify(entries,null,2).split('\n').slice(1,-1).join(newlineOf(text)).replace(/^  /u,'');
  return replaceRange(text,{start:spans[selected[0]].start,end:spans[selected.at(-1)].end},replacement);
}

/** Nine files are updated within bounded patent-map ranges and two panorama count phrases. */
export function updatePatentMapArtifacts({root, check = false}) {
  const read = file => fs.readFileSync(path.join(root,file),'utf8');
  const zh = JSON.parse(read('data/nvm-vendor-patent-maps.json'));
  const en = JSON.parse(read('data/nvm-vendor-patent-maps-en.json'));
  const discoveryCatalog = JSON.parse(read('data/nvm-patent-discovery-catalog.json'));
  const entries = patentMapSearchEntries(zh,en);
  const plans = [];
  const plan = (file, transform) => {
    const before = read(file);
    plans.push({file,before,after:transform(before)});
  };
  for (const [language,data] of [['zh',zh],['en',en]]) {
    const suffix = language === 'en' ? '-en' : '';
    const atlasFile = language === 'en' ? 'nvm-technology-atlas.html' : 'nvm-technology-atlas-zh.html';
    const rendered = formatAtlasHtml(renderVendorPatentMaps(data,language,undefined,discoveryCatalog),language);
    const article = linkAnchors(rendered,anchorIds(rendered),anchorIds(read(atlasFile)),atlasFile);
    const separated = splitAtlasDiagrams(article,language);
    if (separated.outputs.length) throw new Error('Patent-map-only update cannot write diagram artifacts');
    const generatedRange = articleRange(separated.html);
    if (generatedRange.start !== 0 || generatedRange.end !== separated.html.length) throw new Error('Renderer must return exactly one patent-map article');
    plan(language === 'en' ? 'nvm-patent-maps.html' : 'nvm-patent-maps-zh.html', before=>replaceRange(before,articleRange(before),separated.html));
    plan(atlasFile, before=>updatePanoramaPatentCount(before,data.totalPatents,language));
    plan(`data/nvm-knowledge-data${suffix}.json`,before=>knowledgeReplacement(before,data));
    plan(`data/nvm-technology-topics${suffix}.md`,before=>markdownReplacement(before,data,language,discoveryCatalog));
  }
  plan('data/nvm-search-index.js',before=>searchReplacement(before,entries));
  const stale = plans.filter(item=>item.before!==item.after);
  if (check) {
    if (stale.length) throw new Error(`Patent-map derivative files with bounded ranges are stale: ${stale.map(item=>item.file).join(', ')}`);
    return {checked:plans.map(item=>item.file),changed:[]};
  }
  // All range and data checks finish before any write. Avoid overwriting a
  // concurrent writer; this is not a multi-file filesystem transaction.
  for (const item of plans) if (read(item.file)!==item.before) throw new Error(`Artifact changed during planning: ${item.file}`);
  for (const item of stale) fs.writeFileSync(path.join(root,item.file),item.after,'utf8');
  return {checked:plans.map(item=>item.file),changed:stale.map(item=>item.file)};
}
