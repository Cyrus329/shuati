'use strict';
(()=>{let api,g=0,si=0,mode='whole',revealed=false,selectedSentence=null,cache=null,revision=0,dirty=false,timer=null,chain=Promise.resolve(),submitting=false,lastSubmission=null,showCompleted=false,explicitFocus=false;const D=window.READING_DATA,C=window.ReadingCore,$=id=>document.getElementById(id),esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const state=()=>cache||api.get(),entry=()=>C.withSource(D[g],state()[D[g].id]);
function status(text){if($('readSave'))$('readSave').textContent=text;}
function flush(){clearTimeout(timer);timer=null;if(!dirty)return chain;chain=chain.then(async()=>{if(!dirty)return true;const version=revision;try{status('正在保存…');const ok=api.persist?await api.persist():await api.save(structuredClone(state()));if(ok===false)throw Error('save failed');if(version===revision){dirty=false;cache=null;status('已保存 · 随整站备份一起保留');}return true;}catch(error){status('保存失败，草稿仍保留在当前页面。请重试或导出整站备份。');return false;}});return chain;}
function update(change,delayed=false){const all=structuredClone(state());all[D[g].id]={...entry(),...change,at:new Date().toISOString()};cache=all;revision++;dirty=true;api.stage?.(all);status('待保存…');clearTimeout(timer);if(delayed){timer=setTimeout(flush,400);return Promise.resolve(true);}return flush();}
function wrongCount(q){return C.wrongCount(q,entry().attempts);}
function historyHTML(d,e){return e.attempts.slice().reverse().map(attempt=>{const paper=attempt.importedEvidence||attempt.originalTimeUnknown;return `<article class="read-attempt-record"><p><strong>${paper?'纸质原答':'本次练习'}</strong> · ${attempt.score}/${paper?(attempt.total??d.questions.length):d.questions.length} · ${paper?'原作答时间未留存':esc(new Date(attempt.at).toLocaleString())}</p><details><summary>逐题对照原答与参考答案</summary>${d.questions.map(q=>`<p>${q.no}. ${!Object.prototype.hasOwnProperty.call(attempt.answers||{},q.id)?'—':C.outcome(q,attempt)?'✓':'×'} 原答：${esc(Object.prototype.hasOwnProperty.call(attempt.answers||{},q.id)?attempt.answers[q.id]||'原空白 / 未填':'本批照片未展示原答')}；参考：${esc(q.answer)}</p>`).join('')}${attempt.sourceNote?`<p>${esc(attempt.sourceNote)}</p>`:''}</details></article>`;}).join('')||'<p>提交整篇后记录成绩；每次错误都会保留。</p>';}
const latestIds=new Set(['BF-E6-T1','BF-E6-T2','BF-E6-T3','CULTURE-2024-I-B-FARBER']);
function readingKind(d){
 if(["PROVINCIAL-FRENCH-P5", "PROVINCIAL-APOLOGY-P6"].includes(d.id))return '最新导入 · Passage 5–6';
 if(latestIds.has(d.id))return '最近导入 · 4 篇';
 if(d.id.startsWith('PROVINCIAL-'))return '各省份真题阅读';
 const exercise=/^BF-E(\d+)-/.exec(d.id);
 if(exercise)return `蓝色森林快班 · Exercise ${exercise[1]}`;
 const types=new Set(d.questions.map(q=>q.type));
 return types.has('matching')?'段落匹配':types.has('fill')?(types.size>1?'混合练习':'阅读填空'):'阅读选择';
}
function readingProgress(d,e){
 const total=d.questions.length;
 const answered=Math.max(0,...e.attempts.map(a=>d.questions.filter(q=>String(a.answers?.[q.id]??'').trim()).length));
 return {answered,total,done:total>0&&answered===total,reviewed:e.reviewed?.value===true};
}
function readingChoices(){
 return D.map((d,index)=>({d,index,...readingProgress(d,C.withSource(d,state()[d.id]))}))
  .filter(item=>showCompleted||!(item.done&&item.reviewed));
}
function readingOptions(){
 const items=readingChoices();
 const current=items.some(item=>item.index===g);
 const groups=[...new Set(items.map(item=>readingKind(item.d)))];
 const rank=label=>label.startsWith('最新导入')?2:Number(label.startsWith('最近导入'));
 groups.sort((a,b)=>rank(b)-rank(a));
 return (current?'':'<option value="" selected disabled>请选择文章</option>')+
  groups.map(kind=>`<optgroup label="${esc(kind)}">${items.filter(item=>readingKind(item.d)===kind).map(({d,index,done,reviewed,answered})=>
   `<option value="${index}" ${g===index?'selected':''}>${esc(/^BF-E\d+-/.test(d.id)?d.label.split(' · ').at(-1)+' · '+d.title:d.title)}${done?' · 已做题':answered?' · 部分作答':''}${reviewed?' · 已复习':''}</option>`).join('')}</optgroup>`).join('');
}
function openReading(){
 const keep=explicitFocus;explicitFocus=false;
 if(!keep){
  showCompleted=false;
  const choices=readingChoices();
  if(!choices.some(item=>item.index===g)){
   g=choices[0]?.index??-1;si=0;selectedSentence=null;mode='whole';
  }
 }
 render();
}
function paintReadingProgress(){
 const p=readingProgress(D[g],entry());
 const stamp=$('readDoneStamp'),review=$('readReviewStamp');
 stamp.dataset.complete=String(p.done);
 stamp.querySelector('strong').textContent=p.done?'已做题':p.answered?'已记录部分作答':'待做题';
 stamp.querySelector('small').textContent=p.answered+' / '+p.total+' 题已有提交记录';
 review.setAttribute('aria-pressed',String(p.reviewed));
 review.querySelector('strong').textContent=p.reviewed?'精读复习完':'标记精读复习完';
 review.querySelector('small').textContent=p.reviewed?'再次点击可取消':'复习完这篇后点一下';
 $('readGroup').innerHTML=readingOptions();
}
function history(){paintReadingProgress();const e=entry(),native=C.nativeAttempts(e.attempts);if($('readHistorySummary'))$('readHistorySummary').textContent=`练习记录 · ${native.length} 次提交${e.attempts.some(a=>a.importedEvidence)?' · 含纸质原答':''}`;if($('readHistoryList'))$('readHistoryList').innerHTML=historyHTML(D[g],e);D[g].questions.forEach(q=>{const el=$('readWrong-'+q.id);if(el)el.textContent=`累计错 ${wrongCount(q)} 次`;});}
function materialHTML(d){const links=d.sourceLinks||((d.id==='BF-E1-T1'||d.id==='BF-E1-T2')?[{label:'原收录答案解析 PDF',href:'reading/answers.pdf'},...[122,123,124].map(n=>({label:'教材第 '+n+' 页',href:'reading/source-'+n+'.jpg'}))]:[]);return `<p>${esc(d.label||d.title)}${d.pages?.length?' · 对应教材第 '+esc(d.pages.join('、'))+' 页':''}</p>${links.length?`<p>${links.map(l=>`<a href="${esc(l.href)}" target="_blank" rel="noopener">${esc(l.label)}</a>`).join(' · ')}</p>`:''}<p>原文与个人手写答案按提供资料分别核对；红笔订正不记成原来答对，也不新增一次复练。</p>${d.sourceNote?`<p>${esc(d.sourceNote)}</p>`:''}`;}
function merge(a={},b={}){const out={...a};for(const [id,v]of Object.entries(b)){const old=out[id];if(!old){out[id]=v;continue;}const [older,newer]=(v.at||'')>(old.at||'')?[old,v]:[v,old],words=new Map();for(const w of [...(older.words||[]),...(newer.words||[])]){const key=String(w.term||'').trim().toLowerCase().replace(/\s/g,' ');if(key)words.set(key,{...(words.get(key)||{}),...w});}const reviewed=newer.reviewed&&(!older.reviewed||Date.parse(newer.reviewed.at)>=Date.parse(older.reviewed.at))?newer.reviewed:older.reviewed;out[id]={...newer,reviewed,marks:{...(older.marks||{}),...(newer.marks||{})},words:[...words.values()],attempts:[...new Map([...(older.attempts||[]),...(newer.attempts||[])].map(x=>[x.id,x])).values()]};}return out;}
function render(){$('readWordAction')?.remove();lastSubmission=null;if(cache&&api.stage&&api.get()!==cache)cache=api.get();if(!D[g]){
 $('readingView').innerHTML='<div class="read-heading"><h2>阅读专项</h2><p>待做和待复习列表已清空。</p><button type="button" class="btn neutral" id="readShowCompleted">查看已做且已复习</button></div>';
 $('readShowCompleted').onclick=()=>{showCompleted=true;g=readingChoices()[0]?.index??-1;render();};
 window.EnglishStudyUI?.mountBack('reading');
 return;
}const d=D[g],e=entry(),q=d.questions,matching=q[0]?.type==='matching';revealed=false;$('readingView').innerHTML=`<div class="read-heading"><p class="eyebrow">A MOMENT TO READ</p><h2>阅读专项</h2><p>先独立做题，再精读。需要帮助时，打开提示与翻译。</p></div><section class="read-shell"><div class="read-bar"><label>换一篇 <select id="readGroup">${readingOptions()}</select></label><label><input type="checkbox" id="readIncludeCompleted" ${showCompleted?'checked':''}> 显示已做且已复习</label><span>${esc(d.source||'蓝色森林 · 阅读理解练习')}</span></div><div class="read-bar"><h3>${esc(d.title)}</h3><div class="read-mode-buttons"><button id="readWhole" class="btn ${mode==='whole'?'primary':'neutral'}" aria-pressed="${mode==='whole'}">整篇做题</button> <button id="readFocus" class="btn ${mode==='focus'?'primary':'neutral'}" aria-pressed="${mode==='focus'}">${matching?'逐段精读':'逐句精读'}</button> <button id="readFamiliar" class="btn ${mode==='familiar'?'primary':'neutral'}" aria-pressed="${mode==='familiar'}">已读懂复习 · ${Object.values(e.marks||{}).filter(Boolean).length} ${matching?'段':'句'}</button></div></div><div class="study-stamp-row"><span class="study-stamp" id="readDoneStamp"><i aria-hidden="true">✓</i><span><strong></strong><small></small></span></span><button type="button" class="study-stamp" id="readReviewStamp" aria-pressed="false"><i aria-hidden="true">✦</i><span><strong></strong><small></small></span></button></div><div id="readBody"></div><details class="read-tools"><summary>我的笔记与生词 · 自动保存</summary><label>笔记<textarea id="readNotes" rows="4" placeholder="记下不懂的句子、错因与解题方法"></textarea></label><div class="read-vocab-shortcuts"><button type="button" class="btn primary" id="readCollectManual">＋ 添加单词 / 词组</button><button type="button" class="btn neutral" data-exercise-vocab-book>查看已收藏生词</button><button type="button" class="mini-link" data-wordlink-open>连接我的单词程序</button></div><p class="fine-note">点正文、题干或选项中的英文先查词，确认加入后连同原句保存；点圆圈或字母才选择答案。</p><p data-wordlink-status role="status"></p><div id="readWords"></div></details><details class="read-tools"><summary id="readHistorySummary">练习记录 · ${C.nativeAttempts(e.attempts).length} 次提交</summary><div id="readHistoryList">${historyHTML(d,e)}</div></details><details class="read-tools"><summary>核对原题与答案资料</summary>${materialHTML(d)}</details><p id="readSave" role="status">记录随整站 JSON 备份一起导入、导出。</p></section>`;
$('readReviewStamp').onclick=async ev=>{
 const button=ev.currentTarget, marked=button.getAttribute('aria-pressed')==='true';
 button.disabled=true;
 const saved=await update({reviewed:{value:!marked,at:new Date().toISOString()}});
 if(!button.isConnected)return;
 button.disabled=false;
 if(saved)paintReadingProgress();
};
$('readIncludeCompleted').onchange=ev=>{
 showCompleted=ev.target.checked;
 const choices=readingChoices();
 if(!choices.some(item=>item.index===g)){
  g=choices[0]?.index??-1;si=0;selectedSentence=null;mode='whole';
 }
 render();
};
$('readGroup').onchange=ev=>{flush();g=+ev.target.value;si=0;selectedSentence=null;render();};$('readWhole').onclick=()=>{flush();mode='whole';render();};$('readFocus').onclick=()=>{flush();mode='focus';render();};$('readFamiliar').onclick=()=>{flush();mode='familiar';render();};$('readNotes').value=e.notes||'';$('readNotes').onchange=()=>flush();$('readNotes').oninput=()=>update({notes:$('readNotes').value},true);$('readCollectManual').onclick=()=>collect('',null);paintWords();paintBody();history();window.EnglishStudyUI?.mountBack('reading');}
function clickWords(text,index){let at=0,out='';for(const token of window.ExercisePhraseCore.tokens(text)){const m={0:token.word,index:token.start};const key=window.ListeningVocabCore.key(m[0]);const punctuation=String(text).slice(m.index+m[0].length).match(/^[,.;:!?，。；：！？)）”]+/)?.[0]||'';out+=esc(text.slice(at,m.index))+`<span class="read-word-unit"><button type="button" class="read-click-word" data-read-word="${esc(key)}" ${typeof index==='object'?`data-read-question="${esc(index.questionId)}" data-read-location="${esc(index.location)}" ${index.option?`data-read-option="${index.option}"`:''}`:`data-read-sentence="${index}"`} aria-pressed="false">${esc(m[0])}</button>${esc(punctuation)}</span>`;at=m.index+m[0].length+punctuation.length;}return out+esc(text.slice(at));}
function collect(term,index){const d=D[g],sentence=index!==null?d.sentences[index]:null;window.ListeningVocabUI.open(term,{id:'reading:'+d.id+':'+(index??'manual'),kind:'exercise',questionId:d.id,location:sentence?'阅读原文':'阅读选词 / 手动添加',source:D[g].source||'蓝色森林 · 阅读精读',group:d.title,text:sentence?.text||'',translation:sentence?.translation||'',surface:term});}
function optionContext(el){const area=el?.closest('[data-read-question]');if(!area)return null;const d=D[g],q=d.questions.find(q=>q.id===area.dataset.readQuestion);if(!q)return null;const option=el.closest('[data-read-option]')?.dataset.readOption||area.dataset.readOption,location=option?'阅读选项 '+option:'阅读题干';return {id:'reading:'+d.id+':'+q.id+':'+(option||'stem'),kind:'exercise',questionId:q.id,location,source:D[g].source||'蓝色森林 · 阅读精读',group:d.title,text:q.stem+(option?'\n选项 '+option+'：'+q.options['ABCDE'.indexOf(option)]:''),translation:(q.translation||'')+(option?'\n选项 '+option+'：'+(q.optionTranslations?.['ABCDE'.indexOf(option)]||''):'')};}
function paintWords(){const words=entry().words||[];$('readWords').innerHTML=words.length?`<details><summary>旧版阅读收藏 · ${words.length} 个</summary><p>之前收藏的词仍保留，可一起转入单词程序。</p><button type="button" class="btn neutral" id="readLegacySend">转入旧版阅读收藏</button>${words.map(w=>`<p><b>${esc(w.term)}</b> · ${esc(w.meaning)}</p>`).join('')}</details>`:'';if($('readLegacySend'))$('readLegacySend').onclick=()=>window.WordLink.enqueue(words.map(w=>({...w,phrase:w.context||'',note:'阅读原句：'+(w.context||'')+'\n译文：'+(w.translation||''),source:D[g].source||'蓝色森林 · 阅读精读',groups:['阅读生词']})));}
function studyBodyHTML(d,e){const indices=mode==='familiar'?d.sentences.map((_,i)=>i).filter(i=>e.marks?.[i]):d.sentences.map((_,i)=>i);if(mode==='familiar'&&!indices.length)return '<div class="learn-empty-note"><strong>本篇还没有标记已读懂的句子。</strong><p>可以先到“逐句精读”理解句子，再自行标记。不会替你新增熟悉度或作答成绩。</p><button type="button" class="btn neutral" id="readGoFocus">进入逐句精读</button></div>';if(!indices.includes(si))si=indices[0]||0;const at=indices.indexOf(si),unit=d.questions[0]?.type==='matching'?'段':'句';return `${mode==='familiar'?`<div class="read-familiar-heading"><div><h4>已读懂句子 · 复习巩固</h4><p>本篇 ${indices.length} 个片段，只显示你亲自标记的句子。可切换上方文章查看另一篇。</p></div></div><details class="read-familiar-list"><summary>选一句复习 · 当前第 ${si+1} 句</summary><div>${indices.map(i=>`<button type="button" data-familiar-sentence="${i}" aria-current="${i===si}">第 ${i+1} 句 · ${esc(d.sentences[i].text.slice(0,85))}</button>`).join('')}</div></details>`:''}${window.ReadingSentenceUI.render(d,si,!!e.marks?.[si],clickWords)}<div class="read-study-navigation"><div class="read-bar"><button id="readPrev" class="btn neutral" ${at===0?'disabled':''}>← ${mode==='familiar'?'上一条':'上一'+unit}</button><button id="readMark" class="btn neutral">${e.marks?.[si]?'✓ 已读懂，点击取消':'标记已读懂'}</button><button id="readNext" class="btn neutral" ${at===indices.length-1?'disabled':''}>${mode==='familiar'?'下一条':'下一'+unit} →</button></div><p>本篇已读懂 ${Object.values(e.marks||{}).filter(Boolean).length} / ${d.sentences.length} 个片段。这个标记不计作答成绩。</p></div>`;}
function bindStudyBody(d){const indices=mode==='familiar'?d.sentences.map((_,i)=>i).filter(i=>entry().marks?.[i]):d.sentences.map((_,i)=>i),at=indices.indexOf(si);if($('readGoFocus'))$('readGoFocus').onclick=()=>{mode='focus';render();};if($('readPrev'))$('readPrev').onclick=()=>{si=indices[at-1];paintBody();};if($('readNext'))$('readNext').onclick=()=>{si=indices[at+1];paintBody();};if($('readMark'))$('readMark').onclick=async()=>{const index=si;await update({marks:{...entry().marks,[index]:!entry().marks?.[index]}});if(D[g].id!==d.id)return;$('readFamiliar').textContent='已读懂复习 · '+Object.values(entry().marks||{}).filter(Boolean).length+(d.questions[0]?.type==='matching'?' 段':' 句');paintBody();};$('readBody').querySelectorAll('[data-familiar-sentence]').forEach(b=>b.onclick=()=>{si=Number(b.dataset.familiarSentence);paintBody();});}
function translationHTML(text,kind,option=''){return text?`<details class="read-question-translation" data-reading-translation="${kind}"${option?` data-translation-option="${option}"`:''}><summary>查看${kind==='stem'?'题干':'选项 '+option}翻译</summary><p lang="zh-CN">${esc(text)}</p></details>`:'';}
function questionHTML(q,e){const input=q.type==='fill'?`<label class="read-fill-label">第 ${q.no} 空<input type="text" class="read-fill-input" data-read-fill="${esc(q.id)}" name="${esc(q.id)}" aria-label="第 ${q.no} 题答案" autocomplete="off" spellcheck="false" value="${esc(e.answers?.[q.id]||'')}" placeholder="在编号下划线处填写答案"></label>`:(q.options||[]).map((o,i)=>{const key='ABCDE'[i];return `<div class="read-option" data-read-question="${q.id}" data-read-option="${key}"><label class="read-option-choice" aria-label="选择 ${key} 选项"><input type="radio" name="${q.id}" value="${key}" ${e.answers?.[q.id]===key?'checked':''}><b>${key}.</b></label><span class="read-option-content">${clickWords(o,{questionId:q.id,location:'选项',option:key})}</span>${translationHTML(q.optionTranslations?.[i],'option',key)}</div>`;}).join('');return `<article class="read-question"><div class="read-question-top"><span>${q.type==='fill'?'FILL IN THE BLANK':q.type==='matching'?'段落匹配':'QUESTION'} ${q.no}</span><span id="readWrong-${q.id}" class="read-wrong-count">累计错 ${wrongCount(q)} 次</span></div><h4 data-read-question="${q.id}">${q.no}. ${clickWords(q.stem,{questionId:q.id,location:'题干'})}</h4>${translationHTML(q.translation,'stem')}${input}<details><summary>给点定位提示</summary><p>${q.type==='matching'?'回到原文，找出与题干同义的关键词。':'回到原文第 '+q.evidence.map(n=>n+1).join('、')+' 句，先找证据，再'}${q.type==='matching'?'':(q.type==='fill'?'核对空格前后的搭配与词形。':'比较选项。')}</p></details><div class="read-result" id="result-${q.id}"></div></article>`;}
function invalidateResult(){lastSubmission=null;if(revealed){revealed=false;document.querySelectorAll('[data-reading-evidence]').forEach(el=>el.remove());document.querySelectorAll('.read-evidence-marked').forEach(el=>el.classList.remove('read-evidence-marked'));document.querySelectorAll('.read-result').forEach(x=>x.innerHTML='');if($('readScore'))$('readScore').textContent='答案已修改，请重新提交。';}}
function showEvidence(d){
 const body=$('readBody');
 body.querySelectorAll('[data-reading-evidence]').forEach(el=>el.remove());
 body.querySelectorAll('.read-evidence-marked').forEach(el=>el.classList.remove('read-evidence-marked'));
 for(const q of d.questions){
  for(const index of new Set(q.evidence||[])){
   const paragraph=body.querySelector('.read-passage [data-sentence="'+index+'"]');
   if(!paragraph)continue;
   paragraph.classList.add('read-evidence-marked');
   let marks=paragraph.querySelector('[data-reading-evidence]');
   if(!marks){marks=document.createElement('span');marks.className='read-evidence-labels';marks.dataset.readingEvidence='';paragraph.prepend(marks);}
   const badge=document.createElement('span');badge.className='read-evidence-badge';badge.textContent='第 '+q.no+' 题';marks.append(badge);
  }
 }
}
function paintBody(){const d=D[g],e=entry();$('readBody').innerHTML=mode!=='whole'?studyBodyHTML(d,e):`<div class="read-columns"><article class="read-passage">${d.sentences.map((sentence,index)=>`<p class="read-english" data-sentence="${index}">${d.questions[0]?.type==='matching'?'':`<sup>${sentence.paragraph?esc(sentence.paragraph)+' · ':''}${index+1}</sup> `}${clickWords(sentence.text,index)}</p>`).join('')}<details><summary>查看全文翻译</summary>${d.sentences.map(sentence=>`<p>${esc(sentence.translation)}</p>`).join('')}</details></article><div class="read-questions"><p class="read-option-help">${d.questions[0]?.type==='matching'?'为第 16–20 题各选一个对应段落（A–E），完成后一次提交。':d.questions.some(q=>q.type==='fill')?'填写编号下划线的答案后提交；合理格式差异可识别，拼写和词形仍需准确。':'点圆圈或字母选答案，点英文查词；也可选中词组再收藏。'}</p>${d.questions.map(q=>questionHTML(q,e)).join('')}<button id="readSubmit" class="btn primary">提交本篇 · 查看解析</button><p id="readScore" role="status"></p></div></div>`;
if(mode!=='whole'){bindStudyBody(d);}else{
 $('readBody').querySelectorAll('input[type=radio]').forEach(el=>el.onchange=async()=>{invalidateResult();await update({answers:{...entry().answers,[el.name]:el.value}});});
 $('readBody').querySelectorAll('[data-read-fill]').forEach(el=>{el.oninput=()=>{invalidateResult();update({answers:{...entry().answers,[el.name]:el.value}},true);};el.onchange=()=>flush();});
 $('readSubmit').onclick=async()=>{if(submitting)return;const answers={...entry().answers};if(d.questions.some(q=>!String(answers[q.id]||'').trim())){$('readScore').textContent=`请先完成本篇全部 ${d.questions.length} 道题。`;return;}const signature=JSON.stringify(d.questions.map(q=>answers[q.id])),same=lastSubmission===signature;submitting=true;$('readSubmit').disabled=true;document.querySelectorAll('#readBody input').forEach(el=>el.disabled=true);
 try{let ok=true;if(same)ok=await flush();else{lastSubmission=signature;const score=C.score(d,answers),at=new Date().toISOString();ok=await update({attempts:[...entry().attempts,{id:crypto.randomUUID?.()||at,at,answers,score}]});}if(D[g].id!==d.id||mode!=='whole')return;if(!ok){$('readScore').textContent='保存失败，作答仍在当前页面，请导出备份或重试。';return;}revealed=true;showEvidence(d);const score=C.score(d,answers);$('readScore').textContent=`本次 ${score}/${d.questions.length}。${same?'答案未变，不重复增加记录。':'已记录本次作答。'}`;for(const q of d.questions){$('result-'+q.id).innerHTML=`<p><b>${C.correct(q,answers[q.id])?'✓ 正确':'需巩固'} · 你的答案 ${esc(answers[q.id])} · 参考答案 ${esc(q.answer)}</b></p><p>${esc(q.translation)}</p><p class="read-analysis">${esc(q.analysis)}</p>`;}history();}finally{submitting=false;document.querySelectorAll('#readBody input').forEach(el=>el.disabled=false);if($('readSubmit'))$('readSubmit').disabled=false;}
 };
}
$('readBody').onclick=event=>{const b=event.target.closest('[data-read-word]');if(!b)return;event.preventDefault();event.stopPropagation();const ctx=optionContext(b);if(ctx){window.ListeningVocabUI.quickSave(b.dataset.readWord,{...ctx,surface:b.textContent});return;}const index=Number(b.dataset.readSentence),sentence=d.sentences[index];window.ListeningVocabUI.quickSave(b.dataset.readWord,{id:'reading:'+d.id+':'+index,kind:'exercise',questionId:d.id,location:'阅读原文',source:D[g].source||'蓝色森林 · 阅读精读',group:d.title,text:sentence.text,translation:sentence.translation,surface:b.textContent});};window.ReadingSentenceUI.mount($('readBody'),{words:clickWords,collect:(term,ctx)=>window.ListeningVocabUI.open(term,ctx)});window.ListeningVocabUI.paintQuick();$('readBody').onmouseup=selectWord;$('readBody').onkeyup=selectWord;$('readBody').ontouchend=event=>{const target=event.target;setTimeout(()=>selectWord({target}),120);};}
function selectWord(event){if(event?.target?.closest('.read-option-choice,input,.sentence-study button:not(.read-click-word),.read-study-navigation button,.read-familiar-list button'))return;const selection=window.getSelection(),word=selection?.toString().trim();if(!word||!window.ListeningVocabCore.valid(word))return;const node=selection.anchorNode,el=node?.nodeType===1?node:node?.parentElement,focus=selection.focusNode?.nodeType===1?selection.focusNode:selection.focusNode?.parentElement;if(!el||!focus||!$('readBody').contains(el)||!$('readBody').contains(focus))return;const ctx=optionContext(el),endCtx=optionContext(focus);if(ctx||endCtx){if(!ctx||ctx.id!==endCtx?.id)return;window.ListeningVocabUI.open(word,{...ctx,surface:word});return;}const paragraph=el.closest('[data-sentence]');selectedSentence=paragraph?Number(paragraph.dataset.sentence):mode==='focus'?si:null;collect(word,selectedSentence);}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush();});window.addEventListener('pagehide',flush);window.ReadingUI={focusSentence(group,index){const found=D.findIndex(d=>d.id===group);if(found<0||!D[found].sentences[index])return false;g=found;si=index;mode='focus';explicitFocus=true;return true;},init:x=>{api=x;cache=null;const original=api.get(),seeded={...original};if(!window.PersonalHistory?.isCleanStart())for(const passage of D)if(passage.sourceAttempt)seeded[passage.id]=C.withSource(passage,original[passage.id]);api.stage?.(seeded);},render:openReading,merge,flush};})();
