'use strict';
(() => {
 const C=window.ListeningCore,D=window.LISTENING_DATA,esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),clock=t=>`${Math.floor(Math.max(0,t||0)/60)}:${String(Math.floor(Math.max(0,t||0)%60)).padStart(2,'0')}`;
 let api,groupId='A1',takeIndex=0,audio,track=0,a=null,b=null,segmentEnd=null,loop=false,rate=1,position=0,active=false,dirty=false,clip=null,started=false,playToken=0,sentenceIndex=0;
 const $=id=>document.getElementById(id),state=()=>C.normalise(api.get()),group=()=>D.groups.find(g=>g.id===groupId)||D.groups[0],take=()=>group().takes[takeIndex]||group().takes[0];
 async function store(value){const ok=await api.save(value);const el=$('listenSaveStatus');if(el){el.textContent=ok?'笔记与卡点已保存':'尚未保存成功，请重试或导出备份';el.classList.toggle('listen-error',!ok);}return ok;}
 function flush(){const note=$('listenNote');if(!dirty||!note)return Promise.resolve(true);dirty=false;return store(C.note(state(),groupId,note.value)).then(ok=>{if(!ok)dirty=true;return ok;});}
 function message(text){if($('listenShortStatus')&&$('listenAdvanced')?.open===false&&text.startsWith('播放暂未成功'))$('listenShortStatus').textContent='暂时播不了，请再点一次。';if($('listenPlayerStatus'))$('listenPlayerStatus').textContent=text;}
 function failure(e){if(e?.name==='AbortError')return;message('播放暂未成功，请再点一次“开始听”；请保留完整的 listening 音频文件夹。');}
 function sync(){if(!audio||!$('listenPlayGroup'))return;syncShort();syncSentence();const selection=clip||{...take(),label:'整段'},length=Math.max(.1,selection.end-selection.start),elapsed=started&&track===selection.track?Math.max(0,Math.min(length,audio.currentTime-selection.start)):0;
  $('listenPlayGroup').textContent=!audio.paused?'暂停':!started?'开始听':elapsed>=length-.3?'再听一遍':'继续听';$('listenPlayGroup').setAttribute('aria-label',$('listenPlayGroup').textContent);$('listenProgress').max=String(length);$('listenProgress').value=String(elapsed);$('listenSegmentTime').textContent=`${clock(elapsed)} / ${clock(length)}`;$('listenNowLabel').textContent=`当前：${selection.label||'整段'} · 约 ${Math.round(length)} 秒`;$('listenRepeat').textContent=loop?'已开启：反复听':'反复听这段';$('listenRepeat').setAttribute('aria-pressed',String(loop));$('listenMark').disabled=!started;$('listenLoop').checked=loop;window.ShadowPractice?.paint();$('listenRangeLabel').textContent=`起点 ${a===null?'未设':clock(a)}　终点 ${b===null?'未设':clock(b)}`;
 }
 function render(){if(active&&audio){position=audio.currentTime;audio.pause();flush();}active=true;if(!clip)resetClip();$('listeningView').innerHTML=`<div class="listen-simple-heading"><div><p class="eyebrow">LISTENING PRACTICE</p><h2>听力练习</h2><p>一回只听一句，需要时再看提示。</p></div><details class="listen-how"><summary>第一次用？看这里</summary><ol><li>选一段，点“开始听”，自动跳过考试说明。</li><li>没听清就重听、调慢，或点下方“给我提示”。</li><li>最后看原文；句子旁的按钮可以单独回听。</li></ol></details></div><div class="listen-simple-workspace"><details id="listenCatalog" class="listen-catalog"><summary><span>换一段</span><strong id="listenCatalogCurrent"></strong><small>共 8 段 ▾</small></summary><div class="listen-catalog-grid">${D.groups.map(g=>`<button type="button" data-listen-group="${g.id}"><b>${g.id}</b><span>${esc(g.title)}</span></button>`).join('')}</div></details><section class="listen-simple-player"><header><div><p id="listenNowLabel" class="fine-note"></p><h3 id="listenCurrentTitle"></h3></div><div class="listen-prevnext"><button id="listenPrevGroup" type="button" class="mini-link">← 上一段</button><button id="listenNextGroup" type="button" class="mini-link">下一段 →</button></div></header><p id="listenIntroTask" class="listen-intro-task"></p><div class="listen-local-progress"><input id="listenProgress" type="range" min="0" max="1" step="0.05" value="0" aria-label="当前片段播放进度"><span id="listenSegmentTime">0:00 / 0:00</span></div><div class="listen-main-actions"><button id="listenPlayGroup" type="button" class="btn primary">开始听</button><button id="listenReplay" type="button" class="btn neutral">再听一遍</button><button id="listenRepeat" type="button" class="btn neutral" aria-pressed="false">反复听这段</button><label>速度<select id="listenRate">${[.75,.9,1,1.1].map(v=>`<option value="${v}" ${v===rate?'selected':''}>${v===1?'正常':v===.75?'慢速':v===.9?'稍慢':'稍快'} · ${v}×</option>`).join('')}</select></label></div><div class="listen-secondary-actions"><button id="listenBack" type="button" class="mini-link">↶ 退回 3 秒</button><button id="listenMark" type="button" class="mini-link" disabled>＋ 这里没听懂，记下来</button></div><p id="listenPlayerStatus" role="status" class="listen-player-status">点“开始听”，先听当前这一句。</p></section><div id="listenGroupContent"></div><details id="listenMore" class="listen-more"><summary>更多播放设置 <small>换朗读版本、自选循环、完整录音</small></summary><label class="listen-setting">这段的朗读版本<select id="listenTake"></select></label><section class="listen-custom-loop"><strong>只反复听其中几秒</strong><p>播放到想练的开头，点“从这里开始”；到结尾点“到这里结束”，再勾选反复听。</p><div><button id="listenSetA" type="button" class="btn neutral">从这里开始</button><button id="listenSetB" type="button" class="btn neutral">到这里结束</button><label><input id="listenLoop" type="checkbox">反复听选中部分</label></div><p id="listenRangeLabel" class="fine-note"></p></section><section class="listen-raw-audio"><strong>完整原录音</strong><p>下面是整份录音；日常练习用上方“开始听”即可。</p><button id="listenPlayOriginal" type="button" class="btn neutral">从原录音开头播放</button><label class="listen-setting">选择原文件<select id="listenTrack">${D.tracks.map((t,i)=>`<option value="${i}" ${i===track?'selected':''}>${esc(t.label)} · ${clock(t.duration)}</option>`).join('')}</select></label><audio id="listeningAudio" controls preload="metadata" src="${esc(D.tracks[track].src)}"></audio><label class="listen-checkbox"><input id="listenAutoNext" type="checkbox">第 1 个文件播完后接第 2 个文件</label></section></details><details class="listen-material-info"><summary>录音与原文说明 <small>接续处可能不完整</small></summary><p>${esc(D.boundaryNote)}</p><p>${esc(D.alignmentNote)}</p><p>当前是精听材料，未附原题选项或判断陈述，不自动判分。笔记、卡点不会增加错题次数。</p><a href="${esc(D.pdf)}" target="_blank" rel="noopener">打开整份原文 PDF ↗</a></details><p id="listenSaveStatus" role="status" class="fine-note">笔记和卡点会自动保存。</p></div>`;
  audio=$('listeningAudio');audio.playbackRate=rate;audio.preservesPitch=true;audio.onloadedmetadata=()=>{if(position>0&&position<audio.duration)audio.currentTime=position;sync();};audio.onplay=audio.onpause=sync;audio.onerror=failure;
  function rawMode(){window.ShadowPractice?.cancel();playToken++;clip={track,start:0,end:D.tracks[track].duration,label:'完整原录音第 '+(track+1)+' 段'};started=true;loop=false;segmentEnd=null;a=b=null;sync();}
  audio.addEventListener('pointerdown',rawMode);audio.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter')rawMode();});$('listenPlayOriginal').onclick=()=>{loop=false;playClip({track,start:0,end:D.tracks[track].duration,label:'完整原录音第 '+(track+1)+' 段'});};
  audio.ontimeupdate=()=>{position=audio.currentTime;if(loop&&C.range(a,b,audio.duration).valid&&audio.currentTime>=b){audio.currentTime=a;}else if(segmentEnd!==null&&audio.currentTime>=segmentEnd){audio.pause();segmentEnd=null;}sync();window.ShadowPractice?.tick();};
  audio.onended=()=>{if(loop&&C.range(a,b,audio.duration).valid){audio.currentTime=a;audio.play().catch(failure);}else if(track===0&&$('listenAutoNext').checked){setTrack(1,0).then(()=>{clip={track:1,start:0,end:D.tracks[1].duration,label:'完整原录音第 2 段'};started=true;return audio.play();}).catch(failure);}sync();};
  $('listenPlayGroup').onclick=()=>{if(window.ShadowPractice?.toggle())return;if(!audio.paused){audio.pause();return;}const c=clip||{...take(),label:'整段'};if(started&&track===c.track&&audio.currentTime>=c.start&&audio.currentTime<c.end-.3){segmentEnd=loop?null:c.end;audio.play().catch(failure);}else playClip(c);};$('listenReplay').onclick=()=>{if(!window.ShadowPractice?.replay())playClip(clip||sentenceClip());};
  $('listenRepeat').onclick=()=>{loop=!loop;const c=clip||take();if(loop){a=c.start;b=c.end;segmentEnd=null;}else segmentEnd=started?c.end:null;sync();};
  $('listenProgress').oninput=e=>{window.ShadowPractice?.cancel();if(!started)return;const c=clip||take();audio.currentTime=c.start+Number(e.target.value);sync();};$('listenRate').onchange=e=>{rate=Number(e.target.value);if(!window.ShadowPractice?.changeRate(rate))audio.playbackRate=rate;};$('listenBack').onclick=()=>{audio.currentTime=Math.max(clip?.start||0,audio.currentTime-3);sync();};
  $('listenSetA').onclick=()=>{a=audio.currentTime;loop=false;sync();};$('listenSetB').onclick=()=>{b=audio.currentTime;if(!C.range(a,b,audio.duration).valid){loop=false;message('终点要比起点晚，请重新设置。');}sync();};$('listenLoop').onchange=e=>{loop=e.target.checked;if(loop&&!C.range(a,b,audio.duration).valid){loop=false;message('请先设置起点和终点。');}if(loop)segmentEnd=null;sync();};
  $('listenTrack').onchange=e=>{setTrack(Number(e.target.value),0).then(()=>{clip={track,start:0,end:D.tracks[track].duration,label:'完整原录音第 '+(track+1)+' 段'};started=true;sync();}).catch(failure);};$('listenTake').onchange=async e=>{await flush();audio.pause();playToken++;takeIndex=Number(e.target.value);resetClip();drawGroup();message('已换朗读版本，点“开始听”播放。');};
  $('listenPrevGroup').onclick=()=>chooseGroup(D.groups[D.groups.findIndex(g=>g.id===groupId)-1]?.id);$('listenNextGroup').onclick=()=>chooseGroup(D.groups[D.groups.findIndex(g=>g.id===groupId)+1]?.id);document.querySelectorAll('[data-listen-group]').forEach(button=>button.onclick=()=>chooseGroup(button.dataset.listenGroup));
  $('listenMark').onclick=async()=>{await flush();await store(C.mark(state(),groupId,track,audio.currentTime));drawGroup(true);message('已记下这个时间点，可在“我的笔记与卡点”里回听。');};drawGroup();mountShort();sync();
 }
 let shortIndex=0, quickClips=[], quickPlaying=false, openDetailed=false;
 function makeShortClips(){
  return D.groups.flatMap(material=>{
   const version=material.takes[0];
   const cues=version.cues.filter(c=>!c.partial&&c.end>c.start).sort((a,b)=>a.start-b.start);
   const clips=[];
   while(cues.length){
    const first=cues.shift(), selection=[first];
    while(cues.length&&cues[0].end-first.start<=30&&cues[0].start-selection.at(-1).end<3)selection.push(cues.shift());
    const text=selection.map(c=>material.sentences.find(s=>s.id===c.sentenceId)?.text).filter(Boolean);
    if(text.length)clips.push({track:version.track,start:first.start,end:selection.at(-1).end,label:'短听',text});
   }
   return clips;
  });
 }
 function syncShort(){
  const control=$('listenShortPlay');
  if(!control)return;

  const item=quickClips[shortIndex];
  if(quickPlaying&&item&&track===item.track&&audio.currentTime>=item.end){
   $('listenShortStatus').textContent='这一段听完了。';
   quickPlaying=false;
  }
 control.textContent=quickPlaying&&!audio.paused?"暂停":"播放";
 }
 function mountShort(){
  quickClips=makeShortClips();
  quickPlaying=false;
  if(!quickClips.length)return;
  const heading=document.querySelector('.listen-simple-heading');
  const workspace=document.querySelector('.listen-simple-workspace');
  const advanced=document.createElement('details');
  advanced.id='listenAdvanced';
  const summary=document.createElement('summary');
  summary.className='mini-link';
  summary.textContent='打开完整听力工具';
  advanced.append(summary);
  heading.before(advanced);
  advanced.append(heading,workspace);
  advanced.open=openDetailed;
  openDetailed=false;
  const card=document.createElement('section');
  card.className='listen-simple-player';
  card.innerHTML=`<h2>英语短听</h2><p id="listenShortStatus" role="status"></p>
   <div class="listen-main-actions">
    <button type="button" id="listenShortPlay" class="btn primary">播放</button>
    <button type="button" id="listenShortReplay" class="btn neutral">再听一次</button>
    <button type="button" id="listenShortText" class="btn neutral" aria-expanded="false" aria-controls="listenShortTranscript">看原文</button>
    <button type="button" id="listenShortNext" class="mini-link">换一段</button>
   </div><p id="listenShortTranscript" lang="en" hidden></p>`;
  advanced.before(card);
  function show(){
   const item=quickClips[shortIndex];
   $('listenShortStatus').textContent='约 '+Math.round(item.end-item.start)+' 秒';
   $('listenShortTranscript').textContent=item.text.join(' ');
   $('listenShortTranscript').hidden=true;
   $('listenShortText').setAttribute('aria-expanded','false');
   $('listenShortText').textContent='看原文';
   syncShort();
  }
  function stop(){
   quickPlaying=false;
   playToken++;
   segmentEnd=null;
   audio.pause();
   window.ShadowPractice?.cancel();
  }
  function play(){
   const item=quickClips[shortIndex];
   stop();
   loop=false;
   quickPlaying=true;
   $('listenShortStatus').textContent='约 '+Math.round(item.end-item.start)+' 秒';
   playClip(item);
  }
  $('listenShortPlay').onclick=()=>{if(quickPlaying&&!audio.paused){stop();return;}play();};
  $('listenShortReplay').onclick=play;
  $('listenShortText').onclick=()=>{
   const transcript=$('listenShortTranscript');
   transcript.hidden=!transcript.hidden;
   $('listenShortText').setAttribute('aria-expanded',String(!transcript.hidden));
   $('listenShortText').textContent=transcript.hidden?'看原文':'收起原文';
  };
  $('listenShortNext').onclick=()=>{stop();shortIndex=(shortIndex+1)%quickClips.length;show();};
  advanced.ontoggle=()=>{
   if(card.hidden===advanced.open)return;
   stop();
   card.hidden=advanced.open;
   if(advanced.open){resetClip();drawGroup();}
  };
  card.hidden=advanced.open;
  show();
 }
 function sentenceClip(){const g=group(),t=take(),sentence=g.sentences[sentenceIndex],cue=t.cues.find(c=>c.sentenceId===sentence?.id);return cue?{...cue,track:t.track,label:'第 '+(sentenceIndex+1)+' 句'}:{...t,label:'整段'};}
 function resetClip(){window.ShadowPractice?.cancel();sentenceIndex=Math.max(0,group().sentences.findIndex(s=>take().cues.some(c=>c.sentenceId===s.id)));clip=sentenceClip();started=false;segmentEnd=null;loop=false;a=b=null;sync();}
 async function chooseGroup(id){if(!id)return;await flush();audio.pause();playToken++;groupId=id;takeIndex=0;resetClip();drawGroup();$('listenCatalog').open=false;message('点“开始听”，从这段的第一句开始。');}
 async function setTrack(i,time){if(!D.tracks[i])throw Error('track');audio.pause();position=time;segmentEnd=null;if(track!==i){track=i;loop=false;a=b=null;audio.src=D.tracks[i].src;$('listenTrack').value=String(i);await new Promise((resolve,reject)=>{audio.addEventListener('loadedmetadata',resolve,{once:true});audio.addEventListener('error',reject,{once:true});audio.load();});}else if(audio.readyState<1)await new Promise(resolve=>audio.addEventListener('loadedmetadata',resolve,{once:true}));audio.currentTime=Math.min(time,audio.duration-.05);audio.playbackRate=rate;audio.preservesPitch=true;}
 async function playClip(value,fromPractice=false){if(!fromPractice)window.ShadowPractice?.cancel();if(value.sentenceId){const index=group().sentences.findIndex(s=>s.id===value.sentenceId);if(index>=0)sentenceIndex=index;}const token=++playToken,repeat=loop;try{await setTrack(value.track,value.start);if(token!==playToken||!active)return;clip={...value};started=true;a=value.start;b=value.end;loop=repeat;segmentEnd=loop?null:b;sync();await audio.play();if(token===playToken&&!audio.paused)message(value.label==='整段'?'正在播放这一小段；没听清可点“再听一遍”。':'正在回听'+value.label+'；点“再听一遍”可重听当前内容。');}catch(e){if(token===playToken&&active)failure(e);}}
 function drawGroup(preserve=false){const g=group(),t=take(),s=state(),marks=s.marks.filter(m=>m.group===g.id),open=Object.fromEntries(['listenHints','listenTranscript','listenNotebook'].map(id=>[id,preserve&&$(id)?.open]));$('listenCurrentTitle').textContent=g.title;$('listenCatalogCurrent').textContent=g.id+' · '+g.title;$('listenIntroTask').textContent=g.task;$('listenPrevGroup').disabled=groupId===D.groups[0].id;$('listenNextGroup').disabled=groupId===D.groups.at(-1).id;document.querySelectorAll('[data-listen-group]').forEach(x=>x.classList.toggle('selected',x.dataset.listenGroup===groupId));$('listenTake').innerHTML=g.takes.map((item,i)=>`<option value="${i}" ${i===takeIndex?'selected':''}>${g.takes.length===1?'默认朗读':item.label} · 文件${item.track+1} ${clock(item.start)}—${clock(item.end)}</option>`).join('');$('listenTake').disabled=g.takes.length===1;
  $('listenGroupContent').innerHTML=`${g.caveat?`<aside class="listen-source-caveat"><strong>原文小提醒</strong><p>${esc(g.caveat)}</p></aside>`:''}<details id="listenHints" class="listen-disclosure"><summary><span>听不懂？给我一点提示</span><small>关键词、连读怎么听</small></summary><div class="listen-keywords"><strong>先抓这些词</strong><p>${esc(g.keywords)}</p></div><section class="listen-pronunciation"><h4>这些地方可能连在一起</h4><p class="fine-note">常见读法提示，不代表原音每次都这样读。</p>${g.tips.map((tip,i)=>`<details><summary><span>${esc(tip.kind)}</span><strong>${esc(tip.phrase)}</strong></summary><p>${esc(tip.text)}</p><button type="button" class="mini-link" data-listen-tip="${i}" ${t?.cues.some(c=>c.sentenceId===tip.sentenceId)?'':'disabled'}>▶ 回听这句话</button></details>`).join('')}</section></details><details id="listenTranscript" class="listen-disclosure"><summary><span>看原文与翻译</span><small>每句话都能点开听</small></summary><p class="listen-vocab-instruction">点不认识的英文单词，可查看词义并加入生词本。</p><p class="fine-note">定位时间为自动估计，可在“更多播放设置”里调整循环范围。<a href="${esc(D.pdf)}#page=${g.sentences[0].page}" target="_blank" rel="noopener">查看原 PDF ↗</a></p>${g.sentences.map((sentence,i)=>{const cue=t.cues.find(c=>c.sentenceId===sentence.id);return `<article class="listen-sentence"><div><strong>第 ${i+1} 句</strong><button type="button" class="mini-link" data-listen-sentence="${esc(sentence.id)}" ${cue?'':'disabled'}>${cue?'▶ 听这句':'这份录音缺少本句'}</button></div><p lang="en">${window.ListeningVocabUI?.words(sentence)||esc(sentence.text)}</p>${window.ListeningPhrases?.render(sentence)||''}<p class="listen-translation">${esc(sentence.translation)}</p>${cue?.partial?'<small>本句可能只收录了一部分，请结合原声核对。</small>':''}</article>`;}).join('')}</details><details id="listenNotebook" class="listen-disclosure"><summary><span>我的笔记与卡点</span><small>${marks.length?'已记 '+marks.length+' 次':'自动保存'}</small></summary><label class="listen-note-label">记下听不清的词<textarea id="listenNote" rows="3" placeholder="例如：working on 连在一起没分清。"></textarea></label><div class="listen-marks"><h4>没听懂的位置 · ${marks.length} 次</h4>${marks.slice(-12).reverse().map(m=>`<button type="button" class="mini-link" data-listen-mark="${esc(m.id)}">▶ 文件 ${m.track+1} · ${clock(m.time)} 处</button>`).join('')||'<p class="fine-note">听的时候点“这里没听懂”，这里就会留下可回听的位置。</p>'}</div></details>${window.ListeningVocabUI?.render()||''}`;
  for(const [id,value]of Object.entries(open))$(id).open=!!value;$('listenNote').value=s.notes[g.id]?.text||'';$('listenNote').oninput=()=>{dirty=true;flush();};$('listenGroupContent').querySelectorAll('[data-listen-sentence]').forEach(button=>button.onclick=()=>{const cue=t.cues.find(c=>c.sentenceId===button.dataset.listenSentence),index=g.sentences.findIndex(x=>x.id===button.dataset.listenSentence);if(cue)playClip({...cue,track:t.track,label:`第 ${index+1} 句`});});$('listenGroupContent').querySelectorAll('[data-listen-tip]').forEach(button=>button.onclick=()=>{const tip=g.tips[Number(button.dataset.listenTip)],cue=t.cues.find(c=>c.sentenceId===tip.sentenceId);if(cue)playClip({...cue,track:t.track,label:'提示对应的句子'});});$('listenGroupContent').querySelectorAll('[data-listen-mark]').forEach(button=>button.onclick=()=>{const m=state().marks.find(x=>x.id===button.dataset.listenMark);if(m)playClip({track:m.track,start:Math.max(0,m.time-2),end:Math.min(D.tracks[m.track].duration,m.time+4),label:'之前没听懂的位置'});});focusLayout();sync();
 }
 function pause(){window.ShadowPractice?.cancel();if(!active)return;active=false;playToken++;if(audio){position=audio.currentTime;audio.pause();}flush();}
 function syncSentence(){if(!$('listenSentencePosition'))return;const g=group(),t=take(),available=g.sentences.map((s,i)=>t.cues.some(c=>c.sentenceId===s.id)?i:-1).filter(i=>i>=0);$('listenSentencePosition').textContent='第 '+(sentenceIndex+1)+' / '+g.sentences.length+' 句';$('listenPrevSentence').disabled=!available.some(i=>i<sentenceIndex);$('listenNextSentence').disabled=!available.some(i=>i>sentenceIndex);document.querySelectorAll('.listen-sentence').forEach((el,i)=>el.classList.toggle('is-current',i===sentenceIndex));}
 function focusLayout(){
  const player=document.querySelector('.listen-simple-player');if(!$('listenFocusControls')){
   document.querySelector('.listen-simple-heading').innerHTML='<div><p class="eyebrow">A MOMENT TO LISTEN</p><h2>慢慢听，听明白。</h2><p>一回只听一句。需要帮助时，再打开下面的提示。</p></div>';
   player.classList.add('listen-focus-player');const art=document.createElement('div');art.className='listen-sound-art';art.setAttribute('aria-hidden','true');art.innerHTML='<span></span><span></span><span></span><span></span><span></span><span></span><span></span>';player.querySelector('header').after(art);
   const controls=document.createElement('div');controls.id='listenFocusControls';controls.innerHTML='<p id="listenSentencePosition"></p><div class="listen-sentence-nav"><button type="button" id="listenPrevSentence" class="btn neutral">← 上一句</button><button type="button" id="listenNextSentence" class="btn neutral">下一句 →</button></div>';player.querySelector('.listen-main-actions').after(controls);
   const tabs=document.createElement('div');tabs.className='listen-focus-help';tabs.innerHTML='<button type="button" id="listenShowHints" aria-expanded="false">给点提示 <span>关键词 · 连读</span></button><button type="button" id="listenShowTranscript" aria-expanded="false">看原文 <span>英文 · 翻译 · 收生词</span></button>';$('listenGroupContent').before(tabs);
   const tools=document.createElement('details');tools.id='listenTools';tools.className='listen-focus-tools';tools.innerHTML='<summary>练习工具与设置 <span>调速、循环、生词与笔记</span></summary><div id="listenToolBody"></div>';$('listenGroupContent').after(tools);
   const prefs=document.createElement('div');prefs.className='listen-focus-prefs';prefs.append($('listenRepeat'),$('listenRate').closest('label'),$('listenBack'),$('listenMark'));$('listenToolBody').append(prefs,$('listenMore'),document.querySelector('.listen-material-info'));
   const whole=document.createElement('button');whole.className='btn neutral';whole.id='listenWholeGroup';whole.type='button';whole.textContent='连着听完整段';whole.onclick=()=>playClip({...take(),label:'整段'});prefs.append(whole);
   $('listenPrevSentence').onclick=()=>stepSentence(-1);$('listenNextSentence').onclick=()=>stepSentence(1);
   for(const [button,id]of [['listenShowHints','listenHints'],['listenShowTranscript','listenTranscript']])$(button).onclick=()=>{const show=!$(id).open;for(const other of ['listenHints','listenTranscript'])$(other).open=other===id&&show;syncPanels();};
  }
  for(const id of ['listenNotebook','listenWords']){const node=$('listenGroupContent').querySelector('#'+id);if(node){$('listenToolBody').querySelector('#'+id)?.remove();$('listenToolBody').append(node);}}
  for(const id of ['listenHints','listenTranscript'])$(id).ontoggle=syncPanels;
  const caveat=document.querySelector('#listenGroupContent>.listen-source-caveat');$('listenToolBody').querySelector('.listen-source-caveat')?.remove();if(caveat)$('listenToolBody').append(caveat);
  syncPanels();syncSentence();window.ShadowPractice?.mount({context:()=>({group:group(),take:take(),index:sentenceIndex}),audio:()=>audio,invalidate:()=>{playToken++;},play:value=>{loop=false;return playClip(value,true);},select:index=>{sentenceIndex=index;syncSentence();},reset:()=>{resetClip();sync();},rate:value=>{rate=value;audio.playbackRate=value;$('listenRate').value=String(value);}});window.ListeningSpeed?.mount();window.ListeningRoute?.mount({context:()=>({group:group(),take:take()}),play:value=>playClip(value)});
 }
 function syncPanels(){window.EnglishStudyUI?.mountBack('listening');for(const [button,id]of [['listenShowHints','listenHints'],['listenShowTranscript','listenTranscript']]){if(!$(button)||!$(id))continue;$(button).setAttribute('aria-expanded',String($(id).open));$(id).classList.toggle('listen-panel-open',$(id).open);}}
 function stepSentence(direction){window.ShadowPractice?.cancel();const g=group(),t=take();let index=sentenceIndex+direction;while(index>=0&&index<g.sentences.length){if(t.cues.some(c=>c.sentenceId===g.sentences[index].id)){sentenceIndex=index;if(!window.ShadowPractice?.replay())playClip(sentenceClip());syncSentence();return;}index+=direction;}}
 window.ListeningUI={focusSentence(id,sentence){const found=D.groups.find(g=>g.id===id);if(!found)return false;openDetailed=true;groupId=id;sentenceIndex=Math.max(0,found.sentences.findIndex(s=>s.id===sentence));takeIndex=Math.max(0,found.takes.findIndex(t=>t.cues.some(c=>c.sentenceId===sentence)));clip=sentenceClip();track=clip.track;position=clip.start;started=false;segmentEnd=null;loop=false;a=b=null;return true;},init(value){api=value;},render,pause,flush};
})();
