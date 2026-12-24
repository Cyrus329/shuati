(async()=>{
 const marker='chapter-english-20261216-case';
 if(localStorage.getItem(marker)||isCloudReadOnly())return;
 for(let i=0;i<240&&(!mobileDbHydrated||!exerciseVocabularyReady);i++)await new Promise(ok=>setTimeout(ok,250));
 if(!mobileDbHydrated||!exerciseVocabularyReady||!guardEditable())return;
 const item=validExerciseIncoming({"term": "in case of", "meaning": "万一发生……；遇到……时", "note": "参考解析 · ENG-WU-BOOK-1000-18-009", "phrase": "in case of 表示以防，固定短语零冠词\nin case of 表示以防", "groups": ["已做英语题 · 重点短语"], "sources": ["伍老师 · 1000题各省真题版 / 伍老师 · 900题知识点版 · 冠词 #Text 2 · 6"]});
 if(!item||isManuallyRemovedWord(item))return;
 if(!state.words.some(x=>builtinDedupeTermKey(x.term)===builtinDedupeTermKey(item.term))){
 const result=WordLinkCore.merge(state.words,[item]);
 if(result.added!==1)return;
 const fresh=result.words.find(x=>exerciseTermKey(x.term)===exerciseTermKey(item.term));
 if(!fresh||state.words.some(x=>x.id===fresh.id))return;
 state.words.push(normalizeWord(fresh));
 if(!await saveWordsDurably({skipCloud:true}))return;
 render();showToast('已从章节刷题补入 in case of',3500);
 }
 localStorage.setItem(marker,'saved')
})().catch(e=>console.error('章节短语导入失败',e));