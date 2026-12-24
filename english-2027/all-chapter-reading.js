'use strict';
(()=>{
 const data=window.EnglishAllChapterMerged;
 const open=new Set();
 const ex=/^(?:\s*(?:例句|例如|举例|例[：:]|例\s*[0-9]+[：:.、]|[Ee]\.?g\.?[：:. ]|[Ee]xample|[〖【]\s*(?:考例|例)\s*[〗】]))/u;
 const ans=/^\s*(?:【\s*(?:答案|解析|参考答案)\s*】|(?:参考答案|正确答案|答案|解析)\s*[：:]|[Aa]nswers?\s*[：:])/u;
 function coreLine(text,h,b,blankMarkup){
  const t=String(text).split(/\s+\|\s+\d+\/\d+\s+\|/u)[0].replace(/\s*查看原页证据\s*$/u,'');
  const at=b?t.indexOf(b.answer):-1;
  const m=t.match(/^([\u3400-\u9fff、与及]{2,12})[：:]\s*/u);
  const body=(start)=>at>=start?h(t.slice(start,at))+blankMarkup(b)+h(t.slice(at+b.answer.length)):h(t.slice(start));
  if(m&&(at<0||at>=m[0].length))return `<p class="bc-core-line reader-core-row"><strong class="reader-core-label">${h(m[1])}</strong><span class="reader-core-body">${body(m[0].length)}</span></p>`;
  return `<p class="bc-core-line">${body(0)}</p>`;
 }
 function pair(left,right){return `<div class="bc-pair"><div class="bc-rule"><span class="bc-label">规则与结构</span>${left}</div><div class="bc-example"><span class="bc-label">对应例句</span>${right}</div></div>`;}
 function answer(id,body,h){const show=open.has(id);return `<div class="bc-answer-block"><button type="button" class="wu-answer-btn" data-all-answer="${h(id)}" aria-expanded="${show}" aria-controls="${h(id)}">${show?'收起答案':'看答案'}</button><div class="wu-answer-value" id="${h(id)}" ${show?'':'hidden'}>${body}</div></div>`;}
 function rawRows(unit,h,id){
  let html='', rules=[],examples=[],answerRows=[],count=0;
  const p=(kind,t)=>!String(t).trim()?'':kind==='heading'?`<h6 class="bc-source-heading">${h(t)}</h6>`:`<p class="bc-source-line${kind==='literal'?' bc-literal':''}${/^[A-Za-z]/u.test(t)&&!/[\u3400-\u9fff]/u.test(t)?' bc-en-line':''}">${h(t)}</p>`;
  const flush=()=>{if(rules.length&&examples.length&&rules.join('').length<2600&&examples.join('').length<2600)html+=pair(rules.join(''),examples.join(''));else html+=rules.join('')+examples.join('');rules=[];examples=[];if(answerRows.length){html+=answer(id+'-a'+(++count),answerRows.join(''),h);answerRows=[];}};
  for(const [kind,t] of unit.rows){
   if(ans.test(t)){if(!answerRows.length)flush();answerRows.push(p(kind,t));continue;}
   if(kind==='heading'){flush();html+=p(kind,t);continue;}
   // Explicit answer passages may continue until the next identified heading/example.
   if(answerRows.length&&!ex.test(t)){answerRows.push(p(kind,t));continue;}
   if(answerRows.length)flush();
   if(ex.test(t)){examples.push(p(kind,t));continue;}
   if(examples.length){if(/^[\sA-Za-z0-9（(“'"—–-]/u.test(t)&&!/^\s*\d+[.、]\s*[\u3400-\u9fff]/u.test(t)){examples.push(p(kind,t));continue;}flush();}
   rules.push(p(kind,t));
  }
  flush();return html;
 }
 function phraseTable(records,h){
  let html='',title='',rows=[];
  const flush=()=>{if(!rows.length)return;html+=`<section class="reader-phrase-group">${title?`<h6>${h(title)}</h6>`:''}<div class="reader-phrase-table"><table><thead><tr><th scope="col">短语 / 固定搭配</th><th scope="col">中文释义</th></tr></thead><tbody>${rows.map(([a,b,ref])=>`<tr data-all-source="${h(ref)}" title="${h(ref)}"><td lang="en">${h(a)}</td><td>${h(b)}</td></tr>`).join('')}</tbody></table></div></section>`;rows=[];};
  for(const r of records)for(const [,raw] of r.rows){const t=String(raw).trim();if(!t)continue;const bar=t.indexOf('｜');if(bar>=0){rows.push([t.slice(0,bar),t.slice(bar+1),r.ref]);continue;}flush();title=t;}
  flush();return html;
 }
 function units(section,point,h){
  const records=data[section]?.units[point]||[];let html='',previous='';
  for(let i=0;i<records.length;i++){
   const u=records[i];
   if(u.ref.startsWith('e2e15fe303e19014fce7:')&&u.rows.some(([,t])=>t.includes('｜'))){
    const grouped=[u];while(i+1<records.length&&records[i+1].ref.startsWith('e2e15fe303e19014fce7:')&&records[i+1].rows.some(([,t])=>t.includes('｜')))grouped.push(records[++i]);
    html+=`<h5 class="bc-source-label">${h(u.source)}</h5>`+phraseTable(grouped,h);previous=u.source;continue;
   }if(u.source!==previous){html+=`<h5 class="bc-source-label">${h(u.source==='原有课堂笔记补充'||u.source==='EN137原有正文补充'?u.source:'用法与例句补充 · '+u.source)}</h5>`;previous=u.source;}
   html+=`<div class="bc-source-unit" data-all-source="${h(u.ref)}" title="${h(u.source+' · '+u.ref)}">${rawRows(u,h,'all-'+section+'-'+point+'-'+i)}</div>`;
  }
  return html;
 }
 function tips(section,point,h){const ts=data[section]?.tips[point]||[];if(!ts.length)return '';return '<div class="sentence-merged-tips"><h5>单选技巧与考例</h5>'+ts.map(t=>`<p class="sentence-merged-rule" data-all-tip="${h(t.id)}">${h(t.title)}</p>`+t.examples.map((e,i)=>{
 const qs=e.text.split(/(?=【\s*考例\s*】)/u).filter(x=>x.trim());const items=qs.length===e.answers.length?qs.map((q,n)=>[q,[e.answers[n]]]):[[e.text,e.answers]];
 return items.map(([q,a],j)=>`<div class="sentence-merged-case"><p class="wu-text-aligned">${h(q)}</p>${a.length?answer('all-tip-'+section+'-'+t.id+'-'+i+'-'+j,a.map(h).join('<br>'),h):''}</div>`).join('');}).join('')).join('')+'</div>';}
 function guide(section,h){const g=data[section]?.guide;if(!g)return '';const [name,rule,example,analysis,checks=[]]=g;const clean=s=>h(String(s??'').replace(/\[\[|\]\]/g,''));return `<section class="wu-reading-point sentence-merged-point" id="${section}-guide"><h4>${h(name)}</h4><div class="wu-point-body">${pair('<p>'+clean(rule)+'</p>','<p lang="en">'+h(example)+'</p><p>'+clean(analysis)+'</p>')}${checks.map(([prompt,a,note],i)=>`<div class="sentence-merged-case"><p>${h(prompt)}</p>${answer('all-guide-'+section+'-'+i,'<strong>'+h(a)+'</strong><p>'+h(note)+'</p>',h)}</div>`).join('')}</div></section>`;}
 function toggle(button,root){const id=button.dataset.allAnswer;const panel=root.querySelector('#'+id);if(!panel)return;if(open.has(id))open.delete(id);else open.add(id);const show=open.has(id);panel.hidden=!show;button.setAttribute('aria-expanded',String(show));button.textContent=show?'收起答案':'看答案';}
 window.EnglishAllReading={data,units,tips,guide,pair,toggle,coreLine};
})();
