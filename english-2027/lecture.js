'use strict';
(() => {
  const data = window.ENGLISH_2027_DATA;
  const core = window.ComputerClozeCore;
  const h = core.html;
  const root = document.getElementById('computerSpecialView');
  const oldKey = 'personalStudy.english2027.EN097.progress.v1';
  const key = 'personalStudy.english2027.lecture.v1';
  const legacy = () => JSON.parse(localStorage.getItem(oldKey) || 'null');
  let state = {weak:{}, reviewed:{}};
  try { state = {...state,...JSON.parse(localStorage.getItem(key) || '{}')}; } catch {}
  let saveMessage = '';
  const answers = new Set();
  const sentencePilot = window.EN136SentenceStructurePilot;
  const sentenceMerged = window.EN136SentenceMerged;
  const allReading=window.EnglishAllReading;
  let view = 'chapter', selected = data.chapters[0].sections[0].id, group = '', weakOnly = false;
  const readerLayoutKey='personalStudy.english2027.readerLayout.v1';
  let readerLayout='flow';try{if(localStorage.getItem(readerLayoutKey)==='compare')readerLayout='compare';}catch{}
  const readerLayoutButtons=()=>'<span class="reader-mode-switch" role="group" aria-label="讲义排版"><button type="button" data-action="reader-layout" data-value="flow" aria-pressed="'+(readerLayout==='flow')+'">D 分类阅读</button><button type="button" data-action="reader-layout" data-value="compare" aria-pressed="'+(readerLayout==='compare')+'">D 分类 + 对照</button></span>';

  // Prioritize a single, short retrieval cue and retain the rest of the source sentence.
  const prep = /\b(?:from|into|with|for|about|upon|over|against|throughout|to|of|in|on|at|by)\b/gi;
  const grammar = /\b(?:had\s+(?:been\s+)?[a-z]+|would\s+rather|would\s+have|be\s+done|have\s+done|to\s+do|doing|done|whether|whereas|whichever|whose|unless|although|lest|should|were|does|has)\b|动词原形|动名词|过去分词|过去完成时|一般过去时|就近一致|单数谓语|复数谓语|(?:通常|优先|用)(单数|复数)/i;
  function cue(topic, record) {
    if (topic === 'EN-T01') {
      const hits = [...record.summary.matchAll(prep)].filter(m => /[A-Za-z)]\s+$/.test(record.summary.slice(0,m.index)));
      if (hits.length) return hits[0];
    }
    if (topic === 'EN-T08') {
      return /\b[a-z]+(?:tion|sion|ment|ness|ity|able|ible|less|ful|ous|ive|ly)\b/i.exec(record.summary) ||
        /\b(?:adj|adv|prep|n|v)\./i.exec(record.summary);
    }
    if (['EN-T09','EN-T13'].includes(topic)) {
      return /(?:侧重|强调|表示|指)([\u3400-\u9fff]{2,9})(?=[，。；、])/u.exec(record.summary) ||
        /\b[a-z][a-z’'-]*(?: [a-z][a-z’'-]*){0,2}(?=\s*(?:[:：]|[\u3400-\u9fff]))/i.exec(record.summary);
    }
    if (['EN-T01','EN-T11','EN-T12'].includes(topic)) {
      return /\b[a-z][a-z’'-]*(?:\s+[a-z][a-z’'-]*){1,4}(?=\s*(?:[:：]|[\u3400-\u9fff]))/i.exec(record.summary);
    }
    return grammar.exec(record.summary);
  }
  function buildTopic(topic) {
    const groups = new Map();
    let number = 0;
    for (const record of topic.records) {
      const label = record.group || '本专题知识';
      if (!groups.has(label)) groups.set(label, []);
      const rows = groups.get(label);
      const match = (rows.length % 3 !== 2 || !rows.length) && cue(topic.id,record);
      const blank = match && {
        id:record.id+'/core', number:++number,
        start:match.index+(match[1] ? match[0].indexOf(match[1]) : 0),
        answer:match[1] || match[0]
      };
      rows.push({record,blank});
    }
    return {...topic,groups};
  }
  const topics = data.topics.slice(0,window.EN136LecturePilot ? 1 : undefined).map(buildTopic);
  const points = data.chapters.flatMap(ch => ch.sections.flatMap(s => s.points));
  const valid = new Set([...points,...data.topics.flatMap(t=>t.records)].map(r=>r.id));
  const chapterCue = /(?:修饰|说明|表示|充当|指代|引导|连接|用于|置于|后接|前接|跟)([\u3400-\u9fff、]{2,16})(?=[，。；（])/u;
  const chapterRows = new Map(data.chapters.flatMap(ch=>ch.sections.map(section=>{
    let number=0;
    const blocks=section.points.map(point=>{
      const lines=window.EN136ChapterProse[point.id]||[];
      const candidates=lines.map((line,index)=>{
        if(/^例句/.test(line))return null;
        const match=grammar.exec(line)||chapterCue.exec(line)||
          (new RegExp('(?:主句|从句|名词|代词|定语|状语|谓语|宾语|表语|补语|前置|后置|单数|复数|时间|地点|条件|原因)','u')).exec(line);
        if(!match)return null;
        const answer=match[1]||match[0];
        return {id:point.id+'/chapter-'+index,number:0,index,start:match.index+match[0].indexOf(answer),answer};
      });
      const retained=candidates.filter(Boolean).slice(0,2);
      retained.forEach(blank=>blank.number=++number);
      const cue=section.id===sentencePilot.id?sentencePilot.cueFor(point,lines):null;
      if(cue){
        const original=retained.find(item=>item.index===cue.index&&item.start===cue.start&&item.answer===cue.answer);
        if(original)cue.id=original.id;
      }
      return {point,lines,blanks:retained,cue};
    });
    return [section.id,blocks];
  })));
  const advanced = window.EnglishAdvancedStudy;
  const baseChapterCount = id => (chapterRows.get(id)||[]).flatMap(b=>b.blanks).length;
  const chapterFlags=[...chapterRows.values()].flatMap(items=>items.flatMap(b=>[...b.blanks.map(x=>x.id),...(b.cue?[b.cue.id]:[])]));
  const flags = new Set([...chapterFlags,...data.chapters.flatMap(c=>c.sections.flatMap(s=>advanced.cues(s.id).map(x=>x.id))),...sentenceMerged.cues.map(c=>c.id),...topics.flatMap(t=>[...t.groups.values()].flat().flatMap(r=>r.blank?[r.blank.id]:[]))]);
  const countWeak = rows => rows.filter(({blank})=>blank && state.weak[blank.id]).length;
  function save() {
    try { localStorage.setItem(key,JSON.stringify(state)); saveMessage='已保存'; }
    catch { saveMessage='浏览器未能保存，可导出当前进度。'; }
  }
  function button(label, action, value='', active=false) {
    return `<button type="button" class="btn ${active?'primary':'neutral'}" data-action="${action}" data-value="${h(value)}">${h(label)}</button>`;
  }
  function blankMarkup(blank) {
    const shown = answers.has(blank.id), marked = !!state.weak[blank.id];
    return `<span class="computer-blank-unit"><button type="button" class="computer-blank ${shown?'is-revealed':''}" data-action="answer" data-value="${blank.id}" aria-expanded="${shown}" aria-label="第${blank.number}空，${shown?'隐藏答案':'显示答案'}"><span class="blank-number" aria-hidden="true">${String(blank.number).padStart(2,'0')}</span><span class="blank-value">${shown?h(blank.answer):''}</span></button><button type="button" class="computer-weak-toggle ${marked?'is-weak':''}" data-action="weak" data-value="${blank.id}" aria-label="第${blank.number}空，不太会" title="${marked?'取消不会标记':'标记不会'}" aria-pressed="${marked}">${marked?'⚑ 不会':'⚐'}</button></span>`;
  }
  function prose({record:r,blank}, table, showTitle=true) {
    const summary = blank ? h(r.summary.slice(0,blank.start))+blankMarkup(blank)+h(r.summary.slice(blank.start+blank.answer.length)) : h(r.summary);
    const lines = [...r.fusionDetails||[],...r.fusionExamples||[]].map((line,i)=>`<p class="cloze-paragraph lecture-example" data-supplement="${i}">${h(line)}</p>`).join('');
    const heading = !table&&showTitle&&(!blank||answers.has(blank.id)||!r.title.toLowerCase().includes(blank.answer.toLowerCase()))?`<strong>${h(r.title)}</strong>　`:'';
    const body = `<p class="cloze-paragraph"${table?'':` id="${r.id}" data-knowledge`}>${heading}${summary}</p>`;
    return table ? `<tr id="${r.id}" data-knowledge><th scope="row">${h(r.title)}</th><td>${body}</td><td>${lines||'—'}</td></tr>` : body+lines;
  }
  function topicHtml(topic, filter) {
    return [...topic.groups].map(([name,rows],i)=>{
      const visible = filter ? rows.filter(({blank})=>blank && state.weak[blank.id]) : rows;
      if (!visible.length) return '';
      const table = ['EN-T08','EN-T09','EN-T14'].includes(topic.id);
      return `<section id="${topic.id}-group-${i}"><h4 class="cloze-case">${h(name)}</h4>${table?
        `<div class="sentence-pilot-table"><table><thead><tr><th scope="col">词形或辨析项</th><th scope="col">含义与用法</th><th scope="col">补充说明与例句</th></tr></thead><tbody>${visible.map(r=>prose(r,true)).join('')}</tbody></table></div>`:
        visible.map(r=>prose(r,false)).join('')}</section>`;
    }).join('');
  }
  function sentenceHtml(id,filter) {
    const records = chapterRows.get(id);
    const active = new Map(pilotBlanks().map(blank=>[blank.id,blank]));
    return sentencePilot.render((pointId, example)=>{
      const {point,lines,blanks:original,cue} = records.find(item=>item.point.id===pointId);
      const blanks=[cue,...original].map(item=>active.get(item.id)).filter(Boolean);
      const sourceKey=pointId.slice(-3);
      const mergedProse=sentenceMerged.render(sourceKey,h,blankMarkup,active,filter,state.weak);
      if(filter&&!blanks.some(item=>state.weak[item.id])&&!mergedProse)return '';
      const clean = lines.map((line,index)=>{
        let text = line.split('  |  ')[0];
        // Combine line-wrapped source examples. Source pointers belong to 教材勘误.
        if(pointId.endsWith('-005')&&index===4)return '';
        if(pointId.endsWith('-005')&&index===3)text+=lines[4];
        if(pointId.endsWith('-009')&&index===6)return '';
        if(pointId.endsWith('-009')&&index===7)return '';
        if(pointId.endsWith('-009')&&index===5)text=(text+lines[6]).split('查看全方位')[0]
          .replace('教材例句辨析（印刷第7页）：','例如 ').replace('感叹句特殊结构及判断边界',' 另有以下感叹结构。');
        return text;
      });
      const prose = clean.map((line,index)=>{
        if(!line)return '';
        const blank=blanks.find(item=>item.index===index&&(!filter||state.weak[item.id]));
        if(filter&&!blank)return '';
        const heading=line.match(/^(核心|结构|判断与易错|补充与易错|例句|分句识别|补充)：/);
        const start=heading?heading[0].length:0;
        const actual=blank&&line.slice(blank.start,blank.start+blank.answer.length)===blank.answer;
        const body=actual?h(line.slice(start,blank.start))+blankMarkup(blank)+h(line.slice(blank.start+blank.answer.length)):h(line.slice(start));
        const exampleLine=heading?.[1]==='例句';
        return `<p class="cloze-paragraph${exampleLine?' sentence-pilot-example':''}">${exampleLine?'<small>例句</small> ':''}${body}</p>`;
      }).join('');
      return `<section class="sentence-pilot-point" id="${pointId}"><h5>${h(point.title)}</h5>${prose}${example?`<p class="sentence-pilot-example">${h(example)}</p>`:''}${mergedProse}</section>`;
    }, h, filter);
  }
  function chapterHtml(id,filter) {
    if(id===sentencePilot.id)return sentenceHtml(id,filter)+advanced.review(id,blankMarkup,baseChapterCount(id),state.weak);
    return (chapterRows.get(id)||[]).filter(b=>!filter||b.blanks.some(x=>state.weak[x.id])).map(({point,lines,blanks})=>
      `<section id="${point.id}"><h4 class="lecture-point-title">${h(point.title)}</h4>${lines.map((line,index)=>{
        const b=blanks.find(x=>x.index===index&&(!filter||state.weak[x.id]));
        if(filter&&!b)return '';
        const body=b?h(line.slice(0,b.start))+blankMarkup(b)+h(line.slice(b.start+b.answer.length)):h(line);
        return `<p class="cloze-paragraph">${body}</p>`;
      }).join('')}</section>`).join('')+advanced.review(id,blankMarkup,baseChapterCount(id),state.weak);
  }
  function pilotBlanks() {
    return chapterRows.get(sentencePilot.id).flatMap(({blanks,cue})=>{
      const marked=blanks.filter(blank=>state.weak[blank.id]);
      return marked.some(blank=>blank.index===cue.index)?marked:[...marked,cue];
    }).concat(sentenceMerged.cues).map((blank,i)=>({...blank,number:i+1}));
  }
  const chapterBlanks = id => (id===sentencePilot.id?pilotBlanks().concat(advanced.cues(id,pilotBlanks().length)):(chapterRows.get(id)||[]).flatMap(b=>b.blanks).concat(advanced.cues(id,baseChapterCount(id)))).map(blank=>({blank}));
  const sourceLecture=window.EN137_LECTURE;
  const cleanSource=text=>h(String(text??'').replace(/\[\[|\]\]/g,''));
  function extraGrammar(id){
    const guide=sourceLecture.guides[id];
    if(!guide)return '';
    const [name,rule,example,analysis,checks=[]]=guide;
    return `<details class="lecture-supplement"><summary>${h(name)} · 讲解与例句</summary><p>${cleanSource(rule)}</p><p lang="en">${h(example)}</p><p>${cleanSource(analysis)}</p>${checks.map(([prompt,answer,note])=>`<p>${h(prompt)} <strong>${h(answer)}</strong> · ${h(note)}</p>`).join('')}</details>`;
  }
  function extraContexts(topic){
    const ids=new Set(topic.records.map(r=>r.id));
    const found=sourceLecture.contexts.filter(row=>row.at(-1).some(id=>ids.has(id)));
    if(!found.length)return '';
    return `<details class="lecture-supplement"><summary>长句搭配识别 · ${found.length} 组</summary>${found.map(row=>`<section><h4>${cleanSource(row[1])}</h4><p>${h(row[2])}</p><p>${h(row[3])}</p><p lang="en">${h(row.slice(4,10).join(' ').replace(/ \.$/,'.'))}</p><p>${h(row[10])}</p><p>${h(row[11])}</p></section>`).join('')}</details>`;
  }
  const readingMarkers = /^(核心规则|核心结构|核心用法|核心|结构|判断与易错|判断方法|判断与操作|固定结构与例句|易错点与归纳补充|易错点与订正|补充与易错|辅助表达|例句|分句识别|补充)[：:]?\s*/u;
  function readingParagraphs(lines, blanks=[], prose=false) {
    return lines.map((line,index) => ({blank:blanks.find(b=>b.index===index), text:(prose&&/^(?:判断与易错|判断方法|判断与操作|易错点与归纳补充|易错点与订正|补充与易错)\s*[：:]/u.test(line)?'':line).split(/\s+\|\s+\d+\/\d+/u)[0]
      .replace(/查看(?:全方位|证据)[^。]*。?/gu,'')
      .replace(/[（(](?:证据见|复验原|教材例句辨析)[^）)]*[）)]/gu,'')
      .replace(/代词补充与原讲义订正/gu,'代词用法')
      .replace(readingMarkers, (_,label)=>prose?(label==='例句'?'例句　':''):label+'　')
      .trim()}))
      .filter(({text})=>text&&!/^(?:来源|证据页|原讲义勘误)[：:]/u.test(text))
      .map(({text,blank})=>{
        const at=blank?text.indexOf(blank.answer):-1;
        const body=at<0?h(text):h(text.slice(0,at))+blankMarkup(blank)+h(text.slice(at+blank.answer.length));
        return '<p>'+body+'</p>';
      }).join('');
  }
  function readingTable(rows, label) {
    return '<div class="grammar-table"><table aria-label="'+h(label)+'"><thead><tr><th scope="col">考点</th><th scope="col">用法和例子</th></tr></thead><tbody>'+rows+'</tbody></table></div>';
  }
  function readingRow(id,title,lines,blanks) {
    return '<tr id="'+h(id)+'"><th scope="row">'+h(title)+'</th><td>'+readingParagraphs(lines,blanks)+'</td></tr>';
  }
  function chapterReading(section) {
    const guide=section.id==='section-01-02'&&window.EN_NOUN_PRONOUN_GUIDE?'<section class="wu-reading-point sentence-merged-point"><h4>名词与代词完整对照</h4><div class="wu-point-body">'+window.EN_NOUN_PRONOUN_GUIDE+'</div></section>':'';
    const blanks=chapterBlanks(section.id).map(row=>row.blank);
    const blocks=chapterRows.get(section.id)||[];
    const codeForNotes=section.id.split('-').slice(1).map(Number).join('.');
    const mergedSentence=section.id===sentencePilot.id;
    const mergeNotes=window.Foundation27Reading?.highlights?.[codeForNotes]||[];
    const matched=new Set();
    const currentReader=root.querySelector('.wu-chapter-reading');
    const sameSection=currentReader?.dataset.sectionId===section.id;
    const activePanel=sameSection&&['points','video'].includes(currentReader.dataset.activePanel)?currentReader.dataset.activePanel:'points';
    const openPoints=new Set(sameSection?[...currentReader.querySelectorAll('.wu-reading-point[open]')].map(node=>node.id):[]);
    const mergedActive=new Map(blanks.map(b=>[b.id,b]));
    const prose=blocks.map(({point,lines,blanks:own,cue},index)=>{
      const pointBlanks=blanks.filter(b=>own.some(x=>x.id===b.id)||cue?.id===b.id);
      if(mergedSentence){
        const sourceKey=point.id.slice(-3);
        const note=sentencePilot.foundationNotes[sourceKey];
        // Restore original judgement / error notes that the old prose mode hid. Keep all blank IDs.
        const readable=lines.map((line,i)=>{
          if(sourceKey==='005'&&i===3)return line+lines[4];
          if(sourceKey==='005'&&i===4)return '';
          if(sourceKey==='009'&&i===5)return (line+lines[6]).split('查看全方位')[0];
          if(sourceKey==='009'&&(i===6||i===7))return '';
          return line;
        });
        const exampleAt=readable.findIndex(line=>/^例句[：:]/u.test(line));
        let coreProse=readingParagraphs(readable,pointBlanks,false);
        if(exampleAt>0){
          const sliceReading=(start,end)=>readingParagraphs(readable.slice(start,end),pointBlanks.filter(b=>b.index>=start&&b.index<end).map(b=>({...b,index:b.index-start})),false);
          coreProse='<div class="bc-pair bc-core-pair"><div class="bc-rule"><span class="bc-label">核心知识 · 判断方法</span>'+sliceReading(0,exampleAt)+'</div><div class="bc-example"><span class="bc-label">对应例句</span>'+sliceReading(exampleAt,exampleAt+1)+'</div></div>'+sliceReading(exampleAt+1,readable.length);
        }
        const patterns=sourceKey==='008'?`<div class="bc-patterns"><h5>五种句型与例句</h5><div class="sentence-pilot-table"><table><thead><tr><th scope="col">基本句型</th><th scope="col">结构</th><th scope="col">例句与判断</th></tr></thead><tbody>${sentencePilot.patterns.map(([name,example,note],i)=>`<tr><th scope="row">${h(name)}</th><td class="bc-pattern-code">${['S + V','S + V + O','S + V + P','S + V + IO + DO','S + V + O + C'][i]}</td><td><span lang="en">${h(example)}</span><small>${h(note)}</small></td></tr>`).join('')}</tbody></table></div><p class="fine-note">S 主语 · V 谓语 · O 宾语 · P 表语 · IO 间接宾语 · DO 直接宾语 · C 宾补</p><div class="bc-pair"><div class="bc-rule"><span class="bc-label">双宾语</span><p lang="en">My mom made me a dress.</p><p>me 是接受者，a dress 是给她做的东西。</p></div><div class="bc-example"><span class="bc-label">宾语补足语</span><p lang="en">The noise made me mad.</p><p>mad 说明 me 的状态。</p></div></div></div>`:'';
        return '<section id="'+h(point.id)+'" class="wu-reading-point sentence-merged-point"><h4>'+h(point.title)+'</h4>'+
          '<div class="wu-point-body">'+patterns+coreProse+
          (note?'<p class="wu-class-note"><small>课堂笔记补充</small>'+h(note)+'</p>':'')+
          sentenceMerged.render(sourceKey,h,blankMarkup,mergedActive,false,state.weak)+'</div></section>';
      }
      const renderLine=(line,i)=>{
        const b=pointBlanks.find(x=>x.index===i);
        return allReading.coreLine(line,h,b,blankMarkup);
      };
      let core='';
      const exampleAt=lines.findIndex(l=>/^例句[：:]/u.test(l));
      if(exampleAt>0){
        core=allReading.pair(lines.slice(0,exampleAt).map((l,i)=>renderLine(l,i)).join(''),renderLine(lines[exampleAt],exampleAt))+lines.slice(exampleAt+1).map((l,i)=>renderLine(l,i+exampleAt+1)).join('');
      }else core=lines.map(renderLine).join('');
      return '<section id="'+h(point.id)+'" class="wu-reading-point sentence-merged-point"><h4>'+h(point.title)+'</h4><div class="wu-point-body">'+core+allReading.units(section.id,point.id,h)+allReading.tips(section.id,point.id,h)+'</div></section>';
    }).join('');
    const code=section.id.split('-').slice(1).map(Number).join('.');
    const tabs=[['points','本节正文'],['video','原讲义备查']];
    if(window.EnglishFoundation27Bank?.some(q=>q.bookCode===code))tabs.splice(tabs.length-1,0,['homework','去按章节刷题']);
    const nav='<nav class="wu-chapter-tabs" aria-label="本节内容">'+tabs.map(([key,label])=>
      '<button type="button" data-wu-tab="'+key+'" aria-pressed="'+(key===activePanel)+'">'+label+'</button>').join('')+'</nav>';
    const mergeIntro=mergedSentence?'<p class="sentence-merged-caution">本节已按知识点收录五份原讲义的文字。扫描课件中的识别错字或缺损仍以原件为准；课程导学保留原课件口径。</p><section id="sentence-merged-intro" class="wu-reading-point sentence-merged-point"><h4>句子结构入门</h4><div class="wu-point-body">'+sentenceMerged.render('intro',h,blankMarkup,mergedActive)+'</div></section>':'';
    const mergeEnd=mergedSentence?'<section id="sentence-merged-guide" class="wu-reading-point sentence-merged-point"><h4>课程导学与学习方法</h4><div class="wu-point-body">'+sentenceMerged.render('guide',h,blankMarkup,mergedActive)+'</div></section>':'';
    return '<div class="wu-chapter-reading" data-section-id="'+h(section.id)+'" data-active-panel="'+h(activePanel)+'">'+nav+
      '<section data-wu-panel="points"><div class="wu-reading-points">'+mergeIntro+prose+mergeEnd+(!mergedSentence&&(allReading.data[section.id]?.units.general?.length||allReading.data[section.id]?.tips.general?.length)?'<section id="'+section.id+'-general" class="wu-reading-point sentence-merged-point"><h4>综合规则与相关补充</h4><div class="wu-point-body">'+allReading.units(section.id,'general',h)+allReading.tips(section.id,'general',h)+'</div></section>':'')+allReading.guide(section.id,h)+guide+advanced.render(section.id,blankMarkup,baseChapterCount(section.id))+'</div></section>'+
      window.EnglishGrammarText.render(section.id)+'</div>';
  }
  function topicReading(topic) {
    return '<div class="noun-pronoun-reading">'+[...topic.groups].map(([name,rows],i)=>
      '<section id="'+h(topic.id)+'-group-'+i+'"><h4 class="cloze-case">'+h(name)+'</h4>'+
      readingTable(rows.map(({record,blank})=>readingRow(record.id,record.title,[record.summary,...record.fusionDetails||[],...record.fusionExamples||[]],blank?[{...blank,index:0}]:[])).join(''),name)+'</section>'
    ).join('')+'</div>';
  }

  function render(preserve=false) {
    const pos = scrollY;
    const topic = topics.find(t=>t.id===selected) || topics[0];
    const chapter = data.chapters.find(c=>c.sections.some(s=>s.id===selected)) || data.chapters[0];
    const section = chapter.sections.find(s=>s.id===selected) || chapter.sections[0];
    const allRows = [...topics.flatMap(t=>[...t.groups.values()].flat()),...[...chapterRows.keys()].flatMap(chapterBlanks)];
    const chapterRowsForReview = chapter.sections.flatMap(sec=>chapterBlanks(sec.id));
    const chapterNumber = String(data.chapters.indexOf(chapter)+1);
    const current = view==='topic' ? [...topic.groups.values()].flat() : view==='weak' ? allRows : view==='chapter' ? (weakOnly?chapterRowsForReview:chapterBlanks(section.id)) : [];
    const filter = weakOnly || view==='weak';
    const active = current.filter(r=>r.blank&&(!filter||state.weak[r.blank.id]));
    const title = ({topic:topic.title,chapter:section.title,weak:'集中复习不会的空',evidence:'教材勘误与证据',vocab:'单词系列'})[view];
    const reading = view==='chapter' || view==='topic';
    const reviewButton=(id,label)=>'<button type="button" class="btn neutral" data-action="reviewed" data-value="'+h(id)+'" aria-pressed="'+!!state.reviewed[id]+'">'+(state.reviewed[id]?'✓ '+label+'已复习':'标记'+label+'已复习')+'</button>';
    const contents = ({
      vocab:()=>window.EnglishWordLists.render(),
      topic:()=>weakOnly?topicHtml(topic,true):topicReading(topic)+extraContexts(topic),
      chapter:()=>weakOnly ? chapter.sections.filter(sec=>countWeak(chapterBlanks(sec.id))).map(sec=>
        '<section><h4>'+h(sec.title)+'</h4>'+chapterHtml(sec.id,true)+'</section>').join('')+window.EnglishGrammarText.chapterReview(chapterNumber) : chapterReading(section),
      weak:()=>topics.map(t=>countWeak([...t.groups.values()].flat())?`<section id="${t.id}-review"><h4>${h(t.title)}</h4>${topicHtml(t,true)}</section>`:'').join('')+
        data.chapters.flatMap(c=>c.sections).filter(sec=>countWeak(chapterBlanks(sec.id))).map(sec=>`<section id="${sec.id}-review"><h4>${h(sec.title)}</h4>${chapterHtml(sec.id,true)}</section>`).join(''),
      evidence:()=>data.evidence.map(r=>`<section id="${r.id}" data-knowledge><h4 class="cloze-subheading">${h(r.title)}</h4><p class="cloze-paragraph">${h(r.correction)}</p>${r.evidencePages.map(n=>`<a href="${h(data.pdfs.main.path)}#page=${n}" target="_blank" rel="noopener">查看证据第 ${n} 页 ↗</a>`).join(' ')}</section>`).join('')
    })[view]();
    const links = view==='topic' ? [...topic.groups].map(([name,rows],i)=>[`${topic.id}-group-${i}`,name,countWeak(rows)]).filter(r=>!filter||r[2]) :
      view==='chapter' ? chapter.sections.map(s=>[s.id,s.title,countWeak(chapterBlanks(s.id))]) :
      view==='weak' ? [...topics.map(t=>[t.id+'-review',t.title,countWeak([...t.groups.values()].flat())]),...data.chapters.flatMap(c=>c.sections).map(s=>[s.id+'-review',s.title,countWeak(chapterBlanks(s.id))])].filter(r=>r[2]) : [];
    const readId = view==='topic'?topic.id:section.id;
    const pilot = view==='chapter'||view==='topic';
    const sentence = view==='chapter'&&section.id===sentencePilot.id;
    root.classList.toggle('english-bc',view==='chapter'&&!weakOnly);
    root.classList.toggle('reader-layout-active',reading&&!weakOnly);
    root.classList.toggle('reader-compare',reading&&!weakOnly&&readerLayout==='compare');
    const moduleNav = button('基础语法','view','chapter',view==='chapter')+button('专题讲义','view','topic',view==='topic')+button('不太会','view','weak',view==='weak')+button('单词系列','view','vocab',view==='vocab');
    const sectionList = links.map(([id,label,n],i)=>`<button type="button" class="computer-section ${id===(group||selected)?'selected':''}" data-action="${view==='chapter'?'select':'jump'}" data-value="${h(id)}"><span>${String(i+1).padStart(2,'0')}</span><strong>${h(label)}</strong>${n?`<small>不会 ${n} 空</small>`:''}</button>`).join('');
    const chapterNav = data.chapters.map((c,i)=>button('第'+(i+1)+'章 · '+c.title,'select',c.sections[0].id,c===chapter)).join('');
    const pilotNav = `<div class="sentence-pilot-routes" aria-label="英语学习模块">${moduleNav}</div><p>${view==='topic'?'本专题目录':'本节目录'}</p><nav aria-label="正文目录">${sentence&&!weakOnly?[['sentence-merged-intro','结构入门'],...section.points.map(p=>[p.id,p.title]),['sentence-merged-guide','课程导学']].map(([id,title],i)=>`<button type="button" class="computer-section ${id===group?'selected':''}" data-action="jump" data-value="${id}"><span>${i+1}</span><strong>${h(title)}</strong></button>`).join(''):view==='chapter'&&!weakOnly?[...section.points.map(p=>[p.id,p.title]),...(allReading.data[section.id]?.units.general?.length||allReading.data[section.id]?.tips.general?.length?[[section.id+'-general','综合规则与相关补充']]:[]),[section.id+'-guide','综合例句与自测']].map(([id,title],i)=>`<button type="button" class="computer-section ${id===group?'selected':''}" data-action="jump" data-value="${id}"><span>${i+1}</span><strong>${h(title)}</strong></button>`).join(''):view==='topic'?sectionList:''}</nav><details class="sentence-pilot-catalog" ${view==='chapter'?'open':''}><summary>${view==='chapter'?'其他章节和小节':'切换专题'}</summary>${view==='chapter'?`<div>${chapterNav}</div>${sectionList}`:topics.map((t,i)=>button(String(i+1).padStart(2,'0')+' · '+t.title,'select',t.id,t.id===topic.id)).join('')}</details>`;
    root.innerHTML = `<header class="computer-heading"><h2>英语专项 · 2027新版</h2></header>
      ${pilot?'':`<nav class="computer-chapters" aria-label="英语学习模块">${moduleNav}</nav>`}
      ${!pilot&&(view==='topic'||view==='chapter')?`<nav class="computer-chapters" aria-label="专题或章节">${view==='topic'?topics.map((t,i)=>button('专题'+String(i+1).padStart(2,'0')+' · '+t.title,'select',t.id,t.id===topic.id)).join(''):data.chapters.map((c,i)=>button('第'+(i+1)+'章 · '+c.title,'select',c.sections[0].id,c===chapter)).join('')}</nav>`:''}
      <div class="computer-layout ${pilot?'sentence-pilot-layout':''}"><aside class="computer-index">${pilot?pilotNav:`<p>${view==='topic'?'本专题目录':view==='chapter'?'本章目录':'复习目录'}</p>${sectionList}`}</aside>
      <article class="computer-paper"><div class="computer-section-title">${view==='chapter'?`<span>${h(chapter.title)}</span>`:''}<h3>${h(title)}</h3></div>
      ${!pilot&&['topic','chapter'].includes(view)?`<button type="button" class="study-stamp computer-reviewed" data-action="reviewed" data-value="${readId}" aria-pressed="${!!state.reviewed[readId]}"><i aria-hidden="true">▣</i><strong>${state.reviewed[readId]?'已复习完':'标记已复习完'}</strong></button>`:''}
      ${!reading&&['topic','chapter','weak'].includes(view)?`<div class="computer-cloze-toolbar"><div><strong>当前 ${active.length} 个空</strong><span>已看 ${active.filter(r=>answers.has(r.blank.id)).length} 个 · 不太会 ${countWeak(current)} 个</span></div><div>${view!=='weak'?`<label class="computer-weak-filter"><input type="checkbox" ${weakOnly?'checked':''}>只看不太会</label>`:''}${button(pilot?'完整答案':'显示全部答案','show', '', pilot&&active.length>0&&active.every(r=>answers.has(r.blank.id)))}${button(pilot?'挖空阅读':'全部遮住','hide', '', pilot&&active.every(r=>!answers.has(r.blank.id)))}${pilot?`<button type="button" class="btn neutral" data-action="reviewed" data-value="${readId}" aria-pressed="${!!state.reviewed[readId]}">${state.reviewed[readId]?'已复习完':'标记已复习完'}</button>`:''}</div></div>`:''}
      ${reading?'<div class="computer-cloze-toolbar"><div>'+(weakOnly?'':readerLayoutButtons())+button('显示答案','show')+button('重新挖空','hide')+reviewButton(readId,view==='topic'?'本专题':'本节')+(view==='chapter'?reviewButton(chapter.id,'本章'):'')+'</div><div><label class="computer-weak-filter"><input type="checkbox" data-lecture-weak-filter '+(weakOnly?'checked':'')+'>'+(view==='chapter'?'本章只看不会':'本专题只看不会')+'<span data-lecture-weak-count>（'+(view==='chapter'?countWeak(chapterRowsForReview)+window.EnglishGrammarText.wrongCount(chapterNumber):countWeak(current))+'）</span></label><span role="status">'+h(saveMessage)+'</span></div></div>':''}
      <div class="computer-text computer-reading-flow">${contents||'<p class="computer-weak-empty">这里还没有标记为“不太会”的空。</p>'}</div></article></div>
      <details class="lecture-backup"><summary>英语学习记录备份</summary>${button('导出英语进度','export')} <label>导入英语进度 <input type="file" accept=".json,application/json"></label><output></output></details>`;
    if (reading&&!weakOnly) window.EnglishReaderD.enhance(root);
    if (view==='chapter') window.EnglishGrammarText.bind(root);
    window.EnglishWordLists.bind(root);
    if (preserve) scrollTo(0,pos);
    return active;
  }
  const select = id => {selected=id;group='';weakOnly=false;render();scrollTo(0,0);};
  function exportProgress() {
    const payload = legacy() || {format:'english2027-progress-v1',contentBaseline:data.contentBaseline,records:{}};
    const url = URL.createObjectURL(new Blob([JSON.stringify({...payload,lecture:state},null,2)],{type:'application/json'}));
    const a=document.createElement('a');
    a.href=url;a.download='英语读讲义进度.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  root.addEventListener('click',event=>{
    const allCase=event.target.closest('[data-all-answer]');
    if(allCase){allReading.toggle(allCase,root);return;}
    const mergedCase=event.target.closest('[data-merged-tip-answer]');
    if(mergedCase){sentenceMerged.toggleCase(mergedCase,root);return;}
    const tab=event.target.closest('[data-wu-tab]');
    if(tab){
      const reader=tab.closest('.wu-chapter-reading');
      if(tab.dataset.wuTab==='homework'){
        const [,chapter,section]=/^section-(\d+)-(\d+)$/.exec(selected)||[];
        if(!chapter)return;
        const code=Number(chapter)+'.'+Number(section);
        if(window.parent!==window)window.parent.postMessage({type:'english-foundation-chapter',code},location.protocol==='file:'?'*':location.origin);
        else location.href='../index.html?foundationChapter='+encodeURIComponent(code);
        return;
      }
      reader.dataset.activePanel=tab.dataset.wuTab;
      for(const button of reader.querySelectorAll('[data-wu-tab]'))button.setAttribute('aria-pressed',String(button===tab));
      return;
    }
    const control=event.target.closest('button[data-action]');
    if (!control) return;
    const {action,value}=control.dataset;
    if(action==='reader-layout'){if(value!=='flow'&&value!=='compare')return;readerLayout=value;try{localStorage.setItem(readerLayoutKey,value);}catch{}root.classList.toggle('reader-compare',value==='compare');root.querySelectorAll('[data-action="reader-layout"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===value)));return;}
    if (action==='view') {view=value;select(view==='chapter'?data.chapters[0].sections[0].id:topics[0].id);return;}
    if (action==='select') {select(value);return;}
    if (action==='jump') {group=value;if(view==='chapter'&&selected===sentencePilot.id){const reader=root.querySelector('.wu-chapter-reading');if(reader)reader.dataset.activePanel='points';}render(true);document.getElementById(value)?.scrollIntoView({block:'start'});return;}
    if (action==='export') {
      try {exportProgress();}
      catch {root.querySelector('output').textContent='导出失败，请检查浏览器存储。';}
      return;
    }
    if (action==='weak') {
      try {Object.assign(state.weak,JSON.parse(localStorage.getItem(key)||'{}').weak);} catch {}
      state.weak[value]=!state.weak[value];save();
    }
    if (action==='answer') {if (answers.has(value)) answers.delete(value);else answers.add(value);}
    if (action==='reviewed') {state.reviewed[value]=!state.reviewed[value];save();}
    if (action==='show'||action==='hide') {
      root.querySelectorAll('.computer-blank').forEach(b=>action==='show'?answers.add(b.dataset.value):answers.delete(b.dataset.value));
    }
    render(true);
    const same=[...root.querySelectorAll('button[data-action]')].find(b=>b.dataset.action===action&&b.dataset.value===value);
    same?.focus({preventScroll:true});
  });
  root.addEventListener('wu-wrong-change',()=>render(true));
  root.addEventListener('wu-wrong-count',event=>{
    const counter=root.querySelector('[data-lecture-weak-count]');
    const chapter=data.chapters[Number(event.detail.chapter)-1];
    if(counter&&chapter)counter.textContent='（'+(countWeak(chapter.sections.flatMap(sec=>chapterBlanks(sec.id)))+event.detail.count)+'）';
  });
  root.addEventListener('change',async event=>{
    const input=event.target;
    if(input.type==='checkbox'){weakOnly=input.checked;render(true);root.querySelector('input[type=checkbox]')?.focus({preventScroll:true});return;}
    const file=input.files?.[0];
    if(!file)return;
    const output=root.querySelector('output');
    try{
      const item=JSON.parse(await file.text());
      if(item.format!=='english2027-progress-v1'||item.contentBaseline!==data.contentBaseline||!item.records)throw Error('备份格式不匹配');
      const previous=legacy()||{format:item.format,contentBaseline:item.contentBaseline,records:{}};
      for (const [id,r] of Object.entries(item.records)) {
        if(valid.has(id)&&['new','review','mastered'].includes(r?.status)&&Number.isFinite(Date.parse(r?.updatedAt))&&(!previous.records[id]||r.updatedAt>previous.records[id].updatedAt))previous.records[id]=r;
      }
      localStorage.setItem(oldKey,JSON.stringify(previous));
      for(const [id,value] of Object.entries(item.lecture?.weak||{}))if(flags.has(id)&&typeof value==='boolean'&&!(id in state.weak))state.weak[id]=value;
      const readIds=new Set([...data.topics.map(t=>t.id),...data.chapters.flatMap(c=>[c.id,...c.sections.map(s=>s.id)])]);
      for(const [id,value] of Object.entries(item.lecture?.reviewed||{}))if(readIds.has(id)&&typeof value==='boolean'&&!(id in state.reviewed))state.reviewed[id]=value;
      save();render(true);root.querySelector('.lecture-backup').open=true;root.querySelector('output').textContent='进度已合并。';
    }catch(e){output.textContent=e.message;}
  });
  render();
})();

