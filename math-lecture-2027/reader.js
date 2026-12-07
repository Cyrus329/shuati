/* Standalone and embeddable. Exposes MathLecture2027.mount; never touches the host's learning records. */
(function(global){'use strict';
const escapeHTML=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function mount(host,opts={}){
 if(typeof host==='string')host=document.querySelector(host);
 if(!host)throw new Error('Math lecture host not found');
 const data=opts.data||global.MathLecture2027Data;if(!data||!Array.isArray(data.chapters))throw new Error('Math lecture data not loaded');
 if(host.__mathLecture2027)host.__mathLecture2027.destroy();
 const key=opts.storageKey||'mathlecture2027-m116-v1';let state={chapter:1,revealed:{},examples:true};
 try{const loaded=JSON.parse(localStorage.getItem(key)||'null');if(loaded&&typeof loaded==='object'){state={...state,...loaded};if(!state.revealed||typeof state.revealed!=='object'||Array.isArray(state.revealed))state.revealed={};}}catch(_){}
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch(_){}};
 const root=document.createElement('div');root.className='ml-root';root.setAttribute('data-theme',opts.theme||'light');host.appendChild(root);
 root.innerHTML=`<header class="ml-toolbar"><div class="ml-brand"><span class="ml-symbol" aria-hidden="true">∑</span><div><strong>数学专项 · 2027新版</strong><small>阅读讲义 · 重点挖空 · 典型例题</small></div></div><select class="ml-mobile-nav" aria-label="选择章节"></select><div class="ml-actions"><button type="button" class="ml-btn ml-primary" data-action="show">显示本章答案</button><button type="button" class="ml-btn" data-action="hide">本章重新挖空</button><button type="button" class="ml-btn" data-action="examples">隐藏例题</button><span class="ml-progress" role="status"></span></div></header><div class="ml-layout"><nav class="ml-nav" aria-label="数学讲义目录"><div class="ml-nav-label">九章知识讲义</div><input type="search" class="ml-search" placeholder="查找知识点" aria-label="查找知识点"><div class="ml-search-results" hidden></div><div class="ml-chapters"></div></nav><main class="ml-reader" aria-label="讲义正文"></main></div>`;
 const q=s=>root.querySelector(s), reader=q('.ml-reader'),nav=q('.ml-chapters'),mobile=q('.ml-mobile-nav'),search=q('.ml-search'),results=q('.ml-search-results');
 const chapterLabel=c=>`第${'一二三四五六七八九'[c.id-1]}章 ${c.title}`;
 mobile.innerHTML=data.chapters.map(c=>`<option value="${c.id}">${escapeHTML(chapterLabel(c))}</option>`).join('');
 let current=null;
 const scrollToPoint=id=>{if(!id)return;requestAnimationFrame(()=>{const el=reader.querySelector('#ml-'+CSS.escape(id));if(el)el.scrollIntoView({block:'start',behavior:'auto'});});};
 function applyBlank(b){const show=state.revealed[b.dataset.cloze]===true;b.setAttribute('aria-expanded',String(show));b.setAttribute('aria-label',show?'隐藏重点答案':'显示重点答案');}
 function update(){const blanks=[...reader.querySelectorAll('[data-cloze]')];blanks.forEach(applyBlank);q('.ml-progress').textContent=`本章 ${blanks.filter(b=>b.getAttribute('aria-expanded')==='true').length}/${blanks.length} 处答案已显示`;root.classList.toggle('ml-hide-examples',!state.examples);q('[data-action="examples"]').textContent=state.examples?'隐藏例题':'显示例题';}
 function showChapter(id,point,scroll=true){
  const c=data.chapters.find(x=>x.id===Number(id))||data.chapters[0];if(!c)return;current=c;state.chapter=c.id;mobile.value=String(c.id);save();
  nav.innerHTML=data.chapters.map(ch=>`<button type="button" class="ml-chapter-btn" data-chapter="${ch.id}" aria-current="${ch.id===c.id}">${escapeHTML(chapterLabel(ch))}</button>${ch.id===c.id?`<div class="ml-section-list">${ch.sections.map((s,i)=>`<button type="button" class="ml-section-btn" data-jump="${s.id}">${i+1}. ${escapeHTML(s.title)}</button>`).join('')}</div>`:''}`).join('');
  let formal=c.sections.reduce((n,s)=>n+s.points.filter(p=>p.formal).length,0);
  reader.innerHTML=`<div class="ml-chapter-header"><p class="ml-kicker">高等数学 · 2027</p><h2>${escapeHTML(chapterLabel(c))}</h2><p>${formal} 个正式知识点 · 连续阅读；点击横线显示或隐藏重点。</p></div>`+c.sections.map((s,i)=>`<section class="ml-section" id="ml-${s.id}"><h3>第${'一二三四五六七八九'[i]}节　${escapeHTML(s.title)}</h3>${s.points.map((p,j)=>`<article class="ml-point" id="ml-${p.id}" data-point="${p.id}"><h4><span class="ml-point-no">${j+1}.</span><span>${escapeHTML(p.title)}</span>${p.auxiliary?'<span class="ml-aux">辅助</span>':''}</h4>${p.bodyHtml}</article>`).join('')}</section>`).join('')+`<footer class="ml-bottom"><button type="button" class="ml-btn" data-chapter="${c.id-1}" ${c.id===1?'disabled':''}>上一章</button><button type="button" class="ml-btn ml-primary" data-action="top">返回本章开头</button><button type="button" class="ml-btn" data-chapter="${c.id+1}" ${c.id===data.chapters.length?'disabled':''}>下一章</button></footer>`;
  update();if(point)scrollToPoint(point);else if(scroll)requestAnimationFrame(()=>root.scrollIntoView({block:'start',behavior:'auto'}));
 }
 function onClick(e){const b=e.target.closest('button');if(!b||!root.contains(b)||b.disabled)return;
  if(b.dataset.cloze){let id=b.dataset.cloze;if(state.revealed[id])delete state.revealed[id];else state.revealed[id]=true;save();update();return;}
  if(b.dataset.chapter){showChapter(Number(b.dataset.chapter),b.dataset.point||null);search.value='';results.hidden=true;return;}
  if(b.dataset.jump){scrollToPoint(b.dataset.jump);return;}
  const action=b.dataset.action;if(action==='show'||action==='hide'){reader.querySelectorAll('[data-cloze]').forEach(x=>{if(action==='show')state.revealed[x.dataset.cloze]=true;else delete state.revealed[x.dataset.cloze];});save();update();}
  else if(action==='examples'){state.examples=!state.examples;save();update();}
  else if(action==='top')root.scrollIntoView({block:'start',behavior:'auto'});
 }
 root.addEventListener('click',onClick);mobile.addEventListener('change',()=>showChapter(Number(mobile.value)));
 search.addEventListener('input',()=>{const val=search.value.trim().toLowerCase();if(!val){results.hidden=true;return;}const hits=[];data.chapters.forEach(c=>c.sections.forEach(s=>s.points.forEach(p=>{if((p.title+' '+(p.searchText||'')).toLowerCase().includes(val))hits.push({c,p});})));results.innerHTML=hits.slice(0,30).map(({c,p})=>`<button type="button" class="ml-search-result" data-chapter="${c.id}" data-point="${p.id}">${escapeHTML(p.title)}<small>${escapeHTML(chapterLabel(c))}</small></button>`).join('')||'<div class="ml-nav-label">没有匹配的知识点</div>';results.hidden=false;});
 const api={showChapter,root,getState:()=>JSON.parse(JSON.stringify(state)),destroy(){root.remove();if(host.__mathLecture2027===api)delete host.__mathLecture2027;}};host.__mathLecture2027=api;showChapter(opts.initialChapter||state.chapter,null,false);return api;
}
global.MathLecture2027={mount,version:'M116-reading'};
})(window);
