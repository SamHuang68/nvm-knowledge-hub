// Front-page statements are bibliographic observations, not priority entitlement.
const types={
 'domestic-filing':['本國申請日','Domestic filing date'],
 'pct-filing':['PCT 國際申請日','PCT international filing date'],
 'us-national-stage':['美國 §371(c)(1),(2) 日期','US §371(c)(1),(2) date']
};
const earlierTypes={'us-provisional':['美國臨時申請主張','US provisional application claim'],'foreign-priority':['外國優先權主張','Foreign priority claim']};
const date=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/u.test(value)&&!Number.isNaN(Date.parse(value))&&new Date(value).toISOString().slice(0,10)===value;
const text=value=>typeof value==='string'&&value.trim().length>0;
export function validatePublicationBibliography(p){
 const b=p.frontPageBibliography;
 if(b==null)return;
 if(b.schemaVersion!=='1.0'||b.scope!=='front-page-stated-links'||!text(b.applicant))throw Error('Invalid front-page bibliography scope/applicant');
 if(b.source?.url!==p.frontPageSource?.url||b.source?.pdfSHA256!==p.frontPageSource?.pdfSHA256||b.source?.page!==1)throw Error('Bibliography must match reviewed front-page source');
 if(!p.metadataReview?.fields?.includes('frontPageBibliography'))throw Error('Bibliography needs an explicit metadata review attestation');
 if(!Array.isArray(b.filingEvents)||!b.filingEvents.length||!Array.isArray(b.earlierApplications)||!b.earlierApplications.length)throw Error('Bibliographic event lists required');
 const seen=new Set();
 for(const e of [...b.filingEvents,...b.earlierApplications]){
  if(!text(e.applicationNumber)||!date(e.date)||e.date>p.publicationDate)throw Error('Invalid bibliography application/date');
  const key=`${e.type}/${e.applicationNumber}/${e.date}`;
  if(seen.has(key))throw Error('Duplicate bibliography event');
  seen.add(key);
 }
 if(b.filingEvents.some(e=>!Object.hasOwn(types,e.type))||b.earlierApplications.some(e=>!Object.hasOwn(earlierTypes,e.type)))throw Error('Unknown bibliographic event type');
 if(new Set(b.filingEvents.map(e=>e.type)).size!==b.filingEvents.length)throw Error('Conflicting filing-event types');
 if(b.filingEvents.some(e=>['domestic-filing','us-national-stage'].includes(e.type)&&e.applicationNumber!==p.applicationNumber))throw Error('Domestic/national-stage application must match publication application');
 const pct=b.filingEvents.find(e=>e.type==='pct-filing');
 const national=b.filingEvents.find(e=>e.type==='us-national-stage');
 if(pct&&national&&national.date<pct.date)throw Error('National-stage date precedes PCT filing');
 if(!b.filingEvents.some(e=>e.type===b.filingDateBasis&&e.date===p.filingDate))throw Error('Filing date basis does not match stated event');
 const claimBoundary=b.filingEvents.filter(e=>['domestic-filing','pct-filing'].includes(e.type)).map(e=>e.date).sort()[0]||p.filingDate;
 if(b.earlierApplications.some(e=>e.date>claimBoundary))throw Error('Stated earlier application follows the original filing event');
 if(p.priorityDate!==b.earlierApplications.map(e=>e.date).sort()[0])throw Error('Priority summary must match earliest listed statement');
}
export function publicationBibliographyRows(p,en=false){
 if(!p.frontPageBibliography)return [];
 validatePublicationBibliography(p);
 const b=p.frontPageBibliography;
 return [
  [en?'Applicant on publication':'公報列載申請人',b.applicant],
  ...b.filingEvents.map(e=>[types[e.type][en?1:0],`${e.applicationNumber} · ${e.date}`]),
  ...b.earlierApplications.map(e=>[earlierTypes[e.type][en?1:0],`${e.applicationNumber} · ${e.date}`]),
  [en?'Bibliographic scope':'書目範圍',en?'Applications and dates stated on the front page; no claim-level priority entitlement, ownership or complete-family conclusion.':'僅記錄首頁列載申請案與日期，未判定逐權利項優先權效力、所有權或完整法定家族。']
 ];
}
