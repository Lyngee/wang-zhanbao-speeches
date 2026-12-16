'use strict';
(() => {
const $ = (s, node=document) => node.querySelector(s);
const $$ = (s, node=document) => [...node.querySelectorAll(s)];
const esc = value => String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const dateOf = r => r.date.match(/^\d{4}(?:-\d\d){0,2}/)?.[0] || r.year;
const byDate = (a,b) => dateOf(b).localeCompare(dateOf(a)) || a.id.localeCompare(b.id);
const safe = u => {try {const url=new URL(u);return /^https?:$/.test(url.protocol)?url.href:''}catch{return ''}};
const seed = window.ARCHIVE_SEED;
const original = new Map(seed.map(r=>[r.id,r]));
const book = seed.filter(r=>r.text);
const siteTitle='一生的作业', siteSubtitle='王占宝的教育岁月';
const siteName=siteTitle+'｜'+siteSubtitle;
const profileTitle='我把一生写在校园里';
const topics = [
 ['以美成美','看到别人的美好，也成全别人的美好。','sun'],
 ['明辨与力行','怎样做选择，又怎样为选择负责？','compass'],
 ['做好一件大事','从每一天的小事，谈到一生的志向。','peak'],
 ['主动解决问题','从解答试题，走到发现和解决问题。','idea'],
 ['良习与优长','养成好习惯，找到自己的长处。','leaf'],
 ['教师与教育','从课堂到家庭，读懂教师与父母的角色。','book'],
 ['学校的本来与未来','从创办书院的初衷，到每一年的校庆。','school'],
 ['毕业与远行','写给即将离开校园、走向远方的学生。','boat']
];
const navGroups=[
 [['home','首页'],['about','关于作者',profileTitle]],
 [['library','发言文集'],['books','著作','教育著作与书影']],
 [['topics','主题','按主题浏览发言'],['years','年谱','按年份浏览发言'],['quotes','摘录','从摘录读原文']]
];
const nav=navGroups.flat();
const divisions = {'一':'讲话与现场整理稿','二':'节录与交流记录','三':'署名文章','四':'重刊旧作'};
const artId = document.body.dataset.article;
const base = artId ? (location.protocol==='file:'?'index.html':'./') : '';
const brand = `<a class="brand" href="${base}#home" aria-label="汉开教育 · ${siteName}首页"><img src="hankai-logo.png" alt="漢開教育" width="144" height="48"></a>`;
const shapes = {
 play:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM10 8.2l5.8 3.8-5.8 3.8Z',
 menu:'M3 6h18M3 12h18M3 18h18',next:'M3 12h17m-6-6 6 6-6 6',
 book:'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
 download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
 search:'M17 17l5 5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 1 1 15 0',
 save:'M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z',
 share:'M8.5 5H5a2 2 0 0 0-2 2v13a1 1 0 0 0 1 1h12a2 2 0 0 0 2-2v-3M11 13 21 3m-8 0h8v8',
 copy:'M9 8h11v13H9zM15 5V3H4v13h2',
 close:'M5 5l14 14M19 5 5 19',
 left:'m15 5-7 7 7 7',right:'m9 5 7 7-7 7',down:'m5 9 7 7 7-7',
 sun:'M5 15a7 7 0 1 1 14 0M2 17h20m-17 4h14M12 2v2M3 6l2 2m16-2-2 2',
 moon:'M21 14A9.2 9.2 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z',
 compass:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM7 17l3-7 7-3-3 7Z',
 peak:'M1 19 10 4l9 15H1Zm14-9 2-3 6 12h-4M6 11l3 1 3-2 3 2',
 idea:'M9 18v-2c0-2-4-3-4-8a7 7 0 0 1 14 0c0 5-4 6-4 8v2ZM10 22h4M12 17v-6M9 9l3 2 3-2',
 leaf:'M4 21Q6 14 16 9M6 17C-1 6 13 6 21 3c0 9-3 18-15 14Z',
 school:'M2 9 12 3l10 6H2ZM5 12v6m5-6v6m4-6v6m5-6v6M2 21h20',
 boat:'M2 15h20l-4 5H6l-4-5ZM12 15V2l8 10h-8M9 6 4 12h5',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
 calendar:'M3 5h18v16H3zM7 3v4m10-4v4M3 10h18M8 14h1m5 0h1m-7 3h1',
 lines:'M4 5h16M4 12h16M4 19h16',pen:'M4 20l5-1L21 7l-4-4L5 15l-1 5Zm10-14 4 4',
 check:'m4 12 5 5L20 6',filter:'M3 7h5m4 0h9M3 17h10m4 0h4M8 4h4v6H8zm5 10h4v6h-4z',
 pdf:'M6 3h8l5 5v13H5V3ZM14 3v6h5M8 13h8m-8 4h5'
};
function icon(id,size=20) {
 return `<svg class="icon i-${id}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${shapes[id]}"/></svg>`;
}
const storeKey='hankai-fulltext-archive-v2';
const read=(key,defaultVal)=>{try{return JSON.parse(localStorage.getItem(key))??defaultVal}catch{return defaultVal}};
const write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));return true}catch{tell('此浏览器无法保存数据，请先导出备份。');return false}};
let personal=read(storeKey,{records:[],saved:[],notes:{}});
if(!Array.isArray(personal.records)||!Array.isArray(personal.saved)||!personal.notes) personal={records:[],saved:[],notes:{}};
let prefs=read('hka-reading-v3',{size:20,line:1.85}), progress=read('hka-positions-v3',{});
let current, section='', query, results=[], timer, readerEvent, scrollTick;
const pop=$('#pop'), main=$('#main');
const persist=()=>write(storeKey,personal);
const isSaved=id=>personal.saved.includes(id);
function catalog(){
 const items=new Map(original);
 for(const item of personal.records){
   const src=original.get(item.id);
   if(!src){items.set(item.id,item);continue}
   // Rebuild legacy overrides on the current edition so old backup snapshots do not mask updated indexing.
   const old=item.updated==='2026-12-02';
   items.set(item.id,{...src,...item,text:src.text,page:src.page,part:src.part,number:src.number,quoteOrder:src.quoteOrder,
     tags:old?src.tags:item.tags,summary:old?src.summary:item.summary,occasion:old?src.occasion:item.occasion,date_type:src.date_type,uncertain:src.uncertain||item.uncertain});
 }
 return [...items.values()];
}
const find=id=>catalog().find(r=>r.id===id);
const url=(view,params={})=>{const p=new URLSearchParams();Object.entries(params).forEach(([k,v])=>{if(v)p.set(k,v)});return base+'#'+view+(p.size?'?'+p:'')};
const articleUrl=(r,params={})=>{
 if(!original.get(r.id)?.text) return url('record',{id:r.id,...params});
 const qs=new URLSearchParams(Object.entries(params).filter(([,v])=>v));
 return r.id+'.html'+(qs.size?'?'+qs:'');
};

