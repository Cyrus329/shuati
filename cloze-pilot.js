'use strict';
(() => {
 const math=document.querySelector('#mathM115View');
 const root=math||document.querySelector('#content');
 if(!root)return;
 const kind=math?'math':'english';
 const key='personalStudy.specialtyClozePilot.'+kind+'.v1';
 let state={};
 try{state=JSON.parse(localStorage.getItem(key)||'{}')||{};}catch{}
 const plans=window.SpecialtyClozePlans[kind];
 function button(label,cls){const el=document.createElement('button');el.type='button';el.className=cls;el.textContent=label;return el;}
 function mount(){
  const selected=plans.map((item,index)=>({item,index,panel:item.page?root.querySelector('[data-m115-page="'+item.page+'"]'):root.querySelector('[data-id="'+item.card+'"]')}));
  for (const {item,panel,index} of selected) {
   if (!panel||panel.dataset.pilotMounted)continue;
   mountTopic(panel,item,index);
  }
 }
 function mountTopic(panel,item,index){
  const slots=item.answers.map(answer=>[answer,answer]);
  const paragraphs=[...panel.querySelectorAll('p')];
  if(!slots.every(([whole])=>paragraphs.some(p=>p.textContent.includes(whole))))return;
  panel.dataset.pilotMounted='true';
  const heading=panel.querySelector('h3,h4');
  const bar=document.createElement('div');bar.className='cloze-pilot-controls';
  const label=document.createElement('strong');label.textContent='本专题重点 · 2 空';
  const toggle=button(state.quiet?'显示原红字':'淡化原红字','cloze-pilot-action');
  panel.classList.toggle('cloze-pilot-quiet',Boolean(state.quiet));
  toggle.onclick=()=>{state.quiet=!state.quiet;persist();document.querySelectorAll('[data-pilot-mounted]').forEach(section=>section.classList.toggle('cloze-pilot-quiet',state.quiet));document.querySelectorAll('.cloze-pilot-action').forEach(button=>button.textContent=state.quiet?'显示原红字':'淡化原红字');};
  bar.append(label,toggle);heading.after(bar);
  function persist(){try{localStorage.setItem(key,JSON.stringify(state));}catch{}}
  slots.forEach(([whole,answer],i)=>{
   const line=paragraphs.find(p=>p.textContent.includes(whole));
   const walker=document.createTreeWalker(line,NodeFilter.SHOW_TEXT);
   let node;
   while((node=walker.nextNode())){
    const at=node.data.indexOf(whole);
    if(at<0)continue;
    const start=at+whole.indexOf(answer), after=node.splitText(start);
    after.deleteData(0,answer.length);
    const wrapper=document.createElement('span');wrapper.className='cloze-pilot-slot';
    const number=document.createElement('sup');number.textContent=String(i+1).padStart(2,'0');
    const blank=button('','cloze-pilot-blank');blank.setAttribute('aria-label','第 '+(i+1)+' 空：显示答案');blank.setAttribute('aria-expanded','false');
    blank.onclick=()=>{const open=blank.getAttribute('aria-expanded')==='false';blank.textContent=open?answer:'';blank.setAttribute('aria-expanded',String(open));blank.setAttribute('aria-label','第 '+(i+1)+' 空：'+(open?'隐藏答案':'显示答案'));};
    const flagKey=index===0?String(i):index+':'+i;
    const flag=button(state[flagKey]?'⚑':'⚐','cloze-pilot-flag');
    flag.setAttribute('aria-label','第 '+(i+1)+' 空：标记不熟');
    flag.setAttribute('aria-pressed',String(Boolean(state[flagKey])));
    flag.onclick=()=>{state[flagKey]=!state[flagKey];flag.textContent=state[flagKey]?'⚑':'⚐';flag.setAttribute('aria-pressed',String(state[flagKey]));persist();};
    wrapper.append(number,blank,flag);after.before(wrapper);break;
   }
  });
 }
 new MutationObserver(mount).observe(root,{subtree:true,childList:true});
 mount();
})();

