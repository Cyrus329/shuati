'use strict';

(() => {
  const termsByChapter = [
    [],
    ['机械计算时代','电子计算时代','网络计算时代','智能计算时代','ENIAC','布尔代数','图灵机','冯·诺依曼','存储程序','运算器','控制器','存储器','输入设备','输出设备','系统软件','应用软件','操作系统','总线','高速缓存','虚拟存储器'],
    ['二进制','八进制','十进制','十六进制','原码','反码','补码','ASCII','Unicode','字符编码','采样','量化','位图','分辨率','数据压缩'],
    ['变量','标识符','列表','元组','字典','集合','布尔类型','条件语句','循环语句','函数','局部变量','递归','异常处理'],
    ['算法','时间复杂度','空间复杂度','顺序查找','二分查找','冒泡排序','选择排序','插入排序','递归','流程图','伪代码','模块化','结构化程序设计'],
    ['数据结构','线性表','栈','队列','二叉树','数据库管理系统','关系模型','主键','外键','SQL','数据仓库','大数据'],
    ['局域网','广域网','分组交换','TCP/IP','IP地址','子网掩码','域名系统','路由器','交换机','客户机','物联网','感知层','网络层','应用层','传输层'],
    ['机密性','完整性','可用性','对称加密','非对称加密','数字签名','数字证书','防火墙','计算机病毒','区块链','哈希函数','共识机制'],
    ['图灵测试','机器学习','监督学习','无监督学习','强化学习','神经网络','深度学习','自然语言处理','计算机视觉','专家系统','生成式人工智能']
  ];

  const detailsByChapter = [
  [],
  [
    "18~24个月",
    "增加一倍",
    "通用性强",
    "综合处理能力",
    "功能单一",
    "速度最快",
    "处理能力最强",
    "巨型机",
    "大型机",
    "量子计算机",
    "光子计算机",
    "生物计算机",
    "控制器",
    "运算器",
    "内存储器",
    "外存储器",
    "程序计数器",
    "指令寄存器",
    "累加器",
    "高速缓冲存储器",
    "随机存储器",
    "只读存储器",
    "取指令",
    "译码",
    "执行指令",
    "时钟频率",
    "总线宽度",
    "即插即用",
    "文件系统",
    "进程",
    "线程",
    "绝对路径",
    "相对路径",
    "逻辑驱动器",
    "剪贴板"
  ],
  [
    "按权展开",
    "基数",
    "位权",
    "整数部分",
    "小数部分",
    "符号位",
    "定点数",
    "浮点数",
    "阶码",
    "尾数",
    "奇校验",
    "偶校验",
    "区位码",
    "国标码",
    "汉字机内码",
    "字形码",
    "采样频率",
    "量化位数",
    "声道数",
    "矢量图",
    "像素",
    "颜色深度",
    "无损压缩",
    "有损压缩",
    "行程编码",
    "纠错能力",
    "校验码",
    "起始符",
    "终止符"
  ],
  [
    "机器语言",
    "汇编语言",
    "高级语言",
    "编译",
    "解释",
    "整数型",
    "浮点型",
    "字符串",
    "可变对象",
    "不可变对象",
    "算术运算符",
    "关系运算符",
    "逻辑运算符",
    "切片",
    "分支结构",
    "计数型循环",
    "条件型循环",
    "形参",
    "实参",
    "全局变量",
    "返回值",
    "关键字参数",
    "默认参数",
    "模块",
    "第三方库"
  ],
  [
    "问题抽象",
    "确定数学模型",
    "程序编写和调试",
    "运行和测试",
    "有穷性",
    "确定性",
    "可行性",
    "输入",
    "输出",
    "传统流程图",
    "自然语言",
    "迭代法",
    "枚举法",
    "递推法",
    "初始值",
    "终止条件",
    "自相似性",
    "蒙特卡罗法",
    "封装",
    "继承",
    "多态"
  ],
  [
    "外存",
    "数据模型",
    "层次模型",
    "网状模型",
    "实体",
    "属性",
    "元组",
    "字段",
    "记录",
    "数据类型",
    "主键",
    "完整性",
    "数据定义",
    "数据查询",
    "数据更新",
    "数据控制",
    "分组",
    "排序",
    "合计函数",
    "分布式文件系统",
    "云数据库",
    "关系数据库"
  ],
  [
    "传输介质",
    "通信协议",
    "传输速率",
    "带宽",
    "时延",
    "分组交换",
    "星形结构",
    "总线型结构",
    "环形结构",
    "树形结构",
    "光纤",
    "双绞线",
    "网卡",
    "接入点",
    "网络地址",
    "端口",
    "域名",
    "超文本",
    "统一资源定位符",
    "无线局域网",
    "传感技术",
    "射频识别",
    "定位服务",
    "嵌入式技术"
  ],
  [
    "明文",
    "密文",
    "加密算法",
    "密钥",
    "公钥",
    "私钥",
    "哈希值",
    "消息摘要",
    "身份认证",
    "不可否认性",
    "分布式账本",
    "区块头",
    "时间戳",
    "工作量证明",
    "去中心化",
    "不可篡改",
    "区块容量",
    "区块奖励",
    "交易费"
  ],
  [
    "知识工程",
    "机器感知",
    "机器思维",
    "机器行为",
    "计算机视觉",
    "自然语言处理",
    "启发式搜索",
    "知识库",
    "推理机",
    "训练集",
    "测试集",
    "标签",
    "特征",
    "线性回归",
    "近邻算法",
    "均值算法",
    "激活函数",
    "感知机",
    "隐含层",
    "输入层",
    "输出层",
    "损失函数",
    "反向传播"
  ]
];

  const main = document.querySelector('main');
  main.id = 'gong8BookText';
  const chapter = Number(location.pathname.split('/').at(-1).slice(0, 2));
  const remaining = new Set([...(termsByChapter[chapter] || []), ...(detailsByChapter[chapter] || [])]);
  const blanks = [];
  const storageKey = 'gong8-book-wrong-' + chapter;
  let wrong;
  let localWrong = null;
  try { localWrong = localStorage.getItem(storageKey); wrong = new Set(JSON.parse(localWrong || '[]')); }
  catch { wrong = new Set(); }
  const hash = location.hash.slice(1);
  const [pageAnchor, savedWrong] = hash.split('~wrong=');
  if(savedWrong){
    try { wrong = new Set(JSON.parse(decodeURIComponent(savedWrong))); } catch {}
    if(pageAnchor)document.getElementById(pageAnchor)?.scrollIntoView();
  }
  const database = new Promise(resolve=>{
    try {
      const request=indexedDB.open('gong8-original-review',1);
      request.onupgradeneeded=()=>request.result.createObjectStore('chapters');
      request.onsuccess=()=>resolve(request.result);
      request.onerror=request.onblocked=()=>resolve(null);
    }catch{resolve(null);}
  });
  async function storedMarks(value, key=storageKey){
    const db=await database;
    if(!db)return undefined;
    return new Promise(resolve=>{
      try {
        const transaction=db.transaction('chapters', value===undefined?'readonly':'readwrite');
        const store=transaction.objectStore('chapters');
        const request=value===undefined?store.get(key):store.put(value,key);
        transaction.oncomplete=()=>resolve(value===undefined?request.result:true);
        transaction.onerror=transaction.onabort=()=>resolve(undefined);
      }catch{resolve(undefined);}
    });
  }
  const review = document.createElement('section');
  review.hidden = true;
  main.append(review);
  const filter = document.createElement('button');
  filter.type = 'button';
  filter.setAttribute('aria-pressed','false');
  const status = document.createElement('span');
  status.setAttribute('role','status');

  const legacyKey = blank => blank.dataset.reviewKey || blank.dataset.answer;
  const reviewKey = blank => blank.dataset.blankId || legacyKey(blank);

  function updateReview(){
    const active = filter.getAttribute('aria-pressed') === 'true';
    const markedBlanks = ordered.filter(item=>wrong.has(reviewKey(item)));
    const markedCount = markedBlanks.length;
    filter.textContent = active ? '返回原书' : '本章只看错题（' + markedCount + '）';
    review.hidden = !active;
    for(const child of main.children) if(child !== review && !child.hasAttribute('data-study-speech')) child.hidden = active;
    review.replaceChildren();
    if(!active)return;
    const context = [...main.querySelectorAll('section[id^="p"] p, section[id^="p"] h2, section[id^="p"] h3, section[id^="p"] h4, section[id^="p"] li, section[id^="p"] td')];
    const blocks = new Set();
    const blockSelector = 'p, h2, h3, h4, li, td';
    const endsSentence = block=>/[。！？.!?；][”’」』）)]*$/.test(block.textContent.trim());
    for(const blank of markedBlanks){
      const block = blank.closest(blockSelector) || blank.parentElement;
      blocks.add(block);
      if(block.tagName!=='P')continue;
      const index=context.indexOf(block);
      if(index<0)continue;
      for(let i=index-1;i>=0 && context[i].tagName==='P' && !endsSentence(context[i]);i--){
        blocks.add(context[i]);
      }
      for(let i=index;i+1<context.length && !endsSentence(context[i]) && context[i+1].tagName==='P';i++){
        blocks.add(context[i+1]);
      }
    }
    const inBookOrder = [...blocks].sort((left,right)=>
      left.compareDocumentPosition(right)&Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1);
    for(const block of inBookOrder){
      const paragraph = block.cloneNode(true);
      const originals = new Map([...block.querySelectorAll('.gong8-core-blank')].map(blank=>[reviewKey(blank),blank]));
      for(const flag of paragraph.querySelectorAll('.gong8-wrong-flag,.gong8-progress'))flag.remove();
      for(const control of paragraph.querySelectorAll('.gong8-core-blank')){
        const key = reviewKey(control);
        if(wrong.has(key)){
          setBlank(control,false);
          control.onclick=()=>setBlank(control,true,true);
          control.after(makeFlag(originals.get(key)));
        }else control.replaceWith(control.dataset.answer);
      }
      review.append(paragraph);
    }
    if(!review.childElementCount)review.textContent='本章还没有标错的空。';
  }

  function makeFlag(blank){
    const flag = document.createElement('button');
    flag.type = 'button';
    flag.className = 'gong8-wrong-flag';
    const update = ()=>{
      const marked = wrong.has(reviewKey(blank));
      flag.textContent = marked ? '⚑' : '⚐';
      flag.title=marked?'取消不会标记':'标记不太会';
      flag.setAttribute('aria-label',flag.title);
      flag.setAttribute('aria-pressed',String(marked));
    };
    update();
    flag.onclick = async ()=>{
      await hydrated;
      await progressReady;
      const next = new Set(wrong);
      const answer = reviewKey(blank);
      if(next.has(answer))next.delete(answer);
      else { next.add(answer); saveProgress(blank,'seen'); }
      wrong=next;
      if(blank.dataset.gong8Sync)window.Gong8ClozeSync?.set(blank.dataset.gong8Sync,next.has(answer)?'wrong':progress[answer]||'seen');
      refreshFlags();
      updateReview();
      const serialized=JSON.stringify([...next]);
      let localSaved=false;
      try { localStorage.setItem(storageKey,serialized); localSaved=true; } catch {}
      const saved=await storedMarks(serialized);
      if(wrong!==next)return;
      if(saved||localSaved){
        if(location.hash.includes('~wrong=')){
          const anchor=location.hash.split('~wrong=')[0]||'#';
          try {history.replaceState(history.state,'',anchor);} catch {}
        }
        status.textContent='已保存';
        return;
      }
      const anchor=location.hash.slice(1).split('~wrong=')[0];
      const fragment='#'+anchor+'~wrong='+encodeURIComponent(serialized);
      try { history.replaceState(history.state,'',fragment); } catch { location.hash=fragment; }
      status.textContent='浏览器阻止本地存储，标记暂存在本页地址。';
    };
    return flag;
  }

  for (const legacy of main.querySelectorAll('button.blank')) {
    const answer=legacy.querySelector('.answer')?.textContent;
    if(!answer)continue;
    legacy.replaceWith(makeBlank(answer, legacy.dataset.reviewKey, legacy.dataset.outlineBlank, legacy.dataset.gong8Sync));
    remaining.delete(answer);
  }

  const progressKey = storageKey + '-progress';
  let progress = {};
  let localProgress = null;
  try { localProgress = localStorage.getItem(progressKey); progress = JSON.parse(localProgress || '{}') || {}; } catch {}
  const progressReady = storedMarks(undefined, progressKey).then(value=>{
    if(value && localProgress === null){try { progress = JSON.parse(value) || {}; } catch {}}
    refreshFlags();
    updateReview();
  });
  function saveProgress(blank, value){
    progress[reviewKey(blank)] = value;
    if(blank.dataset.gong8Sync)window.Gong8ClozeSync?.set(blank.dataset.gong8Sync,value);
    const serialized = JSON.stringify(progress);
    try { localStorage.setItem(progressKey,serialized); } catch {}
    storedMarks(serialized,progressKey);
  }
  function paintProgress(blank){
    const badge = blank.parentElement?.querySelector('.gong8-progress');
    if(!badge)return;
    const state = wrong.has(reviewKey(blank)) ? 'wrong' : progress[reviewKey(blank)] || 'new';
    badge.dataset.status=state;
    badge.textContent={new:'未做',seen:'已做 · 待判',right:'✓ 做对',wrong:'错空'}[state];
  }

  function makeBlank(answer, previousAnswer, outlineId, syncId){
    const blank=document.createElement('button');
    blank.type='button';
    blank.className='gong8-core-blank';
    blank.dataset.answer=answer;
    if(syncId){blank.id=syncId;blank.dataset.gong8Sync=syncId;}
    if(previousAnswer)blank.dataset.reviewKey=previousAnswer;
    if(outlineId)blank.dataset.outlineBlank=outlineId;
    blank.onclick=async()=>{
      await progressReady;
      if(!progress[reviewKey(blank)])saveProgress(blank,'seen');
      setBlank(blank,true,true);
      paintProgress(blank);
    };
    const pair=document.createElement('span');
    pair.className='gong8-blank-pair';
    const flag = makeFlag(blank);
    const badge = document.createElement('button');
    badge.type='button';
    badge.className='gong8-progress';
    badge.title='核对答案后点击标为做对，再点一次改回待判';
    badge.onclick=async()=>{
      await hydrated;
      await progressReady;
      if(blank.getAttribute('aria-expanded')!=='true' || !progress[reviewKey(blank)] && !wrong.has(reviewKey(blank))){
        await blank.onclick();
        return;
      }
      const wasWrong = wrong.has(reviewKey(blank));
      const next = !wasWrong && progress[reviewKey(blank)]==='right' ? 'seen' : 'right';
      if(wasWrong)await flag.onclick();
      saveProgress(blank,next);
      paintProgress(blank);
    };
    pair.append(blank,flag,badge);
    blanks.push(blank);
    setBlank(blank,true);
    return pair;
  }

  for (const page of main.querySelectorAll('section')) {
    for (const paragraph of page.querySelectorAll(':scope > p')) {
      if (/^\s*\d+\s*[.．、]\s*/.test(paragraph.textContent)) continue;
      const walker = document.createTreeWalker(paragraph, NodeFilter.SHOW_TEXT);
      const nodes = [];
      while (walker.nextNode()) nodes.push(walker.currentNode);
      for (const node of nodes) {
        if (node.parentElement.closest('a, button, code, pre, figure')) continue;
        let tail = node;
        while (true) {
          const term = [...remaining].filter(word => tail.data.includes(word)).sort((a, b) =>
            tail.data.indexOf(a) - tail.data.indexOf(b) || b.length - a.length
          )[0];
          if (!term) break;
          const start = tail.data.indexOf(term);
          const match = tail.splitText(start);
          tail = match.splitText(term.length);
          match.replaceWith(makeBlank(term));
          remaining.delete(term);
        }
      }
    }
  }

  const focusTopics = [
    [],
    [/计算技术的发展历史.{0,15}阶段/, /1946年2月.*ENIAC/, /存储程序.*(?:指令|冯)/i, /运算器.*控制器.*存储器/, /操作系统.{0,35}(?:管理|资源)/],
    [/进位计数制/, /原码.*反码.*补码/, /ASCII.*(?:编码|字符)/i, /采样.*量化/],
    [/Python.*(?:解释|程序设计语言)/i, /列表.*元组.*字典/, /条件.*循环/, /函数.*(?:参数|返回值)/],
    [/算法.{0,30}(?:有穷|步骤|规则)/, /时间复杂度.*空间复杂度/, /(?:二分|折半)查找/],
    [/数据结构.{0,30}(?:逻辑|组织)/, /栈.*后进先出/, /队列.*先进先出/, /数据库管理系统/],
    [/TCP.{0,8}IP/i, /子网掩码/, /域名系统|DNS/, /物联网.*感知层/],
    [/机密性.*完整性.*可用性/, /对称加密.*非对称加密/, /数字签名/, /区块链.*(?:分布式|共识)/],
    [/图灵测试/, /监督学习.*无监督学习/, /深度学习.*神经网络/, /生成式人工智能/]
  ];
  const paragraphs=[...main.querySelectorAll('section p')];
  for(const pattern of focusTopics[chapter]||[]){
    paragraphs.find(p=>pattern.test(p.textContent.replace(/\s+/g,'')))?.classList.add('gong8-priority');
  }
  const ordered=[...main.querySelectorAll('.gong8-core-blank')];
  const pageBlankCounts = new Map();
  const outlineCounts = new Map();
  let index = 0;
  for(const blank of main.querySelectorAll('.gong8-core-blank, [data-retired-blank-count]')){
    const page = blank.closest('section[id^=p]')?.id || 'chapter';
    const retired = Number(blank.dataset.retiredBlankCount || 0);
    if(retired){
      pageBlankCounts.set(page,(pageBlankCounts.get(page) || 0) + retired);
      continue;
    }
    if(blank.dataset.outlineBlank){
      const key = 'blank:'+page+':outline:'+blank.dataset.outlineBlank;
      const occurrence = (outlineCounts.get(key) || 0) + 1;
      outlineCounts.set(key, occurrence);
      blank.dataset.blankId = occurrence === 1 ? key : key+':'+occurrence;
    }
    else{
      const position = (pageBlankCounts.get(page) || 0) + 1;
      pageBlankCounts.set(page,position);
      blank.dataset.blankId = 'blank:' + page + ':' + position;
      if(blank.closest('section[data-g26-c02]')){
        const id=blank.dataset.gong8Sync;
        blank.dataset.blankId=({"gong8-sync-06-0003": "blank:p224:1", "gong8-sync-06-0009": "blank:p225:1", "gong8-sync-06-0010": "blank:p225:2", "局域网(LAN)": "blank:p225:3", "gong8-sync-06-0028": "blank:p226:1", "7层": "blank:p227:1"})[id||blank.dataset.answer]||'blank:'+page+':g26:'+(id||position);
      }
    }
    const stable=(window.Gong8ExtraBlankLinks||[]).find(m=>m.sync===blank.dataset.gong8Sync);
    if(stable)blank.dataset.blankId=stable.key;
    const number=document.createElement('sup');
    number.className='gong8-blank-number';
    number.textContent=String(index+1).padStart(2,'0');
    blank.before(number);
    index++;
  }

  function refreshFlags(){
    for(const blank of blanks){
      const flag=blank.nextElementSibling;
      const marked=wrong.has(reviewKey(blank));
      flag.textContent=marked?'⚑':'⚐';
      flag.title=marked?'取消不会标记':'标记不太会';
      flag.setAttribute('aria-label',flag.title);
      flag.setAttribute('aria-pressed',String(marked));
      paintProgress(blank);
    }
  }

  const hydrated=storedMarks().then(value=>{
    if(value!==undefined && localWrong===null && !savedWrong){
      try {wrong=new Set(JSON.parse(value));} catch {}
    }
    const migrated = new Set([...wrong].filter(key=>typeof key==='string' && key.startsWith('blank:')));
    for(const blank of ordered)if(wrong.has(legacyKey(blank)))migrated.add(reviewKey(blank));
    if(wrong.size || savedWrong){
      wrong=migrated;
      const serialized=JSON.stringify([...wrong]);
      try { localStorage.setItem(storageKey,serialized); } catch {}
      return storedMarks(serialized).then(()=>{refreshFlags();updateReview();});
    }
    refreshFlags();
    updateReview();
  });


  // Attach incremental book links before the existing history hydration and listeners.
  for(const m of window.Gong8ExtraBlankLinks||[]){
    const b=ordered.find(b=>b.dataset.blankId===m.key);
    if(!b||b.dataset.answer!==m.answer)throw Error('G2728 blank baseline mismatch: '+m.key);
    b.dataset.gong8Sync=m.sync;if(!b.id)b.id=m.sync;
    window.Gong8ClozeSync.sections[m.sync]=m.section;
  }
  if(window.Gong8ClozeSync){
    const sync=window.Gong8ClozeSync;
    const linked=new Map(ordered.filter(blank=>blank.dataset.gong8Sync).map(blank=>[blank.dataset.gong8Sync,blank]));
    const notes=new Set();
 for(const [id,blank] of linked){const sec=sync.sections[id];if(!sec||notes.has(sec))continue;
 const block=blank.closest('table,pre')||blank.closest('p,li,div');if(!block)continue;
 notes.add(sec);const d=document.createElement('details'),title=document.createElement('summary'),ta=document.createElement('textarea');title.textContent='专项同步笔记 · '+sec;ta.style.width='100%';d.append(title,ta);block.after(d);sync.bindNote(ta,sec)}
 let paintQueued=false;
    sync.listen((id,value)=>{
      const blank=linked.get(id);
      if(!blank)return;
      const key=reviewKey(blank);
      if(value==='wrong')wrong.add(key);
      else{wrong.delete(key);progress[key]=value;}
      if(!paintQueued){
        paintQueued=true;
        requestAnimationFrame(()=>{paintQueued=false;refreshFlags();updateReview();});
      }
    });
    const reload=()=>sync.load([...linked.keys()]);
    Promise.all([hydrated,progressReady]).then(async()=>{
      await reload();
      for(const [id,blank] of linked){
        const key=reviewKey(blank);
        const legacy=wrong.has(key)?'wrong':progress[key];
        if(legacy&&!sync.get(id))void sync.set(id,legacy);
      }
      const target=linked.get(pageAnchor);
      if(target)target.closest('.gong8-blank-pair')?.scrollIntoView({block:'center'});
    });
    window.addEventListener('focus',reload);
  }
  function setBlank(blank, revealed, highlight=false) {
    blank.classList.toggle('gong8-revealed',highlight);
    blank.textContent = revealed ? blank.dataset.answer : '＿＿＿';
    blank.setAttribute('aria-expanded', String(revealed));
    blank.setAttribute('aria-label', revealed ? blank.dataset.answer : '显示答案');
    blank.disabled = revealed;
  }

  if (blanks.length) {
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.textContent = '开始挖空（' + blanks.length + '）';
    toggle.setAttribute('aria-pressed', 'false');
    toggle.onclick = () => {
      const practice = toggle.getAttribute('aria-pressed') === 'false';
      toggle.setAttribute('aria-pressed', String(practice));
      toggle.textContent = practice ? '恢复原文' : '开始挖空（' + blanks.length + '）';
      blanks.forEach(blank => setBlank(blank, !practice));
    };
    filter.onclick=()=>{
      const active=filter.getAttribute('aria-pressed')==='true';
      filter.setAttribute('aria-pressed',String(!active));
      toggle.disabled=!active;
      updateReview();
      scrollTo(0,0);
    };
    document.querySelector('header').append(toggle,filter,status);
    updateReview();
  }

  const bookmarkKey = 'gong8-book-reading-position';
  const header = document.querySelector('header');
  const savePosition = document.createElement('button');
  const resumeReading = document.createElement('button');
  savePosition.type = resumeReading.type = 'button';
  savePosition.textContent = '标记读到这';
  resumeReading.textContent = '继续阅读';
  resumeReading.disabled = true;

  let bookmark;
  const readingLine = () => Math.max(0, header.getBoundingClientRect().bottom) + 8;
  const contentBlocks = page => [...page.children];
  function currentPosition() {
    const line = readingLine();
    const pages = [...main.querySelectorAll(':scope > section[id^="p"]')];
    const page = pages.find(section => section.getBoundingClientRect().bottom > line) || pages.at(-1);
    if (!page) return undefined;
    const children = contentBlocks(page);
    const block = children.find(child => child.getBoundingClientRect().bottom > line) || children.at(-1) || page;
    return {
      chapter,
      page: Number(page.id.slice(1)),
      block: children.indexOf(block),
      offset: Math.max(0, line - block.getBoundingClientRect().top)
    };
  }

  function updateBookmarkButton() {
    resumeReading.disabled = !bookmark;
    resumeReading.textContent = bookmark && bookmark.page > 10
      ? '继续阅读 · 第 ' + (bookmark.page - 10) + ' 页' : '继续阅读';
  }

  function jumpToBookmark(position) {
    const page = document.getElementById('p' + position.page);
    if (!page) return;
    if (filter.getAttribute('aria-pressed') === 'true') filter.click();
    const block = contentBlocks(page)[position.block] || page;
    const rect = block.getBoundingClientRect();
    const offset = Math.min(position.offset, Math.max(0, rect.height - 1));
    window.scrollBy({top: rect.top + offset - readingLine(), behavior: 'instant'});
  }

  savePosition.onclick = async () => {
    if (filter.getAttribute('aria-pressed') === 'true') {
      status.textContent = '返回原书后再标记阅读位置。';
      return;
    }
    const position = currentPosition();
    if (!position) return;
    savePosition.disabled = true;
    try {
      const serialized = JSON.stringify(position);
      let saved = false;
      try { localStorage.setItem(bookmarkKey, serialized); saved = true; } catch {}
      saved = (await storedMarks(serialized, bookmarkKey)) || saved;
      bookmark = position;
      updateBookmarkButton();
      status.textContent = saved ? '已标记阅读位置' : '阅读位置暂存于本页';
    } finally {
      savePosition.disabled = false;
    }
  };

  resumeReading.onclick = () => {
    if (!bookmark) return;
    if (bookmark.chapter === chapter) {
      jumpToBookmark(bookmark);
      return;
    }
    const params = new URLSearchParams({
      readingPage: String(bookmark.page),
      readingBlock: String(bookmark.block),
      readingOffset: String(bookmark.offset)
    });
    location.href = String(bookmark.chapter).padStart(2, '0') + '.html?' + params;
  };
  header.append(savePosition, resumeReading);
  const readingPosition = new URLSearchParams(location.search);
  if (readingPosition.has('readingPage')) {
    const position = {
      page: Number(readingPosition.get('readingPage')),
      block: Number(readingPosition.get('readingBlock')),
      offset: Number(readingPosition.get('readingOffset'))
    };
    window.addEventListener('load', () => {
      if (!Object.values(position).every(Number.isFinite)) return;
      jumpToBookmark(position);
      try { history.replaceState(history.state, '', location.pathname); } catch {}
    }, {once:true});
  }
  storedMarks(undefined, bookmarkKey).then(value => {
    if (bookmark) return;
    try {
      bookmark = JSON.parse(value || localStorage.getItem(bookmarkKey) || 'null');
      if (!bookmark || !Number.isInteger(bookmark.chapter) || !Number.isInteger(bookmark.page) ||
        !Number.isInteger(bookmark.block) || !Number.isFinite(bookmark.offset)) bookmark = undefined;
    } catch { bookmark = undefined; }
    updateBookmarkButton();
  });

  const style = document.createElement('style');
  style.textContent = '.gong8-priority{border-left:4px solid #a47718;background:transparent;padding:.55em .75em}.gong8-priority:before{content:"重中之重";display:block;font-size:.78em;font-weight:750;color:#72520a}.gong8-blank-number{font-size:.62em;color:#496357;margin-right:.28em}.gong8-blank-pair button.gong8-wrong-flag{border:0;background:transparent;color:#486156;padding:.06em .35em}.gong8-blank-pair button.gong8-wrong-flag[aria-pressed=true]{color:#a12a3b;background:transparent;font-weight:800}button.gong8-core-blank.gong8-revealed:disabled{background:transparent;color:#342605;font-weight:800;border-bottom:2px solid #987217;padding:0 .28em;border-radius:.2em}.gong8-blank-pair:has(.gong8-wrong-flag[aria-pressed=true]) .gong8-revealed:disabled{background:transparent;color:#7c2030;border-color:#a83648}.gong8-blank-pair{display:inline-block;white-space:nowrap;vertical-align:baseline}.gong8-blank-pair .gong8-wrong-flag{padding:.08em .32em}.gong8-wrong-flag{font-size:.8em;margin:0 .2em}.gong8-wrong-flag[aria-pressed=true]{color:#8b2635;background:transparent}.gong8-core-blank{display:inline;padding:0 .2em;border:0;border-bottom:2px solid #20725c;border-radius:0;background:transparent;color:#194d3d;cursor:pointer}.gong8-core-blank:disabled{padding:0;border:0;background:none;color:inherit;opacity:1;cursor:inherit}#gong8BookText [data-study-speech]{background:#d3e4d5;border-radius:.5rem}';
  style.textContent += '.gong8-blank-pair button.gong8-core-blank{background:#dfeddb;color:#194d3d;font-weight:800;border-bottom:2px solid #417758;padding:0 .24em}.gong8-blank-pair button.gong8-core-blank:disabled{opacity:1}.gong8-blank-pair button.gong8-progress{font-size:.59em;border:1px solid #839b8a;border-radius:.35em;padding:.04em .25em;background:#edf2e7;color:#334b3f}.gong8-blank-pair button.gong8-progress[data-status=seen]{background:#fff0c9;color:#674600}.gong8-blank-pair button.gong8-progress[data-status=right]{background:#dbefda;color:#21512d}.gong8-blank-pair button.gong8-progress[data-status=wrong]{background:#f6dcda;color:#841b30}';
  document.head.append(style);
})();