const label=(r)=>r.date_type?.startsWith('发布')?'刊发':r.part==='四'?'原作':r.uncertain?'日期待核':'';
const dateText=r=>r.date.replaceAll('-','.').replaceAll('\u00a0',' ');
const cnDate=r=>r.date.replace(/^(\d{4})(?:-(\d\d))?(?:-(\d\d))?$/,(_,y,m,d)=>y+'年'+(m?+m+'月':'')+(d?+d+'日':''));
const metaDate=r=>esc(dateText(r)+(label(r)?' '+label(r):''));
const countWords=r=>r.text?.replace(/\s/g,'').length||0;
const reads=()=>Object.entries(progress).sort((a,b)=>b[1].when-a[1].when).map(([id])=>find(id)).filter(r=>r?.text);
function tell(msg){let el=$('#live');el.textContent=msg;el.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>el.classList.remove('show'),2700)}
function mark(r,words=false){
 const yes=isSaved(r.id);
 const txt=yes?'已收藏':'收藏';
 return `<button type="button" class="bookmark ${words?'words':''}" data-save="${esc(r.id)}" aria-pressed="${yes}" title="${yes?'取消收藏':'收藏'}" aria-label="${yes?'取消收藏':'收藏'}《${esc(r.title)}》">${icon('save',19)}${words?'<span>'+txt+'</span>':''}</button>`;
}
const sceneGroups=[
 {name:'开学礼',match:/开学/,items:['sz-017','wx-052','wx-061']},
 {name:'校庆',match:/校庆|建[校院].*周年/,items:['wx-004','wx-016','wx-038']},
 {name:'毕业典礼',match:/毕业典礼/,items:['wx-002','wx-003','wx-024']}
];
const sceneOf=r=>sceneGroups.find(g=>g.match.test(r.occasion))?.name;
const campus=[
 ['nanjing','南京汉开书院'],['shenzhen','深圳市汉开数理高中'],['yancheng','盐城汉开书院']
];
function header(view){
 const link=([key,name,hint])=>`<a href="${url(key)}"${key===view?' aria-current="page"':''}${hint?` title="${esc(hint)}"`:''}>${name}</a>`;
 const entries=navGroups.map(group=>`<span class="nav-group">${group.map(link).join('')}</span>`).join('');
 $('#header').innerHTML=`<div class="wrap headrow">
  ${brand}<nav id="global-nav" aria-label="主要栏目">${entries}</nav>
  <div class="head-tools">
    <button data-action="search" title="搜索文集" aria-label="搜索文集">${icon('search',21)}</button>
    <a class="shelf" href="${url('shelf')}" aria-label="我的书架" ${view==='shelf'?'aria-current="page"':''}>${icon('save',19)}<span>我的书架</span></a>
    <button class="nav-toggle" aria-expanded="false" aria-controls="global-nav" aria-label="主菜单" data-action="menu">${icon('menu',23)}</button>
  </div></div>`;
 $('#footer').innerHTML=`<div class="wrap foot"><div><a href="${url('home')}"><strong>${siteTitle}</strong></a><span>汉开教育　·　明辨不惑，力行有品。</span></div>
 <div><a href="${url('about')}">关于作者</a><a href="${url('books')}">教育著作</a><a href="${url('leads')}">待补线索</a><a href="speeches.pdf" download="王占宝公开发言集.pdf">下载文集</a>
 <a href="https://github.com/Lyngee/wang-zhanbao-speeches" target="_blank" rel="noopener">GitHub</a></div></div>`;
}
function toggleMenu(open){
 const btn=$('.nav-toggle');
 if(!btn)return;
 btn.setAttribute('aria-expanded',open);
 btn.innerHTML=icon(open?'close':'menu',23);
 $('#global-nav').classList.toggle('shown',open);
}
function sceneSection({name,items}){
 return `<section class="scene"><h2><a href="${url('library',{scene:name})}">${name}${icon('next',21)}</a></h2>
 ${items.map(key=>{const r=original.get(key);return `<a class="scene-row" href="${articleUrl(r,{scene:name})}"><time>${r.year}</time><span>${esc(r.title)}</span></a>`}).join('')}</section>`;
}
function hankaiChapter(){
 const source=original.get('wx-038');
 const quote='而对校长来说，学校可以成为他们的作品。';
 const speechLink=(id,label)=>{
  const r=original.get(id);
  return `<a href="${articleUrl(r,{from:'home'})}" title="《${esc(r.title)}》" aria-label="${label}，阅读《${esc(r.title)}》">${label}${icon('right',16)}</a>`;
 };
 return `<section class="campuses" id="hankai" aria-labelledby="hankai-title">
  <header class="secthead"><h2 id="hankai-title">汉开的第一个十年</h2>
    <a class="decade-years" href="#years" aria-label="2016 至 2026，查看汉开发言年谱" title="查看发言年谱">2016 — 2026</a>
  </header>
  <figure class="decade-quote">
   <blockquote cite="${articleUrl(source)}">“${quote.replace('，','，<wbr>')}”</blockquote>
   <figcaption>王占宝<a href="${articleUrl(source,{from:'home'})}">《${esc(source.title)}》</a><time datetime="${source.date}">${cnDate(source)}</time></figcaption>
  </figure>
  <div class="school-images">${campus.map(([file,name])=>`<figure><img src="${file}.png" alt="${name}校园" width="364" height="310"><figcaption>${name}</figcaption></figure>`).join('')}</div>
  <div class="decade-links">
   <div>${speechLink('wx-064','创办之初')}${speechLink('wx-004','十周年校庆')}</div>
   <span>校园照片来自${external('汉开教育官网','https://www.hankaiedu.com/')}</span>
  </div>
 </section>`;
}
function home(){
 const lead=original.get('wx-025'),last=reads()[0];
 const selected=['wx-001','hka-014','wx-043','wx-056','wx-064'].map(id=>original.get(id));
 const leadUrl=articleUrl(lead,{from:'home'});
 return `<div class="wrap edition">
 <header class="nameplate book-heading">
    <h1>${siteTitle}</h1>
    <p><a href="#about" aria-label="${siteSubtitle}，阅读《${profileTitle}》" title="阅读《${profileTitle}》">${siteSubtitle}</a></p>
 </header>
 <section class="frontpiece" aria-label="卷首选读">
  <div class="front-copy"><div class="intro-label">卷首选读</div>
   <blockquote><a href="${leadUrl}">怎样的人可谓人才，<br>怎样的人生可谓幸福？</a></blockquote>
   <div class="speech-link"><a href="#about">王占宝</a><a href="${leadUrl}">《未来，我来！》${icon('next',22)}</a></div>
   <a class="talks-link" href="#talks">${icon('play',19)}王占宝校长谈教育<span>6 段影像</span></a>
   ${last?`<a class="resume-link" href="${articleUrl(last,{resume:1,from:'home'})}">${icon('book',16)}<span>继续阅读《${esc(last.title)}》</span></a>`:''}
  </div>
  <figure><a class="at-event" href="${leadUrl}" aria-label="阅读《未来，我来！》"><img src="wang-2024.jpg" alt="王占宝在南京汉开书院建校八周年纪念会上发言" fetchpriority="high"></a>
   <figcaption><a href="${esc(sources.schoolTalk)}" target="_blank" rel="noreferrer">南京汉开书院建校八周年纪念会</a><time datetime="2024-05-06">2024 年 5 月 6 日</time></figcaption>
  </figure>
 </section>
 <div class="scene-grid" role="group" aria-label="按场合阅读">${sceneGroups.map(sceneSection).join('')}</div>
 <section class="varia">${heading('发言选读',more('浏览文集','#library'))}${selected.map(r=>catalogLine(r)).join('')}</section>
 ${hankaiChapter()}</div>`;
}


function title(txt,desc='',side=''){
 return `<div class="pageheading"><div><h1>${esc(txt)}</h1>${desc?`<p>${esc(desc)}</p>`:''}</div>${side}</div>`
}
const heading=(txt,action='')=>`<div class="secthead"><h2>${txt}</h2>${action}</div>`;
const more=(text,href)=>`<a class="more" href="${href}">${text}${icon('right',15)}</a>`;
const pdfButton=`<a class="btn soft" href="speeches.pdf" download="王占宝公开发言集.pdf">${icon('download',18)}下载文集 PDF</a>`;
const chips=r=>r.tags.map(t=>`<a class="chip" href="${url('library',{topic:t})}">${esc(t)}</a>`).join('');
const quotes=book.filter(r=>r.quoteOrder).sort((a,b)=>a.quoteOrder-b.quoteOrder);

const humanTitle=t=>t.includes('——')?esc(t).replace('——','<wbr><span class="after-dash">——')+'</span>':esc(t);
function catalogLine(r,q='',save=false){
 const where=section==='library'?Object.fromEntries(query):{from:'home'};
 const tokens=words(q),src=articleUrl(r,{...where,q}),occasion=r.id==='hka-014'?'深圳汉开第五届“种下一棵理想树”主题课程':r.occasion;
 return `<article class="catalog-line${save?' with-save':''}"><a href="${src}"><time>${esc(dateText(r))}${label(r)?`<span class="date-label${label(r).length>2?' long-label':''}">${label(r)}</span>`:''}</time>
 <h3>${tokens.length?color(r.title,tokens):humanTitle(r.title)}</h3>
 <span class="context">${esc(occasion||r.school)}</span>
 ${q?`<p class="snippet">${color(snippet(r,tokens),tokens)}</p>`:''}</a>${save?mark(r):''}</article>`;
}

