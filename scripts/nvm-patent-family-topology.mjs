// Read-only presentation of provider index relationships. This module never
// adds records to the publication inventory or derives company/family totals.
import { mapFold } from './nvm-map-fold.mjs';
const esc = value => String(value ?? '').replace(/[&<>"']/gu, char=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const md = value => esc(value).replace(/[\\`*_\[\]{}()#!|+~.\-]/gu, char=>`&#${char.codePointAt(0)};`).replace(/\r?\n/gu,' ');
const publicationId = /^[A-Z]{2}[A-Z]?\d+[A-Z]\d?$/u;
const dateTypes = new Set(['filing-date','publication-date','international-filing-date','index-filing-date','publication-date-unknown','child-filing-date','priority-application-filing-date','index-observation-date','national-stage-entry-date-not-established-from-index']);
const relationships = {
  'publication-of':['公報所屬申請','Publication of application'],
  'continuation-of':['延續申請指向母申請','Continuation of parent application'],
  'divisional-of':['分割申請指向母申請','Divisional of parent application'],
  'continuation-in-part-of':['部分延續申請指向母申請','Continuation-in-part of parent application'],
  'claims-priority-to':['主張優先權，未判定效力','Claims priority to; entitlement not established'],
  'pct-national-stage-of':['國家階段申請指向 PCT 申請','National-stage application of PCT application'],
  'provider-family-membership':['Google 索引同組關聯，無方向','Google provider-group association, undirected']
};
// These labels preserve the source's distinction; jurisdiction equality is not
// a substitute for source evidence, especially for a PCT-related CIP assertion.
const preciseApplicationRelationships = {
  'divisional-of':'Division',
  'continuation-in-part-of':'Continuation-In-Part'
};
const optionalNotes = ['dateNote','identifierNote','jurisdictionNote','basis','limitation','sourceRelationshipLabel','sourceExcerpt'];
const optionalNoteLabels = {
  dateNote: ['日期備註', 'Date note'],
  identifierNote: ['識別碼備註', 'Identifier note'],
  jurisdictionNote: ['法域備註', 'Jurisdiction note'],
  basis: ['判斷依據', 'Basis'],
  limitation: ['判讀限制', 'Limitation'],
  sourceRelationshipLabel: ['來源記載關係', 'Source relationship label'],
  sourceExcerpt: ['來源摘錄', 'Source excerpt']
};
const array = (value, field, nonempty = false) => {
  if (!Array.isArray(value) || (nonempty && !value.length)) throw new Error(`Family topology array invalid: ${field}`);
};
const text = (value, field) => {
  if (typeof value !== 'string' || !value.trim()) throw new Error(`Family topology text missing: ${field}`);
};
function date(value, field, nullable = false, partial = false) {
  if (nullable && value === null) return;
  if (typeof value !== 'string' || !(partial ? /^\d{4}(?:-\d{2}(?:-\d{2})?)?$/u : /^\d{4}-\d{2}-\d{2}$/u).test(value)) throw new Error(`Family topology date invalid: ${field}`);
  const full = value.length === 4 ? `${value}-01-01` : value.length === 7 ? `${value}-01` : value;
  const parsed = new Date(`${full}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime()) || parsed.toISOString().slice(0,10) !== full) throw new Error(`Family topology calendar date invalid: ${field}`);
}
function href(value) {
  if (typeof value !== 'string' || /[\u0000-\u0020\u007f]/u.test(value)) throw new Error('Topology URL contains whitespace or controls');
  let url;
  try { url = new URL(value); } catch { throw new Error('Invalid topology source URL'); }
  if (url.protocol !== 'https:' || url.username || url.password || url.hostname !== 'patents.google.com' || !/^\/patent\/[A-Z0-9]+\/(?:en|zh)$/u.test(url.pathname)) throw new Error('Expected an HTTPS Google Patents index page without credentials');
  return url.href.replace(/[()<>"'`\\]/gu, char=>`%${char.codePointAt(0).toString(16).toUpperCase()}`);
}
function observedSource(item, limit) {
  href(item.sourceUrl);
  date(item.sourceDate,'sourceDate',true,true);
  date(item.checkedOn,'checkedOn');
  if (item.checkedOn > limit) throw new Error('A topology observation is later than its parent review');
  for (const key of optionalNotes) if (item[key] != null) text(item[key],key);
}
function event(item) {
  date(item.date,'event date',true);
  if (!dateTypes.has(item.dateType)) throw new Error(`Unknown topology event date type: ${item.dateType}`);
  text(item.label,'label');
  text(item.evidenceSection,'evidenceSection');
}
function applicationIdentifier(node) {
  const formats = {
    US:/^US\d{2}\/\d{3},\d{3}$/u,
    JP:/^JP\d{4}-\d{6}$/u,
    EP:/^EP\d{8}\.\d[A-Z]?$/u,
    WO:/^PCT\/[A-Z]{2}\d{4}\/\d{6}$/u
  };
  return formats[node.jurisdiction]?.test(node.id) === true;
}

/** Validates the supplied bounded topology; does not verify source-page facts. */
export function validateFamilyTopology(topology) {
  if (topology == null) return;
  if (topology.schemaVersion !== '1.0' || topology.provider !== 'Google Patents') throw new Error('Unsupported family topology schema/provider');
  date(topology.checkedOn,'checkedOn');
  date(topology.sourceDate,'sourceDate',true,true);
  for (const key of ['scope','familyDefinition','sourceDateDefinition','dateDefinition','nodeKindDefinition','countingPolicy']) text(topology[key],key);
  array(topology.families,'families',true);
  const roots = new Set(), providerGroups = new Set();
  for (const family of topology.families) {
    if (!publicationId.test(family.rootPublicationId || '') || roots.has(family.rootPublicationId) || !/^[a-z][a-z0-9-]*$/u.test(family.vendorId || '')) throw new Error('Invalid or duplicate topology root/vendor ID');
    roots.add(family.rootPublicationId);
    if (family.provider !== topology.provider || !/^[1-9]\d{0,19}$/u.test(family.providerFamilyId || '') || providerGroups.has(family.providerFamilyId)) throw new Error('Invalid or duplicate provider family ID');
    providerGroups.add(family.providerFamilyId);
    text(family.familyDefinition,'familyDefinition');
    text(family.label,'family.label');
    observedSource(family,topology.checkedOn);
    array(family.nodes,'nodes',true);
    array(family.edges,'edges',true);
    array(family.notes,'notes');
    array(family.issues,'issues');
    array(family.observedCountryLinks,'observedCountryLinks');
    const nodes = new Map(), aliases = new Set();
    for (const node of family.nodes) {
      text(node.id,'node.id');
      if (nodes.has(node.id) || !/^[A-Z]{2}$/u.test(node.jurisdiction || '') || !['application','publication'].includes(node.type)) throw new Error('Invalid or duplicate topology node');
      if (node.type === 'publication') {
        if (!publicationId.test(node.id) || !/^[A-Z]\d?$/u.test(node.kind || '') || !node.id.startsWith(node.jurisdiction) || !node.id.endsWith(node.kind)) throw new Error('Publication ID, jurisdiction or kind mismatch');
      } else if (node.kind !== null || !applicationIdentifier(node)) throw new Error('Application IDs must use the supported explicit format and kind=null');
      observedSource(node,family.checkedOn);
      event(node);
      if (!['index-bibliography','index-link-only'].includes(node.evidenceLevel)) throw new Error('Unsupported topology node evidence level');
      if (node.evidenceLevel === 'index-link-only') {
        if (node.verificationStatus !== 'provider-link-only' || node.date !== null) throw new Error('Link-only topology node must keep its date unknown');
        href(node.targetSourceUrl);
        if (new URL(node.targetSourceUrl).pathname.split('/')[2] !== node.id) throw new Error('Link-only target URL must match the node ID');
      } else if (node.targetSourceUrl != null) href(node.targetSourceUrl);
      if (node.existingPdfEvidenceRef != null) text(node.existingPdfEvidenceRef,'existingPdfEvidenceRef');
      if (node.receivingOffice != null && (!/^[A-Z]{2}$/u.test(node.receivingOffice) || !node.id.startsWith(`PCT/${node.receivingOffice}`))) throw new Error('PCT receiving office does not match application identifier');
      if (node.applicationSubtype != null && node.applicationSubtype !== 'provisional') throw new Error('Unsupported application subtype');
      if (node.aliases != null) {
        array(node.aliases,'aliases');
        for (const alias of node.aliases) {
          if (typeof alias !== 'string' || !/^[A-Z]{2}\d+[A-Z]$/u.test(alias) || aliases.has(alias) || !alias.startsWith(node.jurisdiction)) throw new Error('Invalid or duplicate normalized application alias');
          aliases.add(alias);
        }
      }
      nodes.set(node.id,node);
    }
    if (nodes.get(family.rootPublicationId)?.type !== 'publication') throw new Error('Topology root must refer to a publication node');
    for (const alias of aliases) if (nodes.has(alias)) throw new Error('A normalized alias duplicates a primary node ID');
    const proposedEdges = family.proposedEdges ?? [];
    array(proposedEdges,'proposedEdges');
    for (const edge of family.edges) {
      if (Object.hasOwn(preciseApplicationRelationships,edge.relationshipType) && edge.integrationStatus !== 'integrated-precise-source-relationship') throw new Error('Active precise relationship must have an explicit integration decision');
    }
    for (const edge of proposedEdges) {
      if (!Object.hasOwn(preciseApplicationRelationships,edge.relationshipType) || edge.integrationStatus !== 'pending-source-resolution') throw new Error('Proposed topology relationship must remain explicitly pending');
    }
    // Pending source assertions are validated but are not rendered as active edges.
    const edgeIds = new Set(), undirected = new Set(), publicationParents = new Map();
    for (const edge of [...family.edges,...proposedEdges]) {
      const from = nodes.get(edge.from), to = nodes.get(edge.to);
      if (!from || !to || from.id === to.id || !Object.hasOwn(relationships,edge.relationshipType) || edge.id !== `${edge.from}|${edge.relationshipType}|${edge.to}` || edgeIds.has(edge.id)) throw new Error('Topology edge ID or endpoint reference is invalid');
      edgeIds.add(edge.id);
      observedSource(edge,family.checkedOn);
      event(edge);
      if (edge.relationshipType === 'provider-family-membership') {
        const pair = [edge.from,edge.to].sort().join('|');
        if (edge.direction !== 'undirected' || from.type !== 'publication' || to.type !== 'publication' || edge.provider !== family.provider || edge.providerFamilyId !== family.providerFamilyId || edge.dateType !== 'index-observation-date' || edge.date !== edge.checkedOn || undirected.has(pair)) throw new Error('Invalid or duplicate provider-index association');
        undirected.add(pair);
      } else {
        if (edge.direction != null && edge.direction !== 'directed') throw new Error('Legal-relationship index edges must be directional');
        if ([from,to].some(node=>node.evidenceLevel==='index-link-only')) throw new Error('Link-only nodes cannot support legal relationship edges');
        if (edge.relationshipType === 'publication-of') {
          if (from.type !== 'publication' || to.type !== 'application' || from.jurisdiction !== to.jurisdiction || edge.dateType !== 'publication-date' || edge.date !== from.date || publicationParents.has(from.id)) throw new Error('Invalid publication-to-application edge');
          publicationParents.set(from.id,to.id);
        } else {
          if (from.type !== 'application' || to.type !== 'application') throw new Error('Application relationship must connect application nodes');
          if (edge.relationshipType === 'continuation-of' && (from.jurisdiction !== to.jurisdiction || edge.dateType !== 'child-filing-date' || edge.date !== from.date)) throw new Error('Invalid continuation edge');
          if (Object.hasOwn(preciseApplicationRelationships,edge.relationshipType) &&
              (edge.date === null || edge.dateType !== 'child-filing-date' || edge.date !== from.date ||
               edge.evidenceStatus !== 'source-explicit' || edge.sourceRelationshipLabel !== preciseApplicationRelationships[edge.relationshipType])) throw new Error('Precise application relationship requires matching child date and explicit source label');
          if (edge.relationshipType === 'claims-priority-to' && (edge.dateType !== 'priority-application-filing-date' || edge.date !== to.date)) throw new Error('Invalid priority-claim edge');
          if (edge.relationshipType === 'pct-national-stage-of' && (to.jurisdiction !== 'WO' || !to.id.startsWith('PCT/') || from.jurisdiction === 'WO' || edge.dateType !== 'national-stage-entry-date-not-established-from-index' || edge.date !== null)) throw new Error('National-stage entry date must remain unknown in this bounded index contract');
        }
      }
    }
    const countries = new Set();
    for (const link of family.observedCountryLinks) {
      if (!/^[A-Z]{2}$/u.test(link.jurisdiction || '') || countries.has(link.jurisdiction) || !Number.isSafeInteger(link.displayedCount) || link.displayedCount < 0 || typeof link.targetIdentifier !== 'string' || !/^[A-Z]{2}[A-Z0-9]+$/u.test(link.targetIdentifier) || !link.targetIdentifier.startsWith(link.jurisdiction) || link.relationshipType !== 'provider-family-membership') throw new Error('Invalid observed Country Status row');
      countries.add(link.jurisdiction);
      observedSource(link,family.checkedOn);
      href(link.targetUrl);
      if (new URL(link.targetUrl).pathname.split('/')[2] !== link.targetIdentifier) throw new Error('Country Status target URL does not match identifier');
      text(link.scope,'country scope');
    }
    for (const note of family.notes) text(note,'family note');
    const issues = new Set();
    for (const issue of family.issues) {
      if (!/^[a-z][a-z0-9-]*$/u.test(issue.code || '') || issues.has(issue.code)) throw new Error('Invalid or duplicate topology issue');
      issues.add(issue.code);
      text(issue.note,'issue.note');
      observedSource(issue,family.checkedOn);
    }
  }
}

const lang = language => {
  if (!['zh','en'].includes(language)) throw new Error('Unsupported topology language');
  return language === 'en';
};
const unknown = en => en ? 'Unknown / not established' : '未知／尚未確立';
const intro = en => en
  ? 'Tier 3 shows Google Patents provider-index associations, not a DOCDB simple family, an INPADOC family or a legal determination. These nodes do not increase publication or company inventory counts. WO is a PCT publication system and EP a regional system, not a count of national grants.'
  : 'Tier 3 呈現 Google Patents 供應者索引關聯，不是 DOCDB simple family、INPADOC 同族或法律判定。節點不增加本站公報或公司收錄數；WO 是 PCT 公開制度、EP 是區域制度，不能換算成國家授權數。';
const eventText = (item,en) => `${item.date ?? unknown(en)} · ${item.dateType}`;
const sourceDates = (item,en) => `${en ? 'Source date' : '來源日期'}: ${item.sourceDate ?? unknown(en)}; ${en ? 'Checked' : '查核日期'}: ${item.checkedOn}`;
const sourceHtml = (item,en) => `<a href="${esc(href(item.sourceUrl))}" target="_blank" rel="noopener noreferrer">${en ? 'Source index page' : '來源索引頁'}</a><br>${esc(sourceDates(item,en))}${item.evidenceSection ? `<br>${esc(item.evidenceSection)}` : ''}`;
const sourceMarkdown = (item,en) => `[${en ? 'Source index page' : '來源索引頁'}](${href(item.sourceUrl)})<br>${md(sourceDates(item,en))}${item.evidenceSection ? '<br>'+md(item.evidenceSection) : ''}`;
function notesFor(item,en) {
  return [
    ...optionalNotes.filter(key=>item[key]).map(key=>`${optionalNoteLabels[key][en ? 1 : 0]}: ${item[key]}`),
    ...(item.aliases?.length ? [`${en ? 'Normalized aliases, not publication kinds' : '正規化別名，非公報種類碼'}: ${item.aliases.join(', ')}`] : []),
    ...(item.existingPdfEvidenceRef ? [`${en ? 'Existing PDF audit reference' : '既有 PDF audit 參照'}: ${item.existingPdfEvidenceRef}`] : []),
    ...(item.evidenceLevel === 'index-link-only' ? [en ? 'SOURCE LINK ONLY: target page was not successfully reviewed; no date or priority is inferred.' : '僅來源連結：目標頁未成功查閱；不推定日期或優先權。'] : [])
  ];
}
function htmlTable(caption,headings,rows) {
  return `<div class="nvm-map-matrix-wrap" role="region" tabindex="0" aria-label="${esc(caption)}"><table class="nvm-map-matrix"><caption>${esc(caption)}</caption><thead><tr>${headings.map(heading=>`<th scope="col">${esc(heading)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((cell,index)=>index===0?`<th scope="row">${cell}</th>`:`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function markdownTable(headings,rows) {
  return `| ${headings.map(md).join(' | ')} |\n|${headings.map(()=>'---').join('|')}|\n${rows.map(row=>`| ${row.join(' | ')} |`).join('\n')}\n\n`;
}
function headings(en) {
  return {
    nodes: en ? ['Identifier / label','Type / kind','Jurisdiction','Event date / type','Source / observation dates','Notes'] : ['識別碼／標籤','節點類型／種類碼','法域','事件日期／類型','來源／觀察日期','備註'],
    edges: en ? ['From','Indexed relationship','To','Event date / type','Source / observation dates','Notes'] : ['起點','索引記載關係','終點','事件日期／類型','來源／觀察日期','備註'],
    countries: en ? ['Index jurisdiction','Displayed index count','Observed target link','Source / observation dates','Scope'] : ['索引法域','原頁顯示數','觀察到的目標連結','來源／觀察日期','範圍']
  };
}
const nodeType = (node,en) => node.type === 'application' ? (en ? 'Application · kind not applicable' : '申請案・種類碼不適用') : `${en ? 'Publication' : '公報'} · ${node.kind}`;

export function renderFamilyTopology(topology, language = 'zh') {
  validateFamilyTopology(topology);
  if (topology == null) return '';
  const en = lang(language), labels = headings(en);
  const families = topology.families.map(family=>{
    const anchor = node => `family-topology-${family.rootPublicationId}-node-${family.nodes.findIndex(item=>item.id===node)+1}`;
    const nodes = family.nodes.map(node=>[
      `<span id="${anchor(node.id)}">${esc(node.id)}</span><br>${esc(node.label)}`,esc(nodeType(node,en)),esc(node.jurisdiction),esc(eventText(node,en)),sourceHtml(node,en),
      notesFor(node,en).map(esc).join('<br>')+(node.targetSourceUrl ? `<br><a href="${esc(href(node.targetSourceUrl))}" target="_blank" rel="noopener noreferrer">${en ? 'Unverified target page' : '未核對目標頁'}</a>` : '')
    ]);
    const edges = family.edges.map(edge=>[
      `<a href="#${anchor(edge.from)}">${esc(edge.from)}</a>`,esc(relationships[edge.relationshipType][en?1:0]),`<a href="#${anchor(edge.to)}">${esc(edge.to)}</a>`,esc(eventText(edge,en)),sourceHtml(edge,en),notesFor(edge,en).map(esc).join('<br>')
    ]);
    const countries = family.observedCountryLinks.map(link=>[esc(link.jurisdiction),esc(link.displayedCount),`<a href="${esc(href(link.targetUrl))}" target="_blank" rel="noopener noreferrer">${esc(link.targetIdentifier)}</a>`,sourceHtml(link,en),esc(link.scope)]);
    return `<section aria-labelledby="family-topology-${family.rootPublicationId}"><h4 id="family-topology-${family.rootPublicationId}">${esc(family.label)}</h4><p>${esc(family.provider)} · Family ID ${esc(family.providerFamilyId)} · ${en ? 'Root publication' : '根公報'} ${esc(family.rootPublicationId)} · ${esc(family.vendorId)}</p><p>${esc(family.familyDefinition)}</p><p>${sourceHtml(family,en)}</p><details><summary>${en ? 'Show nodes, edges and source links' : '展開節點、關聯與來源連結'}</summary>${htmlTable(en?'Nodes · Index Observations and Optional PDF Bibliography References':'節點・索引觀察與選附 PDF 書目證據',labels.nodes,nodes)}${htmlTable(en?'Edges · read from left to right; provider membership is undirected':'關聯・由左至右閱讀，供應者同組關聯無方向',labels.edges,edges)}${htmlTable(en?'Observed Country Status rows · no summation; links are not proof of reviewed targets':'已觀察的 Country Status 列・不加總，連結不代表已查閱目標頁',labels.countries,countries)}</details><h5>${en?'Research Notes · Original Wording':'研究備註・保留原文'}</h5><ul>${family.notes.map(note=>`<li>${esc(note)}</li>`).join('')}</ul><h5>${en?'Conflicts and Unresolved Evidence':'衝突與尚未解決的證據'}</h5><ul>${family.issues.map(issue=>`<li><strong>${esc(issue.code)}</strong><p>${esc(issue.note)}</p>${sourceHtml(issue,en)}</li>`).join('')}</ul></section>`;
  }).join('');
  return `<section id="nvm-map-family-topology" class="nvm-map-evidence" aria-labelledby="nvm-map-family-topology-heading"><h3 id="nvm-map-family-topology-heading">${en?'Tier 3 · Provider-Index Family Relationships':'Tier 3・供應者索引同族關聯'}</h3><p>${intro(en)}</p>${mapFold('reference',en?`Family relationships and sources: ${topology.families.length} groups`:`同族關聯與來源：${topology.families.length} 組`,`<p>${esc(sourceDates(topology,en))}</p><p>${esc(topology.countingPolicy)}</p><p>${esc(topology.sourceDateDefinition)}</p><p>${esc(topology.dateDefinition)}</p><p>${esc(topology.nodeKindDefinition)}</p>${families}`)}</section>`;
}

export function familyTopologyMarkdown(topology, language = 'zh') {
  validateFamilyTopology(topology);
  if (topology == null) return '';
  const en = lang(language), labels = headings(en);
  let out = `### ${en?'Tier 3 · Provider-Index Family Relationships':'Tier 3・供應者索引同族關聯'}\n\n${intro(en)}\n\n${md(sourceDates(topology,en))}\n\n${md(topology.countingPolicy)}\n\n${md(topology.sourceDateDefinition)}\n\n${md(topology.dateDefinition)}\n\n${md(topology.nodeKindDefinition)}\n\n`;
  for (const family of topology.families) {
    out += `#### ${md(family.label)}\n\n${md(family.provider)} · Family ID ${md(family.providerFamilyId)} · ${en?'Root publication':'根公報'} ${md(family.rootPublicationId)} · ${md(family.vendorId)}\n\n${md(family.familyDefinition)}\n\n${sourceMarkdown(family,en)}\n\n`;
    out += `##### ${en?'Nodes · Index Observations and Optional PDF Bibliography References':'節點・索引觀察與選附 PDF 書目證據'}\n\n`+markdownTable(labels.nodes,family.nodes.map(node=>[
      `${md(node.id)}<br>${md(node.label)}`,md(nodeType(node,en)),md(node.jurisdiction),md(eventText(node,en)),sourceMarkdown(node,en),notesFor(node,en).map(md).join('<br>')+(node.targetSourceUrl?`<br>[${en?'Unverified target page':'未核對目標頁'}](${href(node.targetSourceUrl)})`:'')
    ]));
    out += `##### ${en?'Edges · Provider Membership Is Undirected':'關聯・供應者同組關聯無方向'}\n\n`+markdownTable(labels.edges,family.edges.map(edge=>[md(edge.from),md(relationships[edge.relationshipType][en?1:0]),md(edge.to),md(eventText(edge,en)),sourceMarkdown(edge,en),notesFor(edge,en).map(md).join('<br>')]));
    out += `##### ${en?'Observed Country Status · No Summation; Links Do Not Prove Target Review':'已觀察 Country Status・不加總，連結不代表目標已核對'}\n\n`+markdownTable(labels.countries,family.observedCountryLinks.map(link=>[md(link.jurisdiction),md(link.displayedCount),`[${md(link.targetIdentifier)}](${href(link.targetUrl)})`,sourceMarkdown(link,en),md(link.scope)]));
    out += `##### ${en?'Research Notes · Original Wording':'研究備註・保留原文'}\n\n${family.notes.map(note=>'- '+md(note)).join('\n')}\n\n`;
    out += `##### ${en?'Conflicts and Unresolved Evidence':'衝突與尚未解決的證據'}\n\n${family.issues.map(issue=>`- **${md(issue.code)}**: ${md(issue.note)}<br>${sourceMarkdown(issue,en)}`).join('\n')}\n\n`;
  }
  return out;
}
