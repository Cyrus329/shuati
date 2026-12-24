'use strict';
(async () => {
  window.JournalReleaseStatus.register('app','v4.0-workspace-20261108');
  window.JournalReleaseStatus.configure({requiredModules:['app','feature-loader','question-quality','storage','math-import','mastery','math-bank']});
  const STORAGE_KEY = 'cqzsb-personal-journal-v1';
  const base = Array.isArray(window.INITIAL_QUESTIONS) ? window.INITIAL_QUESTIONS : [];
  const foundationKey = value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}]/gu,'');
  const foundationShape = q=>JSON.stringify([foundationKey(q.stem),Object.values(q.options||{}).map(foundationKey).sort()]);
  const foundationEnglish=new Map();
  for(const q of base)if(q.subject==='英语'&&q.stem)foundationEnglish.set(foundationShape(q),q);
  for(const imported of window.EnglishFoundation27Bank||[]){
    const key=foundationShape(imported);
    const prior=foundationEnglish.get(key);
    if(!prior){base.push(imported);foundationEnglish.set(key,imported);continue;}
    const answer=foundationKey(prior.options?.[prior.verifiedAnswer||prior.sourceAnswer]);
    if(answer&&answer!==foundationKey(imported.options?.[imported.verifiedAnswer]))continue;
    prior.foundationSource=imported.foundationSource;
    prior.source=[prior.source,imported.source].filter(Boolean).join(' / ');
    if(!prior.analysis&&answer)prior.analysis=imported.analysis;
  }
  const defaults = () => ({format:'cqzsb-personal-journal-state-v1', custom:[], attempts:{}, edits:{}});
  let storageOkay=true;
  const persistence=window.JournalStorage.create({key:STORAGE_KEY,onStatus:info=>{
    window.dispatchEvent(new CustomEvent('journal-storage-status',{detail:info}));
    const box=document.getElementById('storageStatus'),text=document.getElementById('storageMessage');
    if(!box||!text)return;
    const warn=info.dirty&&!info.pending||!!info.message&&!info.pending;
    box.classList.toggle('storage-warning',warn);
    text.textContent=info.message|| (info.pending?'正在保存学习记录…':info.lastSavedAt?'学习记录已保存'+(info.mode==='indexedDB'?' · 浏览器数据库':' · 兼容存储'):info.mode==='indexedDB'?'学习记录存储已就绪':'兼容存储已就绪；保存时会检查写入结果');
  }});
  await window.JournalAccount?.ready;
  let state={...defaults(),...await persistence.load()};
  
  window.WordLink?.ready?.catch(error=>console.warn("单词程序后台加载失败",error));
  if(window.JournalAccount?.isSignedIn()){setTimeout(async()=>{try{const bundle={__bundle:{journal:state,gong8:await window.Gong8ClozeSync?.snapshot?.()||{},wordlink:window.WordLink?.snapshot?.()||{}}};const cloud=await window.JournalAccount.sync(bundle);state=cloud.__bundle?.journal||cloud;await window.Gong8ClozeSync?.restore?.(cloud.__bundle?.gong8||{});window.WordLink?.restorePersonal?.(cloud.__bundle?.wordlink||{});await persistence.save(state);}catch(error){console.warn("云端同步未完成",error);}},1200);}
  {const before=await new Promise((resolve,reject)=>{
  const r=indexedDB.open('gong8-cloze-shared',1);r.onupgradeneeded=()=>r.result.createObjectStore('blanks');
  r.onerror=()=>reject(r.error);r.onsuccess=()=>{let out={},db=r.result,t=db.transaction('blanks'),c=t.objectStore('blanks').openCursor();c.onsuccess=()=>{if(c.result){out[c.result.key]=c.result.value;c.result.continue()}};t.oncomplete=()=>{db.close();resolve({blanks:out,local:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('gong8-')).map(k=>[k,localStorage[k]]))})};t.onabort=()=>reject(t.error)}});await new Promise((resolve,reject)=>{
   const req=indexedDB.open('journal-before-four-1215',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('backup');
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('backup','readwrite'),store=tx.objectStore('backup'),check=store.count('before');
    check.onsuccess=()=>{if(!check.result)store.add({state,shared:before,at:Date.now()},'before')};
    tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error);
   };
  });}
  function refreshChapterQuestions(){
    if(Array.isArray(state.custom))state.custom=state.custom.map(q=>
      q && !state.attempts?.[q.id]?.length ? window.ChapterPractice.refreshUnanswered(q) : q);
  }
  refreshChapterQuestions();
  let resetInProgress=false;
  const initialCleanStart=window.PersonalHistory.shouldDefault(state,persistence.getStatus().hasStoredRecord);
  if(initialCleanStart)state=window.PersonalHistory.reset(state);
  window.PersonalHistory.setCleanStart(state.ui?.cleanStart===true);
  state.ui={hideCorrectFamilies:true,hideCorrectQuestions:true,...(state.ui||{})};
  state.library=window.PersonalCore.normalizeLibrary(state.library);
  const storedAppearance=window.PersonalCore.appearance(state.ui.appearance),localAppearance=window.JournalAppearance.get();
  state.ui.appearance=storedAppearance.updatedAt>localAppearance.updatedAt?storedAppearance:localAppearance;
  window.JournalAppearance.restore(state.ui.appearance);
  let view=new URLSearchParams(location.search).get('view')==='review'?'review':'dashboard';
  let chosenId='';
  let selectedOption='';
  let showAnswer=false;
  let showImage=false;
  let autoSaving=false,autoSavedChoice='',completedCategory='',gradedPin='',knowledgeSelection='';
  const noteDrafts = {};
  const personalDrafts = {};
  const $ = id => document.getElementById(id);
  const escape = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const mathText=(q,v)=>window.MathNotation?window.MathNotation.html(q.subject,v):escape(v);
  const dateStr = iso => {try{return new Date(iso).toLocaleString('zh-CN',{hour12:false,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit'});}catch{return String(iso)}};
  const nowISO = () => new Date().toISOString();
  const removedIds = new Set(window.REMOVED_QUESTION_IDS||[]);
  const sourceFixes=window.QuestionBankSourceFixes;
  const restoredSources={...sourceFixes.restoredMathAttempts,...sourceFixes.restoredComputerAttempts,...window.PrepConjImport?.restoredAttempts};
  const originalSources=new Map([...base,...sourceFixes.additions].map(q=>[q.id,q]));
  const applyBankSource=q=>{
    const patch=sourceFixes.patches[q.id],key=q.canonicalId||q.id;
    return {...q,...patch,...(patch?.verifiedAnswer?{contentRestored:true}:{}),canonicalId:sourceFixes.canonical[key]||key};
  };
  const raw = () => [...base,...sourceFixes.additions,...(window.PrepConjImport?.additions||[]),...(Array.isArray(state.custom)?state.custom:[])].filter(q=>(!q.dailyNew||q.coverageOriginal)&&!removedIds.has(q.id)&&!removedIds.has(q.canonicalId)).map(q=>q.dailyNew&&q.coverageOriginal?{...q,dailyNew:false}:q).map(q=>applyBankSource(window.IndividualAudit.applyReview(window.MathChapter1Nov4.apply(window.QuestionContentFixes.apply(window.PersonalHistory.question(window.IndividualAudit.applySource(q)))))));
  // 一个数学题一个档案，各来源和重做痕迹留在 occurrences。
  function excludedMathSource(q){
    if(q.subject!=='高等数学')return false;
    if(/^MATH-EXAM-/.test(q.id)||q.topic==='数学套卷'||q.point==='套卷错题')return true;
    const source=[q.source,q.batch,q.sourceChapter,q.practiceSetTitle].join(' ');
    return /各[省地](?:市)?(?:历年)?真题/.test(source)||window.BookDirectory.sourceGroups(q).includes('各地真题');
  }
  const attemptEventsCache=new Map(),directoryQuestionsCache=new Map();
  let renderQuestionsCache=null,renderQuestionsDepth=0,practiceQuestionsCache=null,dailyQuestionsCache=null,learningBookQuestionsCache=null;
  const englishReviewedDuplicateGroups = {
  "CQZSB-ENG-20261016-127": [
    "CQZSB-ENG-20261016-127",
    "ENGLISH-EXAM-vocab-380-test-15-1"
  ],
  "CQZSB-ENG-20261016-129": [
    "CQZSB-ENG-20261016-129",
    "ENGLISH-EXAM-vocab-380-test-14-20"
  ],
  "CQZSB-ENG-20261016-131": [
    "CQZSB-ENG-20261016-131",
    "ENG-WU-MUST-3-15",
    "ENGLISH-EXAM-vocab-380-test-17-10"
  ],
  "CQZSB-ENG-20261016-140": [
    "CQZSB-ENG-20261016-140",
    "ENG-WU-BOOK-900-08-042",
    "ENGLISH-EXAM-vocab-380-test-6-8"
  ],
  "CQZSB-ENG-20261017-027": [
    "CQZSB-ENG-20261017-027",
    "ENG-WU-BOOK-900-08-041",
    "ENGLISH-EXAM-vocab-380-test-14-17"
  ],
  "CQZSB-ENG-20261017-034": [
    "CQZSB-ENG-20261017-034",
    "ENG-WU-BOOK-900-23-082",
    "ENGLISH-EXAM-vocab-380-test-7-14"
  ],
  "CQZSB-ENG-20261017-051": [
    "CQZSB-ENG-20261017-051",
    "ENG-WU-BOOK-1000-29-019"
  ],
  "CQZSB-ENG-20261017-052": [
    "CQZSB-ENG-20261017-052",
    "ENG-WU-BOOK-1000-29-023"
  ],
  "ENGLISH-EXAM-vocab-380-test-1-4": [
    "ENGLISH-EXAM-vocab-380-test-1-4",
    "ENGLISH-EXAM-vocab-380-test-6-11"
  ],
  "ENG-WU-BOOK-900-23-089": [
    "ENG-WU-BOOK-900-23-089",
    "ENGLISH-EXAM-vocab-380-test-1-5"
  ],
  "ENG-WU-BOOK-900-09-060": [
    "ENG-WU-BOOK-900-09-060",
    "ENGLISH-EXAM-vocab-380-test-1-6"
  ],
  "ENG-WU-BOOK-900-06-062": [
    "ENG-WU-BOOK-900-06-062",
    "ENGLISH-EXAM-vocab-380-test-1-7"
  ],
  "ENG-WU-BOOK-900-05-042": [
    "ENG-WU-BOOK-900-05-042",
    "ENGLISH-EXAM-vocab-380-test-1-20"
  ],
  "ENG-WU-BOOK-900-23-086": [
    "ENG-WU-BOOK-900-23-086",
    "ENGLISH-EXAM-vocab-380-test-2-5"
  ],
  "ENGLISH-EXAM-vocab-380-test-2-7": [
    "ENGLISH-EXAM-vocab-380-test-2-7",
    "ENGLISH-EXAM-vocab-380-test-6-15"
  ],
  "ENG-WU-BOOK-900-23-088": [
    "ENG-WU-BOOK-900-23-088",
    "ENGLISH-EXAM-vocab-380-test-2-15"
  ],
  "ENG-WU-BOOK-900-05-043": [
    "ENG-WU-BOOK-900-05-043",
    "ENGLISH-EXAM-vocab-380-test-3-20"
  ],
  "ENG-WU-BOOK-900-08-009": [
    "ENG-WU-BOOK-900-08-009",
    "ENGLISH-EXAM-vocab-380-test-4-2"
  ],
  "ENG-WU-BOOK-900-23-046": [
    "ENG-WU-BOOK-900-23-046",
    "ENGLISH-EXAM-vocab-380-test-4-10"
  ],
  "ENGLISH-EXAM-vocab-380-test-10-1": [
    "ENGLISH-EXAM-vocab-380-test-10-1",
    "ENGLISH-EXAM-vocab-380-test-4-18"
  ],
  "ENG-WU-MUST-3-03": [
    "ENG-WU-MUST-3-03",
    "ENGLISH-EXAM-vocab-380-test-5-2"
  ],
  "ENG-WU-MUST-3-02": [
    "ENG-WU-MUST-3-02",
    "ENGLISH-EXAM-vocab-380-test-5-7"
  ],
  "ENG-WU-BOOK-900-08-048": [
    "ENG-WU-BOOK-900-08-048",
    "ENGLISH-EXAM-vocab-380-test-6-14"
  ],
  "ENG-WU-BOOK-900-23-061": [
    "ENG-WU-BOOK-900-23-061",
    "ENGLISH-EXAM-vocab-380-test-8-3"
  ],
  "ENG-WU-BOOK-900-09-064": [
    "ENG-WU-BOOK-900-09-064",
    "ENGLISH-EXAM-vocab-380-test-8-14"
  ],
  "ENG-WU-MUST-3-07": [
    "ENG-WU-MUST-3-07",
    "ENGLISH-EXAM-vocab-380-test-8-20"
  ],
  "ENG-WU-BOOK-900-23-100": [
    "ENG-WU-BOOK-900-23-100",
    "ENGLISH-EXAM-vocab-380-test-9-10"
  ],
  "ENG-WU-BOOK-900-23-099": [
    "ENG-WU-BOOK-900-23-099",
    "ENGLISH-EXAM-vocab-380-test-9-18"
  ],
  "ENG-WU-BOOK-900-07-017": [
    "ENG-WU-BOOK-900-07-017",
    "ENGLISH-EXAM-vocab-380-test-10-14"
  ],
  "ENG-WU-BOOK-900-09-005": [
    "ENG-WU-BOOK-900-09-005",
    "ENGLISH-EXAM-vocab-380-test-10-16"
  ],
  "ENG-WU-BOOK-900-09-011": [
    "ENG-WU-BOOK-900-09-011",
    "ENGLISH-EXAM-vocab-380-test-10-17"
  ],
  "ENG-WU-BOOK-900-23-004": [
    "ENG-WU-BOOK-900-23-004",
    "ENGLISH-EXAM-vocab-380-test-10-18"
  ],
  "ENG-WU-BOOK-900-08-007": [
    "ENG-WU-BOOK-900-08-007",
    "ENGLISH-EXAM-vocab-380-test-10-20"
  ],
  "ENG-WU-BOOK-900-09-007": [
    "ENG-WU-BOOK-900-09-007",
    "ENGLISH-EXAM-vocab-380-test-11-2"
  ],
  "ENG-WU-BOOK-900-09-008": [
    "ENG-WU-BOOK-900-09-008",
    "ENGLISH-EXAM-vocab-380-test-11-3"
  ],
  "ENG-WU-BOOK-900-07-018": [
    "ENG-WU-BOOK-900-07-018",
    "ENGLISH-EXAM-vocab-380-test-11-6"
  ],
  "ENG-WU-BOOK-900-09-010": [
    "ENG-WU-BOOK-900-09-010",
    "ENGLISH-EXAM-vocab-380-test-11-10"
  ],
  "ENG-WU-BOOK-900-08-053": [
    "ENG-WU-BOOK-900-08-053",
    "ENGLISH-EXAM-vocab-380-test-11-16"
  ],
  "ENG-WU-BOOK-900-05-041": [
    "ENG-WU-BOOK-900-05-041",
    "ENGLISH-EXAM-vocab-380-test-14-1"
  ],
  "ENG-WU-BOOK-900-05-040": [
    "ENG-WU-BOOK-900-05-040",
    "ENGLISH-EXAM-vocab-380-test-14-6"
  ],
  "ENG-WU-MUST-3-09": [
    "ENG-WU-MUST-3-09",
    "ENGLISH-EXAM-vocab-380-test-14-13"
  ],
  "ENG-WU-BOOK-900-09-061": [
    "ENG-WU-BOOK-900-09-061",
    "ENGLISH-EXAM-vocab-380-test-14-15"
  ],
  "ENG-WU-BOOK-900-23-080": [
    "ENG-WU-BOOK-900-23-080",
    "ENGLISH-EXAM-vocab-380-test-14-18"
  ],
  "ENG-WU-BOOK-900-08-043": [
    "ENG-WU-BOOK-900-08-043",
    "ENGLISH-EXAM-vocab-380-test-15-4"
  ],
  "ENG-WU-BOOK-900-23-075": [
    "ENG-WU-BOOK-900-23-075",
    "ENGLISH-EXAM-vocab-380-test-15-6"
  ],
  "ENG-WU-BOOK-900-08-044": [
    "ENG-WU-BOOK-900-08-044",
    "ENGLISH-EXAM-vocab-380-test-15-9"
  ],
  "ENG-WU-BOOK-900-23-076": [
    "ENG-WU-BOOK-900-23-076",
    "ENGLISH-EXAM-vocab-380-test-15-12"
  ],
  "ENG-WU-BOOK-900-08-046": [
    "ENG-WU-BOOK-900-08-046",
    "ENGLISH-EXAM-vocab-380-test-15-20"
  ],
  "CQZSB-ADJ-AUDIT-20261110-116": [
    "CQZSB-ADJ-AUDIT-20261110-116",
    "ENGLISH-EXAM-vocab-380-test-16-10"
  ],
  "ENG-WU-BOOK-900-23-078": [
    "ENG-WU-BOOK-900-23-078",
    "ENGLISH-EXAM-vocab-380-test-16-15"
  ],
  "CQZSB-ADJ-AUDIT-20261110-142": [
    "CQZSB-ADJ-AUDIT-20261110-142",
    "ENGLISH-EXAM-vocab-380-test-16-16"
  ],
  "ENG-WU-BOOK-900-23-095": [
    "ENG-WU-BOOK-900-23-095",
    "ENGLISH-EXAM-vocab-380-test-16-20"
  ],
  "ENG-WU-BOOK-900-23-079": [
    "ENG-WU-BOOK-900-23-079",
    "ENGLISH-EXAM-vocab-380-test-17-1"
  ],
  "ENG-WU-MUST-3-08": [
    "ENG-WU-MUST-3-08",
    "ENGLISH-EXAM-vocab-380-test-17-6"
  ],
  "ENG-WU-MUST-3-10": [
    "ENG-WU-MUST-3-10",
    "ENGLISH-EXAM-vocab-380-test-17-7"
  ],
  "ENG-WU-MUST-3-13": [
    "ENG-WU-MUST-3-13",
    "ENGLISH-EXAM-vocab-380-test-17-8"
  ],
  "ENG-WU-MUST-3-14": [
    "ENG-WU-MUST-3-14",
    "ENGLISH-EXAM-vocab-380-test-17-9"
  ],
  "ENG-WU-MUST-3-01": [
    "ENG-WU-MUST-3-01",
    "ENGLISH-EXAM-vocab-380-test-17-11"
  ],
  "ENG-WU-BOOK-900-09-003": [
    "ENG-WU-BOOK-900-09-003",
    "ENGLISH-EXAM-vocab-380-test-18-11"
  ],
  "ENG-WU-BOOK-1000-17-051": [
    "ENG-WU-BOOK-1000-17-051",
    "ENGLISH-EXAM-vocab-380-test-18-12"
  ],
  "ENG-WU-BOOK-1000-17-015": [
    "ENG-WU-BOOK-1000-17-015",
    "ENGLISH-EXAM-vocab-380-test-18-15"
  ],
  "ENG-WU-BOOK-1000-01-003": [
    "ENG-WU-BOOK-1000-01-003",
    "ENG-WU-MUST-1-36"
  ],
  "DOCX-NOV15-097-01": [
    "DOCX-NOV15-097-01",
    "ENG-WU-BOOK-1000-01-017"
  ],
  "DOCX-NOV15-097-02": [
    "DOCX-NOV15-097-02",
    "ENG-WU-BOOK-1000-02-011"
  ],
  "CQZSB-ADJ-PAPER-20261110-real-05": [
    "CQZSB-ADJ-PAPER-20261110-real-05",
    "ENG-WU-BOOK-1000-04-016"
  ],
  "ENG-WU-BOOK-1000-04-018": [
    "ENG-WU-BOOK-1000-04-018",
    "ENG-WU-BOOK-900-09-013"
  ],
  "ENG-WU-BOOK-1000-05-001": [
    "ENG-WU-BOOK-1000-05-001",
    "ENG-WU-BOOK-900-02-001"
  ],
  "ENG-WU-BOOK-1000-05-013": [
    "ENG-WU-BOOK-1000-05-013",
    "ENG-WU-BOOK-900-04-001"
  ],
  "ENG-WU-BOOK-1000-06-001": [
    "ENG-WU-BOOK-1000-06-001",
    "ENG-WU-BOOK-900-02-002"
  ],
  "ENG-WU-BOOK-1000-06-009": [
    "ENG-WU-BOOK-1000-06-009",
    "ENG-WU-BOOK-900-18-003"
  ],
  "ENG-WU-BOOK-1000-06-013": [
    "ENG-WU-BOOK-1000-06-013",
    "ENG-WU-BOOK-900-08-015"
  ],
  "ENG-WU-BOOK-1000-06-016": [
    "ENG-WU-BOOK-1000-06-016",
    "ENG-WU-BOOK-900-12-003"
  ],
  "ENG-WU-BOOK-1000-07-001": [
    "ENG-WU-BOOK-1000-07-001",
    "ENG-WU-BOOK-900-02-003"
  ],
  "DOCX-NOV15-096-07": [
    "DOCX-NOV15-096-07",
    "ENG-WU-BOOK-1000-07-003"
  ],
  "ENG-WU-BOOK-1000-07-004": [
    "ENG-WU-BOOK-1000-07-004",
    "ENG-WU-BOOK-900-07-010"
  ],
  "ENG-WU-BOOK-1000-07-005": [
    "ENG-WU-BOOK-1000-07-005",
    "ENG-WU-BOOK-900-18-006"
  ],
  "ENG-WU-BOOK-1000-07-022": [
    "ENG-WU-BOOK-1000-07-022",
    "ENG-WU-BOOK-900-15-004"
  ],
  "ENG-WU-BOOK-1000-07-023": [
    "ENG-WU-BOOK-1000-07-023",
    "ENG-WU-BOOK-900-16-003"
  ],
  "ENG-WU-BOOK-1000-09-005": [
    "ENG-WU-BOOK-1000-09-005",
    "ENG-WU-BOOK-900-19-004"
  ],
  "ENG-WU-BOOK-1000-10-008": [
    "ENG-WU-BOOK-1000-10-008",
    "ENG-WU-BOOK-900-12-008"
  ],
  "ENG-WU-BOOK-1000-11-008": [
    "ENG-WU-BOOK-1000-11-008",
    "ENG-WU-BOOK-900-18-009"
  ],
  "ENG-WU-BOOK-1000-11-012": [
    "ENG-WU-BOOK-1000-11-012",
    "ENG-WU-BOOK-900-11-005"
  ],
  "ENG-WU-BOOK-1000-12-008": [
    "ENG-WU-BOOK-1000-12-008",
    "ENG-WU-BOOK-900-07-006"
  ],
  "ENG-WU-BOOK-1000-12-011": [
    "ENG-WU-BOOK-1000-12-011",
    "ENG-WU-BOOK-900-18-010"
  ],
  "ENG-WU-BOOK-1000-13-014": [
    "ENG-WU-BOOK-1000-13-014",
    "ENG-WU-BOOK-900-07-011"
  ],
  "ENG-WU-BOOK-1000-13-041": [
    "ENG-WU-BOOK-1000-13-041",
    "ENG-WU-BOOK-900-14-006"
  ],
  "ENG-WU-BOOK-1000-13-054": [
    "ENG-WU-BOOK-1000-13-054",
    "ENG-WU-BOOK-900-20-003"
  ],
  "ENG-WU-BOOK-1000-14-042": [
    "ENG-WU-BOOK-1000-14-042",
    "ENG-WU-BOOK-900-18-014"
  ],
  "ENG-WU-BOOK-1000-14-049": [
    "ENG-WU-BOOK-1000-14-049",
    "ENG-WU-BOOK-900-15-030"
  ],
  "ENG-WU-BOOK-1000-15-003": [
    "ENG-WU-BOOK-1000-15-003",
    "ENG-WU-BOOK-900-02-004"
  ],
  "ENG-WU-BOOK-1000-15-007": [
    "ENG-WU-BOOK-1000-15-007",
    "ENG-WU-BOOK-900-15-032"
  ],
  "ENG-WU-BOOK-1000-15-011": [
    "ENG-WU-BOOK-1000-15-011",
    "ENG-WU-BOOK-900-23-022"
  ],
  "ENG-WU-BOOK-1000-15-026": [
    "ENG-WU-BOOK-1000-15-026",
    "ENG-WU-BOOK-900-18-016"
  ],
  "ENG-WU-BOOK-1000-15-035": [
    "ENG-WU-BOOK-1000-15-035",
    "ENG-WU-BOOK-900-13-019"
  ],
  "ENG-WU-BOOK-1000-15-054": [
    "ENG-WU-BOOK-1000-15-054",
    "ENG-WU-BOOK-900-07-012"
  ],
  "ENG-WU-BOOK-1000-16-003": [
    "ENG-WU-BOOK-1000-16-003",
    "ENG-WU-BOOK-900-11-008"
  ],
  "ENG-WU-BOOK-1000-16-029": [
    "ENG-WU-BOOK-1000-16-029",
    "ENG-WU-BOOK-900-15-045"
  ],
  "ENG-WU-BOOK-1000-16-032": [
    "ENG-WU-BOOK-1000-16-032",
    "ENG-WU-BOOK-900-09-046"
  ],
  "ENG-WU-BOOK-1000-16-036": [
    "ENG-WU-BOOK-1000-16-036",
    "ENG-WU-BOOK-900-13-022"
  ],
  "CQZSB-ADJ-AUDIT-20261110-260": [
    "CQZSB-ADJ-AUDIT-20261110-260",
    "ENG-WU-BOOK-1000-16-060"
  ],
  "ENG-WU-BOOK-1000-17-001": [
    "ENG-WU-BOOK-1000-17-001",
    "ENG-WU-BOOK-900-11-009"
  ],
  "ENG-WU-BOOK-1000-17-017": [
    "ENG-WU-BOOK-1000-17-017",
    "ENG-WU-BOOK-900-02-005"
  ],
  "ENG-WU-BOOK-1000-17-020": [
    "ENG-WU-BOOK-1000-17-020",
    "ENG-WU-BOOK-900-01-010"
  ],
  "ENG-WU-BOOK-1000-17-047": [
    "ENG-WU-BOOK-1000-17-047",
    "ENG-WU-BOOK-900-18-022"
  ],
  "ENG-WU-BOOK-1000-18-008": [
    "ENG-WU-BOOK-1000-18-008",
    "ENG-WU-BOOK-900-18-025"
  ],
  "ENG-WU-BOOK-1000-19-014": [
    "ENG-WU-BOOK-1000-19-014",
    "ENG-WU-BOOK-900-04-017"
  ],
  "ENG-WU-BOOK-1000-20-001": [
    "ENG-WU-BOOK-1000-20-001",
    "ENG-WU-BOOK-900-02-009"
  ],
  "ENG-WU-BOOK-1000-20-004": [
    "ENG-WU-BOOK-1000-20-004",
    "ENG-WU-BOOK-900-01-014"
  ],
  "ENG-WU-BOOK-1000-20-016": [
    "ENG-WU-BOOK-1000-20-016",
    "ENG-WU-BOOK-900-11-014"
  ],
  "ENG-WU-BOOK-1000-20-020": [
    "ENG-WU-BOOK-1000-20-020",
    "ENG-WU-BOOK-900-13-028"
  ],
  "ENG-WU-BOOK-1000-21-001": [
    "ENG-WU-BOOK-1000-21-001",
    "ENG-WU-BOOK-900-02-010"
  ],
  "ENG-WU-BOOK-1000-21-002": [
    "ENG-WU-BOOK-1000-21-002",
    "ENG-WU-BOOK-900-01-017"
  ],
  "ENG-WU-BOOK-1000-21-023": [
    "ENG-WU-BOOK-1000-21-023",
    "ENG-WU-BOOK-900-22-014"
  ],
  "ENG-WU-BOOK-1000-21-026": [
    "ENG-WU-BOOK-1000-21-026",
    "ENG-WU-BOOK-900-06-013"
  ],
  "ENG-WU-BOOK-1000-22-002": [
    "ENG-WU-BOOK-1000-22-002",
    "ENG-WU-BOOK-900-02-011"
  ],
  "ENG-WU-BOOK-1000-22-003": [
    "ENG-WU-BOOK-1000-22-003",
    "ENG-WU-BOOK-900-01-022"
  ],
  "ENG-WU-BOOK-1000-22-026": [
    "ENG-WU-BOOK-1000-22-026",
    "ENG-WU-BOOK-900-12-048"
  ],
  "CQZSB-ENG-PAPER-20261028-04": [
    "CQZSB-ENG-PAPER-20261028-04",
    "ENG-WU-BOOK-1000-23-003"
  ],
  "ENG-WU-BOOK-1000-23-004": [
    "ENG-WU-BOOK-1000-23-004",
    "ENG-WU-BOOK-900-10-006"
  ],
  "ENG-WU-BOOK-1000-24-001": [
    "ENG-WU-BOOK-1000-24-001",
    "ENG-WU-BOOK-900-02-013"
  ],
  "ENG-WU-BOOK-1000-24-011": [
    "ENG-WU-BOOK-1000-24-011",
    "ENG-WU-BOOK-900-07-015"
  ],
  "ENG-WU-BOOK-1000-25-001": [
    "ENG-WU-BOOK-1000-25-001",
    "ENG-WU-BOOK-900-02-014"
  ],
  "DOCX-NOV15-094-05": [
    "DOCX-NOV15-094-05",
    "ENG-WU-BOOK-1000-25-008"
  ],
  "ENG-WU-BOOK-1000-25-016": [
    "ENG-WU-BOOK-1000-25-016",
    "ENG-WU-BOOK-900-06-055"
  ],
  "ENG-WU-BOOK-1000-27-002": [
    "ENG-WU-BOOK-1000-27-002",
    "ENG-WU-BOOK-900-02-016"
  ],
  "ENG-WU-BOOK-1000-27-019": [
    "ENG-WU-BOOK-1000-27-019",
    "ENG-WU-BOOK-900-06-020"
  ],
  "ENG-WU-BOOK-1000-28-006": [
    "ENG-WU-BOOK-1000-28-006",
    "ENG-WU-BOOK-900-02-017"
  ],
  "ENG-WU-BOOK-1000-28-011": [
    "ENG-WU-BOOK-1000-28-011",
    "ENG-WU-BOOK-900-11-011"
  ],
  "ENG-WU-BOOK-1000-29-001": [
    "ENG-WU-BOOK-1000-29-001",
    "ENG-WU-BOOK-900-21-009"
  ],
  "ENG-WU-BOOK-1000-29-012": [
    "ENG-WU-BOOK-1000-29-012",
    "ENG-WU-BOOK-900-06-021"
  ],
  "ENG-WU-BOOK-1000-29-013": [
    "ENG-WU-BOOK-1000-29-013",
    "ENG-WU-BOOK-900-10-009"
  ],
  "ENG-WU-BOOK-1000-35-005": [
    "ENG-WU-BOOK-1000-35-005",
    "ENG-WU-BOOK-900-19-021"
  ],
  "ENG-WU-BOOK-1000-35-017": [
    "ENG-WU-BOOK-1000-35-017",
    "ENG-WU-BOOK-900-02-018"
  ],
  "ENG-WU-BOOK-1000-35-026": [
    "ENG-WU-BOOK-1000-35-026",
    "ENG-WU-BOOK-900-01-031"
  ],
  "ENG-WU-BOOK-1000-36-006": [
    "ENG-WU-BOOK-1000-36-006",
    "ENG-WU-BOOK-900-02-019"
  ],
  "ENG-WU-BOOK-1000-36-015": [
    "ENG-WU-BOOK-1000-36-015",
    "ENG-WU-BOOK-900-04-008"
  ],
  "CQZSB-ENG-20261028-c5606fb84916e2": [
    "CQZSB-ENG-20261028-c5606fb84916e2",
    "ENG-WU-BOOK-1000-37-002",
    "SPARK-EN-ARTICLE-NUMERAL-013"
  ],
  "ENG-WU-BOOK-1000-37-009": [
    "ENG-WU-BOOK-1000-37-009",
    "ENG-WU-BOOK-900-20-011"
  ],
  "ENG-WU-BOOK-1000-37-011": [
    "ENG-WU-BOOK-1000-37-011",
    "ENG-WU-BOOK-900-19-022"
  ],
  "ENG-WU-BOOK-1000-37-013": [
    "ENG-WU-BOOK-1000-37-013",
    "ENG-WU-BOOK-900-02-020"
  ],
  "CQZSB-ENG-20261028-2b19ad890a22fd": [
    "CQZSB-ENG-20261028-2b19ad890a22fd",
    "ENG-WU-BOOK-900-05-001"
  ],
  "CQZSB-ADJ-AUDIT-20261110-156": [
    "CQZSB-ADJ-AUDIT-20261110-156",
    "ENG-WU-BOOK-900-05-009"
  ],
  "CQZSB-ENG-MAY-BASE-REVIEW-11-06-05": [
    "CQZSB-ENG-MAY-BASE-REVIEW-11-06-05",
    "ENG-WU-BOOK-900-06-060"
  ],
  "CQZSB-ENG-20261028-13e886edec1077": [
    "CQZSB-ENG-20261028-13e886edec1077",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-10-05"
  ],
  "CQZSB-ENG-20261028-6047157724e5b4": [
    "CQZSB-ENG-20261028-6047157724e5b4",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-11-01"
  ],
  "CQZSB-ENG-20261028-c559132982a4ab": [
    "CQZSB-ENG-20261028-c559132982a4ab",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-11-03"
  ],
  "CQZSB-ENG-20261028-fefcd2fbebd708": [
    "CQZSB-ENG-20261028-fefcd2fbebd708",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-11-04"
  ],
  "CQZSB-ENG-20261028-0846981cdf5697": [
    "CQZSB-ENG-20261028-0846981cdf5697",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-11-05"
  ],
  "CQZSB-ENG-20261028-c16e11eae72f7f": [
    "CQZSB-ENG-20261028-c16e11eae72f7f",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-11-06"
  ],
  "CQZSB-ENG-20261028-3d4c252b0907d6": [
    "CQZSB-ENG-20261028-3d4c252b0907d6",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-12-01"
  ],
  "CQZSB-ENG-20261028-ccd6ad7c4984ec": [
    "CQZSB-ENG-20261028-ccd6ad7c4984ec",
    "CQZSB-ENG-MAY-BASE-REVIEW-12-12-02"
  ],
  "CQZSB-ENG-20261028-211b23f047df5a": [
    "CQZSB-ENG-20261028-211b23f047df5a",
    "ENG-FOUNDATION27-08-2-10"
  ],
  "CQZSB-ENG-20261028-576f963e147151": [
    "CQZSB-ENG-20261028-576f963e147151",
    "ENG-FOUNDATION27-08-2-11"
  ],
  "CQZSB-ENG-20261028-995be2493fcf10": [
    "CQZSB-ENG-20261028-995be2493fcf10",
    "ENG-FOUNDATION27-08-2-12"
  ],
  "CQZSB-ENG-20261028-c0356d53e48132": [
    "CQZSB-ENG-20261028-c0356d53e48132",
    "ENG-FOUNDATION27-08-11-15"
  ],
  "CQZSB-ENG-20261028-74b5cca71f7c0d": [
    "CQZSB-ENG-20261028-74b5cca71f7c0d",
    "ENG-FOUNDATION27-08-11-18"
  ],
  "CQZSB-ENG-20261028-63581985b51a38": [
    "CQZSB-ENG-20261028-63581985b51a38",
    "CQZSB-ENG-MAY-BASE-REVIEW-11-04-04"
  ],
  "CQZSB-ENG-20261028-550291ac0a39bf": [
    "CQZSB-ENG-20261028-550291ac0a39bf",
    "SPARK-EN-ARTICLE-NUMERAL-001"
  ],
  "CQZSB-ENG-20261028-c01d7d9576227b": [
    "CQZSB-ENG-20261028-c01d7d9576227b",
    "SPARK-EN-ARTICLE-NUMERAL-002"
  ],
  "CQZSB-ENG-20261028-ddbc672944833d": [
    "CQZSB-ENG-20261028-ddbc672944833d",
    "SPARK-EN-ARTICLE-NUMERAL-003"
  ],
  "CQZSB-ENG-20261028-72bae6a77f824e": [
    "CQZSB-ENG-20261028-72bae6a77f824e",
    "SPARK-EN-ARTICLE-NUMERAL-004"
  ],
  "CQZSB-ENG-20261028-814c16c0b7cbcf": [
    "CQZSB-ENG-20261028-814c16c0b7cbcf",
    "SPARK-EN-ARTICLE-NUMERAL-005"
  ],
  "CQZSB-ENG-20261028-47cbe3e431bfbc": [
    "CQZSB-ENG-20261028-47cbe3e431bfbc",
    "SPARK-EN-ARTICLE-NUMERAL-006"
  ],
  "CQZSB-ENG-20261028-9e444dbc713649": [
    "CQZSB-ENG-20261028-9e444dbc713649",
    "SPARK-EN-ARTICLE-NUMERAL-007"
  ],
  "CQZSB-ENG-20261028-058b9dcb815158": [
    "CQZSB-ENG-20261028-058b9dcb815158",
    "SPARK-EN-ARTICLE-NUMERAL-008"
  ],
  "CQZSB-ENG-20261028-253543656d672c": [
    "CQZSB-ENG-20261028-253543656d672c",
    "SPARK-EN-ARTICLE-NUMERAL-009"
  ],
  "CQZSB-ENG-20261028-7ad0191f6a7453": [
    "CQZSB-ENG-20261028-7ad0191f6a7453",
    "SPARK-EN-ARTICLE-NUMERAL-010"
  ],
  "CQZSB-ENG-20261028-931f9cb3d8a365": [
    "CQZSB-ENG-20261028-931f9cb3d8a365",
    "SPARK-EN-ARTICLE-NUMERAL-011"
  ],
  "CQZSB-ENG-20261028-2d87b615435da7": [
    "CQZSB-ENG-20261028-2d87b615435da7",
    "SPARK-EN-ARTICLE-NUMERAL-016"
  ],
  "CQZSB-ENG-20261028-4ee3ac37a66e86": [
    "CQZSB-ENG-20261028-4ee3ac37a66e86",
    "SPARK-EN-ARTICLE-NUMERAL-017"
  ],
  "CQZSB-ENG-20261028-d403da434d1c3b": [
    "CQZSB-ENG-20261028-d403da434d1c3b",
    "SPARK-EN-ARTICLE-NUMERAL-018"
  ],
  "CQZSB-ENG-20261028-6c4a5e52e15dd3": [
    "CQZSB-ENG-20261028-6c4a5e52e15dd3",
    "SPARK-EN-ARTICLE-NUMERAL-019"
  ],
  "CQZSB-ENG-20261028-935bc8e9fc964a": [
    "CQZSB-ENG-20261028-935bc8e9fc964a",
    "SPARK-EN-ARTICLE-NUMERAL-020"
  ],
  "CQZSB-ENG-20261028-401df5d6ea043d": [
    "CQZSB-ENG-20261028-401df5d6ea043d",
    "SPARK-EN-ARTICLE-NUMERAL-021"
  ],
  "CQZSB-ENG-20261028-3c1f261d2fd01c": [
    "CQZSB-ENG-20261028-3c1f261d2fd01c",
    "SPARK-EN-ARTICLE-NUMERAL-022"
  ],
  "CQZSB-ENG-20261028-8605ce149005eb": [
    "CQZSB-ENG-20261028-8605ce149005eb",
    "SPARK-EN-ARTICLE-NUMERAL-023"
  ],
  "CQZSB-ENG-20261028-63b421f319bcbf": [
    "CQZSB-ENG-20261028-63b421f319bcbf",
    "SPARK-EN-ARTICLE-NUMERAL-024"
  ],
  "CQZSB-ENG-20261028-717a542caf9731": [
    "CQZSB-ENG-20261028-717a542caf9731",
    "SPARK-EN-ARTICLE-NUMERAL-025"
  ],
  "CQZSB-ENG-20261028-b8952096eda71a": [
    "CQZSB-ENG-20261028-b8952096eda71a",
    "SPARK-EN-ARTICLE-NUMERAL-027"
  ],
  "CQZSB-ENG-20261028-604630ce69cb14": [
    "CQZSB-ENG-20261028-604630ce69cb14",
    "SPARK-EN-ARTICLE-NUMERAL-028"
  ],
  "CQZSB-ENG-20261028-b92ba463bf36a9": [
    "CQZSB-ENG-20261028-b92ba463bf36a9",
    "SPARK-EN-ARTICLE-NUMERAL-029"
  ],
  "CQZSB-ENG-20261028-c1526f454340c0": [
    "CQZSB-ENG-20261028-c1526f454340c0",
    "SPARK-EN-ARTICLE-NUMERAL-030"
  ],
  "CQZSB-ENG-20261028-7203f279856b03": [
    "CQZSB-ENG-20261028-7203f279856b03",
    "SPARK-EN-ARTICLE-NUMERAL-031"
  ],
  "CQZSB-ENG-20261028-bff1c0180a3c81": [
    "CQZSB-ENG-20261028-bff1c0180a3c81",
    "SPARK-EN-ARTICLE-NUMERAL-032"
  ],
  "CQZSB-ENG-20261028-ae0a597894aea0": [
    "CQZSB-ENG-20261028-ae0a597894aea0",
    "SPARK-EN-ARTICLE-NUMERAL-033"
  ],
  "CQZSB-ENG-20261028-172147fa27473c": [
    "CQZSB-ENG-20261028-172147fa27473c",
    "SPARK-EN-ARTICLE-NUMERAL-034"
  ],
  "CQZSB-ENG-20261028-acadf24cf4c562": [
    "CQZSB-ENG-20261028-acadf24cf4c562",
    "SPARK-EN-ARTICLE-NUMERAL-035"
  ],
  "CQZSB-ENG-20261028-45c211f1a221da": [
    "CQZSB-ENG-20261028-45c211f1a221da",
    "SPARK-EN-ARTICLE-NUMERAL-036"
  ],
  "CQZSB-ENG-20261028-eee6776d8ce1fa": [
    "CQZSB-ENG-20261028-eee6776d8ce1fa",
    "SPARK-EN-ARTICLE-NUMERAL-037"
  ],
  "CQZSB-ENG-20261028-90a490ac4de5e4": [
    "CQZSB-ENG-20261028-90a490ac4de5e4",
    "SPARK-EN-ARTICLE-NUMERAL-038"
  ],
  "CQZSB-ENG-20261028-87049d455e41a2": [
    "CQZSB-ENG-20261028-87049d455e41a2",
    "SPARK-EN-ARTICLE-NUMERAL-039"
  ],
  "CQZSB-ENG-20261028-e58b203c37ebc6": [
    "CQZSB-ENG-20261028-e58b203c37ebc6",
    "SPARK-EN-ARTICLE-NUMERAL-040"
  ]
};
  function mergeReviewedEnglishDuplicates(list) {
    const byId = new Map(list.map(question => [question.id, question]));
    const removed = new Set();
    const normalize = value => String(value ?? '').trim()
      .replace(/\s*_{2,}\s*/g, ' ____ ').replace(/\s+/g, ' ').trim();
    const protectedEdit = id => ['stem','options','answer','verifiedAnswer','practiceExcluded']
      .some(key => Object.hasOwn(state.edits?.[id] || {}, key));
    const eligible = question => question?.subject === '英语' && question.type === '单选题'
      && !question.autoGradeDisabled && !question.needsReview && !question.sourceGradingDispute
      && !question.practiceExcluded && !(question.aliases || [question.id]).some(protectedEdit);
    const answerKey = question => question.verifiedAnswer || question.sourceAnswer || question.answer;
    for (const [root, ids] of Object.entries(englishReviewedDuplicateGroups)) {
      const target = byId.get(root);
      if (!eligible(target)) continue;
      for (const id of ids) {
        if (id === root) continue;
        const member = byId.get(id);
        if (!eligible(member) || normalize(member.stem) !== normalize(target.stem)) continue;
        const options = Object.entries(member.options || {});
        const targetOptions = Object.entries(target.options || {});
        if (options.length !== targetOptions.length || !options.length) continue;
        const map = {};
        for (const [letter, value] of options) {
          const matches = targetOptions.filter(([, text]) => normalize(text) === normalize(value));
          if (matches.length === 1) map[letter] = matches[0][0];
        }
        if (Object.keys(map).length !== options.length || new Set(Object.values(map)).size !== options.length
          || !map[answerKey(member)] || map[answerKey(member)] !== answerKey(target)) continue;
        const aliases = member.aliases || [member.id];
        if (aliases.some(alias => target.aliases.includes(alias))) continue;
        const remaps = {...target.optionRemaps};
        for (const alias of aliases) {
          const oldMap = member.optionRemaps?.[alias];
          remaps[alias] = oldMap
            ? Object.fromEntries(Object.entries(oldMap).map(([letter, value]) =>
                [letter, typeof value === 'string' ? (map[value] ?? value) : value]))
            : map;
        }
        target.optionRemaps = remaps;
        target.aliases = [...target.aliases, ...aliases];
        target.occurrences = [...(target.occurrences || []), ...(member.occurrences || [member])];
        target.sourceImageRefs = [...new Set([...(target.sourceImageRefs || []), ...(member.sourceImageRefs || [])])];
        target.guessed ||= member.guessed;
        for (const status of ['错误','蒙对','正确','已完成']) {
          if (target.groupStatus === status || member.groupStatus === status) {
            target.groupStatus = status;
            break;
          }
        }
        removed.add(id);
      }
    }
    // Update this list in place so every consumer uses the same alias resolution.
    if (removed.size) list.splice(0, list.length, ...list.filter(question => !removed.has(question.id)));
  }

  const all = () => {
    if(renderQuestionsCache)return renderQuestionsCache;
    const groups=new Map();
    const r19=window.ComputerDedupR19;
    const rows=raw();
    const localIds=new Set(rows.filter(q=>q.subject==='计算机').map(q=>q.id));
    const activeRoute=id=>{
      const route=r19?.routes[id];
      return route&&localIds.has(route.after)?route:null;
    };
    const routedSources=new Map();
    for(const q of rows)if(q.subject==='计算机')for(const source of q.qb202Sources||[]){
      const route=activeRoute(source.id);
      if(route&&!localIds.has(source.id)){
        if(!routedSources.has(route.after))routedSources.set(route.after,new Map());
        routedSources.get(route.after).set(source.id,source);
      }
    }
    for(const original of rows) {
      let q=original;
      const route=q.subject==='计算机'?activeRoute(q.id):null;
      if(q.subject==='计算机'&&(q.qb202Sources?.some(source=>activeRoute(source.id))||routedSources.has(q.id))){
        q={...q,qb202Sources:[...(q.qb202Sources||[]).filter(source=>!activeRoute(source.id)),...(routedSources.get(q.id)?.values()||[])]};
      }

      if(excludedMathSource(q))continue;
      const key=route?r19.targetKeys[route.after]:q.canonicalId || q.id;
      if(!groups.has(key))groups.set(key,[]);
      groups.get(key).push(q);
    }
    const customIds=new Set(Array.isArray(state.custom)?state.custom.map(q=>q.id):[]);
    const customRemaps=window.ChapterDedupCore.mergeCustom(groups,customIds,window.CompletionCore.choiceKey);
    const result=[...groups.values()].map(members=>{
      const target=members.find(q=>q.subject==='计算机'&&Object.hasOwn(r19?.targetKeys||{},q.id)&&members.some(row=>activeRoute(row.id)?.after===q.id));
      const retainedMath=members[0].subject==='高等数学'?members.filter(row=>!window.BookDirectory.disabledMathSource(row)):members;
      if(!retainedMath.length)return null;
      const rep=target||retainedMath[0];
      const storedOptionRemaps=sourceFixes.optionRemaps?.[rep.id];
      const extraOptionRemaps=customRemaps.get(rep.id);
      let optionRemaps=extraOptionRemaps?{...storedOptionRemaps,...extraOptionRemaps}:storedOptionRemaps;
      const recoveredBookCode=sourceFixes.dedupRoots?.has(rep.canonicalId)&&!window.BookDirectory.locate(rep).code
        ? members.slice(1).map(row=>window.BookDirectory.locate(row).code).find(Boolean):null;
      const stemImage=sourceFixes.dedupTextComplete?.has(rep.canonicalId)?rep.stemImage:members.find(q=>q.stemImage)?.stemImage;
      const memberIds=members.map(q=>q.id);
      const qb202Ids=[...new Set(members.flatMap(q=>(q.qb202Sources||[]).map(source=>source.id)))];
      const aliases=[...new Set([...memberIds,...qb202Ids])];
      if(rep.subject==='计算机'&&r19){
        const rerouted=aliases.filter(id=>activeRoute(id)?.after===rep.id&&id!==rep.id);
        if(rerouted.length){
          optionRemaps={...optionRemaps};
          for(const id of rerouted){
            const route=activeRoute(id);
            if(route.optionMap)optionRemaps[id]=route.optionMap;
            else optionRemaps[id]=Object.fromEntries(Array.from('ABCDEFGHIJKLMNOPQRSTUVWXYZ',letter=>[letter,{original:'原题 '+id+'（选项待核）'}]));
          }
        }
      }
      const statuses=[...members.map(q=>state.edits[q.id]?.firstStatus ?? q.firstStatus),...qb202Ids.map(id=>state.edits[id]?.firstStatus)];
      const historicalAttempts=aliases.flatMap(id=>Array.isArray(state.attempts[id])?state.attempts[id]:[]);
      const groupStatus=statuses.includes('错误')||historicalAttempts.some(a=>a.result==='不会')?'错误':statuses.includes('蒙对')?'蒙对':statuses.includes('正确')?'正确':statuses.includes('已完成')?'已完成':'待核查';
      const pics=[...new Set(members.flatMap(q=>q.sourceImageRefs?.length?q.sourceImageRefs:(q.image?[q.image]:[])))];
      const wrongWithNote=members.find(q=>(state.edits[q.id]?.firstStatus??q.firstStatus)==='错误'&&(q.memo||q.analysis));
      return {...rep,practiceExcluded:state.edits[rep.id]?.practiceExcluded===true,...(recoveredBookCode?{bookCode:recoveredBookCode}:{}),questionImage:members.find(q=>q.qb202Figure)?.qb202Figure||members.find(q=>q.questionImage)?.questionImage,stemImage,memo:wrongWithNote?.memo??rep.memo,analysis:rep.mathR19||rep.choiceReview?rep.analysis:(wrongWithNote?.analysis??rep.analysis),groupStatus,aliases,occurrences:members,optionRemaps,
        sourceImageRefs:pics,guessed:members.some(x=>x.guessed),
        sourceGradingDispute:members.some(x=>x.sourceGradingDispute), autoGradeDisabled:members.some(x=>x.autoGradeDisabled), issue:members.some(x=>x.issue), needsReview:members.some(x=>x.needsReview),
        related:members.length>1 ? members.length+' 次题源/作答记录已合并；任意一次错，按错优先统计。' : rep.related};
    });
    const u=window.FourUpdates, list=result.filter(Boolean), by=new Map(list.map(q=>[q.id,q])),used=new Set(list.flatMap(q=>q.aliases||[q.id]));
    for(const q of list){
      const d=u.en[q.id]||u.computer[q.id];if(!d)continue;
      const edit=state.edits?.[q.id]||{};
      if(['stem','options','verifiedAnswer','answer'].some(k=>Object.hasOwn(edit,k)))continue;
      for(const [k,v] of Object.entries(d))if(!Object.hasOwn(edit,k))q[k]=v;
    }
    for(const [id,[rid,m]] of Object.entries(u.alias)){const q=by.get(rid);if(!q||used.has(id))continue;q.aliases=[...(q.aliases||[rid]),id];q.optionRemaps={...q.optionRemaps,[id]:m};used.add(id)}
    for(const [root,m] of u.groups)for(const id of Object.keys(m))if(id!==root&&by.get(root)?.e27Key&&by.get(id)?.e27Key)by.get(id).reuseRoot=root;
    for(const q of list){const src=window.gong26Refs?.[q.id];if(src){q.occurrences=[...(q.occurrences||[]),src];q.aliases=[...(q.aliases||[q.id]),src.id];q.gongSources=[...(q.gongSources||[]),{groupQuestion:src.sourceNo,bookLocations:[src.referenceUrl,src.answerSourcePath]}]}}
    {const refs={"CQZSB-GONG8-SPEED-R1-26-001": [1, ["gong8-lecture/book-text/06.html#gong8-sync-06-0001", "gong8-lecture/book-text/06.html#gong8-sync-06-0002"], "63"], "CQZSB-GONG8-SPEED-R1-26-002": [2, ["gong8-lecture/book-text/06.html#gong8-sync-06-0003"], "38"], "CQZSB-GONG8-SPEED-R1-26-003": [3, ["gong8-lecture/book-text/06.html#gong8-sync-06-0004", "gong8-lecture/book-text/06.html#gong8-sync-06-0005"], "38"], "CQZSB-GONG8-SPEED-R1-26-004": [4, ["gong8-lecture/book-text/06.html#gong8-sync-06-0006"], "38"], "CQZSB-GONG8-SPEED-R1-26-005": [5, ["gong8-lecture/book-text/06.html#gong8-sync-06-0007"], "38"], "CQZSB-GONG8-SPEED-R1-26-006": [6, ["gong8-lecture/book-text/06.html#gong8-sync-06-0008"], "38"], "CQZSB-GONG8-SPEED-R1-26-007": [7, ["gong8-lecture/book-text/06.html#gong8-sync-06-0009"], "38"], "CQZSB-GONG8-SPEED-R1-26-008": [8, ["gong8-lecture/book-text/06.html#gong8-sync-06-0010"], "38"], "CQZSB-GONG8-SPEED-R1-26-009": [9, ["gong8-lecture/book-text/06.html#gong8-sync-06-0011"], "38"], "TANG27-28-011-008": [10, ["gong8-lecture/book-text/06.html#gong8-sync-06-0012"], "38"], "TANG27-28-023-018": [11, ["gong8-lecture/book-text/06.html#gong8-sync-06-0015"], "38"], "CQZSB-GONG8-SPEED-R1-26-012": [12, ["gong8-lecture/book-text/06.html#gong8-sync-06-0014"], "38"], "CQZSB-GONG8-SPEED-R1-26-013": [13, ["gong8-lecture/book-text/06.html#gong8-sync-06-0013"], "38"], "CQZSB-GONG8-SPEED-R1-26-014": [14, ["gong8-lecture/book-text/06.html#gong8-sync-06-0021"], "38"], "CQZSB-GONG8-SPEED-R1-26-015": [15, ["gong8-lecture/book-text/06.html#gong8-sync-06-0016"], "38"], "TANG27-28-018-014": [16, ["gong8-lecture/book-text/06.html#gong8-sync-06-0017"], "38"], "CQZSB-GONG8-SPEED-R1-26-017": [17, ["gong8-lecture/book-text/06.html#gong8-sync-06-0018"], "38"], "CQZSB-GONG8-SPEED-R1-26-018": [18, ["gong8-lecture/book-text/06.html#gong8-sync-06-0019", "gong8-lecture/book-text/06.html#gong8-sync-06-0020"], "38"], "TANG27-28-019-015": [19, ["gong8-lecture/book-text/06.html#gong8-sync-06-0022"], "38"], "CQZSB-GONG8-SPEED-R1-26-020": [20, ["gong8-lecture/book-text/06.html#gong8-sync-06-0023"], "39"], "CQZSB-GONG8-SPEED-R1-26-021": [21, ["gong8-lecture/book-text/06.html#gong8-sync-06-0024"], "39"], "CQZSB-GONG8-SPEED-R1-26-022": [22, ["gong8-lecture/book-text/06.html#gong8-sync-06-0025", "gong8-lecture/book-text/06.html#gong8-sync-06-0026"], "39"], "CQZSB-GONG8-SPEED-R1-26-023": [23, ["gong8-lecture/book-text/06.html#gong8-sync-06-0027"], "39"], "CQZSB-GONG8-SPEED-R1-26-024": [24, ["gong8-lecture/book-text/06.html#gong8-sync-06-0028", "gong8-lecture/book-text/06.html#gong8-sync-06-0029"], "39"], "TANG27-28-036-006": [25, ["gong8-lecture/book-text/06.html#gong8-sync-06-0031"], "39"], "CQZSB-GONG8-SPEED-R1-26-026": [26, ["gong8-lecture/book-text/06.html#gong8-sync-06-0030"], "39"], "CQZSB-GONG8-SPEED-R1-26-027": [27, ["gong8-lecture/book-text/06.html#gong8-sync-06-0032"], "39"], "CQZSB-GONG8-SPEED-R1-26-028": [28, ["gong8-lecture/book-text/06.html#gong8-sync-06-0033"], "39"], "CQZSB-GONG8-SPEED-R1-26-029": [29, ["gong8-lecture/book-text/06.html#gong8-sync-06-0034"], "39"], "CQZSB-GONG8-SPEED-R1-26-030": [30, ["gong8-lecture/book-text/06.html#gong8-sync-06-0035"], "39"], "TANG27-28-042-011": [31, ["gong8-lecture/book-text/06.html#gong8-sync-06-0036"], "39"], "TANG27-28-046-015": [32, ["gong8-lecture/book-text/06.html#gong8-sync-06-0037"], "39"], "KUKE-COMP-P93-1-002": [33, ["gong8-lecture/book-text/06.html#gong8-sync-06-0038"], "39"], "CQZSB-GONG8-SPEED-R1-26-034": [34, ["gong8-lecture/book-text/06.html#gong8-sync-06-0039"], "39"], "CQZSB-GONG8-SPEED-R1-26-035": [35, ["gong8-lecture/book-text/06.html#gong8-sync-06-0040"], "39"], "CQZSB-GONG8-SPEED-R1-26-036": [36, ["gong8-lecture/book-text/06.html#gong8-sync-06-0041"], "39"], "TANG27-28-045-014": [37, ["gong8-lecture/book-text/06.html#gong8-sync-06-0042"], "39"], "CQZSB-GONG8-SPEED-R1-26-038": [38, ["gong8-lecture/book-text/06.html#gong8-sync-06-0043"], "39"]};
    for(const item of list){
      const rec=refs[item.id];if(!rec)continue;
      const [no,urls,point]=rec,src=window.gong26Refs?.[item.id];
      const entry={groupQuestion:src?.sourceNo||'第26组第'+no+'题',bookLocations:urls,point};
      if(src)item.gongSources.at(-1).bookLocations.push(...urls);
      else {item.gongSources=[...(item.gongSources||[]),entry];item.gong26Point=point}
      if(no===25)item.g26SourceNote='第26组第25题据图6.3选D，传输层。旧卷D项疑有OCR串行，原文保留。';
      if((no===32||no===37)&&!item.verifiedAnswer&&!item.sourceAnswer&&!state.edits?.[item.id])item.verifiedAnswer=no===32?'传输':'TCP';
    }}
    for(const item of list){
      const src=window.gong2728Refs?.[item.id];
      if(!src)continue;
      item.occurrences=[...(item.occurrences||[]),src];
      item.aliases=[...(item.aliases||[item.id]),src.id];
      item.gongSources=[...(item.gongSources||[]),...src.gongSources];
      if(!Object.hasOwn(state.edits?.[item.id]||{},'analysis'))
        item.analysis=[item.analysis,'龚8速刷 · '+src.sourceNo+'解析\n'+src.analysis].filter(Boolean).join('\n\n');
    }
    window.PrepConjImport?.apply(list);
    mergeReviewedEnglishDuplicates(list);
    renderQuestionsCache=list;
    return renderQuestionsCache;
  };
  const change = (q, key) => state.edits[q.id]?.[key] ?? q[key];
  function questionEdit(q,key){
    const own=state.edits[q.id];
    if(own&&Object.hasOwn(own,key))return own[key];
    // Keep the old ID's edits in storage. Look them up only until the user
    // explicitly edits (or clears) the field under the retained ID.
    let newest=null,sourceId='';
    for(const id of q.aliases||[]){
      if(id===q.id)continue;
      const edit=state.edits[id];
      if(!edit||!Object.hasOwn(edit,key))continue;
      if(!newest||String(edit.modifiedAt||'')>String(newest.modifiedAt||'')){
        newest=edit;
        sourceId=id;
      }
    }
    if(!newest)return undefined;
    if(key!=='optionMarks')return newest[key];
    return window.StudyCore.remapChoiceRecord({optionMarks:newest.optionMarks},q.optionRemaps?.[sourceId]).optionMarks;
  }
  const paperPracticeIds=new Set(sourceFixes.paperPracticeIds);
  const paperPracticeRow = row => row?.subject==='高等数学' &&
    (paperPracticeIds.has(row.id) || /纸质|手写/.test([row.source,row.batch,row.sourceKind].join(' ')));
  const paperPracticeEvidence = (id,event) => paperPracticeRow(originalSources.get(id)) &&
    (event.importedEvidence || event.originalTimeUnknown || event.viewOnly);
  const paperProgress = q => {
    const paper = window.MathPaperProgress || {};
    const statuses = [q.id, ...(q.aliases || [])].map(id => paper[id]);
    return ['wrong','uncertain','correct'].find(status => statuses.includes(status)) || '';
  };
  const paperRedoPending = q => ['wrong','uncertain'].includes(paperProgress(q)) &&
    !attempts(q).some(event=>!event.viewOnly&&!event.importedEvidence&&!event.originalTimeUnknown&&
      ['会了','不会','蒙对','不确定'].includes(event.result)&&Date.parse(event.at)>=Date.parse('2026-11-24T06:57:51Z'));
  function mathFirstStatus(q){
    const evidence=[];
    for(const row of q.occurrences||[q]){
      const raw=originalSources.get(row.id)||row;
      if(paperPracticeRow(raw)||paperPracticeRow(row))continue;
      const audit=window.IndividualAudit.lookup(raw);
      const result=audit?.historicalWrong||audit?.kind==='incorrect'?'wrong':audit?.kind==='correct'&&!audit.correctionOnly?'correct':!audit&&raw.firstStatus==='正确'?'correct':!audit&&raw.firstStatus==='错误'?'wrong':'';
      if(result)evidence.push({result,at:raw.archivedAt||''});
    }
    evidence.sort((a,b)=>String(a.at||'9999').localeCompare(String(b.at||'9999')));
    for(const event of attempts(q)){
      if(!event.historyRestored||!['会了','不会'].includes(event.result))continue;
      evidence.push({result:event.result==='会了'?'correct':'wrong',at:String(event.at||'').slice(0,10)});
    }
    if(evidence.length){
      const first=evidence[0].at;
      return evidence.some(v=>v.at===first&&v.result==='wrong')?'wrong':'correct';
    }
    const first=attempts(q).find(e=>!e.viewOnly&&!e.importedEvidence&&!e.originalTimeUnknown);
    return first?.result==='会了'?'correct':first?.result==='不会'?'wrong':'';
  }
  const firstStatus = q => q.groupStatus || change(q,'firstStatus');
  const pointOf = q => change(q,'point') || '未分类';
  const topicOf = q => {const t=change(q,'topic') || '未分类';return /函数/.test(t)?'函数':t;};
  const exampleQuestionLinks={"JY-2-例2":["CQZSB-PAPER-170-40"],"JY-5-练习1":["CQZSB-PAPER-167-32"],"JY-6-例1":["CQZSB-PAPER-166-25"],"JY-8-例4":["CQZSB-PAPER-164-22"],"JY-9-练习1":["CQZSB-PAPER-163-17"],"JY-10-选择1":["CQZSB-PAPER-162-09"],"JY-10-选择2":["CQZSB-PAPER-162-10"],"JY-10-选择4":["CQZSB-PAPER-162-12"],"JY-10-填空1":["CQZSB-PAPER-162-14"],"JY-11-计算4":["CQZSB-PAPER-161-08"],"JY-14-例3":["CQZSB-AUDIT-4b9291c23a597ab8"],"JY-14-例4":["CQZSB-AUDIT-8f3909070e629742"],"JY-18-例5":["CQZSB-AUDIT-f2d83c749104cc87"],"JY-20-例3":["CQZSB-AUDIT-6aebf45617fe9ec0"],"JY-27-例4":["CQZSB-AUDIT-4d1bf18f68ee891a"],"JY-28-例7":["CQZSB-AUDIT-f4131cba79e06293"],"JY-28-例8":["CQZSB-AUDIT-572956ebe4519362"],"JY-32-节后填空8":["CQZSB-AUDIT-59707468109a4d74"],"QFW-1-例15":["CQZSB-WORK-155-019"],"LSX-1-选择23":["CQZSB-B2-D01-094-BF-MATH-23"],"LSX-1-选择28":["CQZSB-B2-D11-BF-MATH-FUNC-SEL-28-21"],"LSX-1-选择29":["CQZSB-B2-D11-BF-MATH-FUNC-SEL-29-22"],"LSX-1-计算6":["CQZSB-B2-D11-BF-MATH-FUNC-CALC-6-52"],"LSX-1-计算9":["CQZSB-B2-D11-BF-MATH-FUNC-CALC-9-55"],"QFW-2-例3":["CQZSB-AUDIT-b84708c20765f74a"],"LSX-2-选择29":["CQZSB-20261027-b837103dd35ff6"],"LSX-3-证明9":["MATH-C1-20261104-39"]};
  const exampleLinksByQuestion=new Map();
  for(const [exampleId,questionIds] of Object.entries(exampleQuestionLinks)){
    for(const id of questionIds){
      if(!exampleLinksByQuestion.has(id))exampleLinksByQuestion.set(id,[]);
      exampleLinksByQuestion.get(id).push(exampleId);
    }
  }
  function linkedExampleEvents(q){
    const ids=new Set([q.id,...(q.aliases||[])].flatMap(id=>exampleLinksByQuestion.get(id)||[]));
    if(!ids.size)return [];
    const marks=new Map();
    for(const [key,entry] of Object.entries(state.ui.mathM115?.records||{})){
      const match=/^example:[^:]+:(read|mastered):(.+)$/.exec(key);
      if(!match)continue;
      const id=match[2].split(' · ').at(-1).trim();
      if(!ids.has(id))continue;
      const byKind=marks.get(id)||{};
      if(!byKind[match[1]]||entry.at>byKind[match[1]].at)byKind[match[1]]=entry;
      marks.set(id,byKind);
    }
    return [...marks].flatMap(([id,{mastered,read}])=>{
      if(!mastered?.read&&!read?.read)return [];
      const at=mastered?.read?mastered.at:[read.at,mastered?.at||''].sort().at(-1);
      return [{eventId:'example-link:'+id,at,result:mastered?.read?'会了':'不会',answer:'',
        note:'来自同题例题 '+id+' · '+(mastered?.read?'已掌握':'仅看完')}];
    });
  }
  const attempts = q => {if(attemptEventsCache.has(q.id))return attemptEventsCache.get(q.id);const events=(q.aliases||[q.id]).flatMap(id=>Array.isArray(state.attempts[id])?state.attempts[id].filter(event=>!paperPracticeEvidence(id,event)).map(event=>window.StudyCore.remapChoiceRecord(event,q.optionRemaps?.[id])):[]).concat(linkedExampleEvents(q)).filter(e=>!state.ui.cleanStart||e.historyRestored||!e.importedEvidence&&!e.originalTimeUnknown&&!e.viewOnly).sort(window.CompletionCore.compare);attemptEventsCache.set(q.id,events);return events;};
  const wrongCount = q => window.WrongCount.count(q,attempts(q),state.edits);
  const isGuessed = q => q.guessed || firstStatus(q)==='蒙对';
  const verdict=q=>window.AnswerJudgement.current(q,attempts(q));
  const hasCompleted=q=>verdict(q).completed;
  const completedCategoryOf=q=>window.AnswerJudgement.category(q,attempts(q));
  const displayEvents=q=>window.AnswerJudgement.viewEvents(q,attempts(q));
  const currentState = q => {
    const v=verdict(q),events=window.IndividualAudit.nativeEvents(q,attempts(q));
    if(v.kind==='unanswered')return '尚未作答';
    if(v.kind==='record_only')return '已完成 · 原答未留存';if(v.correctionOnly)return '原答曾错 · 已订正';if(v.kind==='source_issue')return '题源问题 · 已完成';
    if(v.kind==='incorrect')return events.length?'本次已判错':'原答已判错';
    if(v.kind==='uncertain')return '不确定';
    let streak=0;for(let i=events.length-1;i>=0&&events[i].result==='会了';i--)streak++;
    return !events.length?'原答已判对':streak>=2?'连续做对':'最近做对';
  };
  const reviewPolicy = q => window.ReviewPolicy.classify({...q,firstStatus:firstStatus(q),audit:hasAuditIssue(q)},attempts(q));
  const isMistake = q => reviewPolicy(q).mistake;
  const isCorrectOnly = q => reviewPolicy(q).correct;
  const practiceAllowed=q=>!q.practiceExcluded&&window.QuestionQuality.inspect(q).practiceAllowed;
  const needReview = q => practiceAllowed(q)&&reviewPolicy(q).pending;
  const errorCategories=['分母或定义域条件遗漏','区间与端点错误','复合次序与换元错误','反函数概念或范围混淆','奇偶性或周期判断','公式与计算失误','审题或输入失误','没有解题思路','其他已记录错误','编码规则与进制运算','系统组成与软件概念','Windows操作与文件管理','基础概念与应用分类','名词单复数与可数性','所有格与复合形容词','代词指代与范围','冠词与数词','介词及固定搭配','词义与词性辨析','从句结构','题源多解或判分争议'];
  const errorCause = q => {
    if(q.subject==='英语'){
      if(q.sourceGradingDispute)return '题源多解或判分争议';
      const t=pointOf(q);
      if(/所有格|复合形容词/.test(t))return '所有格与复合形容词';
      if(/冠词|数词/.test(t))return '冠词与数词';
      if(/从句|关系代词/.test(t))return '从句结构';
      if(/代词|替代|neither|none|family/.test(t))return '代词指代与范围';
      if(/介词|固定|搭配|it用于/.test(t))return '介词及固定搭配';
      if(/不可数|单复数|复数|可数/.test(t))return '名词单复数与可数性';
      return '词义与词性辨析';
    }

    if(q.subject==='计算机') {
      const point=pointOf(q);
      if(/数制|编码/.test(point))return '编码规则与进制运算';
      if(/Windows/.test(point))return 'Windows操作与文件管理';
      if(/系统组成|软件|存储器|操作系统|性能指标/.test(point))return '系统组成与软件概念';
      return '基础概念与应用分类';
    }
    const text=[q.memo,q.analysis,...(q.occurrences||[]).flatMap(o=>[o.memo,o.analysis]),...attempts(q).filter(a=>a.result==='不会').map(a=>a.note)].filter(Boolean).join(' ');
    if(/分母|底数|真数|不能等于/.test(text))return errorCategories[0];
    if(/端点|开闭|区间|变号/.test(text))return errorCategories[1];
    if(/反函数|原值域|坐标互换/.test(text))return errorCategories[3];
    if(/复合|代入|换元|自变量|平方提前|复合层次/.test(text))return errorCategories[2];
    if(/奇偶|周期|奇函数|偶函数/.test(text))return errorCategories[4];
    if(/不细心|敲错|审题|格式|没注意/.test(text))return errorCategories[6];
    if(/公式|计算|立方|符号|移项/.test(text))return errorCategories[5];
    if(/不会|没思路|没有思路/.test(text))return errorCategories[7];
    return errorCategories[8];
  };
  const hasAuditIssue = q => !!q.issue || /待核查|未独立核查/.test(q.answerQuality||'');
  const hasRegression = q => window.CompletionCore.hasRegression(q,attempts(q));
  const getBadge = q => {
    if(q.subject==='高等数学'&&mathFirstStatus(q)==='correct')return ['首答已对','good'];
    const v=verdict(q);if(v.kind==='record_only')return ['原答未留存 · 已完成','warn'];if(v.correctionOnly)return ['原答曾错 · 已订正','good'];if(v.kind==='source_issue')return ['题源问题 · 已完成','warn'];if(v.kind==='correct')return [isMistake(q)?'已判对 · 历史保留':'已判对','good'];if(v.kind==='incorrect')return [hasRegression(q)?'先对后错':'已判错','bad'];
    if(hasRegression(q))return ['先对后错','bad'];
    if(isMistake(q))return [hasAuditIssue(q)?'错题 · 待核查':isGuessed(q)||currentState(q)==='不确定'?'错题 · 不确定':'错题','bad'];
    if(q.reviewUnanswered&&v.kind==='unanswered')return ['未做·待练','warn'];
    const s=firstStatus(q);
    if(s==='正确')return ['正确','good'];
    if(s==='已完成')return ['已完成',''];
    if(s==='蒙对')return ['蒙对','warn'];
    if(s==='错误')return ['错误','bad'];
    return ['待判定','warn'];
  };
  const countStatus = s => all().filter(q=>s==='错误'?isMistake(q):s==='正确'?isCorrectOnly(q):firstStatus(q)===s).length;
  async function save(){renderQuestionsCache=null;practiceQuestionsCache=null;dailyQuestionsCache=null;learningBookQuestionsCache=null;directoryQuestionsCache.clear();attemptEventsCache.clear();if(resetInProgress)return false;storageOkay=await persistence.save(state);if(storageOkay&&window.JournalAccount?.isSignedIn()){try{await window.JournalAccount.save({__bundle:{journal:state,gong8:await window.Gong8ClozeSync?.snapshot?.()||{},wordlink:window.WordLink?.snapshot?.()||{}}});}catch(error){console.warn("云端保存未完成",error);toast("本机已保存，但云端同步失败，请检查网络后重试");}}return storageOkay;}
  window.addEventListener("journal-account-signed-in",async()=>{try{const bundle={__bundle:{journal:state,gong8:await window.Gong8ClozeSync?.snapshot?.()||{},wordlink:window.WordLink?.snapshot?.()||{}}};const mergedBundle=await window.JournalAccount.sync(bundle);state=mergedBundle.__bundle?.journal||mergedBundle;await window.Gong8ClozeSync?.restore?.(mergedBundle.__bundle?.gong8||{});window.WordLink?.restorePersonal?.(mergedBundle.__bundle?.wordlink||{});await persistence.save(state);updateSummary();refreshFamilyFilters();setViewUI();window.JournalAccountStatus?.set?.("已同步");}catch(error){console.warn("登录后同步未完成",error);toast("登录成功，但云端学习记录同步失败，请稍后重试");}});

  setInterval(async()=>{if(!window.JournalAccount?.isSignedIn())return;try{const bundle={__bundle:{journal:state,gong8:await window.Gong8ClozeSync?.snapshot?.()||{},wordlink:await window.WordLink?.snapshot?.()||{}}};const cloud=await window.JournalAccount.sync(bundle);const next=cloud.__bundle?.journal||cloud;if(JSON.stringify(next.attempts)!==JSON.stringify(state.attempts)){state=next;await persistence.save(state);updateSummary();refreshFamilyFilters();setViewUI();}}catch(error){console.warn("定时同步失败",error);}},30000);
  let toastTimer;
  function toast(s){const el=$('toast');el.textContent=s;el.classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('visible'),3800);}
  let summaryDirty=true,familyFiltersDirty=true;
  function updateSummary(){
    if(!['stats','archive','review','completed'].includes(view)){summaryDirty=true;return;}summaryDirty=false;
    const qs=all(),s=window.ReviewPolicy.summary(qs.map(q=>({...q,firstStatus:firstStatus(q),audit:hasAuditIssue(q)})),attempts);
    $('statTotal').textContent=s.total;$('statCorrect').textContent=s.correct;$('statWrong').textContent=s.mistake;$('statNeed').textContent=qs.filter(needReview).length;
    $('statUnscored').textContent=s.unscored;$('statRecorded').textContent=s.recorded;$('statDisputed').textContent=s.disputed||0;$('statRecordOnly').textContent=s.recordOnly||0;
    const missingOriginal=qs.some(q=>!q.dailyNew&&reviewPolicy(q).unscored),unscoredTile=$('statUnscored').closest('.summary-tile');unscoredTile.querySelector('.tile-label').textContent='尚未作答';unscoredTile.querySelector('.tile-detail').textContent='做完后按实际结果记录';
    $('correctPercent').textContent='含原答正确和原稿订正；订正不计独立复练';
    $('summaryCountNote').textContent=`全部 ${s.total} = 已判对/订正 ${s.correct} + 已判错/需巩固 ${s.mistake} + 已完成原答未留存 ${s.recordOnly||0} + 已完成题源问题 ${s.disputed||0} + 尚未作答 ${s.unscored}。历史曾错/不确定 ${s.historical||0} 题，其中当前已判对 ${s.recovered||0} 题；历史标记不代表尚未完成。`;
    $('reviewTabCount').textContent=qs.filter(needReview).length;if($('completedTabCount'))$('completedTabCount').textContent=s.recorded;
  }
  function populateFilters(){
    const oldSubject=$('subject').value,oldTopic=$('topic').value;
    const subjects=[...new Set(all().map(q=>q.subject).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh'));
    $('subject').innerHTML='<option value="">全部学科</option>'+subjects.map(s=>`<option value="${escape(s)}">${escape(s)}</option>`).join('');
    $('subject').value=subjects.includes(oldSubject)?oldSubject:'';
    const topics=[...new Set(all().filter(q=>!$('subject').value||q.subject===$('subject').value).map(topicOf))].sort((a,b)=>a.localeCompare(b,'zh'));
    $('topic').innerHTML='<option value="">全部专题</option>'+topics.map(s=>`<option value="${escape(s)}">${escape(s)}</option>`).join('');
    $('topic').value=topics.includes(oldTopic)?oldTopic:'';
  }
  // 题型是展示分组，不替代 canonicalId；不会删除题目或改变历史判定。
  const familyExample=(q,n=64)=>/\\(?:[()[\]]|frac|sqrt|ln|sin|cos|tan|begin)/.test(q.stem)?pointOf(q)+' · '+(q.sourceNo||q.seq):concise(q.stem,n);
  const familySpecCache=new Map();
  const familySpec=q=>{const key=[q.id,pointOf(q),q.stem,q.type].join('|');if(!familySpecCache.has(key))familySpecCache.set(key,window.QuestionFamilies.classify({...q,point:pointOf(q)}));return familySpecCache.get(key);};
  function familyGroups(qs=all()){
    const groups=new Map();
    for(const q of qs){const spec=familySpec(q);if(!groups.has(spec.id))groups.set(spec.id,{...spec,members:[],specs:[]});const g=groups.get(spec.id);g.members.push(q);g.specs.push(spec);}
    for(const g of groups.values()){
      g.wrong=g.members.filter(isMistake);
      g.correct=g.members.filter(isCorrectOnly);
      g.unknown=[];
      g.blocked=g.members.some(q=>hasAuditIssue(q)||q.autoGradeDisabled||isGuessed(q)||attempts(q).some(a=>a.result==='蒙对')||q.occurrences.some(o=>!['正确','错误'].includes(o.firstStatus)));
      g.sameConditions=new Set(g.specs.map(x=>x.template)).size===1||g.specs.every(x=>x.canAutoHide);
      g.hidden=g.confirmed&&g.members.length>=2&&g.correct.length===g.members.length&&!g.blocked&&g.sameConditions;
      g.reason=g.wrong.length?'同类曾错，继续显示':g.unknown.length?'对错未明确，继续显示':g.blocked?'含不确定或题源瑕疵，继续显示':g.members.length<2?'单题类型，继续显示':!g.sameConditions?'条件或问法有变化，继续显示':g.hidden?'同类均对，默认隐藏':'单独保留';
    }
    return [...groups.values()];
  }
  let familySelection='';
  const familyLookup=groups=>new Map(groups.flatMap(g=>g.members.map(q=>[q.id,g])));
  function refreshFamilyFilters(){
    if(!['stats','archive','review','completed'].includes(view)){familyFiltersDirty=true;return;}familyFiltersDirty=false;
    const groups=familyGroups().filter(g=>(!$('subject').value||g.subject===$('subject').value)&&(!$('topic').value||g.members.some(q=>topicOf(q)===$('topic').value))),old=familySelection;
    $('familyType').innerHTML='<option value="">全部题型</option>'+groups.filter(g=>g.members.length>1||g.wrong.length||g.id===familySelection).sort((a,b)=>a.subject.localeCompare(b.subject,'zh')||a.name.localeCompare(b.name,'zh')).map(g=>`<option value="${escape(g.id)}">${escape(g.subject+' · '+g.name+' · '+g.members.length+'题 / 错'+g.wrong.length+' · 例：'+familyExample(g.members[0],18))}</option>`).join('');
    $('familyType').value=groups.some(g=>g.id===old)?old:'';
    familySelection=$('familyType').value;
  }
  function openFamily(id,errorsOnly=false){
    clearSearchPreserveTopic();familySelection=id;refreshFamilyFilters();$('familyType').value=id;
    $('status').value=errorsOnly?'错误':'';$('showCompleted').checked=false;
    view='archive';chosenId='';setViewUI();
  }
  function renderFamilyReport(qs=all()){
    const cards=window.CorrectMethods.build(qs,familySpec,reviewPolicy),correct=qs.filter(isCorrectOnly),mistakes=qs.filter(isMistake);
    $('familyReport').innerHTML=`<div class="method-heading"><div><p class="eyebrow">KEEP THE METHOD</p><h3>正确题，只复习方法。</h3><p class="description">${correct.length} 道纯正确题已收起，整理为 ${cards.length} 张方法卡。错题池共 ${mistakes.length} 道，包含不确定、蒙对、不会、未明确和核查题。原题与历史记录均保留。</p></div></div><div class="method-tools"><label>学科<select id="methodSubject"><option value="">全部学科</option>${[...new Set(cards.map(g=>g.subject))].map(v=>`<option>${escape(v)}</option>`).join('')}</select></label><label>找一个方法<input id="methodSearch" type="search" placeholder="如：所有格、定义域、编码…"></label></div><p class="fine-note" id="methodCount"></p><div id="correctMethodCards" class="method-grid"></div>`;
    function paint(){
      const subject=$('methodSubject').value,term=$('methodSearch').value.trim().toLowerCase(),visible=cards.filter(g=>(!subject||g.subject===subject)&&(!term||[g.name,g.method,g.trap,...g.correct.map(q=>pointOf(q))].join(' ').toLowerCase().includes(term)));
      $('methodCount').textContent=`${visible.length} 张方法卡 · 不安排正确题重刷`;
      $('correctMethodCards').innerHTML=visible.map(g=>`<details class="correct-method-card"><summary><span class="mini-label">${escape(g.subject)} · ${g.correct.length} 道正确题</span><strong>${escape(g.name)}</strong><span class="method-preview">${escape(concise(g.method,58))}</span><span class="method-expand">展开方法 ＋</span></summary><div class="method-body"><p><strong>这样做</strong><br>${escape(g.method)}</p><p><strong>留意条件</strong><br>${escape(g.trap)}</p><p class="fine-note">本卡覆盖：${escape([...new Set(g.correct.map(pointOf))].join('、'))}。归纳自现有题目，不代表此类所有题都已掌握。</p>${g.mistakes.length?`<p class="method-related">同类还有 ${g.mistakes.length} 道错题或不确定题。</p><button type="button" class="mini-link" data-method-mistakes="${escape(g.key)}">只看同类错题 →</button>`:'<p class="method-related">本卡当前没有同类错题，看看方法就好。</p>'}</div></details>`).join('')||'<p class="empty-state">没有匹配的方法，试试其他关键词。</p>';
      $('correctMethodCards').querySelectorAll('[data-method-mistakes]').forEach(b=>b.onclick=()=>{const card=cards.find(g=>g.key===b.dataset.methodMistakes);if(!card)return;methodMistakeIds=new Set(card.mistakes.map(q=>q.id));clearSearchPreserveTopic();methodMistakeIds=new Set(card.mistakes.map(q=>q.id));view='review';chosenId='';setViewUI();});
    }
    $('methodSubject').onchange=paint;$('methodSearch').oninput=paint;paint();
  }
  let methodMistakeIds=null;

  const archiveSources = ['蓝色森林','库课','全方位','金标尺'];
  function matchesArchiveSource(q, source){
    if(!source)return true;
    if(q.dailyNew&&!q.coverageOriginal)return source==='新编或导入练习';
    const evidence=[q,...(q.occurrences||[])].flatMap(entry=>[entry.source,entry.batch,entry.sourceNo]).join(' ');
    if(source==='其他来源')return !archiveSources.some(name=>evidence.includes(name));
    return archiveSources.includes(source)&&evidence.includes(source);
  }
  function getFiltered(){
    const term=$('search').value.trim().toLowerCase(),sub=$('subject').value,top=$('topic').value,status=$('status').value;
    const source=all(),byFamily=familyLookup(familyGroups(source)),sourceFilter=view==='archive'?$('sourceFilter').value:'';
    return source.filter(q=>{
      if(q.dailyNew&&view==='archive'&&!sourceFilter&&chosenId!==q.id)return false;
      if(!matchesArchiveSource(q,sourceFilter))return false;
      if(view==='completed'&&knowledgeSelection&&window.KnowledgeCore.classify({...q,point:pointOf(q)}).id!==knowledgeSelection)return false;
      const family=byFamily.get(q.id);
      if(familySelection&&family?.id!==familySelection)return false;
      if(methodMistakeIds&&!methodMistakeIds.has(q.id))return false;
      if(view!=='completed'&&gradedPin!==q.id&&!$('showCompleted').checked&&status!=='正确'&&isCorrectOnly(q))return false;
      if(view==='completed'&&(!hasCompleted(q)||completedCategory&&(completedCategory==='先对后错'?!hasRegression(q):completedCategoryOf(q)!==completedCategory)&&gradedPin!==q.id))return false;
      if($('currentState').value && currentState(q)!==$ ('currentState').value)return false;
      if($('errorCause').value && (!isMistake(q)||errorCause(q)!==$ ('errorCause').value))return false;
      if(view==='review' && !needReview(q)&&gradedPin!==q.id)return false;
      if(sub && q.subject!==sub || top && topicOf(q)!==top)return false;
      if(status==='蒙对'&&!isGuessed(q) || status==='待核查'&&!hasAuditIssue(q))return false;
      if(status==='正确'&&!isCorrectOnly(q)||status==='错误'&&!isMistake(q)||status==='已完成'&&!reviewPolicy(q).unscored)return false;
      if($('difficulty').value && q.difficulty!==$('difficulty').value)return false;
      if(term&&!([q.stem,topicOf(q),pointOf(q),q.analysis,q.memo,q.id,q.sourceNo,q.source,Object.values(q.options||{}).join(' ')].join(' ').toLowerCase().includes(term)))return false;
      return true;
    });
  }
  const concise=(s,n=42)=>{s=String(s||'').replace(/\s+/g,' ');return s.length>n?s.slice(0,n)+'…':s;};
  let listedQuestions=new Map();
  function renderList(qs){
    listedQuestions=new Map(qs.map(q=>[q.id,q]));
    if(view==='completed')qs=[...qs].sort((a,b)=>completedCategoryOf(a).localeCompare(completedCategoryOf(b),'zh')||a.subject.localeCompare(b.subject,'zh')||String(attempts(b).at(-1)?.at).localeCompare(String(attempts(a).at(-1)?.at)));
    const oldScroll=$('questionList').scrollTop;
    $('listCount').textContent=qs.length+' 条';
    $('questionList').innerHTML=qs.length ? qs.map(q=>{
      const [label,sty]=getBadge(q);
      return `<button type="button" role="option" aria-selected="${q.id===chosenId}" class="q-item ${q.id===chosenId?'active':''}" data-qid="${escape(q.id)}"><span class="q-top"><span>${escape(q.subject)} · ${escape(q.batch||'自录')} #${escape(q.seq)}</span><span class="status-chip ${sty}">${escape(label)}</span></span><span class="q-title">${escape(concise(q.stem,50))}</span><span class="q-point">${escape(pointOf(q))} · ${escape(q.difficulty||'待分级')} · ${escape(currentState(q))}</span></button>`;
    }).join('') : '<div class="empty-state"><h3>没有符合条件的题目</h3><p>可以清除筛选条件，或添加新的题目。</p></div>';
    $('questionList').scrollTop=oldScroll;
  }
  const answerValue=q=>(q.mathR19?.choice===null?'':q.verifiedAnswer||q.sourceAnswer||'').trim();
  function answerChoice(q){const audited=window.IndividualAudit?.choices(q);if(audited)return audited.join('');return window.StudyCore.answerKey({...q,audit:hasAuditIssue(q)});}
  async function setPracticeExcluded(id,excluded,activeSession){
    const previousEdit=state.edits[id],previousSession=state.ui.studySession;
    state.edits[id]={...previousEdit,practiceExcluded:excluded};
    if(activeSession?.drafts?.[id])state.edits[id].excludedPracticeDraft=activeSession.drafts[id];
    if(activeSession)state.ui.studySession=activeSession;
    if(await save())return true;
    if(previousEdit)state.edits[id]=previousEdit;
    else delete state.edits[id];
    state.ui.studySession=previousSession;
    toast('保存失败，题目未更改。');
    return false;
  }
  function renderDetail(q){
    if(!q){$('detail').innerHTML='<div class="empty-state"><h3>选择一道题开始查看</h3><p>每道题保留原题、首次记录和后续复练历史。</p></div>';return;}
    const [badge,style]=getBadge(q);
    const last=attempts(q).at(-1),key=answerChoice(q),referenceKey=window.OptionUI.reference(q,key),lastAnswer=last?.answer||'';
    const answerText=value=>[...String(value)].map(k=>q.options?.[k]?k+' · '+q.options[k]:k).join('；');
    const currentResult=verdict(q),feedback=last&&!last.importedEvidence&&lastAnswer&&key?`<section class="grade-comparison ${currentResult.kind==='correct'?'grade-right':'grade-wrong'}" role="status"><div class="grade-comparison-heading"><strong>${currentResult.kind==='correct'?'✓ 答对了':currentResult.kind==='incorrect'?'× 答错了':'? 不确定'}</strong><span>${storageOkay?'本次结果已保存 · 已归入完成记录':'本次结果尚未保存 · 请导出备份'}</span></div><div class="grade-comparison-grid"><div><span>你的答案</span><p>${mathText(q,answerText(lastAnswer))}</p></div><div><span>${key.length>1&&q.type!=='多选题'?'原题参考答案':'正确答案'}</span><p>${mathText(q,referenceKey?answerText(referenceKey):'本题有多种可接受选项，详见解析')}</p></div></div><p class="fine-note">结果留在本题供你对比，看完再点下一题。</p></section>`:'';

    const answer=answerValue(q);
    const spec=familySpec(q);
    const opt=Object.entries(q.options||{}).filter(([k,v])=>v);
    const optionMarks=window.OptionCore.normalize(questionEdit(q,'optionMarks'),opt.map(([letter])=>letter));
    const optionsHTML=window.OptionUI.render(q,{answer:selectedOption,marks:optionMarks,revealed:showAnswer,key:answerChoice(q),format:txt=>mathText(q,txt)});
    const pics=(q.sourceImageRefs||[]).filter(x=>/^images\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/.test(x)||(q.id.startsWith('BF-FAST-CTE-')&&/^source-papers\/blueforest-20261210\/\d{2}\.jpg$/.test(x)));
    const original=pics.length?`<div class="detail-section"><button class="collapsible" type="button" id="imageToggle">原始截图（${pics.length}张） <span>${showImage?'收起 −':'展开 ＋'}</span></button>${showImage?pics.map((pic,idx)=>`<figure class="screen-figure"><img src="${escape(pic)}" loading="lazy" alt="原始截图${idx+1}" /></figure>`).join(''):''}</div>`:'';
    const memoList=[q.memo?`<div class="memo-box"><span class="mini-label">你当时的记录</span><p>${escape(q.memo)}</p></div>`:'',q.analysis?`<div class="memo-box"><span class="mini-label">考点与错因分析</span><p ${q.officialAnswerPage?'style="white-space:pre-line"':''}>${mathText(q,q.analysis)}</p></div>`:''].join('');
    const reviewHistory=attempts(q).slice(-7).reverse().map(a=>`<div class="history-item"><strong>${escape(a.result)}</strong> · ${escape(dateStr(a.at))}${a.answer?' · 作答 '+escape(a.answer):''}${a.note?' · '+escape(concise(a.note,120)):''}</div>`).join('');
    const customMemo=noteDrafts[q.id] ?? questionEdit(q,'notes') ?? '';
    if(window.MathJax?.typesetClear)window.MathJax.typesetClear([$ ('detail')]);
    $('detail').innerHTML=`
      ${window.AnswerJudgement.render(q,attempts(q))}${feedback}${q.practiceExcluded?'<button type="button" class="btn neutral" id="restorePracticeQuestion">恢复刷题</button>':''}<div class="detail-heading"><span class="wrong-count" data-wrong-count="${wrongCount(q)}">累计错了 ${wrongCount(q)} 次</span><div><div class="pathline">${escape(q.subject)} / ${escape(topicOf(q))} / ${escape(q.batch||'手动记录')} · 编号 ${escape(q.seq)}</div><h2>${escape(pointOf(q))}</h2>${/^CQZSB-GONG8-SPEED-R1-(24|25)-/.test(q.id)&&/^gong8-lecture\/book-text\/05\.html#p\d+$/.test(q.bookTextUrl||'')?`<p class="fine-note"><a href="${escape(q.bookTextUrl)}" target="_blank" rel="noopener">查看龚8原书对应挖空</a></p>`:''}<p class="knowledge-assignment" data-knowledge-assignment>${escape(window.KnowledgeCore.classify({...q,point:pointOf(q)}).label)}</p><p class="fine-note">题源：${escape(q.source||'未记录')}</p><div class="pills"><span class="pill">${escape(q.type)}</span><span class="pill">难度：${escape(q.difficulty||'待分级')}</span><span class="pill">${escape(q.sourceNo||'原题')}</span><span class="status-chip ${style}">历史：${escape(badge)}</span><span class="pill">当前：${escape(currentState(q))}</span>${hasRegression(q)?'<span class="status-chip bad">先对后错 · 历史保留</span>':''}${hasAuditIssue(q)?'<span class="status-chip warn">题源核查说明</span>':''}${q.related?'<span class="pill">同题重做</span>':''}</div></div></div>
      ${window.JournalMindmaps?.questionEntry(q)||''}${window.QuestionAssist?.render({...q,events:attempts(q)},all().map(x=>({...x,events:attempts(x)})))||''}${window.QuestionCompare?.entry({...q,wrongCount:wrongCount(q)})||''}${window.ExerciseVocabUI?.entry(q)||''}
      <div class="detail-section"><h3 class="section-title">原题 · 完整题干</h3><div class="stem">${mathText(q,q.stem)}</div>${/^english-wu-sources\/[0-9-]+\.webp$/.test(q.stemImage||"")?`<figure class="screen-figure"><img src="${escape(q.stemImage)}" alt="题目原图"></figure>`:""}${q.questionImage&&/^images\/[a-z0-9-]+\.(png|jpg|jpeg|webp)$/.test(q.questionImage)?`<figure class="screen-figure"><img src="${escape(q.questionImage)}" alt="题目所需接口图" /></figure>`:''}${q.examFigure&&/^math-exams\/[A-Za-z0-9_.\/-]+\.(?:png|jpe?g|webp)$/i.test(q.examFigure)&&!q.examFigure.includes('..')?`<figure class="screen-figure"><img src="${escape(q.examFigure)}" alt="原卷题图" /></figure>`:''}${optionsHTML}${window.EnglishPhraseUI?.render({...q,events:attempts(q)})||''}${opt.length?'<p class="fine-note">答案明确的单选题选完即自动判分并保存；首次作答不变。</p>':''}</div>
      <div class="detail-section family-method"><h3 class="section-title">所属题型 · ${escape(spec.name)}</h3><p><strong>共同方法：</strong>${mathText(q,spec.method)}</p><p><strong>易错提醒：</strong>${mathText(q,spec.trap)}</p><button class="mini-link" id="openSameFamily" type="button">统计并查看本类题目</button></div>
      <div class="detail-section"><h3 class="section-title">第一次作答记录</h3><div class="record-strip"><div class="record-box"><span class="mini-label">其中一次答案</span><span class="record-value">${mathText(q,q.ownAnswer||'未记录')}</span></div><div class="record-box"><span class="mini-label">错优先结果</span><span class="record-value">${escape(badge)}</span></div><div class="record-box"><span class="mini-label">知识点</span><span class="record-value">${escape(pointOf(q))}</span></div></div>${memoList||'<p class="fine-note">当时没有记录额外错因。</p>'}${q.occurrences?.length>1?`<div class="memo-box"><span class="mini-label">全部来源与历次作答（错优先统计）</span>${q.occurrences.map(o=>`<p>${escape(o.batch||'')} · ${escape(o.source||'')} · ${escape(o.firstStatus||'待核查')} · ${escape(o.ownAnswer||o.memo||'未记录答案')}</p>`).join('')}</div>`:''}</div>
      <div class="detail-section"><button class="collapsible" id="answerToggle" type="button">${q.subject==='英语'?'题目翻译 / 详细解析 / 选项辨析':'答案 / 解析与核查'} <span>${showAnswer?'收起 −':'查看 ＋'}</span></button>${showAnswer?`<div class="answer-content"><p class="answer-line">${mathText(q,answer||'暂无可靠参考答案')}</p>${q.verifiedAnswer?`<p>独立核查：${mathText(q,q.verifiedAnswer)}</p><p>原平台给出：${mathText(q,q.sourceAnswer||'未显示')}</p>`:''}${q.subject==='英语'?`<p class="fine-note">核对依据：${escape(q.answerQuality||'')}</p>`:''}${q.id.startsWith('BF-FAST-CTE-')&&Number.isInteger(q.officialAnswerPage)?`<p><a href="source-papers/blueforest-20261210/translation-official-answers.pdf#page=${q.officialAnswerPage}" target="_blank" rel="noopener">查看官方答案 PDF · 第 ${q.officialAnswerPage} 页</a></p>`:''}${q.referenceUrl&&(String(q.referenceUrl).startsWith('https://')||/^source-papers\/tang-2027\/paper-\d{2}\.pdf#page=\d+$/.test(q.referenceUrl))?`<p><a href="${escape(q.referenceUrl)}" target="_blank" rel="noopener">${q.referenceUrl.startsWith('source-papers/')?'查看老唐原题 PDF':'查看用法核对依据'}</a></p>`:''}${(q.subject==='计算机'||(q.subject==='英语'&&!window.EnglishLesson?.get(q)))&&q.analysis?`<p ${q.officialAnswerPage?'style="white-space:pre-line"':''}>${mathText(q,q.analysis)}</p>`:''}${window.MayR29Evidence?.render(q)||''}${q.questionNote?`<p>核查备注：${mathText(q,q.questionNote)}</p>`:''}${/^english-2027\/27-foundation\/[a-f0-9]{20}\.pdf#page=\d+$/.test(q.foundationSource||'')?'<p><a href="'+escape(q.foundationSource)+'" target="_blank" rel="noopener">核对 27 基础评讲原页</a></p>':''}${(q.gongSources||[]).filter(x=>/^第2[78]组第/.test(x.groupQuestion||'')&&x.bookLocations?.[0]?.startsWith('computer-special/gong8-speed-')).map(x=>`<p class="fine-note">${escape(x.groupQuestion.split(' · 原题')[0])}　${x.bookLocations.filter(url=>/^(computer-special\/gong8-speed-2[78]-p[0-9]+-p[0-9]+\.pdf#page=[0-9]+|gong8-lecture\/book-text\/06\.html#g8-speed-p[0-9]+-[0-9]+)$/.test(url)).map((url,i)=>`<a target="_blank" rel="noopener" href="${escape(url)}">${i===0?'原题 PDF':i===1?'解析 PDF':'龚8 原书 P'+Number(url.match(/-p([0-9]+)/)?.[1])}</a>`).join('　')}</p>`).join('')}${q.answerSourcePath&&!/^CQZSB-GONG8-SPEED-R1-2[78]-/.test(q.id)?`<p><a href="${escape(q.answerSourcePath)}#page=${Number(q.answerSourcePage)}" target="_blank">查看对应官方答案页</a></p>`:''}${hasAuditIssue(q)?`<p class="answer-issue">核查状态：${escape(q.answerQuality||'尚待核对')}。请优先对照原图，不自动判定未经核查的答案。</p>`:''}${window.EnglishLesson?.render(q)||''}${window.MathLesson?.render(q)||''}${!window.EnglishLesson?.get(q)&&!window.MathLesson?.get(q)&&!q.analysis&&!q.questionNote?'<p class="fine-note">此批记录保留原题和原始备注，未另行编造标准解析。</p>':''}</div>`:''}</div>
      ${original}
      <div class="detail-section"><div class="review-dock"><h3>${view==='review'?'本次错题重练':'记录本次复习'}</h3><p>答案明确的单选题点击即判分并保存，多选题提交后自动判分；已完成记录按最近结果归类。</p><label class="input-row"><span>本次笔记（可选）</span><textarea id="reviewNote" rows="2" placeholder="这次为什么做对 / 还卡在哪里">${escape(customMemo)}</textarea></label><div class="review-actions">${opt.length&&(!answerChoice(q)||q.type==='多选题')?'<button type="button" class="mark-btn" id="checkChoice">提交并自动判分</button>':''}${!answerChoice(q)?'<button type="button" class="mark-btn good" data-mark="会了">本次会了</button><button type="button" class="mark-btn bad" data-mark="不会">仍然不会</button>':''}<button type="button" class="mark-btn warn" data-mark="蒙对">蒙对 / 不确定</button></div>${reviewHistory?`<div class="review-history"><strong>最近复练记录</strong>${reviewHistory}</div>`:'<p class="fine-note" style="margin-top:10px">暂无再次复习的记录。</p>'}</div></div>
      ${q.related?`<div class="memo-box warning-box"><span class="mini-label">重复 / 关联信息</span><p>${escape(q.related)}。统计按作答记录计算，不等同于独立题目数。</p></div>`:''}
      <div class="detail-section"><h3 class="section-title">个人补充备注</h3><label class="input-row"><span>自己随时更新的理解（不覆盖当时原始备注）</span><textarea id="personalNote" rows="3" placeholder="复习后补充的规律、公式、易错点">${escape(personalDrafts[q.id]??questionEdit(q,'personal')??'')}</textarea></label><div style="margin-top:10px"><button class="btn neutral" id="savePersonal" type="button">保存备注</button></div></div>
      <div class="bottom-nav"><button class="btn neutral" type="button" id="prevQuestion">← 上一题</button><button class="btn neutral" type="button" id="nextQuestion">下一题 →</button></div>`;
    window.JournalMindmaps?.bindQuestion($('detail'),q);
    window.ComputerSpeech?.attachQuestion(q,showAnswer,$('detail'));
    window.MathNotation?.typeset($('detail'));
    const linkedNotes=window.PersonalCore.normalizeLibrary(state.library).notes.filter(n=>!n.deletedAt&&(q.aliases||[q.id]).includes(n.questionId));
    if(linkedNotes.length)$('detail').insertAdjacentHTML('beforeend','<div class="detail-section"><h3 class="section-title">原有笔记</h3>'+linkedNotes.map(n=>`<details><summary>${escape(n.title)}</summary><p style="white-space:pre-wrap">${escape(n.content||n.description||'')}</p></details>`).join('')+'</div>');
    const captureNote = () => { if($('reviewNote')) noteDrafts[q.id]=$('reviewNote').value;if($('personalNote'))personalDrafts[q.id]=$('personalNote').value; };
    $('detail').querySelectorAll('[data-option]').forEach(el=>el.addEventListener('click',async()=>{
      if(autoSaving)return;captureNote();const letter=el.dataset.option,outcome=window.IndividualAudit?.gradeChoice(q,letter)??window.CompletionCore.autoResult({...q,audit:hasAuditIssue(q)},letter);
      if(outcome){selectedOption=letter;showAnswer=true;if(autoSavedChoice===q.id+'|'+letter){renderDetail(q);return;}autoSaving=true;gradedPin=q.id;$('detail').querySelectorAll('.opt-button,.option-mark-button').forEach(b=>b.disabled=true);
        try{if(optionMarks[letter]==='exclude')await saveOptionMarks(q.id,{...optionMarks,[letter]:undefined});const ok=await recordAttempt(q,outcome);if(ok){autoSavedChoice=q.id+'|'+letter;toast(outcome==='会了'?'已自动判对并保存到“已完成记录”':'已自动判错并保存到“已完成记录”，继续保留待练');}}
        finally{autoSaving=false;if(q.id===chosenId)renderDetail(q);}return;
      }
      const next=window.OptionCore.choose(selectedOption,optionMarks,letter,q.type==='多选题');selectedOption=next.answer;if(optionMarks[letter]==='exclude')await saveOptionMarks(q.id,next.marks);renderDetail(q);
    }));
    $('detail').querySelectorAll('[data-option-mark]').forEach(el=>el.onclick=()=>{captureNote();const next=window.OptionCore.mark(selectedOption,optionMarks,el.dataset.optionMark,el.dataset.markKind);selectedOption=next.answer;const task=saveOptionMarks(q.id,next.marks);renderDetail(q);task.then(ok=>{if(!ok)toast('选项标记尚未保存，请导出备份');});});
    $('detail').querySelector('[data-clear-option-marks]')?.addEventListener('click',()=>{captureNote();const task=saveOptionMarks(q.id,{});renderDetail(q);task.then(ok=>{if(!ok)toast('选项标记尚未保存，请导出备份');});});
    $('detail').querySelectorAll('[data-mark]').forEach(el=>el.addEventListener('click',()=>recordAttempt(q,el.dataset.mark)));
    $('openSameFamily').addEventListener('click',()=>openFamily(spec.id));
    $('restorePracticeQuestion')?.addEventListener('click',async event=>{
      const button=event.currentTarget;
      button.disabled=true;
      if(await setPracticeExcluded(q.id,false)){renderQuestions();toast('已恢复刷题。');}
      else button.disabled=false;
    });
    $('answerToggle').addEventListener('click',()=>{captureNote();showAnswer=!showAnswer;renderDetail(q)});
    if($('imageToggle')) $('imageToggle').addEventListener('click',()=>{captureNote();showImage=!showImage;renderDetail(q)});
    if($('checkChoice'))$('checkChoice').addEventListener('click',async()=>{
      if(!selectedOption){toast('请先选择选项');return;}
      const key=answerChoice(q);if(!key){showAnswer=true;renderDetail(q);toast('该题答案不适合自动判分，请对照原图后手动记录');return;}
      captureNote();showAnswer=true;const ok=await recordAttempt(q,selectedOption===key?'会了':'不会');if(q.id===chosenId)$('detail').querySelector('.marked-options')?.scrollIntoView({block:'center',behavior:'smooth'});if(ok)toast(selectedOption===key?'本次答案正确，复练已保存':'本次答案不正确，复练已保存');
    });
    $('savePersonal').addEventListener('click',async()=>{
      state.edits[q.id]={...(state.edits[q.id]||{}),personal:$('personalNote').value,modifiedAt:nowISO()};
      const ok=await save();if(ok)delete personalDrafts[q.id];toast(ok?'个人备注已保存':'备注仍在本页，尚未保存；请立即导出备份');
    });
    const ids=getFiltered().map(x=>x.id),i=ids.indexOf(q.id);
    $('prevQuestion').disabled=i<=0; $('nextQuestion').disabled=i<0||i>=ids.length-1;
    $('prevQuestion').addEventListener('click',()=>select(ids[i-1]));
    $('nextQuestion').addEventListener('click',()=>select(ids[i+1]));
  }
  function renderQuestions(){
    if(view==='completed'){
      const groups=window.KnowledgeCore.build(all().map(q=>({...q,point:pointOf(q)})),displayEvents,wrongCount);
      window.KnowledgeUI.render($('completedKnowledge'),groups,knowledgeSelection,id=>{clearSearchPreserveTopic();knowledgeSelection=id;chosenId='';renderQuestions();},()=>{knowledgeSelection='';chosenId='';renderQuestions();});
    }
    const qs=getFiltered();
    const hidden=familyGroups().filter(g=>g.hidden).reduce((n,g)=>n+g.members.length,0);
    $('familyNotice').textContent=view==='completed'?'已完成的原题与复练集中在这里：按已会、已订正、未掌握及原答留存情况归类，每题可看原答和核定依据。历史始终保留。':$('showCompleted').checked?'已手动显示正确题；日常练习仍只安排错题。':`正确题默认隐藏，搜索和选择题型也不会自动展开。原题可手动显示。`;
    if(!qs.some(q=>q.id===chosenId)){chosenId=qs[0]?.id||'';selectedOption='';showAnswer=false;showImage=false;}
    const total=all().length;
    $('listCountNote').textContent=`当前列表显示 ${qs.length} / 全部 ${total} 题。${view==='archive'?'正确题按下方开关隐藏。':view==='review'?'这里只显示仍待复习的题。':'这里只显示已完成的原始作答与复练。'}搜索、学科等筛选会进一步减少列表数量。`;
    renderList(qs);renderDetail(qs.find(q=>q.id===chosenId));
  }
  function select(id){
    const question=listedQuestions.get(id);
    if(!question||chosenId===id)return;
    chosenId=id;gradedPin='';autoSavedChoice='';selectedOption='';showAnswer=false;showImage=false;
    const list=$('questionList');
    const previous=list.querySelector('.q-item.active');
    previous?.classList.remove('active');
    previous?.setAttribute('aria-selected','false');
    const selected=list.querySelector('[data-qid="'+CSS.escape(id)+'"]');
    selected?.classList.add('active');
    selected?.setAttribute('aria-selected','true');
    renderDetail(question);
    if(window.matchMedia('(max-width:700px)').matches)$('detail').scrollIntoView({behavior:'smooth',block:'start'});
  }
  $('questionList').addEventListener('click',event=>{
    const row=event.target.closest('[data-qid]');
    if(row)select(row.dataset.qid);
  });
  async function saveOptionMarks(id,value){const q=all().find(q=>q.id===id);if(!q)return false;state.edits[id]={...(state.edits[id]||{}),optionMarks:window.OptionCore.normalize(value,Object.keys(q.options||{})),modifiedAt:nowISO()};return save();}
  async function recordAttempt(q,result){
    if(!practiceAllowed(q)){toast('题目尚有缺项，请核对原题；历史记录保留。');return false;}
    const n=$('reviewNote')?.value||'';
    const a={eventId:'event-'+Date.now()+'-'+Math.random().toString(36).slice(2),at:nowISO(),result,answer:selectedOption,note:n,optionMarks:window.OptionCore.normalize(questionEdit(q,'optionMarks'),Object.keys(q.options||{}))};
    state.attempts[q.id]=[...(Array.isArray(state.attempts[q.id])?state.attempts[q.id]:[]),a];
    state.edits[q.id]={...(state.edits[q.id]||{}),notes:n,modifiedAt:nowISO()};
    delete noteDrafts[q.id];
    const ok=await save();if(ok)window.SubmittedPhrases?.queueQuestion(q,a);updateSummary();refreshFamilyFilters();renderQuestions();toast(ok?'本次复练已保存，可在顶部对照答案':'本次记录仍在本页，尚未保存；请立即导出备份');return ok;
  }
  function renderStats(){
    const qs=all();renderFamilyReport(qs);const grouped=new Map();
    for(const q of qs){const key=q.subject+'｜'+topicOf(q);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(q);}
    $('topicReport').innerHTML='<h3>章节与当前掌握</h3><p class="description">同一章节集中统计，展开查看考点。历史错误永久保留；连续做对指最近两次复练均标记会了。</p>'+[...grouped.entries()].map(([key,items])=>{
      const wrong=items.filter(isMistake).length;const states=new Map();for(const q of items){const name=currentState(q);states.set(name,(states.get(name)||0)+1);}
      const points=new Map();for(const q of items){const name=pointOf(q);if(!points.has(name))points.set(name,[]);points.get(name).push(q);}
      return `<div class="topic-row"><div class="topic-stats"><strong>${escape(key)}</strong><span>${items.length} 道独立题</span></div><p class="fine-note">错题池 ${wrong} · 待复习 ${items.filter(needReview).length}</p><div class="pills">${[...states].map(([name,n])=>`<span class="pill">${escape(name)} ${n}</span>`).join('')}</div><details class="point-details"><summary>展开内部考点</summary>${[...points].map(([name,list])=>`<div class="point-summary"><span>${escape(name)}</span><span>${list.length}题 · 曾错${list.filter(isMistake).length}</span></div>`).join('')}</details></div>`;
    }).join('');
    const errors=qs.filter(isMistake);
    $('errorReport').innerHTML='<h3>错因汇总</h3><p class="description">数学依据备注与现有分析归纳；计算机与英语按错题涉及的知识点归类；英语判分争议单列，不推断未提供的个人原因。每题只计一类，原始记录保留。</p>'+errorCategories.map(c=>{const list=errors.filter(q=>errorCause(q)===c);if(!list.length)return '';return `<div class="error-line"><div class="topic-stats"><strong>${escape(c)}</strong><button type="button" class="mini-link" data-cause="${escape(c)}">查看 ${list.length} 题</button></div><small>仍待复习 ${list.filter(needReview).length} 题</small></div>`;}).join('');
    const native=q=>window.IndividualAudit.nativeEvents(q,attempts(q)),events=qs.flatMap(native),latest=qs.map(q=>native(q).at(-1)).filter(a=>a&&['会了','不会'].includes(a.result));
    const resolved=window.ReviewPolicy.summary(qs,attempts);
    const rate=(right,total)=>total?(100*right/total).toFixed(1)+'%':'暂无记录';
    $('reviewReport').innerHTML=`<h3>复练进步与复习顺序</h3><div class="record-strip"><div class="record-box"><span class="mini-label">独立题目</span><strong>${qs.length}</strong></div><div class="record-box"><span class="mini-label">已保存来源 / 作答记录</span><strong>${raw().length} + ${events.length} 次复练</strong></div><div class="record-box"><span class="mini-label">最近复练正确率（每题最后一次）</span><strong>${rate(latest.filter(a=>a.result==='会了').length,latest.length)}</strong></div></div><p class="description">复练统计只计算有明确记录的真实复练，导入来源与原稿订正不计作新增复练。逐题核定：已判对/订正 ${resolved.correct}，原答不正确 ${resolved.mistake}，已完成但原答未留存 ${resolved.recordOnly||0}。没有可靠实际首次作答时间，不再用来源顺序推算首次正确率。</p><div class="tier-list">${['易','中','难'].map(level=>{const list=qs.filter(q=>q.difficulty===level);return `<div class="tier-row"><span class="tier-tag">${level}</span><strong>${list.length} 题</strong><span>错题池 ${list.filter(isMistake).length}</span><span>待复习 ${list.filter(needReview).length}</span></div>`;}).join('')}</div><p class="description">复习顺序：先轮完尚未复练的题，再从最久没练的题开始；刚做错的往后放，不因不会而反复抢占下一轮。最近做对和连续做对单独显示，历史错题数量不因此减少。</p>`;
    $('errorReport').querySelectorAll('[data-cause]').forEach(el=>el.addEventListener('click',()=>{clearSearchPreserveTopic();$('errorCause').value=el.dataset.cause;view='archive';chosenId='';setViewUI();}));
  }
  function clearSearchPreserveTopic(){$('sourceFilter').value='';knowledgeSelection='';methodMistakeIds=null;$('difficulty').value='';if($('showCompleted'))$('showCompleted').checked=!state.ui.hideCorrectQuestions;familySelection='';if($('familyType'))$('familyType').value='';$('currentState').value='';$('errorCause').value='';$('search').value='';$('status').value='';$('subject').value='';populateFilters();$('topic').value='';}
  let viewGeneration=0;
  function setViewUI(){viewGeneration++;window.dispatchEvent(new CustomEvent('journal-view-change',{detail:{view}}));renderQuestionsDepth++;try{return renderViewUI();}finally{--renderQuestionsDepth;}}
  function renderViewUI(){
    if(['stats','archive','review','completed'].includes(view)){if(summaryDirty)updateSummary();if(familyFiltersDirty)refreshFamilyFilters();}
    if(view!=='dashboard')$('learningHomeView').replaceChildren();
    if(view!=='notebook')$('learningBookView').replaceChildren();
    $('qualityView').classList.toggle('hidden',view!=='quality');
    $('englishStudyView').classList.toggle('hidden',view!=='english');
    $('learningHomeView').classList.toggle('hidden',view!=='dashboard');$('learningBookView').classList.toggle('hidden',view!=='notebook');
    $('englishEN136View').classList.toggle('hidden',view!=='englishEN136');
    $('mathM115View').classList.toggle('hidden',view!=='mathM115');
    $('computerSpecialView').classList.toggle('hidden',view!=='computer');
    $('r300View').classList.toggle('hidden',view!=='r300');
    if(view==='r300')window.R300Reader.open();
    $('readingView').classList.toggle('hidden',view!=='reading');
    $('listeningView').classList.toggle('hidden',view!=='listening');if(view!=='listening')window.ListeningUI?.pause();
    document.querySelectorAll('[data-view]').forEach(btn=>btn.classList.toggle('selected',btn.dataset.view===view||(btn.dataset.view==='english'&&['reading','listening'].includes(view))||(view==='practice'&&btn.dataset.view===(state.ui.studySession?.dailyNew?'daily':'home'))));
    window.DeskUI.sync(view);
    $('statsView').classList.toggle('hidden',view!=='stats');$('questionsView').classList.toggle('hidden',!['archive','review','completed'].includes(view));
    $('newDailyView').classList.toggle('hidden',view!=='daily');
    $('homeView').classList.toggle('hidden',view!=='home');$('practiceView').classList.toggle('hidden',view!=='practice');
    document.body.classList.toggle('study-view',view==='daily'||view==='home'||view==='practice');
    document.body.classList.toggle('practice-view',view==='practice');
    $('libraryView').classList.toggle('hidden',view!=='library');$('personalizeView').classList.toggle('hidden',view!=='personalize');
    document.body.classList.toggle('personal-view',view==='library'||view==='personalize');
    if(view==='quality'){$('qualityView').innerHTML=window.QuestionQualityUI.render(all());return;}
    if(view==='dashboard'){window.LearningBookUI.renderDashboard();window.JournalAppearance.apply();return;}
    if(view==='notebook'){window.LearningBookUI.renderBook();window.JournalAppearance.apply();return;}
    if(['mathM115','computer','english','reading','listening'].includes(view)&&!window.FeatureLoader.ready(view)){loadView(view,viewGeneration);return;}
    if(view==='englishEN136'){
      const host=$('englishEN136View');
      if(!host.firstElementChild){
        const reader=document.createElement('iframe');
        reader.title='2027 新版英语专项';
        reader.src='english-2027/index.html?v=high-13-14';
        host.append(reader);
      }
      return;
    }
    if(view==='mathM115'){window.MathM115Reader.render();window.JournalAppearance.apply();return;}
    if(view==='computer'){window.ComputerSpecialUI.render();return;}
    if(view==='english'){window.EnglishStudyUI.render();window.JournalAppearance.apply();return;}
    if(view==='reading'){window.ReadingUI.render();window.JournalAppearance.apply();return;}
    if(view==='listening'){window.ListeningUI.render();window.JournalAppearance.apply();return;}
    if(view==='daily'){window.DailyNewUI.render();window.JournalAppearance.apply();return;}
    if(view==='library'){window.LibraryUI.render();return;}
    if(view==='personalize'){window.PersonalizeUI.render();return;}
    if(view==='daily'||view==='home'||view==='practice'){window.StudyUI.render(view);window.JournalAppearance.apply();return;}
    $('listEyebrow').textContent=view==='review'?'REVIEW':'ARCHIVE';
    $('listHeading').textContent=view==='completed'?'已完成记录':view==='review'?'待练错题与不确定题':'题目目录';
    $('completedGroups').classList.toggle('hidden',view!=='completed');$('completedKnowledge').classList.toggle('hidden',view!=='completed');
    if(view==='completed'){const done=all().filter(hasCompleted);$('completedGroups').innerHTML=['','已会','已订正','未掌握','原答未留存','题源问题','不确定','先对后错'].map(name=>`<button class="mini-link ${completedCategory===name?'selected':''}" type="button" data-completed-category="${name}">${name||'全部完成'} · ${done.filter(q=>!name||(name==='先对后错'?hasRegression(q):completedCategoryOf(q)===name)).length}</button>`).join('');$('completedGroups').querySelectorAll('[data-completed-category]').forEach(el=>el.onclick=()=>{completedCategory=el.dataset.completedCategory;chosenId='';setViewUI();});}
    if(view==='stats')window.WeaknessUI.render();else renderQuestions();
  }
  function loadView(target,generation){
    const ids={mathM115:'mathM115View',computer:'computerSpecialView',english:'englishStudyView',reading:'readingView',listening:'listeningView'},host=$(ids[target]);
    host.innerHTML='<div class="learn-empty-note" role="status" aria-live="polite"><p>正在加载专题资料…首次打开需要一点时间。</p></div>';
    window.FeatureLoader.ensure(target).then(()=>{if(view===target&&viewGeneration===generation)setViewUI();}).catch(()=>{
      if(view!==target||viewGeneration!==generation)return;
      host.innerHTML='<div class="learn-empty-note" role="alert"><p>专题资料暂时未能加载。请检查网络后重试，已有学习记录仍保留。</p><button type="button" class="btn primary" data-feature-retry>重新加载</button></div>';
      host.querySelector('[data-feature-retry]').onclick=()=>{if(view===target)setViewUI();};
    });
  }
  function changeView(v){window.ComputerSpeech?.cancel();if(v==='daily')v='notebook';if(['library','stats','quality'].includes(v))v='dashboard';gradedPin='';methodMistakeIds=null;completedCategory='';clearSearchPreserveTopic();view=v;chosenId='';selectedOption='';showAnswer=false;showImage=false;setViewUI();if(['dashboard','notebook','daily','home','practice','library','personalize','listening','reading','computer','english','mathM115','englishEN136'].includes(v))window.scrollTo({top:0,behavior:'auto'});}
  async function addQuestion(form){
    let f=new FormData(form);let v=k=>String(f.get(k)||'').trim();
    if(!v('stem')||!v('topic')||!v('subject')){toast('请填写学科、专题和完整题干');return;}
    const seq=all().length+1,id='CQZSB-CUSTOM-'+Date.now()+'-'+Math.random().toString(36).slice(2,6);
    const options={};for(const x of 'ABCD')if(v(x))options[x]=v(x);
    const q={id,seq,batch:'手动录入',archivedAt:new Date().toISOString().slice(0,10),subject:v('subject'),topic:v('topic'),point:v('point'),type:v('type'),stem:v('stem'),options,sourceAnswer:v('answer'),verifiedAnswer:'',answerQuality:'手动录入，未独立核查',ownAnswer:v('ownAnswer'),firstStatus:v('firstStatus'),memo:v('memo'),analysis:'',questionNote:'',needsReview:v('firstStatus')!=='正确',issue:!v('answer'),guessed:false,related:'',image:'',source:v('source'),sourceNo:'手动添加',difficulty:v('difficulty')||'中',canonicalId:id,sourceImageRefs:[],custom:true};
    state.custom.push(q);const ok=await save();form.reset();$('addDialog').close();populateFilters();view='archive';chosenId=q.id;clearSearchPreserveTopic();updateSummary();refreshFamilyFilters();setViewUI();toast(ok?'题目已添加并保存。':'题目已添加到本页，尚未保存；请立即导出备份。');
  }
  async function exportJson(){
    await window.FeatureLoader.flush();
    await window.FeatureLoader.ensure('computer');
    const backup={gong8Shared:await Gong8ClozeSync.snapshot(),format:'cqzsb-personal-journal-backup-v1',exportedAt:nowISO(),description:'个人刷题记录中心：基础题目 + 新增题目 + 历次复习 + 个性备注',baseRecordCount:base.length,records:all(),state,wordLink:window.WordLink?.snapshot()};
    const recovery=persistence.getRecovery();if(recovery.length)backup.storageRecovery=recovery;
    const blob=new Blob([JSON.stringify(backup,null,2)],{type:'application/json;charset=utf-8'});
    const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='专升本_刷题记录备份_'+new Date().toISOString().slice(0,10)+'.json';document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1000);toast('完整 JSON 备份已导出。换浏览器或更换新版前请保存好。');return true;
  }
  async function resetLearningRecords(){
    if(resetInProgress)return;
    if(!window.confirm('准备清空本学习册的个人学习记录。会清除作答、错次、个人笔记、生词待发送、阅读／听力／作文进度和每日安排；题库、教材资料及手工公式／词汇资料保留，独立 B226 单词程序不受影响。接下来先导出完整备份，是否继续？'))return;
    const button=$('resetLearningButton');button.disabled=true;
    try{
      await exportJson();
      if(!window.confirm('已发起完整 JSON 备份下载。请确认备份已保存，再清空本学习册的个人记录。清空后原图内嵌的旧成绩也不再计入，新做的题仍会正常记录。确定现在清空并重新开始吗？'))return;
      await window.FeatureLoader.flush();await persistence.flush();
      window.ComputerSpeech?.cancel();window.ListeningUI?.pause();
      const next=window.PersonalHistory.reset(state);resetInProgress=true;
      if(!await persistence.replace(next)){resetInProgress=false;toast('未能保存清空结果，原记录仍保留；请重试或保留刚导出的备份。');return;}
      state=next;window.PersonalHistory.setCleanStart(true);
      const pendingCleared=window.WordLink?.resetPending();
      if(pendingCleared===false){resetInProgress=false;toast('学习记录已清空，但待发送生词未能清理，请保留备份并重试。');return;}
      window.location.reload();
    }catch(error){resetInProgress=false;toast('未能完成清空，请保留备份并重试。');}
    finally{if(!resetInProgress)button.disabled=false;}
  }
  function normaliseImported(q){
    if(!q||typeof q!=='object'||Array.isArray(q))return null;
    let daily={};if(q.dailyNew){try{window.DailyNewCore.validateBank([q]);daily={dailyNew:true,dailyDate:q.dailyDate,dailyRole:q.dailyRole,section:q.section,skillTag:q.skillTag,mathLesson:q.mathLesson,englishLesson:q.englishLesson,scoringPoints:q.scoringPoints};}catch{return null;}}
    return window.QuestionQuality.prepareImported({...q,...daily,id:String(q.id||'CQZSB-IMPORTED-'+Date.now()+'-'+Math.random().toString(36).slice(2)),seq:q.seq||all().length+1,batch:q.batch||'导入题目',archivedAt:q.archivedAt||new Date().toISOString().slice(0,10),subject:q.subject||'未分类',topic:q.topic||'未分类',point:q.point||'',type:q.type||'其他',stem:String(q.stem||''),options:q.options&&typeof q.options==='object'?q.options:{},sourceAnswer:q.sourceAnswer||'',verifiedAnswer:q.verifiedAnswer||'',answerQuality:q.answerQuality||'导入题目，未人工核查',ownAnswer:q.ownAnswer||'',firstStatus:q.firstStatus||'待核查',memo:q.memo||'',analysis:q.analysis||'',questionNote:q.questionNote||'',sourceGradingDispute:!!q.sourceGradingDispute,userCorrection:q.userCorrection||'',platformStatus:q.platformStatus||'',autoGradeDisabled:!!q.autoGradeDisabled,referenceUrl:q.referenceUrl||'',needsReview:!!q.needsReview,issue:!!q.issue,guessed:!!q.guessed,related:q.related||'',image:q.image||'',source:q.source||'',sourceNo:q.sourceNo||'导入',custom:true,canonicalId:q.canonicalId||q.id,difficulty:q.difficulty||'中',sourceImageRefs:Array.isArray(q.sourceImageRefs)?q.sourceImageRefs:[],...(window.QuestionAssist?.sourceFields(q)||{})});
  }
  let importBusy=false;
  async function importJson(file){
    if(importBusy)return;importBusy=true;
    const shell=document.querySelector('.app-shell'),busyNotice=document.createElement('div');if(shell)shell.inert=true;busyNotice.className='v3-import-busy';busyNotice.setAttribute('role','status');busyNotice.textContent='正在核对导入文件并准备备份，请稍候…';document.body.append(busyNotice);
    let previous,journalCommitted=false;
    try{
    await window.FeatureLoader.flush();
    previous=JSON.parse(JSON.stringify(state));
    let data;try{data=JSON.parse(await file.text());}catch{toast('文件不是有效 JSON 格式');return;}
    if(data?.format==='cqzsb-daily-bank-v1'){try{window.DailyNewCore.validateBank(data.records||data.questions||data.bank||[]);await exportJson();await window.DailyNewUI.importData(data);changeView('daily');}catch(error){toast(error.message);}return;}
    if(!Array.isArray(data)&&!Array.isArray(data?.records)&&!(data?.format==='cqzsb-personal-journal-backup-v1'&&data.state)){toast('未识别的备份格式，当前记录未改变');return;}
    const incomingComputer=data?.state?.ui?.computerSpecial;
    const mergedComputer=incomingComputer?await window.FeatureLoader.mergeComputer(state.ui.computerSpecial,incomingComputer):null;
    let incomingWords=null;if(data.wordLink&&window.PersonalHistory.isCompleteBackup(data)){const current=window.WordLink.snapshot(),pending=Array.isArray(data.wordLink.pending)?data.wordLink.pending:[];pending.forEach(item=>window.WordLinkCore.clean(item.word));const seen=new Set();incomingWords={...current,pending:[...current.pending,...pending].filter(item=>{const k=JSON.stringify(item);if(seen.has(k))return false;seen.add(k);return true;}),receipts:{...(data.wordLink.receipts||{}),...(current.receipts||{})}};}
    await exportJson();
    const knownIds=new Set(raw().map(q=>q.id));let newCount=0,newEvents=0,duplicates=0,rejected=0;const imported=[];
    const inputs=Array.isArray(data)?data : [...(Array.isArray(data.records)?data.records:[]),...(Array.isArray(data.state?.custom)?data.state.custom:[])];
    for(const q0 of inputs){
      if(q0&&knownIds.has(String(q0.id))){duplicates++;continue;}
      const q=normaliseImported(q0);if(!q){rejected++;continue;}if(knownIds.has(q.id)){duplicates++;continue;}
      if(removedIds.has(q.id)||removedIds.has(q.canonicalId))continue;
      state.custom.push(q);imported.push(q);knownIds.add(q.id);newCount++;
    }
    if(data.format==='cqzsb-personal-journal-backup-v1' && data.state){
      const other=data.state;
      const completeRestore=window.PersonalHistory.isCompleteBackup(data);
      if(completeRestore)state.custom=window.PersonalHistory.restoreCustom(state.custom,other.custom);
      if(completeRestore){
        // Retired questions stay outside practice, but their original records remain exportable.
        const activeCustom=new Set(state.custom.map(q=>q.id));
        const archived={...(other.ui?.backupRetiredCustom||{}),...(state.ui.backupRetiredCustom||{})};
        for(const q of other.custom||[])if(q?.id&&!activeCustom.has(q.id))archived[q.id]=JSON.parse(JSON.stringify(q));
        state.ui.backupRetiredCustom=archived;
        // Keep the original portable objects even when active queue normalization changes derived fields.
        const originals={...(other.ui?.backupOriginalCustom||{}),...(state.ui.backupOriginalCustom||{})};
        for(const q of other.custom||[])if(q?.id&&!Object.hasOwn(originals,q.id))originals[q.id]=JSON.parse(JSON.stringify(q));
        state.ui.backupOriginalCustom=originals;
      }
      state.ui.cleanStart=window.PersonalHistory.backupCleanStart(state,data);
      window.PersonalHistory.setCleanStart(state.ui.cleanStart);
      // Independent vocabulary queue commits only after the journal is saved.
      if(other.ui?.learningBook)state.ui.learningBook=window.LearningBookCore.merge(state.ui.learningBook,other.ui.learningBook);
      if(other.ui?.mathM115){await window.FeatureLoader.ensure('mathM115');state.ui.mathM115=window.MathM115Reader.merge(state.ui.mathM115,other.ui.mathM115);}
      if(mergedComputer)state.ui.computerSpecial=mergedComputer;
      if(other.ui?.englishStudy)state.ui.englishStudy=window.EnglishStudyCore.merge(state.ui.englishStudy,other.ui.englishStudy);
      if(other.ui?.readingPractice)state.ui.readingPractice=window.FeatureLoader.mergeReading(state.ui.readingPractice,other.ui.readingPractice);
      if(other.ui?.listeningVocabulary)state.ui.listeningVocabulary=window.ListeningVocabCore.merge(state.ui.listeningVocabulary,other.ui.listeningVocabulary);
      if(other.ui?.listeningRoute)state.ui.listeningRoute=window.ListeningRouteCore.merge(state.ui.listeningRoute,other.ui.listeningRoute);
      if(other.ui?.listeningPractice)state.ui.listeningPractice=window.ListeningCore.merge(state.ui.listeningPractice,other.ui.listeningPractice);
      state.library=window.PersonalCore.mergeLibrary(state.library,other.library);
      if(other.ui?.appearance){const appearance=window.PersonalCore.appearance(other.ui.appearance);if(appearance.updatedAt>=(state.ui.appearance?.updatedAt||'')){state.ui.appearance=appearance;window.JournalAppearance.restore(appearance);}}
      if(!state.ui.dailyPreferences&&other.ui?.dailyPreferences)state.ui.dailyPreferences=other.ui.dailyPreferences;
      if(other.ui?.sessionArchive&&typeof other.ui.sessionArchive==='object')state.ui.sessionArchive={...other.ui.sessionArchive,...(state.ui.sessionArchive||{})};
      if(other.ui?.dailyNew){const incoming=other.ui.dailyNew,current=state.ui.dailyNew||{};let bank=current.bank||[];try{bank=window.DailyNewCore.validateBank([...(current.bank||[]),...(incoming.bank||[])]);}catch{}state.ui.dailyNew={...incoming,...current,days:{...(incoming.days||{}),...(current.days||{})},bank};}
      if(other.attempts&&typeof other.attempts==='object'){
        for(const [id,events] of Object.entries(other.attempts)){
          if(!knownIds.has(id)||!Array.isArray(events))continue;
          const existing=state.attempts[id]||[],evIDs=new Set(existing.map(e=>e.eventId||e.at+'-'+e.result+'-'+e.answer));
          for(const ev of events){if(!ev||typeof ev!=='object')continue;const key=ev.eventId||ev.at+'-'+ev.result+'-'+ev.answer;
            if(!evIDs.has(key)){existing.push(ev);evIDs.add(key);newEvents++;}
            else{
              // An imported historical event can restore an answer omitted by the seed.
              const prior=existing.find(row=>(row.eventId||row.at+'-'+row.result+'-'+row.answer)===key);
              if(prior&&prior.result===ev.result&&!String(prior.answer??'').trim()&&String(ev.answer??'').trim())prior.answer=ev.answer;
            }
          }
          existing.sort(window.CompletionCore.compare);state.attempts[id]=existing;
        }
      }
      if(other.edits&&typeof other.edits==='object')for(const [id,edit] of Object.entries(other.edits)){
        if(!knownIds.has(id)||!edit)continue;
        state.edits[id]=window.PersonalHistory.restoreEdit(state.edits[id],edit,completeRestore);
      }
      refreshChapterQuestions();
      // Restore portable study progress into an empty installation without replacing an active round.
      if(!state.ui.studySession&&other.ui?.studySession){
        const restored=window.StudyCore.restore(other.ui.studySession,all().map(q=>({...q,mistake:isMistake(q)})));
        if(restored)state.ui.studySession=restored;
      }

    }
    if(!newCount&&!newEvents && data.format!=='cqzsb-personal-journal-backup-v1'){toast(`没有新增：重复 ${duplicates} 条，非题目内容 ${rejected} 条。原记录保留。`);return;}
    window.StudyUI.reset();const ok=await save();journalCommitted=ok;populateFilters();refreshFamilyFilters();updateSummary();setViewUI();toast(ok?`导入已保存：新增 ${newCount}，合并复练 ${newEvents}，重复 ${duplicates}，非题目 ${rejected}。`:'已读入当前页面，但浏览器未能保存；请立即导出备份。');
    if(ok&&data.format==='cqzsb-personal-journal-backup-v1'){
      await window.FeatureLoader.ensure('computer');
      await Gong8ClozeSync.restore(data.gong8Shared);
      await window.ComputerSpecialUI.reconcile();
      if(view==='computer')window.ComputerSpecialUI.render();
    }
    if(ok&&incomingWords&&!window.WordLink.restorePersonal(incomingWords))toast('题目记录已保存；生词待发送队列未能保存，请保留导入文件。');
    window.V3Shell.importResult({saved:ok,added:newCount,events:newEvents,duplicates,rejected,quality:window.QuestionQualityUI.summary(imported)});
    }catch(error){if(journalCommitted){toast('导入记录已保存，但后续显示未完成，请刷新查看：'+error.message);}else{if(previous)state=previous;renderQuestionsCache=null;window.PersonalHistory.setCleanStart(state.ui?.cleanStart===true);window.StudyUI.reset();setViewUI();toast('导入未完成，已保留原记录：'+error.message);}}
    finally{importBusy=false;if(shell)shell.inert=false;busyNotice.remove();}
  }
  $('showCompleted').checked=!state.ui.hideCorrectQuestions;
  $('showCompleted').addEventListener('change',async()=>{state.ui.hideCorrectQuestions=!$('showCompleted').checked;renderQuestions();await save();});
  $('familyType').addEventListener('change',()=>{familySelection=$('familyType').value;renderQuestions();});
  $('topic').addEventListener('change',()=>{knowledgeSelection='';familySelection='';$('familyType').value='';refreshFamilyFilters();renderQuestions();});
  $('difficulty').addEventListener('change',()=>renderQuestions());
  $('sourceFilter').addEventListener('change',()=>{chosenId='';renderQuestions();});
  document.querySelectorAll('.nav-tab[data-view]').forEach(btn=>btn.addEventListener('click',()=>changeView(btn.dataset.view)));
  ['search','status','currentState','errorCause'].forEach(id=>$(id).addEventListener(id==='search'?'input':'change',()=>renderQuestions()));
  $('subject').addEventListener('change',()=>{knowledgeSelection='';familySelection='';$('familyType').value='';$('errorCause').value='';populateFilters();refreshFamilyFilters();renderQuestions()});
  $('clearFilters').addEventListener('click',()=>{clearSearchPreserveTopic();renderQuestions()});
  $('exportButton').addEventListener('click',exportJson);
  $('resetLearningButton').addEventListener('click',resetLearningRecords);
  $('importButton').addEventListener('click',()=>$('importFile').click());
  $('importFile').addEventListener('change',async e=>{if(e.target.files?.[0])await importJson(e.target.files[0]);e.target.value='';});
  $('addButton').addEventListener('click',()=>$('addDialog').showModal());
  document.querySelectorAll('[data-close]').forEach(el=>el.addEventListener('click',()=>$((el.dataset.close)).close()));
  $('addForm').addEventListener('submit',e=>{e.preventDefault();addQuestion(e.target)});
  document.addEventListener('keydown',e=>{
    const tag=document.activeElement?.tagName?.toLowerCase();if(['input','textarea','select'].includes(tag)||['stats','home','practice','library','personalize'].includes(view)||document.querySelector('dialog[open]')||e.ctrlKey||e.altKey||e.metaKey)return;
    const ids=getFiltered().map(x=>x.id),i=ids.indexOf(chosenId);
    if(e.key==='ArrowRight'&&i<ids.length-1){e.preventDefault();select(ids[i+1])}
    if(e.key==='ArrowLeft'&&i>0){e.preventDefault();select(ids[i-1])}
  });
  function openArchivedQuestion(id){id=all().find(q=>q.aliases.includes(id))?.id||id;document.querySelectorAll('dialog[open]').forEach(d=>d.close());clearSearchPreserveTopic();$('showCompleted').checked=true;$('search').value=id;view='archive';chosenId=id;gradedPin='';autoSavedChoice='';selectedOption='';showAnswer=false;showImage=false;setViewUI();$('detail').scrollIntoView({block:'start'});}
  window.DeskUI.init({navigate:changeView,questions:()=>all(),resources:()=>[],openQuestion:openArchivedQuestion});
  window.LibraryUI.init({questions:()=>all(),openQuestion:openArchivedQuestion,getLibrary:()=>state.library,async saveLibrary(value){state.library=window.PersonalCore.normalizeLibrary(value);return save();},navigate:changeView,toast});
  window.addEventListener('journal-appearance-change',async e=>{
    state.ui.appearance=window.PersonalCore.appearance(e.detail.settings);
    const ok=await save();const label=$('appearanceSaveStatus');if(label)label.textContent=ok?'外观已保存，也会随完整 JSON 备份导出。':'外观已应用，但尚未保存，请导出备份。';
    if(!ok)toast('外观尚未保存，请导出备份以保留设置。');
  });
  window.StudyUI.init({
    getOptionMarks:id=>{const q=all().find(row=>row.id===id);return q?questionEdit(q,'optionMarks')||{}:{};},saveOptionMarks,
    questions:(subject='')=>{if(!practiceQuestionsCache)practiceQuestionsCache=new Map();if(practiceQuestionsCache.has(subject))return practiceQuestionsCache.get(subject);const rows=all().filter(q=>(!subject||q.subject===subject)&&practiceAllowed(q)).map(q=>({...q,topic:topicOf(q),firstRecordedStatus:q.subject==='高等数学'?mathFirstStatus(q):'',paperStatus:q.subject==='高等数学'?paperProgress(q):'',paperRedoPending:q.subject==='高等数学'&&paperRedoPending(q),current:currentState(q),wrongCount:wrongCount(q),review:needReview(q),mistake:isMistake(q),events:attempts(q),audit:hasAuditIssue(q)}));practiceQuestionsCache.set(subject,rows);return rows;},
    excludeQuestion:(id,currentSession)=>setPracticeExcluded(id,true,currentSession),
    getSession:()=>state.ui.studySession,
    preferences:()=>state.ui.dailyPreferences||{},
    async savePreferences(value){state.ui.dailyPreferences=value;return save();},
    getSectionSessions(subject){return [state.ui.studySession,...Object.values(state.ui.sessionArchive||{})].filter(s=>s?.bookSection?.subject===subject);},
    getSectionSession(subject,code){const matches=s=>s?.bookSection?.subject===subject&&s.bookSection.code===code;return matches(state.ui.studySession)?state.ui.studySession:Object.values(state.ui.sessionArchive||{}).filter(matches).sort((a,b)=>String(b.startedAt).localeCompare(String(a.startedAt)))[0];},
    getPaperRedoSession(code){
      return [state.ui.studySession,...Object.values(state.ui.sessionArchive||{})].filter(s=>s?.paperRedoCode===code).sort((a,b)=>String(b.startedAt).localeCompare(String(a.startedAt)))[0];
    },
    async saveSession(value){const old=state.ui.studySession;if(old?.id&&value?.id!==old.id&&(old.bookSection||value?.bookSection||old.sourceSection||value?.sourceSection||old.paperRedoCode||value?.paperRedoCode)){state.ui.sessionArchive=state.ui.sessionArchive||{};state.ui.sessionArchive[old.id]={...old,archivedAt:nowISO()};}state.ui.studySession=value;return save();},
    async commit(session,id,event){
      const q=all().find(q=>q.id===id&&practiceAllowed(q));
      if(!q)return false;
      const events=Array.isArray(state.attempts[id])?state.attempts[id]:[];
      state.attempts[id]=[...events.filter(a=>a.eventId!==event.eventId),event];
      state.edits[id]={...(state.edits[id]||{}),notes:event.note,modifiedAt:event.at};
      state.ui.studySession=session;
      const ok=await save();if(ok)window.SubmittedPhrases?.queueQuestion(q,event);updateSummary();refreshFamilyFilters();return ok;
    },
    navigate:changeView,toast
  });
  const dailyQuestions=()=>dailyQuestionsCache||(dailyQuestionsCache=all().map(q=>({...q,events:attempts(q),wrongCount:wrongCount(q),initialCorrect:(q.occurrences||[q]).some(o=>(state.edits[o.id]?.firstStatus??o.firstStatus)==='正确')})));
  window.SubmittedPhrases?.init({questions:dailyQuestions});
  window.ListeningVocabUI.init({get:()=>state.ui.listeningVocabulary||{},async save(value){state.ui.listeningVocabulary=window.ListeningVocabCore.normalise(value);return save();}});
  window.FeatureLoader.register('listening',()=>{
  window.ListeningRoute.init({get:()=>state.ui.listeningRoute||{},async save(value){state.ui.listeningRoute=window.ListeningRouteCore.normalise(value);return save();}});
  window.ListeningUI.init({get:()=>state.ui.listeningPractice||{},async save(value){state.ui.listeningPractice=window.ListeningCore.normalise(value);return save();}});
  });
  window.FeatureLoader.register('english',()=>{
  const forms=window.HOUSEPLANTS_WRITING_FORMS||[],knownForms=new Set((window.WRITING_PRACTICE_DATA||[]).map(x=>x.id));window.WRITING_PRACTICE_DATA=[...(window.WRITING_PRACTICE_DATA||[]),...forms.filter(x=>!knownForms.has(x.id))];
  window.WritingPractice.init({get:()=>state.ui.englishStudy||{},stage:value=>{state.ui.englishStudy=window.EnglishStudyCore.normalise(value);},persist:()=>save()});
  window.EnglishStudyUI.init({get:()=>state.ui.englishStudy||{},save:async value=>{state.ui.englishStudy=window.EnglishStudyCore.normalise(value);return save();},navigate:changeView,questions:()=>all().map(q=>({...q,topic:topicOf(q)})),openQuestions:topic=>{changeView('archive');$('subject').value='英语';populateFilters();$('topic').value=topic;$('showCompleted').checked=true;renderQuestions();},async openSource(item){const target=item.source==='reading'?'reading':'listening';const origin=view;try{await window.FeatureLoader.ensure(target);if(view!==origin)return;await window.FeatureLoader.flush();if(target==='reading')window.ReadingUI.focusSentence(item.group,item.sentence);else window.ListeningUI.focusSentence(item.group,item.sentence);changeView(target);}catch{toast('原句资料加载失败，请检查网络后重试。');}}});
  });
  window.FeatureLoader.register('reading',()=>{
  document.addEventListener('open-chapter-reading',()=>changeView('reading'));
  window.ReadingUI.init({openChapter:type=>window.StudyUI.startReadingSection(type),chapterCounts:()=>window.StudyUI.readingSectionCounts(),get:()=>state.ui.readingPractice||{},stage:value=>{state.ui.readingPractice=value;},persist:()=>save(),async save(value){state.ui.readingPractice=value;return save();}});
  });
  window.FeatureLoader.register('mathM115',()=>window.MathM115Reader.init({get:()=>state.ui.mathM115,linkedQuestion:id=>exampleQuestionLinks[id]?.[0],openQuestion:openArchivedQuestion,save:value=>{state.ui.mathM115=value;return save();}}));
  window.FeatureLoader.register('computer',async()=>{
  const before=await window.Gong8ClozeSync.snapshot();
  await new Promise((resolve,reject)=>{
   const req=indexedDB.open('journal-before-gong8-r04',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('backup');
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result,tx=db.transaction('backup','readwrite'),store=tx.objectStore('backup'),check=store.count('before');
    check.onsuccess=()=>{if(!check.result)store.add({state,shared:before,at:Date.now()},'before')};
    tx.oncomplete=()=>{db.close();resolve()};tx.onabort=()=>reject(tx.error);
   };
  });
  window.ComputerSpecialUI.init({openQuestion:openArchivedQuestion,get:()=>state.ui.computerSpecial||{records:{}},save:value=>{state.ui.computerSpecial=value;return save();}});
  await window.ComputerSpecialUI.reconcile();
  });
  window.QuestionCompare.init({questions:dailyQuestions});
  window.WeaknessUI.init({questions:dailyQuestions,plan:()=>state.ui.dailyNew||{days:{},bank:[]},navigate:changeView,openQuestion:id=>{openArchivedQuestion(id);$('showCompleted').checked=true;chosenId=id;renderQuestions();}});
  window.DailyNewUI.init({
    openQuestion:openArchivedQuestion,
    openPicker(){changeView("daily");window.DailyNewUI.showToday();},
    getPlan:()=>state.ui.dailyNew||{version:1,stage:{oldQuestionsCompleted:true,declaredOn:'2026-10-19'},days:{},bank:[]},
    questions:dailyQuestions,
    async savePlan(value){state.ui.dailyNew=value;return save();},
    async installDay(plan,records){const known=new Map(raw().map(q=>[q.id,q]));for(const q of records){if(known.has(q.id)&&window.DailyNewCore.fingerprint(known.get(q.id))!==window.DailyNewCore.fingerprint(q))throw Error('新题编号与原题冲突：'+q.id);}state.custom.push(...records.filter(q=>!known.has(q.id)));state.ui.dailyNew=plan;
      const session=state.ui.studySession,updatedGroup=session?.dailyNew?plan.days?.[session.dailyDate]?.groups?.find(g=>g.subject===session.subject&&session.id==='daily-'+session.dailyDate+'-'+g.subject+'-'+g.section):null;
      if(updatedGroup&&JSON.stringify(session.ids)!==JSON.stringify(updatedGroup.ids)){
        state.ui.sessionArchive=state.ui.sessionArchive||{};state.ui.sessionArchive[session.id+':before-diversity']={...session,archivedAt:nowISO()};
        const results={};for(const id of updatedGroup.ids)if((state.attempts[id]||[]).length)results[id]=state.attempts[id].at(-1);
        const index=updatedGroup.ids.findIndex(id=>!results[id]);state.ui.studySession={...session,ids:[...updatedGroup.ids],results,index:index<0?updatedGroup.ids.length:index};if(index>=0)delete state.ui.studySession.endedAt;
      }
      const ok=await save();populateFilters();refreshFamilyFilters();updateSummary();return ok;},
    async startGroup(day,group,options={}){
      const originalGroupId='daily-'+day.date+'-'+group.subject+'-'+group.section,groupId=originalGroupId+(options.unfinishedOnly?'-unfinished':'');
      const current=state.ui.studySession;
      if(current?.id!==groupId||options.unfinishedOnly||current?.endedAt&&group.ids.some(id=>!(state.attempts[id]||[]).length)){if(current){state.ui.sessionArchive=state.ui.sessionArchive||{};state.ui.sessionArchive[current.id]={...current,archivedAt:nowISO()};}
        const archived=state.ui.sessionArchive?.[groupId]||(options.unfinishedOnly?state.ui.sessionArchive?.[originalGroupId]:null),results={};for(const id of group.ids){const events=state.attempts[id]||[];if(events.length)results[id]=events.at(-1);}
        const index=group.ids.findIndex(id=>!results[id]);state.ui.studySession={...(archived||{}),id:groupId,dailyNew:true,dailyDate:day.date,dailyMode:group.mode,missingChapterPoints:group.missing||[],subject:group.subject,startedAt:archived?.startedAt||nowISO(),ids:[...group.ids],index:index<0?group.ids.length:index,results,drafts:archived?.drafts||{}};if(index>=0)delete state.ui.studySession.endedAt;
      }
      if(await save()){window.StudyUI.reset();changeView('practice');}else toast('练习轮次尚未保存，请重试或导出备份。');
    }
  });
  window.LearningBookUI.init({
    chapterQuestions(subject){if(directoryQuestionsCache.has(subject))return directoryQuestionsCache.get(subject);const rows=all().filter(q=>q.subject===subject).map(q=>({...q,events:attempts(q),firstRecordedStatus:q.subject==='高等数学'?mathFirstStatus(q):'',paperStatus:q.subject==='高等数学'?paperProgress(q):'',wrongCount:wrongCount(q)}));directoryQuestionsCache.set(subject,rows);return rows;},
    active:()=>view,navigate:changeView,getPlan:()=>window.DailyNewUI.currentPlan(state.ui.dailyNew||{days:{}}),getSession:()=>window.DailyNewUI.currentSession(state.ui.studySession,state.ui.dailyNew||{}),getLearning:()=>state.ui.learningBook||{},
    questions:()=>{if(learningBookQuestionsCache)return learningBookQuestionsCache;const skipped=new Set(Object.values(state.ui.dailyNew?.days||{}).flatMap(d=>d.skippedIds||[]));return learningBookQuestionsCache=dailyQuestions().map(q=>({...q,firstRecordedStatus:q.subject==='高等数学'?mathFirstStatus(q):'',point:pointOf(q),topic:topicOf(q),skipped:skipped.has(q.id)}));},
    ensureToday:()=>window.DailyNewUI.ensureToday(),startSubject:subject=>window.DailyNewUI.startSubject(subject),startPoint:id=>window.DailyNewUI.startPoint(id),openQuestion:openArchivedQuestion,
    showToday(){changeView('daily');window.DailyNewUI.showToday();},
    resume(){window.StudyUI.reset();changeView('practice');},
    async saveNote(id,text){const value=window.LearningBookCore.normalise(state.ui.learningBook);value.notes[id]={text:String(text).slice(0,6000),updatedAt:nowISO()};state.ui.learningBook=value;return save();},
    async saveReason(key,value){if(!window.LearningBookCore.reasons.includes(value)||!dailyQuestions().some(q=>(q.events||[]).some(e=>window.LearningBookCore.eventKey(q,e)===key)))return false;const learning=window.LearningBookCore.normalise(state.ui.learningBook);learning.reasons[key]={value,updatedAt:nowISO()};state.ui.learningBook=learning;return save();}
  });
  const proofIDs=new Set(all().flatMap(q=>q.aliases));
  const proof=window.CompletionCore.seed(state,window.PersonalHistory.isCleanStart()?[]:(window.CONFIRMED_PROGRESS||[]).filter(x=>proofIDs.has(x.questionId)));
  const knownEventIds=new Set(Object.values(state.attempts).flatMap(list=>Array.isArray(list)?list.map(event=>event.eventId):[]));
  let restoredHistoryCount=0;
  for(const [id,events] of Object.entries(restoredSources)){
    if(!proofIDs.has(id))continue;
    for(const event of events){
      if(paperPracticeEvidence(id,event))continue;
      const existing=state.attempts[id]||[];
      if(knownEventIds.has(event.eventId)){
        const prior=existing.find(row=>row.eventId===event.eventId);
        if(prior&&!prior.historyRestored){prior.historyRestored=true;restoredHistoryCount++;}
        continue;
      }
      if(event.originalTimeUnknown&&existing.some(prior=>prior.historyRestored&&prior.sourceImage===event.sourceImage))continue;
      state.attempts[id]=[...existing,event].sort(window.CompletionCore.compare);
      knownEventIds.add(event.eventId);
      restoredHistoryCount++;
    }
  }
  if(proof.added||proof.corrected||restoredHistoryCount||initialCleanStart)await save();
  populateFilters();refreshFamilyFilters();updateSummary();setViewUI();
  $('storageExport').addEventListener('click',exportJson);
  const prepareSubmittedPhrases=()=>window.SubmittedPhrases?.sync().catch(()=>{});
  let phraseScanStarted=false;
  document.addEventListener('click',event=>{if(!phraseScanStarted&&event.target.closest?.('[data-wordlink-open]')){phraseScanStarted=true;setTimeout(prepareSubmittedPhrases,0);}});
  const openFoundationChapter=code=>{
    if(typeof code==='string'&&/^[123]\.[1-8]$/.test(code))window.StudyUI.startSection('英语',code,'27 基础全方位');
  };
  window.addEventListener('message',event=>{
    const reader=$('englishEN136View')?.querySelector('iframe');

    if(reader && event.source===reader.contentWindow && event.data?.type==='word-list-progress'){
      const port=event.ports[0];
      if(!port)return;
      const request=indexedDB.open('EnglishWordListProgress',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('progress');
      request.onerror=()=>port.postMessage({error:true});
      request.onsuccess=()=>{
        const db=request.result;
        const tx=db.transaction('progress','readwrite');
        const store=tx.objectStore('progress');
        const read=store.get('lists');
        let saved;
        read.onsuccess=()=>{
          saved=read.result || event.data.initial || {weak:{},reviewed:{}};
          const change=event.data.change;
          if(change){
            for(const field of ['weak','reviewed'])Object.assign(saved[field],change[field]);
            if(change.selected)saved.selected=change.selected;
          }
          store.put(saved,'lists');
        };
        tx.oncomplete=()=>{db.close();port.postMessage({saved});};
        tx.onabort=()=>{db.close();port.postMessage({error:true});};
      };
    }
    if(reader&&event.source===reader.contentWindow&&event.data?.type==='english-foundation-chapter')openFoundationChapter(event.data.code);
  });
  const foundationChapter=new URLSearchParams(location.search).get('foundationChapter');
  if(foundationChapter)openFoundationChapter(foundationChapter);
  const mathSyncToken=new URLSearchParams(location.search).get('mathExamSync');
  if(window.parent!==window&&/^[a-f0-9-]{36}$/.test(mathSyncToken||'')){
    const type='math-exam-journal-v1';
    const reply=(action,ok)=>parent.postMessage({type,token:mathSyncToken,action,ok},location.protocol==='file:'?'*':location.origin);
    window.addEventListener('message',async e=>{
      const message=e.data;
      if(e.source!==parent||message?.type!==type||message.token!==mathSyncToken||message.action!=='merge'||!Array.isArray(message.updates))return;
      try{
        const custom=new Map(state.custom.map(q=>[q.id,q]));
        let changed=false;
        for(const row of message.updates){
          if(!row||typeof row.id!=='string'||!/^(?:MATH|ENGLISH)-EXAM-[A-Za-z0-9%.!~*'()_-]+$/.test(row.id)||!Number.isFinite(Date.parse(row.at))||!Number.isFinite(row.stamp))continue;
          if(!custom.has(row.id)){
            if(!row.wrong||typeof row.stem!=='string')continue;
            const q=normaliseImported({
              id:row.id,subject:row.id.startsWith('ENGLISH-')?'英语':'高等数学',topic:row.id.startsWith('ENGLISH-')?'英语套卷':'数学套卷',point:'套卷错题',batch:row.title,
              type:row.type==='选择题'?'单选题':row.type,stem:row.stem,options:row.options,
              verifiedAnswer:row.choice||row.reference,analysis:row.analysis,source:row.source,
              sourceNo:'第 '+row.number+' 题',firstStatus:'未做',answerQuality:'套卷参考解析',
              ...(typeof row.pdf==='string'&&/^math-exams\/pdf\/[A-Za-z0-9_.-]+\.pdf$/.test(row.pdf)?{answerSourcePath:row.pdf}:{}),
              ...(typeof row.image==='string'&&/^math-exams\/[A-Za-z0-9_.\/-]+\.(?:png|jpe?g|webp)$/i.test(row.image)&&!row.image.includes('..')?{examFigure:row.image}:{}),
              questionNote:row.stem==='请对照原试卷题面。'?'本题请在原数学套卷中查看题面。':'',
            });
            if(!q)continue;
            state.custom.push(q);custom.set(row.id,q);changed=true;
          }
          const events=state.attempts[row.id]||[];
          const eventId=(row.id.startsWith('ENGLISH-')?'english-exam:':'math-exam:')+row.id;
          const old=events.find(event=>event.eventId===eventId);
          if(!row.wrong&&!old||old&&old.examStamp>row.stamp)continue;
          const note=[row.answer?'原作答：'+row.answer:'交卷时未作答',row.score===undefined?'':row.score+'/'+row.points+' 分'].filter(Boolean).join(' · ');
          const event={eventId,at:row.at,result:row.wrong?'不会':'会了',answer:'',note,examStamp:row.stamp};
          if(old&&old.result===event.result&&old.note===event.note&&old.examStamp===event.examStamp)continue;
          state.attempts[row.id]=[...events.filter(x=>x.eventId!==eventId),event].sort(window.CompletionCore.compare);
          changed=true;
        }
        if(changed){renderQuestionsCache=null;practiceQuestionsCache=null;dailyQuestionsCache=null;learningBookQuestionsCache=null;directoryQuestionsCache.clear();attemptEventsCache.clear();}const ok=!changed||await persistence.save(state,{examOnly:true});
        reply('saved',ok);
      }catch(error){console.error('套卷错题同步失败',error);reply('saved',false);}
    });
    reply('ready');
  }
  window.addEventListener('beforeunload',e=>{const s=persistence.getStatus();if(s.dirty||s.pending){e.preventDefault();e.returnValue='';}});
})();