const folded=s=>String(s).toLocaleLowerCase().replaceAll('漢','汉').replaceAll('開','开').replaceAll('書','书').replaceAll('學','学');
const words=q=>[...new Set(folded(q||'').trim().split(/\s+/).filter(Boolean))].slice(0,12);
function color(text,tokens=[]){
 if(!tokens.length)return esc(text);
 const low=folded(text), spans=[];
 for(const t of tokens){if(!t)continue;let from=0,pos;while((pos=low.indexOf(t,from))!==-1){spans.push([pos,pos+t.length]);from=pos+t.length}}
 let html='',end=0;
 for(const [a,b] of spans.sort((x,y)=>x[0]-y[0]||y[1]-x[1])){if(a<end)continue;html+=esc(text.slice(end,a))+'<mark>'+esc(text.slice(a,b))+'</mark>';end=b}
 return html+esc(text.slice(end));
}
function snippet(r,tokens){
 if(!tokens.length||!r.text)return r.summary;
 const t=r.text.replace(/\s+/g,' '),low=folded(t),i=tokens.map(s=>low.indexOf(s)).find(pos=>pos>=0);
 if(i==null)return r.summary;
 return (i>22?'…':'')+t.slice(Math.max(0,i-22),i+55)+(i+55<t.length?'…':'');
}
function row(r,mode='',q=''){
 if(mode==='list'&&r.text)return catalogLine(r,q,true);
 const tokens=words(q),src=articleUrl(r,{q}),resume=progress[r.id], a=mode==='home';
 const meta=`<div class="metadata"><span>${metaDate(r)}</span><i></i><span>${esc(r.school)}</span><i></i><span>${esc(r.kind)}</span>${mode==='shelf'&&resume?`<span class="readpct">已读 ${Math.round(resume.ratio*100)}%</span>`:''}</div>`;
 return `<article class="entry"><div class="entry-head"><h3><a href="${src}">${color(r.title,tokens)}</a></h3>${mark(r)}</div>
 ${meta}<p class="snippet">${color(snippet(r,tokens),tokens)}</p>
 ${mode==='shelf'&&personal.notes[r.id]?`<p class="note-preview">笔记 · ${color(personal.notes[r.id],tokens)}</p>`:''}
 ${!a&&r.text?`<div class="row-foot">${chips(r)}<a class="page-ref" target="_blank" rel="noopener" href="speeches.pdf#page=${r.page}">PDF 第 ${r.page} 页</a></div>`:''}</article>`;
}
function options(values,selected,first=''){
 return (first?`<option value="">${esc(first)}</option>`:'')+values.map(v=>{
   const [id,txt]=Array.isArray(v)?v:[v,v];return `<option value="${esc(id)}"${String(id)===String(selected)?' selected':''}>${esc(txt)}</option>`;
 }).join('')
}
const select=(name,values,label,defaultVal='')=>`<label class="select"><select name="${name}" aria-label="${label||'排序'}">${options(values,query.get(name)||defaultVal,label)}</select>${icon('down',15)}</label>`;
const topicSelect=()=>select('topic',topics.map(a=>a[0]),'全部主题');
const searchField=(what='搜索篇名、场合或正文')=>`<label class="search-field">${icon('search',21)}<input type="search" name="q" aria-label="搜索档案" autocomplete="off" maxlength="100" placeholder="${what}" value="${esc(query.get('q'))}"></label>`;
const empty=(s,action='')=>`<div class="empty"><h3>${s}</h3>${action}</div>`;
const unique=vals=>[...new Set(vals.filter(Boolean))];
function library(leads=false){
 const list=catalog().filter(r=>leads?!r.text:!!r.text);
 const years=unique(list.map(r=>r.year)).sort().reverse();
 const split=leads?more('返回发言文集','#library'):more('待补线索 · '+seed.filter(r=>!r.text).length+' 条','#leads');
 const heading=leads?title('待补线索','这些报道和活动记录尚缺可独立核对的发言正文。日期以现有线索为准。',split):
 title('发言文集',`共 ${book.length} 篇`,pdfButton);
 const sorting=[['new','时间由近及远'],['old','时间由远及近']];
 if(!leads)sorting.push(['book','按 PDF 目录']);
 return `<div class="wrap inner">${heading}
 <form id="filters" class="filters" role="search"><div class="search-bar">${searchField(leads?'搜索活动、报道与笔记':undefined)}${select('sort',sorting,'','new')}${leads?'':'<button type="button" class="expand-filters" data-action="filters" aria-expanded="false">筛选</button>'}</div>
 <div class="filter-line${leads?' expanded':''}">${leads?'':select('scene',sceneGroups.map(g=>g.name),'全部场合')+topicSelect()}${select('year',years,'全部年份') }${select('school',unique(list.map(r=>r.school)),'全部学校')}
 ${leads?'':select('part',Object.entries(divisions),'全部分编')+select('kind',unique(list.map(r=>r.kind)),'材料类型')+select('scope',unique(list.map(r=>r.scope)),'全部范围')}
 
 <button type="button" class="clear" data-action="clear">重置</button></div></form>
 <div id="matches"></div></div>`;
}
function renderResults(){
 const leads=section==='leads', filters=$('#filters');
 if(!filters)return;
 const val=k=>query.get(k)||'',q=val('q'),tokens=words(q);
 const toggle=$('.expand-filters',filters);
 if(toggle){
  const count=['scene','topic','year','school','part','kind','scope'].filter(k=>val(k)).length;
  toggle.textContent=(toggle.getAttribute('aria-expanded')==='true'?'收起':'筛选')+(count?' ('+count+')':'');
 }
 results=catalog().filter(r=>{
  if(leads?!!r.text:!r.text)return false;
  if(['kind','school','scope','year','part'].some(k=>val(k)&&r[k]!==val(k)))return false;
  if(val('scene')&&sceneOf(r)!==val('scene'))return false;
  if(val('topic')&&!r.tags.includes(val('topic')))return false;
  const hay=folded([r.title,r.date,r.school,r.occasion,r.kind,r.scope,r.summary,r.text,r.note,...r.tags,personal.notes[r.id]].join(' '));
  return tokens.every(t=>hay.includes(t))
 }).sort(val('sort')==='book'?(a,b)=>a.number-b.number:val('sort')==='old'?(a,b)=>byDate(b,a):byDate);
 const active=['scene','topic','year','school','part','kind','scope'].filter(k=>val(k));
 const labels=active.map(k=>esc(k==='part'?'第'+val(k)+'编':val(k))+' · ').join('');
 const summary=leads?`${labels}共 ${results.length} 条线索`:
  q||active.length||results.length!==book.length
   ?`${labels}找到 ${results.length} 篇${active.length||q?'<button class="remove-filters" data-action="clear">清除筛选</button>':''}`
   :more('编录说明','#edition-notes');
 $('#matches').innerHTML=`<div class="list-status"><span role="status">${summary}</span>
 <button class="muted" data-action="csv" ${results.length?'':'disabled'}>${icon('download',16)}导出结果</button></div>
 <div class="catalog-list">${results.length?results.map(r=>row(r,'list',q)).join(''):empty('没有找到匹配的条目',`<button class="btn soft" data-action="clear">清除筛选</button>`)}</div>`;
}
function themePage(){
 return `<div class="wrap inner">${title('主题索引')}
 <div class="topic-list">${topics.map(([t,description,symbol])=>{
 const related=book.filter(r=>r.tags.includes(t));
 return `<section class="topic"><div class="topic-title">${icon(symbol,27)}<h2><a href="${url('library',{topic:t})}">${t}</a></h2><small>${related.length} 篇</small></div>
 <p>${description}</p><div class="topic-sample">${[related.at(-1),related[0]].map(r=>`<a href="${articleUrl(r)}"><time>${r.year}</time>${esc(r.title)}</a>`).join('')}</div>
 <div class="topic-actions">${more('全部篇目',url('library',{topic:t}))}${more('查阅年谱',url('years',{topic:t}))}</div></section>`;
 }).join('')}</div></div>`;
}
function yearsPage(){
 const topic=query.get('topic');
 const all=book.filter(r=>!topic||r.tags.includes(topic)).sort((a,b)=>byDate(b,a));
 const ys=unique(all.map(r=>r.part==='四'?'旧作':r.year));
 const name=y=>y==='旧作'?'重刊旧作':y;
 return `<div class="wrap inner">${title('十年年谱','从 2016 年创办书院的交流，到 2026 年的毕业寄语。两篇早年旧作另列。',topicSelect())}
 <div class="timeline-layout"><nav class="year-nav" aria-label="跳到年份">${ys.map(y=>`<button data-year="${y}">${name(y)}</button>`).join('')}</nav>
 <div class="timeline">${ys.map(y=>{
 const list=all.filter(r=>(r.part==='四'?'旧作':r.year)===y);
 return `<section id="year-${y}"><h2>${name(y)}<small>${list.length} 篇</small></h2>${list.map(r=>`<a class="time-row" href="${articleUrl(r)}"><time>${y==='旧作'?dateText(r):(dateText(r).slice(5)||'日期待核')}${label(r)&&dateText(r).length>4?'<em>'+label(r)+'</em>':''}</time><div><h3>${esc(r.title)}</h3><span>${esc(r.school)}　·　${esc(r.occasion!==r.kind?r.occasion:r.kind)}</span></div>${icon('right',17)}</a>`).join('')}</section>`;
 }).join('')||empty('该主题暂无发言')}</div></div></div>`;
}
function quotesPage(){
 const item=query.get('topic'),items=quotes.filter(r=>!item||r.tags.includes(item));
 return `<div class="wrap inner">${title('发言摘录','',topicSelect())}
 <div class="quote-grid">${items.map(r=>`<article class="quote-card"><span class="qmark" aria-hidden="true">“</span><blockquote>${esc(r.summary)}</blockquote>
 <a class="qsource" href="${articleUrl(r,{quote:'1'})}">《${esc(r.title)}》</a><div class="quote-bottom"><time>${metaDate(r)}</time><button data-quote="${r.id}">${icon('copy',16)}复制语录</button></div></article>`).join('')||empty('暂无匹配语录')}</div></div>`;
}
// Public bibliography. Notes about gifts and jacket photographs are kept separate.
const sources={
 school:'https://www.hankaischool.com/走进汉开/学校介绍/#xxjs-xzjj',
 leadership:'https://www.hankaiacademy.com/ss.asp?r_id=r_GYHK&id=5269281&type=a&page=1',
 schoolTalk:'https://www.hankaiacademy.com/st.asp?id=7708094&r_id=b_SYXW&type=a',
 alumni:'https://xyzj.yctu.edu.cn/2021/0105/c1508a75568/page.htm',
 launch:'https://quyu.jschina.com.cn/jrjj/202205/t20220517_7546597.shtml',
};
const publications=[
 {
  name:'期待探索一种科学的育人理念',cover:'cover-01.jpg',subtitle:'王占宝教育思想及其办学实践',
  credit:'王占宝 著',press:'江苏人民出版社',year:2022,pages:402,isbn:'978-7-214-26997-3',
  intro:'一所学校怎样理解学生的成长？从课程设计到学习评价，书中以办学实例讲述教育理念如何走进课堂。',
  source:'成都图书馆',href:'https://opac.cdclib.cn/opac/book/1003437690',read:'wx-062'
 },
 {
  name:'期待创造一种独特的校园氛围',cover:'cover-02.jpg',coverSource:['南京汉开书院','https://www.hankaiacademy.com/st.asp?id=5483057&r_id=b_SYXW&type=a'],subtitle:'王占宝校园演讲录',
  credit:'王占宝 著',press:'江苏人民出版社',year:2022,pages:354,isbn:'978-7-214-26998-0',
  intro:'从南师附中的全校集会读起。近八十篇演讲，留下王占宝在开学、毕业等场合与学生、教师和家长的对话。',
  source:'成都图书馆',href:'https://opac.cdclib.cn/opac/book/1003169672',read:'sz-017'
 },
 {
  name:'期待创办一所理想的民办学校',cover:'cover-03.jpg',coverSource:['孔夫子旧书网（签名本实拍）','https://book.kongfz.com/270009/5276327821/'],subtitle:'汉开书院成长录',
  credit:'王占宝',press:'江苏人民出版社',year:2022,pages:416,isbn:'978-7-214-26996-6',
  intro:'汉开最初的六年，怎样从办学设想走到一间间教室？参与办学的教师、学生、家长和校友共同写下这段历程。',
  source:'Google 图书',href:'https://books.google.com/books?id=3Yla0AEACAAJ',read:'wx-004'
 },
 {
  name:'国际视角下的学术性高中建设',cover:'cover-04.jpg',credit:'王占宝、段会冬',press:'教育科学出版社',year:2016,pages:244,isbn:'978-7-5191-0410-8',
  intro:'从美国、日本、英国、芬兰和新加坡等国的高中教育谈起，对照深圳中学培养创新人才的探索。',
  source:'三民书目',href:'https://www.sanmin.com.tw/product/index/005802911',read:'wx-047'
 },
 {
  name:'创造未来',cover:'cover-05.jpg',subtitle:'深圳科学高中创校纪略',credit:'王占宝 编著',press:'海天出版社',year:2015,isbn:'978-7-5507-1404-5',
  intro:'记录深圳科学高中创校的过程，回望一所新学校从筹建到开学的日子。',
  source:'版权页实拍（图三）',href:'https://book.kongfz.com/15720/6798808575/',read:'wx-051'
 },
 {
  name:'学术性高中之路',cover:'cover-06.jpg',subtitle:'思考与构建',credit:'王占宝 著',press:'华东师范大学出版社',year:2012,
  intro:'什么是学术性高中？王占宝结合深圳中学的办学实践，讲述他对这一问题的思考。',
  source:'深圳中学校庆报道',href:'https://www.shenzhong.net/textnewslist_24/3304.html',read:'wx-062'
 },
 {
  name:'让优秀者更优秀',cover:'cover-07.jpg',subtitle:'一位中学校长给学生的40篇箴言',credit:'王占宝 著',press:'江苏教育出版社',year:2010,pages:244,isbn:'978-7-5343-9655-7',
  intro:'选自王占宝在南师附中任校长期间的讲话，围绕学生怎样使用时间、面对选择和承担责任展开。',
  source:'三民书目',href:'https://www.sanmin.com.tw/product/index/001295292',read:'wx-025'
 }
];
const bookNotes=[
 {name:'占宝话树人',cover:'cover-08.jpg',coverNote:'2016 年 1 月 · 总第四期',intro:'深圳中学于 2015 年 3 月报道，王占宝委托校长助理向河源中学赠送此书 500 册。',source:'深圳中学赠书报道',href:'https://www.shenzhong.net/textnewslist_24/4149.html'},
 {name:'王占宝从教四十年掠影',cover:'cover-09.jpg',intro:'深圳市汉开数理高中在校长简介中展示了这本纪念册的封面。',source:'深圳汉开校方书影',href:sources.school}
];
const external=(txt,href)=>`<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(txt)}<span aria-hidden="true"> ↗</span></a>`;
const bookTitle=b=>b.name+(b.subtitle?'：'+b.subtitle:'');
const bookInfo=b=>[b.credit,b.press,b.year+' 年'+(b.pages?'　'+b.pages+' 页':'')].filter(Boolean);
const bookLines=text=>esc(text).replace(/^(期待探索一种|期待创造一种|期待创办一所|国际视角下的|王占宝教育思想|一位中学校长)(.+)$/,'<span>$1</span><span>$2</span>');
const citation=b=>`${b.credit}，《${bookTitle(b)}》，${b.press}，${b.year}年${b.pages?'，'+b.pages+'页':''}。${b.isbn?' ISBN '+b.isbn:''}`;
function bookEntry(b,i){
 const r=original.get(b.read);
 return `<article class="pub">${bookCover(b,i)}<div class="pub-details"><h3>${bookLines(b.name)}</h3>${b.subtitle?`<p class="subtitle">${bookLines(b.subtitle)}</p>`:''}
 <div class="imprint"><div>${bookInfo(b).map(part=>`<span>${esc(part)}</span>`).join('')}</div>${b.isbn?'ISBN '+b.isbn:''}</div></div>
 <div><p class="pub-intro">${b.intro}</p><a href="${articleUrl(r)}" class="related">读《${esc(r.title)}》</a>
 <div class="pub-links">${external(b.source,b.href)}<button data-action="citation" data-index="${i}" aria-label="复制《${b.name}》书目">复制书目</button></div></div></article>`;
}
const illustratedBooks=[...publications,...bookNotes];
function coverImage(b){
 return `<img src="${b.cover}" alt="《${esc(bookTitle(b))}》封面" width="480" height="648">`;
}
function bookCover(b,i){
 return `<button class="cover-zoom" data-action="cover" data-index="${i}" aria-label="放大《${esc(b.name)}》封面" aria-haspopup="dialog" title="查看封面大图">${coverImage(b)}</button>`;
}
function openCover(index){
 const total=illustratedBooks.length;
 const i=(index+total)%total, b=illustratedBooks[i];
 const [source,url]=b.coverSource||['深圳汉开',sources.school];
 const active=pop.open?document.activeElement?.dataset.step:null;
 dialog(esc(b.name),`<figure class="cover-view" data-index="${i}">
   ${coverImage(b)}
   <figcaption aria-live="polite">${b.coverNote?esc(b.coverNote)+' · ':''}书影来自${external(source,url)}</figcaption>
  </figure>
  <div class="cover-turn">
   <button data-action="cover" data-step="prev" data-index="${i-1}">${icon('left',17)}上一册</button>
   <span aria-live="polite">${i+1} / ${total}</span>
   <button data-action="cover" data-step="next" data-index="${i+1}">下一册${icon('right',17)}</button>
  </div>`);
 if(active)$(`[data-step="${active}"]`,pop).focus({preventScroll:true});
 else $('[data-action="close"]',pop).focus({preventScroll:true});
}
pop.addEventListener('keydown',e=>{
 const view=$('.cover-view',pop);
 if(!view||e.altKey||e.metaKey||e.ctrlKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 openCover(Number(view.dataset.index)+(e.key==='ArrowLeft'?-1:1));
});
function books(){
 const entries=publications.map(bookEntry);
 return `<div class="wrap inner bibliography">
 ${title('教育著作','',`<a class="btn soft" href="books.txt" download="王占宝教育著作书目.txt">${icon('download',17)}下载书目</a>`)}
 <section class="trilogy">${heading('三份“作业”',external('新书首发报道',sources.launch))}
 <p class="books-lead">2022 年 5 月 17 日，王占宝在南京汉开书院首发三本书。他把这三份“作业”献给书院六周年校庆，一份谈办学，一份收录校园演讲，一份由师生、家长和校友共同写成。<a href="wx-038.html">读《作业与作品》${icon('right',15)}</a></p>
 <div class="featured-books">${entries.slice(0,3).join('')}</div>
 <p class="catalog-note">${external('查看校方书影合照',sources.school)}</p></section>
 <section>${heading('早期著作与编著','<span class="period">2010 — 2016</span>')}
 <div class="earlier-books">${entries.slice(3).join('')}</div></section>
 <section>${heading('书影与赠阅记录')}
 <p class="catalog-note">以下两册暂未查到完整的出版信息。赠书报道的日期仅供查考。</p>
 <div class="book-notes">${bookNotes.map((b,i)=>`<article>${bookCover(b,i+publications.length)}<div><h3>${b.name}</h3><p>${b.intro}</p>${external(b.source,b.href)}</div></article>`).join('')}</div></section>
 <div class="books-end">${more('关于王占宝','#about')}${more('浏览发言文集','#library')}</div></div>`;
}

const portrait=mini=>`<span class="portrait${mini?' mini':''}"><img src="wang-2024.jpg" alt="${mini?'':'王占宝在南京汉开书院发言'}" referrerpolicy="no-referrer" decoding="async"></span>`;

// The host, poster and media paths are taken from the school's public page.
// The reading links are thematic selections, not video transcripts.
const filmRoot='https://szhka-1308065931.cos.ap-guangzhou.myqcloud.com/wp-content/uploads/2025/12/';
const films=[
 {key:3,file:'王校长谈理想树',name:'种下一棵理想树',seconds:109,vertical:true,articles:['wx-049','wx-027','hka-014']},
 {key:1,file:'像一棵果树一样成长',name:'像一棵果树一样成长',seconds:283,vertical:true,articles:['wx-043']},
 {key:2,file:'校长面对面-面向未来、追求增值的高中教育',name:'面向未来、追求增值的高中教育',seconds:900,articles:['wx-047']},
 {key:5,file:'王校长讲办学理念',name:'汉开的办学理念是什么？',seconds:93,articles:['wx-037']},
 {key:4,file:'如何办民办里的深中？王校来给你答案啦',name:'如何办民办里的“深中”？',seconds:134,vertical:true,articles:['wx-062']},
 {key:6,file:'王占宝校长解读深圳市汉开数理高中的办学定位',name:'深圳汉开数理高中的办学定位',seconds:73,articles:['sz-017']}
];
const filmTime=seconds=>Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
const playButton=(film,featured=false)=>{
 const length=filmTime(film.seconds);
 const preview=featured?`<span class="film-poster"><img alt="" src="${filmRoot}zjhk_xxjs_tjy${film.key}.jpg" referrerpolicy="no-referrer" loading="lazy" width="1258" height="746"><span class="film-badge">${icon('play',19)}${length}</span></span>`:'';
 return `<button class="film-button" type="button" aria-haspopup="dialog" data-action="film" data-key="${film.key}" aria-label="播放《${esc(film.name)}》，时长 ${length}">${preview}<span>${esc(film.name)}</span>${featured?'':`<span class="film-clock">${icon('play',18)}${length}</span>`}</button>`;
};
function parallelReading(film){
 return `<div class="film-reading"><span>相关发言</span>${film.articles.map(id=>{
   const r=original.get(id);
   const shortTitle=r.title.split('——')[0].replace(/……$/,'');
   return `<a href="${articleUrl(r,{from:'talks'})}" title="${esc(r.occasion)}">${film.articles.length>1?`<time>${r.year}</time>`:''}《${esc(shortTitle)}》</a>`;
 }).join('')}</div>`;
}
function talks(){
 const [lead,...others]=films;
 return `<section id="talks" class="talks" aria-labelledby="talks-title">
 <header class="secthead"><h2 id="talks-title">王占宝校长谈教育</h2>
  <div class="film-source">${films.length} 段影像<span>影像来源</span>${external('深圳市汉开数理高中',sources.school)}</div>
 </header>
 <div class="film-columns">
  <article class="film-lead">
   <h3>${playButton(lead,true)}</h3>
   <div class="film-date"><time datetime="2025-03-12">2025 年 3 月 12 日</time>　深圳汉开</div>
   <p>从南京到深圳，汉开师生一起种树。<br>几年过去，树长高了，人呢？</p>
   ${parallelReading(lead)}
  </article>
  <div class="film-others">${others.map(film=>`<article><h3>${playButton(film)}</h3>${film.key===1?'<p class="film-question">新教师问，课堂上学生纪律不好怎么办？</p>':''}${parallelReading(film)}</article>`).join('')}</div>
 </div>
 </section>`;
}
function playFilm(key){
 const film=films.find(f=>f.key===key);
 if(!film)return;
 const src=filmRoot+encodeURIComponent(film.key+'.'+film.file+'.mp4');
 dialog(esc(film.name),`<div class="film-player${film.vertical?' vertical':''}">
   <video controls playsinline preload="none" aria-label="${esc(film.name)}" src="${src}"></video>
   <p role="status" hidden>暂时无法播放，请到下方的校方原页观看。</p>
   ${parallelReading(film)}
   <div class="film-credit">${external('深圳市汉开数理高中 · 校方原页',sources.school)}${external('单独打开视频',src)}</div>
 </div>`);
 const player=$('video',pop);
 const stop=()=>{player.pause();player.removeAttribute('src');player.load()};
 pop.addEventListener('close',stop,{once:true});
 player.addEventListener('error',()=>{if(player.hasAttribute('src'))$('.film-player [role="status"]',pop).hidden=false},{once:true});
 player.play().catch(()=>{ /* Browser may require its native play button. */ });
}

const career=[
 ['1982','在江苏建湖县上冈中学教语文。1993 年起任江苏省上冈高级中学校长。','wx-056'],
 ['1999','出任南京市第十三中学校长，2001 年转任南京师范大学附属中学校长。'],
 ['2010','到深圳中学任校长，探索学术性高中建设。其间担任深圳科学高中创校校长、万科梅沙书院首任院长。','wx-062'],
 ['2016','创办南京汉开书院，担任创院院长。此后在淮安、盐城、深圳等地参与汉开办学。','wx-064'],
 ['2021','担任深圳市汉开数理高中校长。8 月 31 日，在开校、开学典礼上迎接首届学生。','sz-017'],
 ['2022','从教四十年，在南京汉开书院首发三本教育著作。','wx-038'],
 ['2026','汉开书院十周年，在明辨大厅与师生、家长一起重温创校时的提问。','wx-004']
];
function about(){
 return `<div class="wrap inner about">${title(profileTitle,'',more('教育著作','#books'))}
 <section class="bio profile"><figure>${portrait(false)}<figcaption>${external('南京汉开书院 · 2024.05.06',sources.schoolTalk)}</figcaption></figure>
 <div class="body-copy"><h2 class="author-name">王占宝</h2>
 <p class="role"><span>汉开教育总校长</span><span>南京汉开书院创院院长</span><span>深圳市汉开数理高中校长</span></p>
 <p>1982 年，王占宝在江苏建湖县上冈中学教语文。后来，他先后担任上冈高中、南京十三中、南师附中和深圳中学的校长。</p>
 <p>2016 年，他回到南京创办汉开书院。5 月 6 日，办学发布会在借来的礼堂里举行。首届初一新生还没入学，他已在想象十三年后他们读完研究生时的世界。</p>
 <p class="school-question"><a href="wx-025.html"><span>“怎样的人可谓人才，</span><wbr><span>怎样的人生可谓幸福？”</span></a></p>
 <p>十年后，师生和家长相聚在汉开书院自己的明辨大厅。校庆课<a href="wx-004.html">“致未来的自己”</a>上，王占宝又问起了这两个问题。</p>
 <div class="bio-note">教育社会学博士，享受国务院特殊津贴。曾任国培计划首届名校长领航班导师、南京师范大学教育硕士研究生导师。</div>
 <details class="appointments"><summary>学术及社会任职${icon('down',15)}</summary>
  <dl>
   <div><dt>兼职教授</dt><dd>华南师范大学基础教育培训与研究院、西南大学</dd></div>
   <div><dt>副会长</dt><dd>中国创新人才教育研究会</dd></div>
   <div><dt>副理事长</dt><dd>中国教育学会高中教育专业委员会</dd></div>
   <div><dt>副院长</dt><dd>北京圣陶教育发展与创新研究院</dd></div>
  </dl>
  以上任职据${external('深圳市汉开数理高中校长简介',sources.school)}整理。
 </details></div></section>
 ${talks()}
 <section class="bio career"><div><h2>从教经历</h2><p>沿着年份读相关发言</p></div>
 <div><ol>${career.map(([year,text,id])=>`<li><time>${year}</time><div>${text}${id?`<a href="${articleUrl(original.get(id))}">《${esc(original.get(id).title)}》${icon('right',14)}</a>`:''}</div></li>`).join('')}</ol>
 <div class="profile-sources"><span>履历来源</span>${external('南京汉开书院',sources.leadership)}${external('深圳汉开数理高中',sources.school)}${external('盐城师范学院',sources.alumni)}${external('从教往事','https://www.sohu.com/a/552399069_380485')}</div></div></section>
 <section class="bio author-books"><h2>教育著作</h2><div class="body-copy">
 <p>想读王占宝对学生讲的话，可以从《让优秀者更优秀》和《期待创造一种独特的校园氛围》读起。想了解汉开是怎样办起来的，可以翻开《期待创办一所理想的民办学校》，听听教师、学生、家长和校友的讲述。</p>
 <a href="#books" class="btn soft">${icon('book',18)}浏览全部书目${icon('right',16)}</a></div></section>
 <div class="bio" id="edition-notes"><h2>编录说明</h2><div class="body-copy"><p>文集按公开版本整理，共 72 篇。其中 59 篇讲话与现场整理稿、7 篇公开节录与交流记录、4 篇署名文章，另收汉开重刊的早年旧作 2 篇。尚未取得独立正文的 <a href="#leads">30 条线索</a>单独列出。</p>
 <p>日期优先采用发言或署文日期，仅有刊发日期、月份或年份时另作标注。原文中存疑之处保留原貌，核实说明随篇附后。主题由编录者归类，摘句取自各篇公开文本。</p>
 <p>另列深圳市汉开数理高中官网的 6 段影像。各段所附发言供同题阅读，影像单独编目，不计入 72 篇文集。</p>
 <p>正文资料核对至 2026 年 11 月 17 日，网页更新于 2026 年 12 月 16 日。</p><div class="actions">${pdfButton}<a href="manuscript.md" download="王占宝公开发言集.md" class="text-link">下载可编辑全文稿</a></div></div></div></div>`;
}

function shelf(){
 const list=catalog(),recent=reads(),tab=query.get('tab')||'saved',local=list.filter(r=>personal.records.some(a=>a.id===r.id)&&!original.has(r.id));
 const sets={saved:['我的收藏',list.filter(r=>isSaved(r.id))],recent:['最近阅读',recent],notes:['阅读笔记',list.filter(r=>personal.notes[r.id]?.trim())],local:['个人补录',local]};
 const [,items]=sets[tab]||sets.saved;
 return `<div class="wrap inner">${title('我的书架','收藏、阅读进度、笔记和补录保存在当前浏览器。',`<button class="btn soft" data-action="edit">${icon('pen',17)}新增档案</button>`)}
 <nav class="tabs" aria-label="书架分类">${Object.entries(sets).map(([k,[v,s]])=>`<a href="${url('shelf',{tab:k})}" ${k===tab?'aria-current="page"':''}>${v} <small>${s.length}</small></a>`).join('')}</nav>
 <div class="catalog-list">${items.length?items.map(r=>row(r,'shelf')).join(''):empty('这里还没有'+(sets[tab]||sets.saved)[0].replace('我的','')+'记录',more('去读一篇','#library'))}</div>
 <div class="tools"><h2>个人资料备份</h2><p>更换设备或浏览器前，请导出备份。导入时可恢复收藏、笔记、阅读进度和个人补录。</p>
 <div class="actions"><button class="btn soft" data-action="export">导出备份</button><button class="btn soft" data-action="import">导入备份</button><input hidden type="file" accept="application/json,.json" id="import-file"></div></div></div>`;
}
function headingPara(s){
 return s.length<=36 && (/^([一二三四五六七八九十]+、|观点[一二三四五六七八九十]+[：:]|第[一二三四五六七八九十]+[章讲部分])/u.test(s)||/^([0-9]{2}|[壹贰叁肆伍陆柒捌玖拾])$/.test(s));
}
const readerStyles=()=>`--read-size:${Math.min(30,Math.max(16,Number(prefs.size)||20))}px;--leading:${Math.min(2.6,Math.max(1.6,Number(prefs.line)||2))}`;
const currentPage=()=>document.documentElement.dataset.night==='on';
function reader(r){
 const isBook=original.get(r.id)?.text, src=original.get(r.id)||r;
 const qs=artId?new URLSearchParams(location.search):query, quoting=qs.get('quote')==='1';
 const tokens=quoting?[folded(src.summary)]:words(qs.get('q'));
 const prev=book[r.number-2],next=book[r.number];
 const text=r.text?.split(/\n{2,}/).map((s,i)=>{
   const tag=headingPara(s)?'h2':'p';
   return `<${tag} id="p-${i}">${color(s,tokens)}</${tag}>`;
 }).join('');
 const pdfLink=isBook?`<a class="pdf-ref" href="speeches.pdf#page=${r.page}" rel="noopener" target="_blank">${icon('pdf',17)}PDF 第 ${r.page} 页</a>`:'';
 const info=r.occasion.trim()!==r.kind&&r.occasion!=='待补全文线索'?esc(r.occasion):'';
 const source=r.sources.map(s=>`<a class="source" target="_blank" rel="noopener noreferrer" href="${esc(safe(s.url))}">${esc(s.label==='阅读来源'?'查看发布原文':s.label||'原文来源')}${icon('share',15)}</a>`).join('');
 const navlink=(item,pos)=>item?`<a href="${articleUrl(item)}"><small>${pos}篇</small><span>${esc(item.title)}</span></a>`:'<span></span>';
 const back=r.text?(['home','talks'].includes(qs.get('from'))?qs.get('from'):'library'):original.has(r.id)?'leads':'shelf';
 const returning=Object.fromEntries(['scene','q','topic','school','part','kind','scope','year','sort'].map(k=>[k,qs.get(k)]));
 const backTitle=back==='home'?'文集首页':back==='talks'?'王占宝校长谈教育':qs.get('q')?'搜索结果':qs.get('scene')||({library:'文集目录',leads:'待补线索',shelf:'书架'})[back];
 const relatedFilm=films.find(f=>f.articles.includes(r.id));
 return `<div class="reader" style="${readerStyles()}">
 <div class="read-tools"><div class="readwrap"><a class="back" href="${url(back,returning)}">${icon('left',18)}${esc(backTitle)}</a>
 <div class="actions">${r.text?`<button data-action="settings" aria-label="阅读设置" title="字号与行距"><span class="aa">Aa</span></button>`:''}
 <button data-action="night" aria-label="切换夜间模式" aria-pressed="${currentPage()}" title="日间与夜间">${icon(currentPage()?'sun':'moon',19)}</button>${mark(r)}
 ${original.has(r.id)?`<button data-action="share" aria-label="复制本篇链接" title="复制本篇链接">${icon('share',19)}</button>`:''}</div>
 </div><div id="progress"></div></div>
 <article class="readwrap story"><header class="article-header">
 <div class="eyeline">${r.kind==="公开发言全文"?"":esc(r.kind)}${r.part==='四'?'　·　原作重刊':''}</div><h1>${humanTitle(r.title)}</h1>
 ${info?`<p class="occasion">${info}</p>`:''}
 <div class="byline">${isBook?`<a class="by-author" href="${url('about')}">王占宝</a>`:''}<time>${esc(cnDate(r))}${r.date_type&&r.date_type!=='发言日期'?'　'+esc(r.date_type):''}</time></div>
</header>
 ${r.note||r.uncertain?`<aside class="annotation">${esc(r.note||'日期或题目有待核对。')}</aside>`:''}
 <div id="match-nav" hidden></div>
 <div class="prose" id="text">${text||`<p>${esc(r.summary)}</p>`}</div>
 <div class="source-details"><div class="origin"><span>${esc(r.school)}</span>${r.text?countWords(r).toLocaleString()+" 字":""}</div><div class="row-chips">${r.text?chips(r):''}</div><div class="origin">${source}${pdfLink}</div></div>
 ${relatedFilm?`<div class="article-film"><span>相关影像</span>${playButton(relatedFilm)}</div>`:''}
 <div class="notes"><div class="labelrow"><label for="note-text">我的笔记</label><span id="note-state">仅在当前浏览器保存</span></div>
 <textarea id="note-text" rows="3" placeholder="记下此刻的想法…">${esc(personal.notes[r.id]||'')}</textarea><div class="actions"><button data-action="note" class="btn solid">保存笔记</button><button class="muted" data-action="edit">编辑个人档案</button></div></div>
 ${isBook?`<nav class="neighbors" aria-label="按文集目录翻页">${navlink(prev,'上一') }${navlink(next,'下一')}</nav>`:''}</article>
 </div>`;
}
function track(){
 const node=$('#text');if(!node||!current?.text)return;
 const rect=node.getBoundingClientRect(),start=rect.top+window.scrollY-82;
 const ratio=scrollY<=0?0:Math.min(1,Math.max(0,(scrollY-start)/Math.max(1,rect.height-innerHeight+110)));
 return {id:current.id,ratio};
}
function updateProgress(save=false){
 const info=track();if(!info)return;
 $('#progress').style.width=info.ratio*100+'%';
 if(save){progress[info.id]={ratio:info.ratio,when:Date.now()};write('hka-positions-v3',progress)}
}
function activateReader(){
 if(!current.text)return;
 const matches=$$('#text mark'),holder=$('#match-nav');
 const jump=i=>{
   $$('.found',main).forEach(n=>n.classList.remove('found'));
   const node=matches[i];node.classList.add('found');
   node.scrollIntoView({block:'center',behavior:'instant'});
   if($('#slice'))$('#slice').textContent=(i+1)+' / '+matches.length;
 };
 const params=artId?new URLSearchParams(location.search):query;
 if(matches.length>1&&params.has('q')){
  holder.hidden=false;holder.innerHTML=`<span>正文匹配</span><small id="slice"></small><button aria-label="上一处匹配" data-step="-1">${icon('left',18)}</button><button aria-label="下一处匹配" data-step="1">${icon('right',18)}</button>`;
  let place=0;
  holder.onclick=e=>{const b=e.target.closest('[data-step]');if(!b)return;place=(place+Number(b.dataset.step)+matches.length)%matches.length;jump(place)};
 }
 const ratio=progress[current.id]?.ratio||0;
 requestAnimationFrame(()=>{
  if(!$('#text'))return;
  if(matches.length)jump(0);
  else if(location.hash.startsWith('#p-')&&document.getElementById(location.hash.slice(1)))document.getElementById(location.hash.slice(1)).scrollIntoView({block:'center'});
  else if(ratio>0&&ratio<.997&&!params.has('quote')&&!params.has('q')){
   const rect=$('#text').getBoundingClientRect();
   scrollTo({top:rect.top+scrollY-82+ratio*Math.max(1,rect.height-innerHeight+110),behavior:'instant'});
  }
  updateProgress(true);
 });
}
window.addEventListener('scroll',()=>{
 if(!current?.text)return;
 if(!scrollTick)scrollTick=requestAnimationFrame(()=>{updateProgress();scrollTick=null});
 clearTimeout(readerEvent);readerEvent=setTimeout(()=>updateProgress(true),280);
},{passive:true});
window.addEventListener('pagehide',()=>updateProgress(true));
function dialog(title,body){
 pop.innerHTML=`<div class="dialog-head"><h2 id="dialog-title">${title}</h2><button data-action="close" aria-label="关闭">${icon('close')}</button></div>${body}`;
 if(!pop.open)pop.showModal();
}
function changeType(key,value){
 // Keep the visible match, or the same part of the central paragraph, in place while text reflows.
 const mid=innerHeight/2;
 const hit=$('#text mark.found'),box=hit?.getBoundingClientRect();
 const node=box&&box.top<innerHeight&&box.bottom>92?hit:
  $$('#text > *').find(el=>el.getBoundingClientRect().bottom>=mid);
 const before=node?.getBoundingClientRect();
 const frac=before?Math.max(0,Math.min(1,(mid-before.top)/Math.max(before.height,1))):0;
 prefs[key]=Number(value);write('hka-reading-v3',prefs);
 $('.reader').style.cssText=readerStyles();
 if(node&&before.top<innerHeight&&scrollY>0){
   const after=node.getBoundingClientRect();
   scrollBy({top:after.top-before.top+frac*(after.height-before.height),behavior:'instant'});
 }
 updateProgress(true);
}
function settings(){
 const control=(name,nums,current)=>nums.map(v=>`<button data-value="${v[0]}" data-pref="${name}" aria-pressed="${current===v[0]}">${v[1]}</button>`).join('');
 dialog('阅读设置',`<div class="setting"><h3>字号</h3><div>${control('size',[[17,'小'],[20,'标准'],[23,'大'],[26,'特大']],prefs.size)}</div></div>
 <div class="setting"><h3>行距</h3><div>${control('line',[[1.7,'紧凑'],[2,'标准'],[2.35,'宽松']],prefs.line)}</div></div><button class="btn solid" data-action="close">完成</button>`)
}
function copyText(text,msg){
 const fallback=()=>{dialog('复制内容',`<textarea class="manual-copy" rows="5" readonly>${esc(text)}</textarea><p>长按或使用键盘复制所选内容。</p>`);$('.manual-copy').select()};
 if(navigator.clipboard?.writeText)navigator.clipboard.writeText(text).then(()=>tell(msg),fallback);else fallback()
}
function backupFile(name,content,type){
 const href=URL.createObjectURL(new Blob([content],{type}));
 const link=document.createElement('a');link.href=href;link.download=name;link.click();
 setTimeout(()=>URL.revokeObjectURL(href),2000)
}
function csv(){
 const rows=[['编号','标题','日期','日期性质','学校','材料类型','场合','原文摘句或说明','主题','PDF起始页','来源','核实备注','阅读笔记'],...results.map(r=>[r.id,r.title,r.date,r.date_type,r.school,r.kind,r.occasion,r.summary,r.tags.join('、'),r.page,r.sources.map(s=>s.url).join('\n'),r.note,personal.notes[r.id]])];
 const value=v=>'"'+String(v??'').replace(/^[=+\-@]/,"'$&").replaceAll('"','""')+'"';
 backupFile('王占宝公开发言集_检索结果.csv','\uFEFF'+rows.map(row=>row.map(value).join(',')).join('\r\n'),'text/csv;charset=utf-8')
}
function editRecord(r){
 const vals=(key,items)=>options(unique([r?.[key],...items].filter(Boolean)),r?.[key]||items[0]);
 dialog(r?'编辑个人档案':'新增个人档案',`<form id="editor"><p>改动保存在当前浏览器，仅供个人整理。</p>
 <label>标题<input name="title" required maxlength="240" value="${esc(r?.title)}"></label>
 <div class="fieldrow"><label>日期<input name="date" required maxlength="60" placeholder="年-月-日" value="${esc(r?.date)}"></label>
 <label>年份<input name="year" type="number" min="1900" max="2100" required value="${esc(r?.year||new Date().getFullYear())}"></label></div>
 <div class="fieldrow"><label>学校<select name="school">${vals('school',unique(seed.map(x=>x.school)).concat(['盐城汉开','淮安汉开','汉开教育集团']))}</select></label>
 <label>范围<select name="scope">${vals('scope',['汉开发言','校外发言','署名文章'])}</select></label></div>
 <label>材料类型<select name="kind">${vals('kind',['活动线索',...unique(seed.map(x=>x.kind))])}</select></label>
 <label>场合<input name="occasion" required maxlength="240" value="${esc(r?.occasion)}"></label>
 <label>来源链接<input type="url" name="url" required value="${esc(r?.sources[0]?.url)}"></label>
 <label>摘句或说明<textarea name="summary" required maxlength="2000">${esc(r?.summary)}</textarea></label>
 <label>主题标签<input name="tags" maxlength="300" value="${esc(r?.tags.join('，'))}" placeholder="用逗号分隔"></label>
 <label>备注<textarea name="note" maxlength="2000">${esc(r?.note)}</textarea></label>
 <label class="check"><input type="checkbox" name="uncertain" ${r?.uncertain?'checked':''}>日期或题目待核</label>
 <div class="actions"><button class="btn solid" type="submit">保存档案</button><button type="button" data-action="close">取消</button></div></form>`);
 $('#editor').onsubmit=e=>{
  e.preventDefault();const a=Object.fromEntries(new FormData(e.target));
  if(!safe(a.url)||!a.title.trim()){tell('请填写标题及有效的 http 或 https 链接');return}
  const id=r?.id||'local-'+Date.now();
  const rec={...r,...a,id,tags:a.tags.split(/[,，、]/).map(s=>s.trim()).filter(Boolean),sources:[{label:'查看发布原文',url:safe(a.url)},...(r?.sources.slice(1)||[])],uncertain:!!a.uncertain,updated:new Date().toISOString().slice(0,10)};
  delete rec.url;
  personal.records=personal.records.filter(x=>x.id!==id).concat(rec);
  if(!persist())return;
  pop.close();if(r)route();else location.hash=url('record',{id});tell('个人档案已保存')
 };
}
const validID=s=>typeof s==='string'&&(original.has(s)||/^local-[\d-]+$/.test(s));
function validRecord(r){return r&&validID(r.id)&&['title','date','year','school','scope','kind','occasion','summary','note'].every(k=>typeof r[k]==='string')&&Array.isArray(r.tags)&&r.tags.every(v=>typeof v==='string')&&Array.isArray(r.sources)&&r.sources.length&&r.sources.every(s=>safe(s.url))&&(!r.text||typeof r.text==='string')}
async function loadBackup(file){
 try{
  if(!file||file.size>5*1024*1024)throw Error();
  const d=JSON.parse(await file.text());
  if(d.format!=='hankai-archive'||d.version!==1||!Array.isArray(d.records)||!d.records.every(validRecord)||!Array.isArray(d.saved)||!d.saved.every(validID)||!d.notes||!Object.entries(d.notes).every(([k,v])=>validID(k)&&typeof v==='string'))throw Error();
  dialog('导入备份',`<p>备份中有 ${d.saved.length} 篇收藏、${Object.keys(d.notes).length} 条笔记。同一篇的个人修改和笔记将以备份为准。</p><div class="actions"><button id="import-ok" class="btn solid">确认导入</button><button data-action="close">取消</button></div>`);
  $('#import-ok').onclick=()=>{
   const map=new Map(personal.records.map(r=>[r.id,r]));
   d.records.forEach(r=>{if(d.personalOnly||!original.has(r.id)||r.updated!=='2026-12-02')map.set(r.id,r)});
   personal.records=[...map.values()];personal.saved=unique([...personal.saved,...d.saved]);personal.notes={...personal.notes,...d.notes};
   for(const [k,v] of Object.entries(d.progress||{})){if(original.get(k)?.text&&v?.ratio>=0&&v.ratio<=1&&Number.isFinite(v.when))progress[k]=v}
   if(!persist())return;write('hka-positions-v3',progress);pop.close();route();tell('备份已恢复');
  }
 }catch{tell('请使用本站导出的有效 JSON 备份文件')}
}

function applyFilters(){
 const data=new FormData($('#filters'));query=new URLSearchParams();
 for(const [k,v] of data)if(v&&!(k==='sort'&&v==='new'))query.set(k,v);
 history.replaceState(history.state,'',url(section,Object.fromEntries(query)));
 renderResults();
}
function search(){
 dialog('搜索文集',`<form id="global-search" role="search">${searchField()}<div class="actions"><button class="btn solid">搜索</button></div></form>
 <p class="suggest">常用主题</p><div class="row-chips">${topics.slice(0,5).map(([t])=>`<a href="${url('library',{topic:t})}" class="chip">${t}</a>`).join('')}</div>`);
 const input=$('input',pop);input.focus();input.select();
 $('#global-search').onsubmit=e=>{e.preventDefault();const q=input.value.trim();pop.close();const dest=url('library',{q});if(dest===location.hash)route();else location.href=dest}
}
const chapterRoutes=new Map([['hankai','home'],['edition-notes','about'],['talks','about']]);
function chapterTarget(){
 const key=location.hash.slice(1);
 return !artId&&chapterRoutes.has(key)?document.getElementById(key):null;
}
function route(){
 if(pop.open)pop.close();
 clearTimeout(readerEvent);
 current=null;
 const [hash,raw]=location.hash.slice(1).split('?');
 const direct=original.get(hash);query=new URLSearchParams(raw||'');
 if(!artId&&direct){location.replace(articleUrl(direct,Object.fromEntries(query)));return}
 section=artId?'reader':chapterRoutes.get(hash)||hash||'home';
 if(!['library','shelf','about','books','topics','years','quotes','leads','record','reader'].includes(section))section='home';
 if(section==='record'||section==='reader')current=find(artId||query.get('id'));
 if((section==='record'||section==='reader')&&!current)section='library';
 document.body.className='view-'+section;
 header(current?'library':section);
 const here=nav.find(item=>item[0]===section)?.[1]||({shelf:'我的书架',leads:'待补线索'})[section];
 const pageName=section==='about'?profileTitle:current?.title||here||'文集';
 document.title=section==='home'?siteName:pageName+' · '+siteName;
 main.innerHTML=current?reader(current):({library,home,topics:themePage,years:yearsPage,quotes:quotesPage,shelf,about,books,leads:()=>library(true)})[section]();
 const eventImage=$('.at-event img',main);
 if(eventImage){
 const onlyText=()=>eventImage.closest('.frontpiece').classList.add('without-photo');
 if(eventImage.complete&&!eventImage.naturalWidth) onlyText();else eventImage.addEventListener('error',onlyText,{once:true});
 }
 const photo=$('.portrait img',main);
 if(photo){
  const hidePhoto=()=>{const frame=photo.closest('.portrait');frame.hidden=true;const figure=frame.closest('figure');if(figure){figure.hidden=true;figure.parentNode.classList.add('no-photo')}};
  if(photo.complete&&!photo.naturalWidth)hidePhoto();else photo.addEventListener('error',hidePhoto,{once:true});
 }
 const poster=$('.film-poster img',main);
 if(poster){
  const fallback=()=>{poster.parentElement.classList.add('no-poster');poster.hidden=true};
  if(poster.complete&&!poster.naturalWidth)fallback();else poster.addEventListener('error',fallback,{once:true});
 }
 if($('#filters')){renderResults();$('#filters').onsubmit=e=>{e.preventDefault();applyFilters()}}
 if($('#import-file'))$('#import-file').onchange=e=>{const f=e.target.files[0];if(f)loadBackup(f);e.target.value=''};
 if(current)activateReader();
}
document.addEventListener('input',e=>{
 if(e.target.matches('#filters input')&&!e.isComposing)applyFilters();
 if(e.target.id==='note-text')$('#note-state').textContent='尚未保存';
});
document.addEventListener('compositionend',e=>{if(e.target.matches('#filters input'))applyFilters()});
document.addEventListener('change',e=>{
 if(e.target.matches('#filters select'))applyFilters();
 else if(e.target.matches('select[name=topic]'))location.href=url(section,{topic:e.target.value});
});
function handle(action,btn){
 switch(action){
 case 'close':pop.close();break;
 case 'film':playFilm(Number(btn.dataset.key));break;
 case 'menu':toggleMenu(btn.getAttribute('aria-expanded')!=='true');break;
 case 'search':toggleMenu(false);search();break;
 case 'filters':btn.setAttribute('aria-expanded',$('.filter-line').classList.toggle('expanded'));renderResults();break;
 case 'clear':$('#filters').reset();$$('#filters select').forEach(s=>s.selectedIndex=0);$('#filters input').value='';applyFilters();break;
 case 'csv':csv();break;
 case 'cover':openCover(Number(btn.dataset.index));break;
 case 'citation':copyText(citation(publications[Number(btn.dataset.index)]),'书目已复制');break;
 case 'settings':settings();break;
 case 'night':{
   const night=!currentPage();document.documentElement.dataset.night=night?'on':'off';write('hka-night',night);
   btn.innerHTML=icon(night?'sun':'moon',19);btn.setAttribute('aria-pressed',night);break
 }
 case 'share':copyText('https://lyngee.github.io/wang-zhanbao-speeches/'+current.id+'.html','已复制本篇链接');break;
 case 'note':{
   const value=$('#note-text').value;
   if(value.trim())personal.notes[current.id]=value;else delete personal.notes[current.id];
   if(persist()){$('#note-state').textContent='已保存在此浏览器';tell('笔记已保存')} break
 }
 case 'edit':editRecord(current);break;
 case 'export':backupFile('汉开发言集_个人备份.json',JSON.stringify({format:'hankai-archive',version:1,personalOnly:true,exportedAt:new Date().toISOString(),...personal,progress},null,2),'application/json');break;
 case 'import':$('#import-file').click();break;
 }
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a');
 if($('.nav-toggle[aria-expanded=true]')&&!e.target.closest('.nav-toggle'))toggleMenu(false);
 if(a?.classList.contains('skip')){e.preventDefault();main.focus();main.scrollIntoView();return}
 if(a&&pop.open)pop.close();
 if(a&&a.getAttribute('href')===location.hash){e.preventDefault();const target=chapterTarget();if(target)target.scrollIntoView();else scrollTo(0,0)}
 const btn=e.target.closest('button');if(!btn)return;
 const d=btn.dataset;
 if(d.action)handle(d.action,btn);
 if(d.save){
  const id=d.save,save=!isSaved(id);
  personal.saved=save?[...personal.saved,id]:personal.saved.filter(s=>s!==id);
  if(persist())tell(save?'已收藏到我的书架':'已取消收藏');
  if(section==='shelf')route();else {
   btn.setAttribute('aria-pressed',save);btn.title=save?'取消收藏':'收藏';btn.setAttribute('aria-label',btn.title+'《'+find(id).title+'》')
  }
 }

 if(d.year){document.getElementById('year-'+d.year)?.scrollIntoView({block:'start'});$$('[data-year]').forEach(x=>x.classList.toggle('active',x===btn))}
 if(d.quote){const r=original.get(d.quote);copyText(r.summary+'\n——王占宝《'+r.title+'》 · '+cnDate(r)+'\n'+'https://lyngee.github.io/wang-zhanbao-speeches/'+r.id+'.html?quote=1','语录与出处已复制')}
 if(d.pref){changeType(d.pref,d.value);$$('[data-pref="'+d.pref+'"]',pop).forEach(b=>b.setAttribute('aria-pressed',b===btn))}
});
pop.addEventListener('click',e=>{if(e.target===pop){const r=pop.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)pop.close()}});
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&$('.nav-toggle[aria-expanded=true]')){toggleMenu(false);$('.nav-toggle').focus()}
 if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!pop.open&&!e.target.closest('input,select,textarea')){e.preventDefault();search()}
});
addEventListener('hashchange',()=>{
 if(artId)return;
 route();
 const target=chapterTarget();
 if(target)target.scrollIntoView({block:'start'});else scrollTo({top:0,behavior:'instant'});
 main.focus({preventScroll:true})
});
addEventListener('pageshow',e=>{if(e.persisted&&!artId){personal=read(storeKey,personal);progress=read('hka-positions-v3',progress);document.documentElement.dataset.night=read('hka-night',false)?'on':'off';const y=scrollY;route();window.scrollTo(0,y)}});
route();
chapterTarget()?.scrollIntoView({block:'start'});
})();
