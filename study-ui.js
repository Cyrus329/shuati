'use strict';
(() => {
  const C=window.StudyCore,$=id=>document.getElementById(id);
  const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  let api,session=null,busy=false,lastFeedback='',writeError=false,positionedQuestion='';
  const copy=v=>JSON.parse(JSON.stringify(v));
  const html=(q,text)=>window.MathNotation?window.MathNotation.html(q.subject,text):esc(text);
  function typeset(){const box=$('practiceView');if(window.MathNotation?.typeset)window.MathNotation.typeset(box);else window.MathJax?.typesetPromise?.([box]).catch(()=>{});}
  function progress(s){return s.ids.filter(id=>s.results[id]).length;}
  function restoreChapter(value,questions,items){
    const restored=C.restore(value,items);
    if(!restored)return null;
    const moved=value.bookSection?.subject==='英语'&&value.bookSection.code==='3.2'?window.BookDirectory.english32Moved:null;
    const history=C.sectionAliasHistory(value,questions,items,moved);
    if(history)restored.sectionAliasHistory=history;
    return restored;
  }
  function restorePractice(value,qs){
    if(!value?.bookSection)return C.restore(value,qs);
    const {subject,code}=value.bookSection;
    return restoreChapter(value,qs,window.BookDirectory.sectionItems(qs,subject,code));
  }
  function restored(qs){return restorePractice(api.getSession(),qs);}
  function failed(){writeError=true;api.toast('尚未保存成功，请重试或导出备份；本轮进度仍在本页。');}
  async function persist(value){const ok=await api.saveSession(copy(value));if(!ok)failed();else writeError=false;return ok;}
  function renderHome(){
    const qs=api.questions(),stats=C.today(qs),s=restored(qs),pending=qs.filter(q=>q.review),active=s&&s.index<s.ids.length;
    const preferences=api.preferences(),subject=preferences.subject||'',size=String(preferences.size||20);
    $('homeView').innerHTML=`<div class="study-welcome"><div class="editorial-title-block"><p class="eyebrow">THE DAILY EDITION <span>／</span> 个人学习刊</p><h2>把知识，变成自己的底气。</h2><p>认真对待每一次练习，也欣赏每一小步进步。</p></div><div class="editorial-edition" aria-hidden="true"><span>READ · THINK · GROW</span><strong>学</strong><small>STUDY<br>JOURNAL</small></div><span class="today-date">${esc(new Date().toLocaleDateString('zh-CN',{month:'long',day:'numeric',weekday:'long'}))}</span></div>
      <div class="daily-grid"><article class="daily-main"><div class="daily-main-top"><span class="study-label">今日复习台</span><span class="pill">${pending.length} 道待复习</span></div><h3>今天，专注这一轮。</h3><p class="description">先把尚未复练的题轮完，刚做错的往后放；全部轮过后，再从最久没练的题开始。</p>
        <div class="daily-metrics"><div><strong>${stats.questions}</strong><span>今日已练题目</span></div><div><strong>${stats.attempts}</strong><span>今日复练次数</span></div><div><strong>${stats.good}</strong><span>今日标记会了</span></div></div>
        ${active?`<div class="resume-banner"><span class="resume-dot"></span><div><strong>上次的练习，还在这里</strong><p>已完成 ${progress(s)} / ${s.ids.length} 题 · 接着第 ${s.index+1} 题</p></div><button type="button" class="btn primary" id="resumeSession">继续练习 →</button></div>`:
        `<div class="session-setup"><label>练习学科<select id="dailySubject"><option value="">三科一起练</option>${[...new Set(qs.map(q=>q.subject))].map(v=>`<option value="${esc(v)}" ${v===subject?'selected':''}>${esc(v)}</option>`).join('')}</select></label><label>本轮题量<select id="dailySize">${[10,20,30].map(v=>`<option value="${v}" ${String(v)===size?'selected':''}>${v} 题</option>`).join('')}</select></label><button type="button" class="btn primary" id="startDaily">开始今日复习 →</button></div><p class="fine-note" id="queueHint"></p>`}
        ${s&&!active?'<button type="button" class="mini-link" id="lastSummary">查看上一轮结果 →</button>':''}
      </article><aside class="daily-aside"><p class="eyebrow">SUBJECT INDEX / 学科索引</p><h3>从薄弱处，向前一步。</h3><div class="subject-cards">${[...new Set(qs.map(q=>q.subject))].map((sub,i)=>{const n=qs.filter(q=>q.subject===sub&&q.review).length;return `<button class="subject-card" data-study-subject="${esc(sub)}" type="button"><span class="subject-icon">${['数','机','英'][i]||'学'}</span><span><strong>${esc(sub)}</strong><small>${n} 道待复习</small></span><span class="subject-arrow">↗</span></button>`;}).join('')}</div><div class="daily-tip"><span class="study-label">给今天的一点提醒</span><p>“会了”记录这次的掌握情况，历史错题仍会保留。拿不准时，就标记“不确定”。</p></div></aside></div>
      <div class="study-shortcuts"><button class="study-shortcut" id="openArchive"><span>01 / 题目档案</span><strong>找一道题，慢慢看</strong><small>搜索、筛选、原始截图与个人备注 ↗</small></button><button class="study-shortcut" id="openReview"><span>02 / 错题复习</span><strong>把卡住的地方弄懂</strong><small>保留你的每一次复练历史 ↗</small></button></div>`;
    $('resumeSession')?.addEventListener('click',()=>{session=s;lastFeedback='';api.navigate('practice');});
    $('lastSummary')?.addEventListener('click',()=>{session=s;api.navigate('practice');});
    $('openArchive').onclick=()=>api.navigate('archive');$('openReview').onclick=()=>api.navigate('review');
    async function startSelected(){const sub=$('dailySubject')?.value||'',n=Number($('dailySize')?.value||20);await api.savePreferences({subject:sub,size:n});await start(sub,n);}
    $('startDaily')?.addEventListener('click',startSelected);
    function hint(){const sub=$('dailySubject').value,n=Number($('dailySize').value),available=C.queue(qs,sub,n);$('queueHint').textContent=available.length?`本轮安排 ${available.length} 题；未复练题不足一轮时不补入刚做过的题。可暂停后接着练。`:'这科当前没有待练错题；正确题不再刷。';}
    if($('dailySubject')){$('dailySubject').onchange=hint;$('dailySize').onchange=hint;hint();}
    document.querySelectorAll('[data-study-subject]').forEach(el=>el.onclick=async()=>{if(active){session=s;api.navigate('practice');api.toast('先继续或结束当前这轮，再切换学科。');return;}await start(el.dataset.studySubject,Number(size));});
  }
  async function start(subject='',size=20,ids,metadata={}){
    if(busy)return;busy=true;
    try{const qs=api.questions();let queue=ids||C.queue(qs,subject,size);if(!queue.length){api.toast('当前没有待练错题，正确题不再安排。');return;}
      const next={...metadata,id:'study-'+Date.now()+'-'+Math.random().toString(36).slice(2,8),startedAt:new Date().toISOString(),subject,ids:queue,index:0,results:{},drafts:{}};
      session=next;lastFeedback='';if(!await persist(next))return;api.navigate('practice');
    }finally{busy=false;}
  }
  function currentResult(q,result){
    return result&&q.choiceReview?window.IndividualAudit.reconcileEvents(q,[result])[0]:result;
  }
  function renderPractice(){
    const qs=api.questions();session=restorePractice(session||api.getSession(),qs);
    if(!session){$('practiceView').innerHTML='<div class="report-card empty-state"><h2>准备好开始了吗？</h2><p>去每日复习台，安排一轮适合自己的练习。</p><button id="practiceHome" class="btn primary">前往复习台</button></div>';$('practiceHome').onclick=()=>api.navigate('home');return;}
    if(session.index>=session.ids.length){renderSummary(qs);return;}
    const q=qs.find(q=>q.id===session.ids[session.index]),draft=session.drafts[q.id]||{answer:'',note:''},key=C.answerKey(q),result=currentResult(q,session.results[q.id]),referenceKey=window.OptionUI.reference(q,key);
    const marks=window.OptionCore.normalize(api.getOptionMarks(q.id),Object.keys(q.options||{}));
    const optionText=value=>[...String(value||'')].map(k=>q.options?.[k]?k+' · '+q.options[k]:k).join('；');
    const rubric=Array.isArray(q.scoringPoints)&&q.scoringPoints.length?`<section class="written-rubric"><h4>核对要点</h4><ol>${q.scoringPoints.map(p=>`<li>${esc(p)}</li>`).join('')}</ol><p class="fine-note">参考答案允许合理同义表达；按内容和步骤核对，不按文字完全一致判错。</p></section>`:'';
    const comparison=result?`<section class="grade-comparison ${result.result==='会了'?'grade-right':'grade-wrong'}" role="status"><div class="grade-comparison-heading"><strong>${key?(result.result==='会了'?'✓ 答对了':result.result==='不会'?'× 答错了':'? 不确定'):'已记录：'+result.result}</strong><span>${writeError?'本次结果尚未保存，请导出备份':'本次结果已保存'}</span></div><div class="grade-comparison-grid"><div><span>你的答案</span><p>${html(q,key?optionText(result.answer):(result.answer||'本次未填写文字答案'))}</p></div><div><span>${key&&q.type!=='多选题'&&key.length>1?'原题参考答案':key?'正确答案':'参考答案'}</span><p>${html(q,referenceKey?optionText(referenceKey):key?'本题有多种可接受选项，详见解析':(q.verifiedAnswer||q.sourceAnswer||'暂未提供'))}</p></div></div>${!key?rubric:''}${window.LearningBookUI?.insight(q,result)||''}${window.EnglishPhraseUI?.render(q,{answered:true})||''}</section>`:'';

    const nextBar=result?`<div class="practice-next-bar"><span>本题已记录</span><button class="btn primary" type="button" id="studyNext">${session.index+1===session.ids.length?'查看本轮汇总 →':'下一题 →'}</button></div>`: '';
    const sectionGuide=session.bookSection?window.LearningGuides?.get(window.KnowledgeCore.classify(q)):null;
    const sectionMethod=sectionGuide?`<details class="section-practice-method"><summary>本题方法 · 需要时展开</summary><p>${esc(sectionGuide.rule)}</p><ol>${sectionGuide.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol></details>`:'';
    const options=Object.entries(q.options||{}),answer=q.verifiedAnswer||q.sourceAnswer||'暂无可靠参考答案';
    const math=q.subject==='高等数学';
    const needsPicture=/(?:如图|见图|所示图|图所示|图示|下图|上图|左图|右图|图中|由图|如表|下表|表中|见本题原图|见题图|原图题|题干见图|题干见原图|选项见图|图形见原图)/.test(q.stem);
    const hasTextQuestion=math&&!!q.verifiedAnswer&&!needsPicture&&q.stem.trim().length>10;
    const kukeTextScan=/^images\/kuke-computer-pages\/kuke-comp-/i.test(q.questionImage||q.stemImage||'');
    const completeOptions=options.length>=4&&options.every(([,text])=>text.trim()&&!/^(?:见|参见|参考|请看).*(?:图|截图)|[、，,]\s*$/.test(text));
    const redundantScan=kukeTextScan&&!needsPicture&&completeOptions&&q.stem.trim().length>10;
    const figure=hasTextQuestion||redundantScan?'':q.questionImage||(q.imageBacked||needsPicture||q.type==='图片题'?q.stemImage||q.image:'');
    const showLearning=!!draft.revealed||((math||['英语','计算机'].includes(q.subject))&&!!result&&draft.lessonHidden!==true);
    const foundationSource=/^english-2027\/27-foundation\/[a-f0-9]{20}\.pdf#page=\d+$/.test(q.foundationSource||'')?q.foundationSource:'';
    const slimGroup=math?window.MathSlim.group(q):null;
    const slimRelated=math?window.MathSlim.related(q,qs):[];
    const slimPanel=slimRelated.length?`<details class="section-practice-method math-slim-variants"><summary>${esc(slimGroup?(window.MathSlim.isRep(q,slimGroup)?'同解法选做变式':'同解法代表题及其他变式'):'既有选做关系')} · ${slimRelated.length} 道（不必重复作答）</summary><p class="fine-note">${esc(slimGroup?.method||'原有选做规则')} · 展开只查看，不新增记录；错题和未完成草稿仍按原队列规则保护。</p>${slimRelated.map(v=>`<details class="session-result"><summary>${esc(slimGroup&&window.MathSlim.isRep(v,slimGroup)?'代表题':'变式')} · ${esc(v.source||'')} · ${esc(v.sourceNo||'')} · ${esc(v.stem.slice(0,75))}</summary><p>${html(v,v.stem)}</p>${Object.entries(v.options||{}).map(([k,t])=>`<p>${esc(k)}. ${html(v,t)}</p>`).join('')}<details><summary>参考答案及解析</summary><p>${html(v,v.verifiedAnswer||v.sourceAnswer||window.MathSlim.reference(v)?.answer||'未提供')}${window.MathSlim.reference(v)?` <span class="fine-note">${esc(window.MathSlim.reference(v).basis)}</span>`:''}</p><p>${html(v,v.analysis||'未提供文字解析')}</p></details><details><summary>查看原题图片</summary>${(v.sourceImageRefs||[]).filter(src=>/^(images|reference-images|source-papers\/images)\/[\w./-]+$/.test(src)&&!src.includes('..')).map(src=>`<figure class="screen-figure"><img src="${esc(src)}" alt="原题图片" loading="lazy"></figure>`).join('')||'<p>未附图</p>'}</details><p class="fine-note">ID：${esc(v.id)} · ${v.events?.length||0} 条既有记录（完整历史可在原题档案查看）</p><button type="button" class="mini-link" data-math-variant-practice="${esc(v.id)}">单独作答</button></details>`).join('')}</details>`:'';
    const slimReference=showLearning&&math&&!q.verifiedAnswer&&!q.sourceAnswer?window.MathSlim.reference(q):null;
    const mathSolution=showLearning&&math?`<div class="answer-content guided-math" id="studyMathSolution">${window.MathLesson.render(q)}${slimReference?`<section class="section-practice-method"><h4>补充参考答案（不参与自动判分）</h4><p>${html(q,slimReference.answer)}</p><p class="fine-note">${esc(slimReference.basis)}</p></section>`:''}${!result?rubric:''}</div>`:'';
    const tools=sectionMethod+(window.QuestionAssist?.render(q,qs)||'')+(window.QuestionCompare?.entry(q)||'')+(window.ExerciseVocabUI?.entry(q)||'');
    $('practiceView').innerHTML=`<div class="practice-shell practice-v4"><div class="practice-top"><button type="button" class="mini-link" id="pauseSession">${session.bookSection?'← 暂停，返回本节目录':'← 暂停，回到今日学习'}</button><span>${session.bookSection?esc(session.bookSection.code)+' · 本节':'本轮'} ${session.index+1} / ${session.ids.length} 题</span></div><div class="session-progress" role="progressbar" aria-label="本轮已完成" aria-valuenow="${progress(session)}" aria-valuemin="0" aria-valuemax="${session.ids.length}"><span style="width:${progress(session)/session.ids.length*100}%"></span></div>
      <article class="practice-card"><div class="practice-question-head"><div><p class="pathline">${esc(q.subject)} / ${esc(q.topic)} · ${esc(q.type)}</p>${foundationSource?'<p class="fine-note">题源 · '+esc(q.source)+'</p>':''}</div><div class="question-corner"><span class="wrong-count" data-wrong-count="${q.wrongCount||0}">累计错了 ${q.wrongCount||0} 次</span><span class="pill">${esc(q.difficulty||'未分级')}</span></div></div>${q.e27Passage?'<details open><summary>阅读材料</summary><div style="white-space:pre-wrap">'+esc(q.e27Passage)+'</div></details>':''}${q.gongSources?'<details><summary>龚8 题源与教材位置</summary>'+q.gongSources.map(x=>esc(x.groupQuestion||x.matchedOccurrenceId||'')+' '+(x.bookLocations||[]).map(t=>'<a target="_blank" rel="noopener" href="'+esc(t)+'">'+esc(t.split('/').pop())+'</a>').join(' ')).join('<br>')+'</details>':''}<div class="stem">${html(q,q.stem)}</div>${window.JournalMindmaps?.questionEntry(q)||''}
      ${(q.stemImage!==figure&&q.stemImage?.startsWith('images/qb201/')&&!q.stemImage.includes('..')||/^english-wu-sources\/[0-9-]+\.webp$/.test(q.stemImage||''))?`<figure class="screen-figure"><img src="${esc(q.stemImage)}" alt="题目原图"></figure>`:''}
      ${figure&&/^images\/[\w./-]+$/.test(figure)&&!figure.includes('..')?`<figure class="screen-figure"><img src="${esc(figure)}" alt="题目配图"></figure>`:''}
      ${options.length?window.OptionUI.render(q,{answer:draft.answer||'',marks,revealed:!!result||!!draft.checked||!!draft.revealed,key,scope:'practice',format:text=>html(q,text)})+`<p class="fine-note">${q.type==='多选题'?'可选择多个选项，选完后点“核对并记录”。':q.type==='判断题'?'选择正确或错误后自动记录；不会把未选择当成错误。':q.id.startsWith('BF-FAST-CTE-')&&!key?'可选择答案并手动记录掌握情况。此题暂缺官方答案。':'选择答案后立即自动判分、保存，本题下方显示答案与解析。'}</p>${draft.checked?'<p class="option-check-message" role="status">选项已核对；本次核对不记录作答，也不跳题。</p>':''}`:'<label class="input-row practice-written"><span>本次答案或解题步骤 · 对照参考答案和核对要点记录</span><textarea id="studyWritten" rows="2" placeholder="写下本次答案或关键步骤"></textarea></label>'}
      ${comparison}
      <div class="practice-utilities"><button type="button" class="mini-link" id="excludePracticeQuestion">删除此题</button><button type="button" class="mini-link" id="studyReveal" aria-expanded="${showLearning}">${foundationSource?(showLearning?'收起答案与讲解':'查看答案与讲解'):showLearning?(q.subject==='英语'?'收起翻译与详细解析':'收起答案与解析'):(q.subject==='英语'?'查看题目翻译与逐项解析':math?'查看完整解答':'先看看答案与解析')}</button>${foundationSource?'':`<button type="button" class="mini-link" id="studySource" aria-expanded="${!!draft.source}">${draft.source?'收起原图':'查看原始截图'}</button>`}</div>
      ${slimPanel}${math?mathSolution:showLearning?`<div class="answer-content"><p class="mini-label">参考答案</p><p class="answer-line"> ${html(q,answer)}</p>${q.g26SourceNote?'<p>'+esc(q.g26SourceNote)+'</p>':''}${q.analysis?`<p ${q.officialAnswerPage?'style="white-space:pre-line"':''}>${html(q,q.analysis)}</p>`:''}${foundationSource?'<p><a href="'+esc(foundationSource)+'" target="_blank" rel="noopener">核对评讲原页</a></p>':''}${q.id.startsWith('BF-FAST-CTE-')&&Number.isInteger(q.officialAnswerPage)?`<p><a href="source-papers/blueforest-20261210/translation-official-answers.pdf#page=${q.officialAnswerPage}" target="_blank" rel="noopener">查看官方答案 PDF · 第 ${q.officialAnswerPage} 页</a></p>`:''}${window.MayR29Evidence?.render(q)||''}${q.questionNote?`<p>${html(q,q.questionNote)}</p>`:''}${q.dailyNew&&!options.length?'<p class="fine-note">本题为书面题，请按参考答案及核对要点记录；合理的同义表达可以接受。</p>':q.audit||q.autoGradeDisabled||q.sourceGradingDispute?'<p class="answer-issue">本题存在核查说明或不适合自动判分，请对照原图自行记录。</p>':''}${window.EnglishLesson?.render(q)||''}${window.MathLesson?.render(q)||''}${!result?rubric:''}</div>`:''}
      ${draft.source?`<div class="practice-sources">${(q.sourceImageRefs||[]).filter(v=>/^(images|reference-images|source-papers\/images)\/[\w./-]+$/.test(v)&&!v.includes('..')||(q.id.startsWith('BF-FAST-CTE-')&&/^source-papers\/blueforest-20261210\/\d{2}\.jpg$/.test(v))).map((src,i)=>`<figure class="screen-figure"><img src="${esc(src)}" alt="原始题目截图 ${i+1}" loading="lazy"></figure>`).join('')||'<p class="fine-note">本题没有可用的原始截图。</p>'}</div>`:''}
      <details class="practice-toolbox" ${draft.toolsOpen?'open':''}><summary>题目工具与笔记</summary>${tools}<label class="input-row practice-note"><span>本次笔记 · 自动保存草稿</span><textarea id="studyNote" rows="2" placeholder="卡在哪里？或者记下一条新理解。"></textarea></label></details>
      <div class="practice-submit">${!result&&!key?'<strong>对照答案，记录掌握情况</strong>':''}${key&&options.length&&q.type==='多选题'?'<div class="practice-submit-actions"><button class="btn neutral" type="button" id="studyInspect">仅核对选项</button><button class="btn primary" type="button" id="studyCheck">核对并记录 →</button></div>':''}</div>
      <div class="study-self-grade" ${result?'hidden':''}>${!key?'<button class="mark-btn good" type="button" data-study-mark="会了">本次会了</button><button class="mark-btn bad" type="button" data-study-mark="不会">仍然不会</button>':''}<button class="mark-btn warn" type="button" data-study-mark="蒙对">蒙对 / 不确定</button></div>
      <p class="fine-note session-save-error ${writeError?'':'hidden'}" id="studySaveError">刚才未能保存，请重试；也可用页面顶部“导出备份”保留进度。</p>
      <div class="practice-bottom"><span>${esc(q.sourceNo||'')} · ${esc(q.id)}</span><button type="button" class="mini-link" id="finishEarly">结束本轮并汇总</button></div></article>${nextBar}</div>`;
    $('practiceView').querySelectorAll('.math-slim-variants details,.math-slim-variants').forEach(el=>el.addEventListener('toggle',()=>{if(el.open)typeset();}));
    $('practiceView').querySelectorAll('[data-math-variant-practice]').forEach(button=>button.onclick=async()=>{
      if(busy)return;
      busy=true;
      let saved;
      try{
        capture();
        saved=await persist(session);
      }finally{busy=false;}
      if(saved)await start('高等数学',1,[button.dataset.mathVariantPractice],{sourceSection:{subject:'高等数学',code:window.BookDirectory.locate(q).code,source:'选做变式'}});
    });
    window.JournalMindmaps?.bindQuestion($('practiceView'),q);
    window.ComputerSpeech?.attachQuestion(q,showLearning,$('practiceView').querySelector('.practice-card'));
    const positionKey=session.id+'/'+q.id;
    if(positionedQuestion!==positionKey){
      positionedQuestion=positionKey;
      requestAnimationFrame(()=>{
        const view=$('practiceView');
        if(positionedQuestion!==positionKey||!view.getClientRects().length)return;
        const stem=view.querySelector('.practice-card .stem');
        if(!stem)return;
        const target=window.scrollY+stem.getBoundingClientRect().top-Math.min(160,window.innerHeight*.26);
        window.scrollTo({top:Math.max(0,target),behavior:'instant'});
      });
    }
    $('studyNote').value=draft.note||'';
    if($('studyWritten'))$('studyWritten').value=draft.answer||'';if(!result&&$('studyWritten')&&q.e27Directory&&q.type.includes('填空')&&!q.autoGradeDisabled&&/^[a-zA-Z]+$/.test(q.verifiedAnswer||'')){let b=document.createElement('button');b.className='btn neutral';b.textContent='核对拼写并记录';b.id='e27check';$('studyWritten').after(b);b.onclick=()=>{let v=$('studyWritten').value.trim();if(v)submit(v===q.verifiedAnswer?'会了':'不会')}}
    function capture(){session.drafts[q.id]={...draft,answer:$('studyWritten')?$('studyWritten').value:draft.answer||'',note:$('studyNote').value,toolsOpen:$('practiceView').querySelector('.practice-toolbox').open};return session.drafts[q.id];}
    function saveDraft(){capture();persist(session).then(ok=>{if(!ok)$('studySaveError')?.classList.remove('hidden');});}
    $('studyNote').addEventListener('input',saveDraft);$('studyWritten')?.addEventListener('input',saveDraft);
    document.querySelectorAll('[data-study-option]').forEach(el=>el.onclick=async()=>{if(busy||result)return;capture();const next=window.OptionCore.choose(draft.answer||'',marks,el.dataset.studyOption,q.type==='多选题');Object.assign(draft,{answer:next.answer,checked:false});session.drafts[q.id]={...session.drafts[q.id],answer:next.answer,checked:false};if(marks[el.dataset.studyOption]==='exclude')await api.saveOptionMarks(q.id,next.marks);if(key&&q.type!=='多选题'&&next.answer){await submit('auto');return;}persist(session);renderPractice();});
    $('practiceView').querySelectorAll('[data-option-mark]').forEach(el=>el.onclick=()=>{capture();const next=window.OptionCore.mark(session.drafts[q.id].answer,marks,el.dataset.optionMark,el.dataset.markKind);session.drafts[q.id].answer=next.answer;persist(session);const task=api.saveOptionMarks(q.id,next.marks);renderPractice();task.then(ok=>{if(!ok)failed();});});
    $('practiceView').querySelector('[data-clear-option-marks]')?.addEventListener('click',()=>{capture();persist(session);const task=api.saveOptionMarks(q.id,{});renderPractice();task.then(ok=>{if(!ok)failed();});});
    $('studyInspect')?.addEventListener('click',()=>{capture();if(!session.drafts[q.id].answer){api.toast('先选择答案，再核对选项。');return;}session.drafts[q.id].checked=true;persist(session);renderPractice();$('practiceView').querySelector('.marked-options')?.scrollIntoView({block:'center',behavior:'smooth'});});
    $('studyReveal').onclick=()=>{capture();session.drafts[q.id].revealed=!showLearning;session.drafts[q.id].lessonHidden=showLearning;persist(session);renderPractice();if(math&&!showLearning)$('studyMathSolution')?.scrollIntoView({block:'nearest'});};
    $('studySource')?.addEventListener('click',()=>{capture();session.drafts[q.id].source=!draft.source;persist(session);renderPractice();});
    $('excludePracticeQuestion').onclick=async()=>{
      if(busy||!window.confirm('从刷题中移除这道题？原题和历史记录会保留，可以在题目档案中恢复。'))return;
      busy=true;
      try{
        capture();
        if(!await api.excludeQuestion(q.id,copy(session)))return;
        sectionSnapshots.clear();
        const next=restorePractice(session,api.questions());
        if(next){session=next;renderPractice();}
        else {session=null;api.navigate('notebook');}
        api.toast('已移出刷题。可在题目档案中恢复。');
      }finally{busy=false;}
    };
    $('pauseSession').onclick=async()=>{if(busy)return;busy=true;
      try{capture();if(await persist(session))api.navigate(session.bookSection?'notebook':'dashboard');else $('studySaveError')?.classList.remove('hidden');}
      finally{busy=false;}};
    $('finishEarly').onclick=async()=>{if(busy)return;busy=true;capture();const next={...copy(session),index:session.ids.length,endedAt:new Date().toISOString()};const ok=await persist(next);busy=false;if(ok){session=next;renderPractice();}else $('studySaveError').classList.remove('hidden');};
    async function submit(mark){
      if(busy)return;capture();const answer=session.drafts[q.id].answer;
      if(mark==='auto'&&!answer){api.toast('先选一个答案，再核对。');return;}
      busy=true;document.querySelectorAll('[data-study-mark],#studyCheck,#studyInspect,#finishEarly,#pauseSession,#practiceView .opt-button,#practiceView .option-mark-button,#practiceView [data-clear-option-marks]').forEach(el=>el.disabled=true);
      const outcome=mark==='auto'?(q.type==='多选题'?(answer===key?'会了':'不会'):window.CompletionCore.autoResult(q,answer)):mark;
      if(!outcome){busy=false;renderPractice();return;}
      const event={eventId:session.id+'-'+q.id,at:new Date().toISOString(),result:outcome,answer,note:session.drafts[q.id].note,optionMarks:marks,sessionId:session.id};
      const next=copy(session);next.results[q.id]=event;
      if(math||['英语','计算机'].includes(q.subject))Object.assign(next.drafts[q.id],{revealed:true,lessonHidden:false});
      try{const ok=await api.commit(next,q.id,event);if(ok){session=next;writeError=false;lastFeedback='';renderPractice();$('practiceView').querySelector('.grade-comparison')?.scrollIntoView({block:'nearest'});}else{failed();renderPractice();}}finally{busy=false;}
    }
    if(result)window.LearningBookUI?.bindInsight($('practiceView'),q,result);
    if(result){$('practiceView').querySelectorAll('.opt-button,.option-mark-button,[data-study-mark],#studyCheck,#studyInspect').forEach(b=>b.disabled=true);}
    $('studyNext')?.addEventListener('click',async()=>{if(busy)return;busy=true;try{const next=copy(session);next.index++;if(next.index===next.ids.length)next.endedAt=new Date().toISOString();if(await persist(next)){session=next;lastFeedback='';renderPractice();}}finally{busy=false;}});
    $('studyCheck')?.addEventListener('click',()=>submit('auto'));
    document.querySelectorAll('[data-study-mark]').forEach(el=>el.onclick=()=>submit(el.dataset.studyMark));
    typeset();
  }
  function renderSummary(qs){
    window.ComputerSpeech?.cancel();
    const entries=session.ids.filter(id=>session.results[id]).map(id=>{const q=qs.find(q=>q.id===id);return {q,a:currentResult(q,session.results[id])};});
    const good=entries.filter(x=>x.a.result==='会了').length,bad=entries.filter(x=>x.a.result==='不会'),unsure=entries.filter(x=>x.a.result==='蒙对');
    const sectionPoints=new Map();
    if(session.bookSection){
      for(const {q,a} of entries){
        const point=window.KnowledgeCore.classify(q);
        const row=sectionPoints.get(point.id)||{name:point.point||q.point||q.topic||'待归类',right:0,review:0};
        row[a.result==='会了'?'right':'review']++;
        sectionPoints.set(point.id,row);
      }
    }
    const sectionSummary=sectionPoints.size?`<section class="report-card book-point-results"><h3>本节已练考点</h3><p>按本轮实际作答统计。</p><ul>${[...sectionPoints.values()].sort((a,b)=>b.review-a.review).map(row=>`<li><strong>${esc(row.name)}</strong><span>${row.right} 题答对 · ${row.review} 题需巩固</span></li>`).join('')}</ul></section>`:'';
    const chapterSummary=session.dailyMode==='comprehensive'&&entries.length===session.ids.length
      ? `<section class="report-card"><h3>本轮考点总结</h3><ul>${entries.map(({q,a})=>`<li>${esc(q?.point||q?.topic||'考点')} · ${a.result==='会了'?'已答对':'需巩固'}</li>`).join('')}</ul>${session.missingChapterPoints?.length?`<details><summary>尚未覆盖 ${session.missingChapterPoints.length} 个考点</summary><ul>${session.missingChapterPoints.map(point=>`<li>${esc(point)}</li>`).join('')}</ul></details>`: ''}</section>`
      : '';
    $('practiceView').innerHTML=`<div class="session-summary"><p class="eyebrow">EVERY EFFORT COUNTS</p><div class="summary-medal" aria-hidden="true">✓</div><h2>${entries.length===session.ids.length?'这一轮，认真完成了。':'先歇一歇，进度已记录。'}</h2><p class="description">已完成 ${entries.length} / ${session.ids.length} 题。${session.ids.length-entries.length?'尚未作答的题目没有新增复练记录。':'每一次练习，都在为下一次积累把握。'}</p><div class="session-results"><div><strong>${good}</strong><span>本次会了</span></div><div><strong>${bad.length}</strong><span>仍然不会</span></div><div><strong>${unsure.length}</strong><span>蒙对 / 不确定</span></div></div>${chapterSummary}${sectionSummary}${window.LearningBookUI?.mistakeSummary(entries)||''}${session.dailyMode!=='comprehensive'?window.LearningBookUI?.summary(entries)||'':''}<div class="summary-buttons">${session.bookSection?'<button type="button" class="btn neutral" id="replaySection">续刷新题</button>':''}<button class="btn primary" id="summaryHome">${session.bookSection?'返回本节目录':'回到今日学习'}</button>${!session.dailyNew&&bad.length+unsure.length?'<button class="btn neutral" id="retrySession">再练本轮未掌握题</button>':''}</div><div class="session-result-list"><h3>本轮作答回看</h3>${entries.map(({q,a})=>`<details class="session-result"><summary><span class="status-chip ${a.result==='会了'?'good':a.result==='不会'?'bad':'warn'}">${esc(a.result)}</span><span>${esc(q.subject)} · ${esc(q.stem.slice(0,80))}</span></summary><div class="answer-content"><p>${html(q,q.stem)}</p><p>本次作答：${esc(a.answer||'未填写')}</p><p>参考答案：${html(q,q.verifiedAnswer||q.sourceAnswer||'未提供')}</p>${a.note?`<p>本次笔记：${esc(a.note)}</p>`:''}${q.analysis?`<p ${q.officialAnswerPage?'style="white-space:pre-line"':''}>${html(q,q.analysis)}</p>`:''}${window.OptionUI.render(q,{answer:a.answer||'',marks:a.optionMarks||{},revealed:true,key:C.answerKey(q),format:text=>html(q,text),scope:'practice',readonly:true})}${window.EnglishLesson?.render(q)||''}${window.MathLesson?.render(q)||''}</div></details>`).join('')||'<p class="fine-note">本轮还未提交题目，你可以回到复习台重新开始。</p>'}</div></div>`;
    window.LearningBookUI?.bindSummary($('practiceView'));
    $('summaryHome').onclick=()=>{const target=session.bookSection?'notebook':'dashboard';session=null;api.navigate(target);};$('retrySession')?.addEventListener('click',()=>start('',20,[...bad,...unsure].map(x=>x.q.id)));
    $('replaySection')?.addEventListener('click',()=>{
      const {subject,code}=session.bookSection;
      const next=savedSection(subject,code);
      if(!next||next.index>=next.ids.length){api.toast('本节暂无新增待刷题');return;}
      window.StudyUI.startSection(subject,code);
    });
    typeset();
  }
  let sectionQuestions=null,sectionSnapshots=new Map(),fullMathSection=false;
  function practiceSectionItems(questions,subject,code,saved=null,source=null){
    const items=window.BookDirectory.sectionItems(questions,subject,code).filter(q=>!source||window.BookDirectory.sourceGroups(q).includes(source));
    if(subject==='英语'&&!saved&&!source){const ids=new Set(items.map(q=>q.id));return items.filter(q=>!ids.has(q.reuseRoot)||q.wrongCount||q.review||q.mistake||q.events?.length)}if(subject!=='高等数学'||fullMathSection||source)return items;
    return window.MathSlim.filter(items,saved,window.MathFoundationVariants||{});
  }
  function savedSection(subject,code){
    const questions=api.questions(subject);
    if(questions!==sectionQuestions){sectionQuestions=questions;sectionSnapshots=new Map();}
    const cacheKey=subject+'|'+code;
    if(sectionSnapshots.has(cacheKey))return sectionSnapshots.get(cacheKey);
    const saved=api.getSectionSession?.(subject,code)||api.getSession();
    const matches=saved?.bookSection?.subject===subject&&saved.bookSection.code===code;
    const items=practiceSectionItems(questions,subject,code,saved);
    let restored=matches?restoreChapter(saved,questions,items):null;
    const otherSessions=api.getSectionSessions?.(subject)||[];
    if(otherSessions.length)restored=C.recoverSectionAliases(restored,items,otherSessions,{subject,code},subject==='英语'&&code!=='3.2'?window.BookDirectory.english32Moved:null);
    if(subject==='计算机'){
      const results={...(restored?.results||{})};
      for(const q of items){
        if(results[q.id])continue;
        const history=(q.events||[]).filter(e=>!e.viewOnly&&(!e.importedEvidence||e.historyRestored)&&['会了','不会','蒙对','不确定'].includes(e.result));
        const event=history.filter(e=>e.result==='不会').at(-1)||history.at(-1);
        if(event)results[q.id]={...event,fromHistory:true};
      }
      if(restored||Object.keys(results).length){
        restored={...(restored||{id:'section-history-'+subject+'-'+code,subject,bookSection:{subject,code},ids:items.map(q=>q.id),index:0,drafts:{}}),ids:[...new Set([...(restored?.ids||[]),...items.map(q=>q.id)])],results};
      }
    }
    if(subject==='英语' && code==='1.5'){
      const results={...restored?.results};
      for(const q of items){
        if(results[q.id])continue;
        const history=(q.events||[]).filter(e=>!e.viewOnly);
        if(!history.some(e=>e.eventId?.startsWith('yingdoc-answer-')))continue;
        const recorded=history.filter(e=>!e.importedEvidence && ['会了','不会','蒙对','不确定'].includes(e.result)).at(-1)
          ||history.filter(e=>e.eventId?.startsWith('yingdoc-answer-')).sort((a,b)=>a.eventId.localeCompare(b.eventId)).at(-1);
        results[q.id]={...recorded,fromHistory:true};
      }
      if(Object.keys(results).length){
        restored={...(restored||{id:'section-history-en-1.5',subject,bookSection:{subject,code},index:0,drafts:{}}),
          ids:[...new Set([...(restored?.ids||[]),...items.map(q=>q.id)])],results};
      }
    }
    const value=restored?C.sectionQueue(items,restored):null;
    sectionSnapshots.set(cacheKey,value);
    return value;
  }
  function chapterReadingType(q){
    const tags=[q.type,q.topic,q.point,q.sourceChapter,q.practiceSetTitle].filter(Boolean).join(' ');
    if(/匹配/.test(tags))return 'matching';
    if(/填空/.test(tags))return 'fill';
    if(Object.keys(q.options||{}).length)return 'choice';
    return 'other';
  }
  window.StudyUI={
    readingSectionCounts(){
      const counts={choice:0,matching:0,fill:0,other:0};
      for(const q of practiceSectionItems(api.questions(),'英语','3.3'))counts[chapterReadingType(q)]++;
      return counts;
    },
    async startReadingSection(type){
      if(!type)return this.startSection('英语','3.3');
      const items=practiceSectionItems(api.questions(),'英语','3.3').filter(q=>chapterReadingType(q)===type);
      const ids=C.sectionQueue(items);
      if(!ids.length){api.toast('这一类暂无可练题');return;}
      return start('英语',ids.length,ids,{sourceSection:{subject:'英语',code:'3.3',source:({choice:'阅读选择',matching:'段落匹配',fill:'阅读填空',other:'其他阅读题'})[type]}});
    },
    fullMathSection(){return fullMathSection;},
    setFullMathSection(value){fullMathSection=Boolean(value);sectionSnapshots.clear();},
    sectionProgress(subject,code){
      const saved=savedSection(subject,code);
      if(!saved)return null;
      return {index:saved.index,remaining:saved.index<saved.ids.length,done:progress(saved),total:saved.ids.length};
    },
    async startFullMathSection(code){
      const subject='高等数学';
      const items=window.BookDirectory.sectionItems(api.questions(subject),subject,code);
      const ids=items.map(q=>q.id);
      return start(subject,ids.length,ids,{sourceSection:{subject,code,source:'全部原题'},mathFullSection:true});
    },
    async startSection(subject,code,source){
      if(source){
        const items=practiceSectionItems(api.questions(),subject,code,null,source);
        const ids=subject==='高等数学'?items.map(q=>q.id):C.sectionQueue(items);
        return start(subject,ids.length,ids,{sourceSection:{subject,code,source}});
      }
      if(busy)return;
      const saved=savedSection(subject,code);
      if(saved){
        busy=true;
        try{
          session=saved;lastFeedback='';
          if(await persist(saved))api.navigate('practice');
        }finally{busy=false;}
        return;
      }
      const ids=C.sectionQueue(practiceSectionItems(api.questions(),subject,code));
      if(!ids.length){api.toast('本节暂无待刷题');return;}
      return start(subject,ids.length,ids,{bookSection:{subject,code}});
    },
    init(value){api=value;},
    render(view){if(view!=='practice')positionedQuestion='';if(view==='home')renderHome();if(view==='practice')renderPractice();},
    reset(){session=null;}
  };
})();
