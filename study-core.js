'use strict';
(() => {
  const object=v=>v&&typeof v==='object'&&!Array.isArray(v);
  const dayKey=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
  function queue(questions,subject='',limit=20,all=false){
    const pool=[...new Map(questions.filter(q=>(!subject||q.subject===subject)&&q.review&&!q.unusableSource).map(q=>[q.id,q])).values()];
    const unseen=pool.filter(q=>!(q.events||[]).length);
    const lastTime=q=>Math.max(0,...(q.events||[]).map(a=>Number.isFinite(Date.parse(a.at))?Date.parse(a.at):0));
    // Finish unreviewed questions first; do not pad a short round with recent mistakes.
    const next=unseen.length?unseen:pool.sort((a,b)=>lastTime(a)-lastTime(b));
    return next.slice(0,Math.max(1,Math.min(100,Number(limit)||20))).map(q=>q.id);
  }
  function today(questions,date=new Date()){
    const key=dayKey(date),events=new Map(),ids=new Set();
    for(const q of questions)for(const a of q.events||[]){const d=new Date(a.at);if(!Number.isNaN(+d)&&dayKey(d)===key){const id=a.eventId||[q.id,a.at,a.result,a.answer].join('|');events.set(id,a);ids.add(q.id);}}
    return {questions:ids.size,attempts:events.size,good:[...events.values()].filter(a=>a.result==='会了').length};
  }
  function remapChoiceRecord(row,letters){
    if(!row||!letters)return row;
    const old=row.answer;
    let answer=old;
    if(typeof old==='string'&&/^[A-Z]+$/.test(old)&&[...old].every(k=>letters[k])){
      const values=[...old].map(k=>letters[k]);
      answer=values.every(value=>typeof value==='string')?values.sort().join('')
        :[...old].map(k=>typeof letters[k]==='string'?letters[k]:'原题选项 '+k+' · '+letters[k].original).join('；');
    }
    const optionMarks=row.optionMarks?Object.fromEntries(Object.entries(row.optionMarks).flatMap(([k,v])=>typeof letters[k]==='string'?[[letters[k],v]]:[])):row.optionMarks;
    return {...row,answer,optionMarks};
  }
  function restore(value,questions){
    if(!object(value)||!Array.isArray(value.ids))return null;
    const aliases=new Map(),optionRemaps=new Map();
    for(const q of questions.filter(q=>!q.unusableSource&&(value.bookSection||value.sourceSection||q.mistake!==false||q.review||q.dailyNew))){
      for(const id of q.aliases||[q.id])aliases.set(id,q.id);
      aliases.set(q.id,q.id);
      for(const [id,letters] of Object.entries(q.optionRemaps||{}))optionRemaps.set(id,letters);
    }
    const original=[...new Set(value.ids.filter(id=>typeof id==='string'))];
    const ids=[...new Set(original.map(id=>aliases.get(id)).filter(Boolean))];if(!ids.length)return null;
    const remap=source=>{
      const out={},inputIds=new Map();
      const timestamp=item=>String(item?.at||item?.modifiedAt||'');
      for(const [id,item] of Object.entries(object(source)?source:{})){
        const target=aliases.get(id);
        if(!target)continue;
        const old=out[target],previousId=inputIds.get(target);
        const difference=timestamp(item).localeCompare(timestamp(old));
        if(previousId===undefined||difference>0||(difference===0&&id===target&&previousId!==target)){
          out[target]=remapChoiceRecord(item,optionRemaps.get(id));
          inputIds.set(target,id);
        }
      }
      return out;
    };
    const oldIndex=Math.max(0,Math.min(original.length,Number.isInteger(value.index)?value.index:0));
    const index=new Set(original.slice(0,oldIndex).map(id=>aliases.get(id)).filter(Boolean)).size;
    return {...value,ids,index,results:remap(value.results),drafts:remap(value.drafts)};
  }
  // Keep records from removed duplicate IDs in the source chapter session
  // when that session is saved again. The raw answer uses the old option order.
  function sectionAliasHistory(saved,questions,items,relocated){
    const localIds=new Set(items.flatMap(q=>q.aliases||[q.id]));
    const candidates=new Set([...Object.keys(saved.results||{}),...Object.keys(saved.drafts||{})]
      .filter(id=>!localIds.has(id)));
    if(!candidates.size)return saved.sectionAliasHistory||null;
    const outside=new Set();
    for(const q of questions)for(const id of q.aliases||[])if(id!==q.id&&candidates.has(id))outside.add(id);
    if(relocated)for(const q of questions)if(candidates.has(q.id)&&relocated(q))outside.add(q.id);
    const history={};
    for(const key of ['results','drafts']){
      const records={...(saved.sectionAliasHistory?.[key]||{})};
      for(const [id,item] of Object.entries(saved[key]||{})){
        if(outside.has(id))records[id]=item;
      }
      if(Object.keys(records).length)history[key]=records;
    }
    return Object.keys(history).length?history:null;
  }
  function recoverSectionAliases(restored,items,sessions,bookSection,relocated){
    const aliases=new Map();
    for(const q of items)for(const id of q.aliases||[])if(id!==q.id)aliases.set(id,q);
    const foreign=sessions.filter(s=>s.bookSection?.subject===bookSection.subject&&s.bookSection.code!==bookSection.code);
    if((!aliases.size&&!relocated)||!foreign.length)return restored;
    const moved=relocated?new Map(items.filter(relocated).map(q=>[q.id,q])):new Map();
    const additions={};
    const recoveredIds=new Set();
    for(const key of ['results','drafts']){
      const local=restored?.[key]||{},fallback=new Map();
      for(const source of foreign){
        const records={...source.sectionAliasHistory?.[key],...source[key]};
        for(const [id,item] of Object.entries(records)){
          const q=(source.bookSection.code==='3.2'?moved.get(id):null)||aliases.get(id);
          if(!q||!item||Object.hasOwn(local,q.id))continue;
          const timestamp=String(item.at||item.modifiedAt||source.archivedAt||source.startedAt||'');
          const previous=fallback.get(q.id);
          if(!previous||timestamp>previous.timestamp){
            fallback.set(q.id,{timestamp,item:remapChoiceRecord(item,q.optionRemaps?.[id])});
          }
        }
      }
      if(fallback.size){
        additions[key]={...local,...Object.fromEntries([...fallback].map(([id,value])=>[id,value.item]))};
        for(const id of fallback.keys())recoveredIds.add(id);
      }
    }
    if(!Object.keys(additions).length)return restored;
    const base=restored||{id:'section-alias-history-'+bookSection.subject+'-'+bookSection.code,
      subject:bookSection.subject,bookSection,ids:items.map(q=>q.id),index:0,drafts:{},results:{}};
    return {...base,...additions,ids:[...new Set([...base.ids,...recoveredIds])]};
  }
  function sectionQueue(items,saved=null){
    if(!items.some(q=>q.subject==='高等数学')){
      const eligible=new Set(items.map(q=>q.id));
      if(!saved)return [...eligible];
      const completed=saved.ids.filter(id=>eligible.has(id)&&saved.results?.[id]);
      const completedSet=new Set(completed);
      const ordered=new Set([...saved.ids.slice(saved.index),...saved.ids.slice(0,saved.index),...eligible]);
      const pending=[...ordered].filter(id=>eligible.has(id)&&!completedSet.has(id));
      const next={...saved,ids:[...completed,...pending],index:completed.length};
      if(pending.length)delete next.endedAt;
      return next;
    }
    const submitted=q=>(q.events||[]).filter(e=>!e.viewOnly&&!e.importedEvidence&&!e.originalTimeUnknown);
    const correct=q=>!q.paperRedoPending&&(q.paperStatus==='correct'||q.firstRecordedStatus==='correct'||!q.firstRecordedStatus&&submitted(q)[0]?.result==='会了');
    const known=new Set(saved?.ids||[]);
    const fresh=items.filter(q=>!known.has(q.id)&&!correct(q)&&!submitted(q).length).map(q=>q.id);
    if(!saved){
      const firstWrong=items.filter(q=>q.subject==='高等数学'&&(q.paperRedoPending||q.firstRecordedStatus==='wrong'&&q.paperStatus!=='correct')).map(q=>q.id);
      const sectionHasHistory=items.some(q=>q.subject==='高等数学'&&(q.firstRecordedStatus||q.paperRedoPending));
      if(sectionHasHistory)return [...firstWrong,...fresh.filter(id=>!firstWrong.includes(id))];
      return [...fresh,...items.filter(q=>!correct(q)&&submitted(q).length).map(q=>q.id)];
    }
    const eligible=new Map(items.map(q=>[q.id,q]));
    const results={...saved.results};
    const paperPreviousResults={...saved.paperPreviousResults};
    const completed=(saved.ids||[]).filter(id=>{
      if(!eligible.has(id)||!results[id])return false;
      if(!eligible.get(id).paperRedoPending)return true;
      paperPreviousResults[id]=results[id];
      delete results[id];
      return false;
    });
    const completedSet=new Set(completed);
    const pending=items.filter(q=>!completedSet.has(q.id)&&!correct(q))
      .sort((a,b)=>Number(Boolean(b.paperRedoPending||b.firstRecordedStatus==='wrong'))-Number(Boolean(a.paperRedoPending||a.firstRecordedStatus==='wrong')))
      .map(q=>q.id);
    const next={...saved,ids:[...completed,...pending],index:completed.length,results,paperPreviousResults};
    if(pending.length)delete next.endedAt;
    return next;
  }
  function answerKey(q){
    const C=typeof window!=='undefined'?window.CompletionCore:require('./completion-core.js');
    return C.choiceKey(q);
  }

  const api={queue,today,restore,sectionQueue,dayKey,answerKey,remapChoiceRecord,sectionAliasHistory,recoverSectionAliases};
  if(typeof module!=='undefined')module.exports=api;
  if(typeof window!=='undefined')window.StudyCore=api;
})();
