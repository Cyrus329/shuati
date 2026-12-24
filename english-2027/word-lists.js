'use strict';
(()=>{
const lists=window.EnglishWordListsData||[], series={base:'基础阶段 · 基础词汇',advance:'基础阶段 · 进阶词汇',high:'进阶阶段 · 高频词汇'};
const byId=new Map(lists.map(x=>[x.id,x]));const key='personalStudy.english2027.wordLists.v1';let state={weak:{},reviewed:{},selected:'base-01'};
try{const old=JSON.parse(localStorage.getItem(key)||'{}');if(old&&typeof old==='object')state={...state,...old};}catch{}
let opened=new Set(),onlyWeak=false;const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
let previous=JSON.parse(JSON.stringify(state));
const pending=[];
function sync(change){
  if(parent===window)return;
  const channel=new MessageChannel();
  channel.port1.onmessage=({data})=>{
    channel.port1.close();
    if(data.error){console.warn('词表复习记录写入失败');return;}
    if(change){
      const index=pending.indexOf(change);
      if(index>=0)pending.splice(index,1);
    }else{
      const restored=data.saved;
      for(const delta of pending){
        for(const field of ['weak','reviewed'])Object.assign(restored[field],delta[field]);
        if(delta.selected)restored.selected=delta.selected;
      }
      state={...state,...restored};
      previous=JSON.parse(JSON.stringify(state));
      document.querySelectorAll('[data-word-bound]').forEach(root=>rerender(root));
    }
  };
  parent.postMessage({type:'word-list-progress',initial:state,change},'*',[channel.port2]);
}
sync(null);
const save=()=>{
  const delta={weak:{},reviewed:{}};
  for(const field of ['weak','reviewed']){
    for(const id of new Set([...Object.keys(previous[field]),...Object.keys(state[field])])){
      if(previous[field][id]!==state[field][id])delta[field][id]=!!state[field][id];
    }
  }
  if(previous.selected!==state.selected)delta.selected=state.selected;
  previous=JSON.parse(JSON.stringify(state));
  if(parent!==window){pending.push(delta);sync(delta);}
  try{localStorage.setItem(key,JSON.stringify(state));return true;}catch{return false;}
};
const get=()=>byId.get(state.selected)||lists[0];const btn=(label,action,val='',active=false)=>`<button type="button" class="word-btn ${active?'word-active':''}" data-wl-action="${action}" data-wl-value="${esc(val)}"${['weak','review'].includes(action)?` aria-pressed="${active}"`:''}>${esc(label)}</button>`;
const rowsOf=l=>l.groups.flatMap(g=>g.rows||[]);const weakCount=l=>rowsOf(l).filter(r=>state.weak[r.id]).length;
function reveal(id,content,caption='点击查看答案'){const show=opened.has(id);return `<button type="button" class="word-reveal ${show?'word-revealed':''}" data-wl-action="toggle" data-wl-value="${esc(id)}" aria-expanded="${show}">${show?'收起答案':caption}</button><div class="word-answer" ${show?'':'hidden'}>${content}</div>`;}
const corrections=`<section class="word-errata"><h4>官方单词勘误 · 2026年10月20日／11月24日</h4><p>owl：猫头鹰（非麻雀）；join the Party：入党（Party 大写）；acquaint /əˈkweɪnt/；Britain：英国；credible：可信的；creditable：值得赞扬的；a great/good deal of money：大量的钱；driver’s license：驾照。</p><p><a href="advanced-sources/foundation-errata.pdf" target="_blank" rel="noopener">基础阶段勘误原件</a> · <a href="advanced-sources/vocabulary-errata.pdf" target="_blank" rel="noopener">高频词汇勘误原件</a></p></section>`;
const r83StudyReferences={"base-01-0-22":{"study":"复习时使用 feel free to contact me/us。固定结构 feel free to do sth.，原例疑漏 to。","basis":"现有进阶 Word List 19 第15词 contact 的转录：If you have any question, please feel free to contact me.","references":["advance-19-0-15"]},"base-03-0-10":{"study":"复习参考：indeed（确实、的确）是一个单词；不要将 in deed 机械当作同义副词背诵。原答案的实际印刷形式待核。","basis":"现有形容词副词教材块 702356a7de2951bef7c4:2:30-41 的句子 He speaks English well indeed, but he does not speak _____ a native speaker.；此处为另一条转录用例，非本词条原件。","references":["702356a7de2951bef7c4:2:30-41"]},"base-07-0-01":{"study":"复习时使用 with the help of sb. = with one’s help（在某人的帮助下）。原转录 held 疑为笔误。","basis":"现有词汇与语法章固定搭配正文 EN-03-02-002 含 with the help of；同一词条也给出了 with one’s help。","references":["chapterText:EN-03-02-002"]},"base-19-0-14":{"study":"本轮复习优先记 goal n. 目标；进球、得分。原转录所列动词义待核，不作为本词条必背词性或自动判分依据。","basis":"现有进阶 Word List 23 第8词与 Word List 45 第13词均列名词义；后者原例 Our main goal is to improve efficiency.；不据此断言 goal 不存在动词用法。","references":["advance-23-0-08","advance-45-0-13"]}};
function r83Reference(id){const n=r83StudyReferences[id];if(!n)return '';return `<aside class="word-note r83-study-reference" style="margin-top:10px;padding:10px 12px;border:1px solid #b6c6bf;border-radius:6px;background:#f4f8f5;color:#253d31;line-height:1.6" data-r83-reference="${esc(id)}"><strong>复习参考 · 非原件订正</strong><p>${esc(n.study)}</p><small>${esc(n.basis)}<br>原词条PDF尚未核实；原答案保留。</small></aside>`;}
function listContent(l){if(l.kind==='pending')return `<div class="word-note" role="status">本组原件只有扫描图像，尚未完成逐词文字转写。为避免整页图片替代复习正文，本组暂不展示题目或答案；原资料仍保留，未计入已完成词表。</div>`;
return l.groups.map(g=>{if(g.kind==='example')return `<section class="word-group"><h4>${esc(g.label)}</h4><div class="word-exam">${esc(g.question)}</div>${reveal(g.id+'-case',`<div class="word-pre">${esc(g.answer||'原资料未提供可读取答案，请核对原件。')}</div>`,'查看原考例答案')}</section>`;
const rows=g.rows.filter(r=>!onlyWeak||state.weak[r.id]);return `<section class="word-group"><h4>${esc(g.label)} <small>${rows.length} / ${g.rows.length} 题组</small></h4>${rows.map(r=>`<div class="word-row" data-wl-row="${esc(r.id)}"><div class="word-prompt"><span class="word-num">${String(r.number).padStart(2,'0')}</span><span class="word-pre">${esc(r.prompt)}</span></div><div class="word-response">${reveal(r.id,`<div class="word-pre">${esc(r.answer||'待核对原件')}</div>${r83Reference(r.id)}`,'________________　显示答案')}${btn(state.weak[r.id]?'⚑ 不会':'⚐ 标记不会','weak',r.id,!!state.weak[r.id])}</div></div>`).join('')||'<p>本组暂无不会标记。</p>'}<details class="word-original"><summary>本组原始题目／答案文字备查</summary><div class="word-pre">${esc(g.sourceQuestion)}</div>${reveal(g.id+'-raw',`<div class="word-pre">${esc(g.sourceAnswer)}</div>`,'显示原答案全文')}</details></section>`;}).join('');}
const listErrata={
  'high-08':'高频词汇原书 P36 第 41 项：driver’s license，意为“驾照”。',
  'base-03':'基础词汇原书 P27：join the Party 表示“入党”，Party 首字母大写。',
  'advance-01':'进阶词汇原书 P113：credible 表示“可信的”，creditable 表示“值得赞扬的”。',
  'advance-55':'原书 P348：acquaint 的读音为 /əˈkweɪnt/。',
  'high-06':'高频词汇原书 P26 第 28 项：a great/good deal of money，意为“大量的钱”。'
};
function render(){const l=get();if(!l)return '<p>没有词汇数据。</p>';const s=l.series;const current=lists.filter(x=>x.series===s);const weak=weakCount(l);return `<div class="word-workspace"><div class="word-top"><h3>单词系列 · 2027全方位</h3><p>按原始听写题的中译英、英译中提示复习；完整释义、词族、搭配和例句在答案中显示。三套词表分别编号。</p><div class="word-tabs">${Object.entries(series).map(([id,t])=>btn(t,'series',id,s===id)).join('')}</div></div><nav class="word-list-nav" aria-label="Word List 目录">${current.map(x=>btn(`${x.number}${state.reviewed[x.id]?' ✓':''}${weakCount(x)?' · '+weakCount(x):''}${x.kind==='pending'?' ◇':''}`,'select',x.id,x.id===l.id)).join('')}</nav><header class="word-list-title"><div><h3>${esc(series[s])} · ${esc(l.title)}</h3><p>${esc(l.source)} · ${l.pages}页 · ${l.kind==='text'?rowsOf(l).length+'个编号题组':'待文字转写'}</p></div><div class="word-controls">${l.kind==='text'?btn('显示本组答案','show')+btn('重新挖空','hide'):''}${l.kind==='text'?btn(onlyWeak?'显示全部':'只看不会','filter','',onlyWeak):''}${l.kind==='text'?btn(state.reviewed[l.id]?'✓ 已复习':'标记本组已复习','review',l.id,!!state.reviewed[l.id]):''}</div></header><p class="word-count">本组不会 ${weak} 项 · ◇ 表示待文字转写</p><div class="word-list-body">${listContent(l)}</div>${l.sourcePdf?`<p><a href="${esc(l.sourcePdf)}" target="_blank" rel="noopener">查看听写练习与答案原 PDF</a></p>`:''}${listErrata[l.id]?`<p class="fine-note">${esc(listErrata[l.id])}</p>`:''}${corrections}<details class="word-backup"><summary>单词复习记录备份（独立于原语法记录）</summary>${btn('导出单词进度','export')} <label>导入单词进度 <input type="file" accept=".json" data-wl-import></label><output data-wl-status></output></details></div>`;}
function rerender(root,keep=true){const top=window.scrollY;const w=root.querySelector('.word-workspace');if(w){w.outerHTML=render();if(keep)window.scrollTo(0,top);}}
function bind(root){if(root.dataset.wordBound)return;root.dataset.wordBound='1';root.addEventListener('click',e=>{const b=e.target.closest('[data-wl-action]');if(!b||!root.contains(b))return;const a=b.dataset.wlAction,v=b.dataset.wlValue,l=get();if(a==='series'){state.selected=lists.find(x=>x.series===v).id;onlyWeak=false;opened.clear();save();rerender(root,false);window.scrollTo(0,0);return;}if(a==='select'){state.selected=v;opened.clear();onlyWeak=false;save();rerender(root,false);window.scrollTo(0,0);return;}if(a==='toggle'){if(opened.has(v))opened.delete(v);else opened.add(v);const panel=b.nextElementSibling;panel.hidden=!opened.has(v);b.setAttribute('aria-expanded',String(opened.has(v)));b.textContent=opened.has(v)?'收起答案':(v===l.id+'-scan'?'显示本组原答案':v.endsWith('-case')?'查看原考例答案':v.endsWith('-raw')?'显示原答案全文':'________________　显示答案');b.classList.toggle('word-revealed',opened.has(v));return;}if(a==='weak'){if(state.weak[v])delete state.weak[v];else state.weak[v]=true;save();rerender(root);return;}if(a==='review'){state.reviewed[v]=!state.reviewed[v];save();rerender(root);return;}if(a==='filter'){onlyWeak=!onlyWeak;rerender(root);return;}if(a==='show'||a==='hide'){for(const id of [l.id+'-scan',...rowsOf(l).map(r=>r.id)]){if(a==='show')opened.add(id);else opened.delete(id);}if(a==='hide')opened.clear();rerender(root);return;}if(a==='export'){const url=URL.createObjectURL(new Blob([JSON.stringify({format:'english2027-word-lists-v1',state},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='英语单词复习进度.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}});
root.addEventListener('change',async e=>{if(!e.target.matches('[data-wl-import]'))return;try{const f=e.target.files[0];if(!f)return;const p=JSON.parse(await f.text());if(p.format!=='english2027-word-lists-v1'||!p.state||typeof p.state.weak!=='object'||typeof p.state.reviewed!=='object')throw Error('格式错误');const valid=new Set(lists.flatMap(rowsOf).map(r=>r.id));for(const [id,val] of Object.entries(p.state.weak))if(valid.has(id)&&val===true)state.weak[id]=true;for(const [id,val] of Object.entries(p.state.reviewed))if(byId.has(id)&&val===true)state.reviewed[id]=true;save();rerender(root);const out=root.querySelector('[data-wl-status]');if(out)out.textContent='已合并记录';}catch{const out=root.querySelector('[data-wl-status]');if(out)out.textContent='导入失败：请核对文件格式。';}});}
window.EnglishWordLists={render,bind};
})();
