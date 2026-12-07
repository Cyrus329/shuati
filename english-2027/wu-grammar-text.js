'use strict';
(()=>{
 const esc=window.ComputerClozeCore.html;
 const data=window.WuEnglishText;
 function toggle(id,text){
  return '<button type="button" class="wu-answer-btn" aria-expanded="false" aria-controls="'+id+'" data-wu-answer>看答案</button><div class="wu-answer-value" id="'+id+'" hidden>'+text+'</div>';
 }
 const mapFirst={"1.1":"03-1","1.2":"08-1","1.3":"15-1","1.4":"12-1","1.6":"35-1","2.1":"27-1","2.2":"38-1","2.3":"48-1","2.4":"45-1","2.5":"52-1","2.6":"34-1","2.7":"55-1","2.8":"22-1"};
 function mapLink(code){
  const first=mapFirst[code];
  return first?'<p class="wu-original-map-link"><a href="../english-pdf-map/index.html#'+first+'" target="_blank" rel="noopener">看本节原书 PDF 导图 ↗</a></p>':'';
 }
 const wrongKey='wu-english-original-exercise-wrong-v1';
 let wrong=readWrong();
 let onlyWrong=false;
 let activeChapter='';
 function readWrong(){
  try{return new Set(JSON.parse(localStorage.getItem(wrongKey)||'[]'));}
  catch{return new Set();}
 }
 function exerciseTables(groups,code,filtered=false){
  return groups.map((group,index)=>{
   const rows=group.rows.map(([n,stem,options,answer],position)=>{
    const key=[code,index,n,position].join('-');
    if(filtered&&!wrong.has(key))return '';
    const solution=options.length?answer+'. '+options['ABCD'.indexOf(answer)]:answer;
    const marked=wrong.has(key);
    const mark='<button type="button" class="wu-answer-btn wu-wrong-mark" data-wu-wrong="'+key+'" aria-pressed="'+marked+'">'+(marked?'已标错':'标错')+'</button>';
    return '<tr><th scope="row">'+n+'</th><td>'+esc(stem)+(options.length?'<ol type="A" class="wu-answer-options">'+options.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol>':'')+'</td><td>'+mark+toggle('wu-ex-a-'+key.replace('.','-'),esc(solution))+'</td></tr>';
   }).join('');
   if(filtered&&!rows)return '';
   return '<section class="wu-exercise-group"><h5>'+esc(group.title)+'</h5>'+(rows?'<div class="wu-table-scroll"><table class="wu-answer-table"><thead><tr><th>题号</th><th>题目</th><th>答案</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'')+
    (filtered?'':'<div class="wu-answer-original">'+toggle('wu-ex-full-'+code.replace('.','-')+'-'+index,'<div class="wu-text-aligned">'+esc(group.answerText)+'</div>').replace('>看答案<','>看本组原书答案<')+'</div>')+'</section>';
  }).join('');
 }
 function wrongCount(chapter){
  return [...wrong].filter(key=>key.startsWith(chapter+'.')).length;
 }
 function chapterReview(chapter){
  if(!wrongCount(chapter))return '';
  return '<section data-wu-inline="'+chapter+'.0" data-wu-combined><h4>原书习题错题</h4><span data-wu-wrong-status role="status"></span>'+wrongExercises(chapter)+'</section>';
 }
 function wrongExercises(chapter){
  return Object.entries(window.WuInlineExercises).filter(([code])=>code.startsWith(chapter+'.')).map(([code,groups])=>{
   const tables=exerciseTables(groups,code,true);
   return tables?'<section><h4>'+esc(code+' '+(data[code]?.title||''))+'</h4>'+tables+'</section>':'';
  }).join('')||'<p>本章还没有标记错题。</p>';
 }

 function foundation(code, panel='materials'){
  const pack=window.EnglishFoundation27?.[code];
  const texts=window.Foundation27Reading?.documents;
  if(!pack||!texts)return '';
  const docs=[...pack.notes,...pack.reference].filter(doc=>texts[doc.id]);
  if(!docs.length)return '';
  return '<section class="wu-foundation-text" data-wu-panel="'+panel+'"><p class="wu-foundation-source">27 基础全方位 · 教材与课堂笔记</p>'+
   docs.map(doc=>{
    const pages=texts[doc.id];
    return '<details class="wu-lecture-source"><summary>'+esc(doc.title)+' · '+pages.length+' 页文字</summary>'+
     pages.map(([n])=>'<details class="wu-lecture-page" data-foundation-document="'+doc.id+'" data-foundation-page="'+n+'"><summary>第 '+n+' 页</summary><div class="wu-transcribed-page"></div></details>').join('')+'</details>';
   }).join('')+'</section>';
 }
 function mergeReadingMaterials(materials){
  const seen=new Map(), units=new Map();
  return materials.filter(material=>material.title!=='原书习题与答案').flatMap(material=>{
   const pages=material.pages.map(page=>({...page,blocks:page.blocks.filter(([kind,text])=>{
    if(kind==='heading'||kind==='literal')return true;
    const normalized=text.normalize('NFKC').replace(/\s+/gu,'').toLowerCase();
    if(normalized.length<17)return true;
    if(seen.has(normalized)&&seen.get(normalized)!==material)return false;
    seen.set(normalized,material);
    return true;
   })})).filter(page=>page.blocks.some(([kind])=>kind!=='heading'));
   if(units.has(material.title)){units.get(material.title).pages.push(...pages);return [];}
   const unit={...material,pages};
   units.set(unit.title,unit);
   return [unit];
  });
 }
 function render(id){
  const parts=/^section-(\d+)-(\d+)$/.exec(id);
  const code=parts&&Number(parts[1])+'.'+Number(parts[2]);
  const s=data[code];
  const imported=foundation(code,'video');

  const sourceMaterials=s?.materials||[];
  const groups=window.WuInlineExercises[code]||[];
  const reading=mergeReadingMaterials(sourceMaterials).map(material=>{
   const pages=material.pages.map((page,index)=>'<details class="wu-lecture-page"><summary>第 '+esc(page.number||index+1)+' 页</summary><div class="wu-source-page">'+page.blocks.map(([kind,text])=>
    kind==='heading'?'<h5>'+esc(text)+'</h5>':'<p'+(kind==='literal'?' class="wu-text-aligned"':'')+'>'+esc(text)+'</p>').join('')+'</div></details>').join('');
   return '<details class="wu-lecture-source"><summary>'+esc(material.title)+' · '+material.pages.length+' 页</summary>'+pages+'</details>';
  }).join('');
  const exercises=sourceMaterials.filter(material=>material.title==='原书习题与答案').map(material=>{
   const pages=material.pages.map(page=>'<div class="wu-source-page">'+page.blocks.map(([,text])=>'<p>'+esc(text)+'</p>').join('')+'</div>').join('');
   return '<details class="wu-source-text"><summary>原书习题与答案</summary>'+
    (groups.length?exerciseTables(groups,code)+'<details class="wu-original-text"><summary>原书完整习题文字</summary>'+pages+'</details>':pages)+'</details>';
  }).join('');
  const tips=s?.tips.length?'<section class="wu-text-tips"><h4>单选技巧与考例</h4>'+s.tips.map(tip=>'<section class="wu-tip"><h5>'+esc(tip.title)+'</h5>'+tip.examples.map((example,index)=>{
   const questions=example.text.split(/(?=【\s*考例\s*】)/).filter(t=>t.trim());
   const pairs=questions.length===example.answers.length?questions.map((question,i)=>[question,[example.answers[i]]]):[[example.text,example.answers]];
   return pairs.map(([text,answers],i)=>'<div class="wu-tip-example wu-tip-row"><p class="wu-text-aligned">'+esc(text)+'</p><div>'+(answers.length?toggle('wu-tip-a-'+tip.id+'-'+index+'-'+i,answers.map(esc).join('<br>')):'')+'</div></div>').join('');
  }).join('')+'</section>').join('')+'</section>':'';
  const chapter=code.split('.')[0];
  if(chapter!==activeChapter){activeChapter=chapter;onlyWrong=false;}
  const count=[...wrong].filter(key=>key.startsWith(chapter+'.')).length;
  const toolbar='<div class="wu-wrong-tools" data-wu-panel="video"><button type="button" class="wu-answer-btn" data-wu-wrong-filter aria-pressed="'+onlyWrong+'">'+(onlyWrong?'返回原书内容':'本章只看错题（'+count+'）')+'</button><span data-wu-wrong-status role="status"></span></div>';
  return '<div class="wu-inline-grammar" data-wu-inline="'+code+'">'+toolbar+'<div data-wu-current>'+(onlyWrong?wrongExercises(chapter):imported+'<div data-wu-panel="video">'+mapLink(code)+(reading||'<p>本节暂无其他原讲义。</p>')+tips+exercises+'</div>')+'</div></div>';
 }
 function bind(root){
  const body=root.querySelector('[data-wu-inline]');
  if(!body)return;
  for(const detail of body.querySelectorAll('[data-foundation-page]')){
   detail.addEventListener('toggle',()=>{
    const block=detail.querySelector('.wu-transcribed-page');
    if(!detail.open||block.firstChild)return;
    const page=window.Foundation27Reading.documents[detail.dataset.foundationDocument].find(([n])=>n===Number(detail.dataset.foundationPage));
    block.textContent=page?.[1]||'本页以图表为主，未提取出可读文字。';
   });
  }
  const filter=body.querySelector('[data-wu-wrong-filter]');
  const status=body.querySelector('[data-wu-wrong-status]');
  const code=body.dataset.wuInline;
  const chapter=code.split('.')[0];
  function refresh(){
   const replacement=document.createElement('template');
   replacement.innerHTML=render('section-'+code.replace('.','-'));
   body.replaceWith(replacement.content.firstElementChild);
   bind(root);
  }
  if(filter)filter.onclick=()=>{
   onlyWrong=!onlyWrong;
   refresh();
   root.querySelector('[data-wu-wrong-filter]').focus();
  };
  for(const mark of body.querySelectorAll('[data-wu-wrong]')){
   mark.onclick=()=>{
    const next=new Set(wrong);
    const key=mark.dataset.wuWrong;
    if(next.has(key))next.delete(key);else next.add(key);
    try{localStorage.setItem(wrongKey,JSON.stringify([...next]));}
    catch{status.textContent='错题未保存，请检查浏览器存储设置。';return;}
    wrong=next;
    if(!body.hasAttribute('data-wu-combined'))root.dispatchEvent(new CustomEvent('wu-wrong-count',{detail:{chapter,count:wrongCount(chapter)}}));
    if(body.hasAttribute('data-wu-combined')){
     root.dispatchEvent(new Event('wu-wrong-change'));
    }else if(onlyWrong){
     refresh();
     root.querySelector('[data-wu-wrong-filter]').focus({preventScroll:true});
    }else{
     mark.setAttribute('aria-pressed',String(wrong.has(key)));
     mark.textContent=wrong.has(key)?'已标错':'标错';
     const count=[...wrong].filter(item=>item.startsWith(chapter+'.')).length;
     filter.textContent='本章只看错题（'+count+'）';
    }
   };
  }
  for(const button of body.querySelectorAll('[data-wu-answer]')){
   const answer=body.querySelector('#'+button.getAttribute('aria-controls'));
   const label=button.textContent;
   button.onclick=()=>{
    answer.hidden=!answer.hidden;
    button.setAttribute('aria-expanded',String(!answer.hidden));
    button.textContent=answer.hidden?label:'收起答案';
   };
  }

 }
 window.EnglishGrammarText={render,bind,wrongCount,chapterReview};
})();
