'use strict';
(()=>{
 const D=window.ENGLISH_2027_DATA, $=id=>document.getElementById(id), KEY='personalStudy.english2027.EN097.progress.v1', FORMAT='english2027-progress-v1';
 const sections=D.chapters.flatMap(ch=>ch.sections.map(s=>({...s,chapter:ch.title}))), points=sections.flatMap(s=>s.points.map(x=>({...x,kind:'point',category:s.title,parent:s.id}))), records=D.topics.flatMap(t=>t.records.map(x=>({...x,kind:'topic',category:t.title,parent:t.id}))), evidence=D.evidence.map(x=>({...x,kind:'evidence',category:'教材问题证据'}));
 const learnable=[...points,...records], valid=new Set(learnable.map(x=>x.id)), allEntries=[...learnable,...evidence];
 let state={}, mode=$('courseChapters')?'section':'overview', selected=$('courseChapters')?D.chapters[0].sections[0].id:'', storageOK=true;
 function el(tag,text,cls){const a=document.createElement(tag);if(text!==undefined)a.textContent=text;if(cls)a.className=cls;return a}
 function msg(s){$('message').textContent=s;$('message').hidden=!s}
 function storageWarning(s){storageOK=false;$('storage').textContent=s;$('storage').hidden=false}
 function validateProgress(obj){if(!obj||obj.format!==FORMAT||obj.contentBaseline!==D.contentBaseline||!obj.records||typeof obj.records!=='object'||Array.isArray(obj.records))throw Error('不是本模块的英语进度备份，或内容基线不匹配。');const result={};for(const [id,v] of Object.entries(obj.records)){if(!valid.has(id))throw Error('包含未知记录ID：'+id);if(!v||!['new','review','mastered'].includes(v.status)||typeof v.updatedAt!=='string'||!Number.isFinite(Date.parse(v.updatedAt)))throw Error('进度记录格式错误：'+id);result[id]={status:v.status,updatedAt:v.updatedAt}}return result}
 try{const raw=localStorage.getItem(KEY);if(raw)state=validateProgress(JSON.parse(raw));}catch(e){storageWarning('无法读取本地英语进度：'+e.message+'。现有记录未被清空；可导入有效备份并在本次会话使用。');}
 function payload(){return {format:FORMAT,contentBaseline:D.contentBaseline,exportedAt:new Date().toISOString(),records:state}}
 function save(){if(!storageOK)return false;try{localStorage.setItem(KEY,JSON.stringify(payload()));return true}catch(e){storageWarning('本地保存不可用，当前进度仅保留在本次会话。请及时导出英语进度。');return false}}
 const statusOf=id=>state[id]?.status||'new';
 function mark(id,status){if(!valid.has(id))return;state[id]={status,updatedAt:new Date().toISOString()};save();drawNav();drawProgress();render()}
 function link(kind,page,label){const a=el('a',label);a.href=D.pdfs[kind].path+'#page='+page;a.target='_blank';a.rel='noopener';return a}
 function counts(arr){let mastered=0,review=0;for(const x of arr){const v=statusOf(x.id);if(v==='mastered')mastered++;if(v==='review')review++}return {mastered,review,total:arr.length}}
 function drawProgress(){const root=$('progress');root.replaceChildren();for(const [label,arr] of [['章节考点',points],['专题知识',records]]){const {mastered,review,total}=counts(arr), c=el('div',undefined,'stat');c.append(el('div',label,'muted'),el('strong',`${mastered} / ${total} 已掌握`));const bar=el('progress');bar.max=total;bar.value=mastered;bar.setAttribute('aria-label',label+'掌握进度');c.append(bar,el('small',`待复习 ${review} · 未标记 ${total-mastered-review}`));root.append(c)}}
 function go(m,id=''){mode=m;selected=id;$('q').value='';$('status').value='all';msg('');drawNav();render()}
 function navButton(label,m,id=''){const b=el('button',label);b.dataset.nav=m+':'+id;if(m===mode&&selected===id){b.classList.add('active');b.setAttribute('aria-current','page')}b.onclick=()=>go(m,id);return b}
 function drawNav(){
  const nav=$('nav'), top=$('courseChapters');
  nav.replaceChildren();
  for(const [id,m] of [['overview','overview'],['all','all'],['review','review']]){
   const b=$(id); b.classList.toggle('active',mode===m); b.onclick=()=>go(m);
  }
  if(!top){
   nav.append(el('div','按章节学习','nav-title'));
   D.chapters.forEach(ch=>{nav.append(el('div',ch.title,'group'));ch.sections.forEach(section=>nav.append(navButton(section.title,'section',section.id)))});
   nav.append(el('div','横向专题','nav-title'));
   D.topics.forEach(t=>nav.append(navButton(t.title,'topic',t.id)));
  }else{
   top.replaceChildren();
   const chapter=D.chapters.find(ch=>ch.sections.some(s=>s.id===selected))||D.chapters[0];
   const modules=el('div',undefined,'course-module-row');
   for(const [label,m,id] of [['按章学考点','section',chapter.sections[0].id],['十四专题','topic',D.topics[0].id],['全库搜索','all'],['待复习','review'],['教材勘误','evidence']]){
    const b=navButton(label,m,id);b.dataset.enModule=m;
    if(m===mode){b.classList.add('active');b.setAttribute('aria-current','page');}
    modules.append(b);
   }
   top.append(modules);
   if(mode==='section')D.chapters.forEach((ch,i)=>{
    const b=navButton('第'+(i+1)+'章 · '+ch.title,'section',ch.sections[0].id);
    if(mode==='section'&&ch===chapter){b.classList.add('active');b.setAttribute('aria-current','page');}
    top.append(b);
   });
   if(mode==='topic')D.topics.forEach(t=>top.append(navButton('专题'+t.id.slice(-2)+' · '+t.title,'topic',t.id)));
   const topic=D.topics.find(t=>t.id===selected);
   if(topic||mode==='section')nav.append(el('p',topic?'本专题目录':'本章目录','nav-title'));
   if(topic){
    const groups=[...new Set(topic.records.map(r=>r.group||'本专题知识点'))];
    groups.forEach((group,i)=>{
     const row=topic.records.find(r=>(r.group||'本专题知识点')===group);
     const b=el('button',String(i+1).padStart(2,'0')+'　'+group);
     b.onclick=()=>{
      $('q').value='';$('status').value='all';render();
      const target=[...$('content').querySelectorAll('article')].find(card=>card.dataset.id===row.id);
      target?.scrollIntoView({block:'start'});
     };
     nav.append(b);
    });
   }else if(mode==='section')chapter.sections.forEach((section,i)=>nav.append(navButton(String(i+1).padStart(2,'0')+'　'+section.title,'section',section.id)));
  }
  nav.append(el('div','资料与订正','nav-title'),navButton('44处教材问题证据','evidence'),navButton('项目范围与限制','about'));
 }
 function card(x){const c=el('article',undefined,'card');c.dataset.id=x.id;c.append(el('h3',x.title),el('small',`${x.id} · ${x.category}${x.group?' · '+x.group:''}`));if(x.kind==='topic'){c.append(el('p',x.summary));(x.fusionDetails||[]).forEach(e=>c.append(el('p','补充：'+e)));(x.fusionExamples||[]).forEach(e=>c.append(el('p','例：'+e,'muted')));if(x.relatedBaseTitles?.length)c.append(el('small','关联知识：'+x.relatedBaseTitles.join('；')));if(x.crossTopicRefs?.length){const group=el('div',undefined,'refs');group.append(el('small','跨专题关联（保留各自进度）：'));for(const ref of x.crossTopicRefs){const b=el('button',ref.title);b.title=ref.reason;b.onclick=()=>{go('all');$('q').value=ref.id;render()};group.append(b)}c.append(group);}}if(x.kind==='evidence')c.append(el('p',x.correction),el('small',`${x.source} · ${x.reviewBasis}`));const r=el('div',undefined,'refs');if(x.kind==='point'){
  const prose=window.EN136ChapterProse?.[x.id]||[];
  for(const line of prose)c.append(el('p',line,'chapter-prose'));
  if(!prose.length)r.append(link('main',x.mainPage,'主稿第'+x.mainPage+'页'));
 }if(x.kind==='topic'){r.append(link('currentTopics',x.currentPage,'EN136统一专题册第'+x.currentPage+'页'))}if(x.kind==='evidence'){r.append(link('main',x.directoryPage,'统一证据目录'));x.evidencePages.forEach(p=>r.append(link('main',p,'证据 '+p)));x.mainPages.forEach(p=>r.append(link('main',p,'正文 '+p)))}if(r.childElementCount)c.append(r);if(x.kind!=='evidence'){const a=el('div',undefined,'actions');for(const [status,label] of [['new','未标记'],['review','待复习'],['mastered','已掌握']]){const b=el('button',label);b.dataset.status=status;b.setAttribute('aria-pressed',String(statusOf(x.id)===status));b.onclick=()=>mark(x.id,status);a.append(b)}c.append(a)}return c}
 function render(){const root=$('content');root.replaceChildren();$('progress').hidden=Boolean($('courseChapters'))&&mode!=='overview';const filter=$('status').value,q=$('q').value.trim().toLowerCase();$('filters').hidden=['about','overview'].includes(mode);$('status').disabled=mode==='evidence';if(mode==='about'){root.append(el('h2','项目范围与限制'),el('p',D.limitations,'notice'),el('p','本模块的进度键独立于原个人学习册。通过浏览器清理数据或更换地址打开可能无法读取旧进度；请先导出备份。原始资料及PDF正文未修改。'));return}if(mode==='overview'){root.append(el('h2','学习总览'),el('p','章节入口定位主稿；专题入口逐条查看归纳知识。两类记录独立统计。','muted'));const group=el('div',undefined,'section-list');D.topics.forEach(t=>{const c=counts(t.records);group.append(navButton(`${t.title} · ${c.mastered}/${c.total} 已掌握`,'topic',t.id))});root.append(group);return}
 let entries=[],title='';if(mode==='section'){const s=sections.find(x=>x.id===selected);title=s.title;entries=points.filter(x=>x.parent===selected)}else if(mode==='topic'){const t=D.topics.find(x=>x.id===selected);title=t.title;entries=records.filter(x=>x.parent===selected)}else if(mode==='evidence'){title='教材问题证据';entries=evidence}else if(mode==='review'){title='待复习';entries=learnable.filter(x=>statusOf(x.id)==='review')}else{title='全库搜索';entries=allEntries}
 if(filter!=='all'&&mode!=='evidence')entries=entries.filter(x=>x.kind!=='evidence'&&statusOf(x.id)===filter);if(q)entries=entries.filter(x=>[x.title,x.id,x.summary,x.category,x.group,x.correction,x.source,...(x.fusionDetails||[]),...(x.fusionExamples||[]),...(x.fusionSources||[]),...(x.fusionSourceIds||[]),...(x.relatedBaseTitles||[])].filter(Boolean).join(' ').toLowerCase().includes(q));root.append(el('h2',title),el('p',`${entries.length} 条记录`,'muted'));if(selected==='EN-T14')root.append(el('p','本专题23条为分类归纳，完整不规则动词逐行表请查看统一专题册附录第'+D.verbTable.startPage+'—'+D.verbTable.endPage+'页。','notice'),link('currentTopics',D.verbTable.startPage,'打开完整动词词形表'));if(!entries.length)root.append(el('p','没有匹配记录。','empty'));else entries.forEach(x=>root.append(card(x)))}
 $('export').onclick=()=>{const blob=new Blob([JSON.stringify(payload(),null,2)],{type:'application/json'}),url=URL.createObjectURL(blob),a=el('a');a.href=url;a.download='英语专项2027_学习进度_'+new Date().toISOString().slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);msg('已发起英语进度备份下载。')};
 $('import').onclick=()=>$('backup').click();$('backup').onchange=async()=>{const f=$('backup').files[0];if(!f)return;try{if(f.size>2e6)throw Error('文件超过2 MB。');const incoming=validateProgress(JSON.parse(await f.text()));if(!confirm(`合并 ${Object.keys(incoming).length} 条英语进度？同ID保留更新时间较晚的记录，不修改其他栏目。`))return;let changed=0;for(const [id,v] of Object.entries(incoming)){if(!state[id]||Date.parse(v.updatedAt)>Date.parse(state[id].updatedAt)){state[id]=v;changed++}}const ok=changed?save():storageOK;drawNav();drawProgress();render();msg(`已合并 ${changed} 条进度。${ok?'已保存到本地。':'当前会话有效，请导出备份。'}`)}catch(e){msg('导入失败：'+e.message+' 原进度保持不变。')}finally{$('backup').value=''}};
 if($('courseChapters')){const box=el('details',undefined,'course-tools');box.append(el('summary','主稿、词形表与勘误'));$('tools').before(box);box.append($('tools'));}
 $('tools').append(link('currentTopics',1,'14专题统一学习册'),link('currentTopics',D.verbTable.startPage,'完整动词词形表'),link('main',3,'原章节主稿目录'),link('main',127,'教材问题目录'));$('q').addEventListener('input',render);$('status').addEventListener('change',render);drawNav();drawProgress();render();
})();
