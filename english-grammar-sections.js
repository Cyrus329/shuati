'use strict';
(()=>{
 const base=new URL('wu-english/',document.currentScript.src);
 const data=window.WuEnglishSections;
 const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const url=file=>esc(new URL(file,base).href);
 function mount(host,sectionId){
  const parts=/^section-(\d+)-(\d+)$/.exec(sectionId);
  const selected=parts&&Number(parts[1])+'.'+Number(parts[2]);
  if(!host||!data[selected])return;
  host.innerHTML='<details class="wu-section-resources"><summary>本节讲义、导图与单选技巧</summary><div data-wu-content></div></details>';
  const content=host.querySelector('[data-wu-content]');
  function draw(){
   const section=data[selected];
   const materials=section.materials.map((item,i)=>'<button type="button" data-wu-material="'+i+'" aria-pressed="false"><strong>'+esc(item.label)+'</strong><small>原书第 '+item.start+'–'+item.end+' 页</small></button>').join('');
   const tipHtml=t=>'<details data-wu-tip="'+t.n+'"><summary><span>原书第 '+t.n+' 条</span> '+esc(t.title)+'</summary><div data-wu-example></div></details>';
   const repeats=new Map([[78,45],[72,46],[79,47],[98,76],[37,19],[94,26]]);
   const tips=section.tips.filter(t=>!repeats.has(t.n)).map(t=>{
    const extras=section.tips.filter(other=>repeats.get(other.n)===t.n);
    return extras.length?'<details class="wu-merged-tip"><summary>原书第 '+[t,...extras].map(x=>x.n).join('、')+' 条 · '+esc(t.title)+'</summary>'+[t,...extras].map(tipHtml).join('')+'</details>':tipHtml(t);
   }).join('');
   content.innerHTML='<header class="wu-section-header"><div><p>'+esc(section.note)+'</p></div></header>'+
    (materials?'<section class="wu-materials"><h4>讲义、导图与习题</h4><div class="wu-material-buttons">'+materials+'</div><div data-wu-preview></div></section>':'')+
    (tips?'<section class="wu-tips"><h4>本节单选技巧 <small>'+section.tips.length+' 条</small></h4>'+tips+'</section>':'');
   const preview=content.querySelector('[data-wu-preview]');
   const buttons=content.querySelectorAll('[data-wu-material]');
   let opened=-1;
   for(const button of buttons){
    button.onclick=()=>{
     const index=Number(button.dataset.wuMaterial);
     opened=opened===index?-1:index;
     for(const item of buttons)item.setAttribute('aria-pressed',String(Number(item.dataset.wuMaterial)===opened));
     const file=section.materials[opened];
     preview.innerHTML=file?'<div class="wu-pdf-tools"><a target="_blank" rel="noopener" href="'+url(file.file)+'">单独打开 PDF ↗</a></div><iframe title="'+esc(file.label)+'" src="'+url(file.file)+'#toolbar=0"></iframe>':'';
    };
   }
   function picture(file,description){
    return '<a href="'+url(file)+'" target="_blank" rel="noopener"><img loading="lazy" src="'+url(file)+'" alt="'+esc(description)+'"></a>';
   }
   for(const details of content.querySelectorAll('[data-wu-tip]')){
    details.addEventListener('toggle',()=>{
     const target=details.querySelector('[data-wu-example]');
     if(!details.open){target.replaceChildren();return;}
     const tip=section.tips.find(x=>x.n===Number(details.dataset.wuTip));
     target.innerHTML=(tip.caution?'<p>'+esc(tip.caution)+'</p>':'')+picture(tip.question,'技巧第 '+tip.n+' 条原题')+'<details><summary>查看原书答案</summary><div data-wu-answer></div></details>';
     const answer=target.querySelector('details');
     answer.addEventListener('toggle',()=>{
      const result=answer.querySelector('[data-wu-answer]');
      if(answer.open)result.innerHTML=picture(tip.answer,'技巧第 '+tip.n+' 条答案对照');
      else result.replaceChildren();
     });
    });
   }
  }
  draw();
 }
 const stylesheet=document.createElement('link');
 stylesheet.rel='stylesheet';stylesheet.href=new URL('section.css',base).href;document.head.append(stylesheet);
 window.EnglishGrammarSections={mount};
})();

