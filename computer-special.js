'use strict';
/* CSI V1 BEGIN */
/* ComputerSpecialInteractive v2 — independent knowledge demos, no study-record writes. */
(()=>{'use strict';
const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const F=(v,d=6)=>Number.isFinite(v)?Number(v.toFixed(d)).toLocaleString('zh-CN',{maximumFractionDigits:d}):'无有效结果';
const R=(key,label,value,min,max,step=1)=>({key,label,value,min,max,step,type:'range'});
const N=(key,label,value,min,max,step=1)=>({key,label,value,min,max,step,type:'number'});
const T=(key,label,value,maxLength=100)=>({key,label,value,maxLength,type:'text'});
const S=(key,label,value,options)=>({key,label,value,options,type:'select'});
const opt=(...xs)=>xs.map(x=>Array.isArray(x)?x:[String(x),String(x)]);
const table=(headers,rows)=>`<div class="csi-tablewrap"><table><thead><tr>${headers.map(h=>`<th scope="col">${E(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${E(v)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const result=(label,value,detail='')=>`<div class="csi-result"><span>${E(label)}</span><strong>${E(value)}</strong>${detail?`<small>${E(detail)}</small>`:''}</div>`;
const note=s=>`<p class="csi-note">${E(s)}</p>`;
const code=s=>`<pre class="csi-code">${E(s)}</pre>`;
const flow=arr=>`<div class="csi-flow">${arr.map((x,i)=>`${i?'<span aria-hidden="true">↓</span>':''}<div>${E(x)}</div>`).join('')}</div>`;
const bits=s=>`<div class="csi-bits">${[...s].map((x,i)=>`<span class="${i===0?'csi-first':''}">${E(x)}</span>`).join('')}</div>`;
const bars=(rows,max=Math.max(1,...rows.map(r=>r[1])))=>`<div class="csi-bars">${rows.map(([l,v])=>`<div><span>${E(l)}</span><i style="width:${Math.max(0,Math.min(100,v/max*100))}%"></i><b>${E(F(v))}</b></div>`).join('')}</div>`;
const svg=(inner,view='0 0 360 210')=>`<svg class="csi-svg" viewBox="${view}" role="img" aria-label="动态计算示意图" xmlns="http://www.w3.org/2000/svg">${inner}</svg>`;
const path=(fn,start,end,n=180)=>Array.from({length:n+1},(_,i)=>{const t=start+(end-start)*i/n;const [x,y]=fn(t);return `${i?'L':'M'}${x.toFixed(2)} ${y.toFixed(2)}`}).join(' ');
const line=(d,c='#27795b')=>`<path d="${d}" fill="none" stroke="${c}" stroke-width="1.8"/>`;
const axes=(x=25,y=105)=>`<path d="M${x} 10V190 M10 ${y}H350" fill="none" stroke="currentColor" opacity=".45"/>`;
const demos=[];const add=(section,id,title,desc,controls,draw)=>demos.push({section,id,title,desc,controls,draw});
add('computer-ch1-04','moore','摩尔定律的倍增模型','教材近似规律，不代表实际芯片性能预测。',[R('n','翻倍周期数',4,0,10)],v=>result('相对晶体管数量',`${2**v.n} 倍`,`${v.n*18}～${v.n*24}个月（按18～24个月一周期）`)+bars(Array.from({length:v.n+1},(_,i)=>[`周期 ${i}`,2**i])));
add('computer-ch2-12','radix','进制转换与大小比较','输入合法的非负整数，按权展开。',[T('s','数值','E9',24),S('base','输入进制','16',opt(2,8,10,16))],v=>{let s=v.s.trim().toUpperCase(),b=+v.base;if(!s||![...s].every(c=>parseInt(c,36)<b))return note('请输入该进制允许的数字。');let n=0n;for(const c of s)n=n*BigInt(b)+BigInt(parseInt(c,36));return table(['进制','数值'],[2,8,10,16].map(x=>[x,n.toString(x).toUpperCase()]))+note([...s].map((c,i)=>`${parseInt(c,36)}×${b}^${s.length-i-1}`).join(' + '));});
add('computer-ch2-13','logic','逐位逻辑运算','与、或、异或、非运算：输入8位二进制数。',[T('a','A','00010101',8),T('b','B','11011001',8),S('op','运算方式','notor',opt(['and','A AND B'],['or','A OR B'],['xor','A XOR B'],['not','NOT A'],['notor','(NOT A) OR (NOT B)']))],v=>{if(!/^[01]{8}$/.test(v.a)||!/^[01]{8}$/.test(v.b))return note('请输入两个8位二进制数。');let a=parseInt(v.a,2),b=parseInt(v.b,2),x=({and:a&b,or:a|b,xor:a^b,not:~a,notor:~a|~b})[v.op]&255;return note('A')+bits(v.a)+note('B')+bits(v.b)+result('运算结果',x.toString(2).padStart(8,'0'))+bits(x.toString(2).padStart(8,'0'));});
add('computer-ch2-15','signed','8位原码、反码、补码','拖动或输入整数，观察三种编码。',[R('n','十进制整数',-9,-128,127)],v=>{let n=v.n,bin=x=>x.toString(2).padStart(8,'0');return [['原码',n===-128?null:bin(Math.abs(n)+(n<0?128:0))],['反码',n===-128?null:bin(n<0?255+n:n)],['补码',bin((n+256)%256)]].map(([l,s])=>note(l)+(s?bits(s):note('8位无法表示 −128'))).join('')+note('第一位为符号位；原码、反码有正零和负零，补码只有一个零。');});
add('computer-ch2-16','ascii','ASCII编码查看器','标准ASCII使用7位编码，共128个码位。',[R('n','十进制码值',65,0,127)],v=>{let n=v.n,c=n===32?'SP（空格）':n===127?'DEL':n<32?['NUL','SOH','STX','ETX','EOT','ENQ','ACK','BEL','BS','HT','LF','VT','FF','CR','SO','SI','DLE','DC1','DC2','DC3','DC4','NAK','SYN','ETB','CAN','EM','SUB','ESC','FS','GS','RS','US'][n]:String.fromCharCode(n);return result('对应字符',c)+bits(n.toString(2).padStart(7,'0'))+table(['十进制','十六进制','二进制'],[[n,n.toString(16).toUpperCase(),n.toString(2).padStart(7,'0')]]);});
add('computer-ch2-17','gb2312','区位码 → 国标码 → 机内码','GB2312双字节编码模型；不是所有区位都有已分配字符。',[N('q','区号（十进制）',54,1,94),N('w','位号（十进制）',48,1,94)],v=>{const h=n=>n.toString(16).toUpperCase().padStart(2,'0'),p=k=>`${h(v.q+k)} ${h(v.w+k)} H`;return flow([`区位码 ${p(0)}`,'每字节 +20H',`国标码 ${p(32)}`,'每字节 +80H',`GB2312机内码 ${p(160)}`])+bits((v.q+160).toString(2).padStart(8,'0')+' '+(v.w+160).toString(2).padStart(8,'0'));});
add('computer-ch2-17','glyph','汉字点阵字模容量','单色点阵，每个像素占1位，按字节取整。',[S('size','点阵规格','24',opt(16,24,32,48))],v=>{let n=+v.size,d=156/n,lines='';for(let i=0;i<=n;i++){let p=12+i*d;lines+=`M${p} 12V168 M12 ${p}H168 `;}return svg(`<path d="${lines}" stroke="currentColor" opacity=".3" stroke-width=".55" fill="none"/>`,'0 0 180 180')+result('字模容量',`${Math.ceil(n*n/8)} B`,`${n} × ${n} ÷ 8`);});
add('computer-ch3-19','pipeline','指令流水线','理想模型：三个阶段等时长，无停顿或冲突。',[R('n','指令数量',5,1,8),S('mode','执行方式','pipe',opt(['pipe','流水线'],['serial','串行']))],v=>{let n=v.n,t=v.mode==='pipe'?n+2:3*n,w=300/t,inner='';for(let j=0;j<t;j++)inner+=`<text x="${54+(j+.5)*w}" y="13" text-anchor="middle" font-size="10" fill="currentColor">${j+1}</text>`;for(let i=0;i<n;i++){inner+=`<text x="3" y="${38+i*27}" font-size="11" fill="currentColor">指令${i+1}</text>`;for(let j=0;j<3;j++){let x=54+((v.mode==='pipe'?i:i*3)+j)*w;inner+=`<rect x="${x}" y="${22+i*27}" width="${w-1}" height="22" rx="2" fill="${['#527da3','#a77b40','#40846d'][j]}"/><text x="${x+w/2}" y="${37+i*27}" text-anchor="middle" font-size="${t>16?7:10}" fill="white">${t>16?['I','D','E'][j]:['取指','分析','执行'][j]}</text>`;}}return svg(inner,`0 0 360 ${n*27+25}`)+result('总耗时',`${t} 个时间单位`,v.mode==='pipe'?`3 + ${n} − 1`:`3 × ${n}`);});
add('computer-ch3-20','cache','典型三级Cache结构','教材典型结构，具体处理器的共享方式可能不同。',[R('n','核心数量',3,1,6),S('stage','观察访问路径','L3',opt('L1','L2','L3','内存'))],v=>{let n=v.n,h=n*44+20,xs=[8,85,150],inner='';for(let i=0;i<n;i++){let y=10+44*i;xs.forEach((x,j)=>{let l=j===0?'核心'+(i+1):'L'+j;inner+=`<rect x="${x}" y="${y}" width="55" height="30" rx="4" fill="${v.stage===l?'#67af91':'#8ca9b8'}" fill-opacity=".28" stroke="#688b9e"/><text x="${x+27.5}" y="${y+19}" font-size="11" text-anchor="middle" fill="currentColor">${l}</text>`;if(j<2)inner+=`<path d="M${x+55} ${y+15}H${xs[j+1]}" stroke="currentColor" opacity=".4"/>`;});inner+=`<path d="M205 ${y+15}H220" stroke="currentColor" opacity=".4"/>`;}inner+=`<rect x="220" y="10" width="59" height="${h-20}" rx="4" fill="#67af91" fill-opacity="${v.stage==='L3'?'.65':'.2'}" stroke="#688b9e"/><text x="249" y="${h/2}" font-size="12" text-anchor="middle" fill="currentColor">L3共享</text><path d="M279 ${h/2}H294" stroke="currentColor"/><rect x="294" y="10" width="58" height="${h-20}" rx="4" fill="#67af91" fill-opacity="${v.stage==='内存'?'.65':'.1'}" stroke="#688b9e"/><text x="323" y="${h/2}" font-size="12" text-anchor="middle" fill="currentColor">内存</text>`;return svg(inner,`0 0 360 ${h}`)+note(({L1:'典型每核独立，最靠近核心。',L2:'典型每核独立，容量通常大于L1。',L3:'典型多核共享，容量通常更大。',内存:'未命中各级缓存时继续访问主存。'})[v.stage]);});
add('computer-ch3-26','bus','总线带宽计算','每周期传输次数可调整；采用十进制MHz与MB/s。',[N('f','频率（MHz）',33,1,100000),S('w','位宽（bit）','64',opt(8,16,32,64,128,256)),S('t','每周期传输次数','1',opt(1,2,4,8))],v=>{let x=v.f*(+v.w)*(+v.t);return result('理论带宽',`${F(x/8)} MB/s`,`${F(x)} Mb/s`)+note(`${v.f} × ${v.w} × ${v.t} ÷ 8 = ${F(x/8)}`);});
add('computer-ch4-35','relative','Windows相对路径','同一盘符下，以当前目录为起点计算目标文件的相对路径。',[T('from','当前目录','E:\\tools\\Computer',180),T('to','目标文件','E:\\temp\\a.bat',180)],v=>{const parse=s=>{s=s.trim().replace(/\//g,'\\');return /^[A-Za-z]:\\/.test(s)?s.split('\\').filter(Boolean):null};let a=parse(v.from),b=parse(v.to);if(!a||!b||[...a,...b].some(p=>p==='.'||p==='..'))return note('请填写不含 . 或 .. 的完整盘符路径。');if(a[0].toLowerCase()!==b[0].toLowerCase())return note('不同盘符之间使用绝对路径。');let i=0;while(i<Math.min(a.length,b.length)&&a[i].toLowerCase()===b[i].toLowerCase())i++;let r=[...Array(a.length-i).fill('..'),...b.slice(i)].join('\\')||'.';return result('相对路径',r)+flow([v.from,`向上 ${a.length-i} 层`,v.to]);});
add('computer-ch4-34','cluster','磁盘分配单元','普通簇分配模型，不包含压缩、驻留或稀疏文件等特殊情况。',[N('bytes','文件大小（B）',1,0,1e12),S('cluster','分配单元（B）','4096',opt(512,1024,2048,4096,8192,32768,65536))],v=>{let c=+v.cluster,a=Math.ceil(v.bytes/c)*c;return result('占用空间',`${F(a)} B`,`${Math.ceil(v.bytes/c)} 个分配单元`)+bars([['实际数据',v.bytes],['未用空间',a-v.bytes]],a||1)+note(`向上取整(${v.bytes} ÷ ${c}) × ${c}`);});
add('computer-ch7-54','caesar','移位加密与解密','教学用凯撒密码，不适合保护真实数据。',[T('s','原始字符串','Welcome to Python!',120),R('k','移位密钥',5,0,25)],v=>{const tr=(s,k)=>[...s].map(c=>{let x=c.charCodeAt(0),b=x>=65&&x<=90?65:x>=97&&x<=122?97:null;return b===null?c:String.fromCharCode(b+((x-b+k)%26+26)%26)}).join('');let enc=tr(v.s,v.k);return result('加密结果',enc)+result('逆向解密',tr(enc,-v.k));});
add('computer-ch8-57','audio','数字音频数据量','未压缩PCM音频，不计文件头。',[S('rate','采样率（Hz）','44100',opt(8000,11025,22050,44100,48000)),S('depth','量化位数','16',opt(8,16,24,32)),S('channels','声道数','2',opt(['1','单声道'],['2','双声道'])),N('seconds','时长（秒）',60,0,86400,.1)],v=>{let bytes=+v.rate*+v.depth*+v.channels*v.seconds/8;return result('音频数据量',`${F(bytes/1048576,3)} MiB`,`${F(bytes)} B`)+note(`${v.rate} × ${v.depth} × ${v.channels} × ${v.seconds} ÷ 8`);});
add('computer-ch8-58','image','图像颜色深度与容量','不计文件头、调色板、行对齐与压缩。',[N('w','宽（像素）',1280,1,100000),N('h','高（像素）',1024,1,100000),S('d','颜色深度（bit）','24',opt(1,4,8,16,24,32))],v=>{let b=v.w*v.h*(+v.d)/8;return result('原始像素数据量',`${F(b/1048576,4)} MiB`,`${F(b)} B（理论数据量）`)+note(`${v.w} × ${v.h} × ${v.d} ÷ 8；${v.d==='32'?'典型RGBA包含24位RGB与8位Alpha。':`最多 ${F(2**(+v.d))} 种编码值。`}`);});
add('computer-ch8-60','rle','行程长度编码（RLE）','连续相同字符用“次数 + 字符”表示；仅演示字符数，不等于实际文件压缩率。',[T('s','原始字符','AAAAABBBBCCDDDDDDEEEEEEEEE',150)],v=>{let runs=[];for(const c of v.s){if(runs.length&&runs.at(-1)[0]===c)runs.at(-1)[1]++;else runs.push([c,1]);}let out=runs.map(([c,n])=>n+c).join('');return table(['连续字符','次数'],runs)+result('编码结果',out||'空',`原 ${[...v.s].length} 字符 → ${[...out].length} 字符`);});
add('computer-ch9-66','storage','行式存储与列式存储','观察同一行或同一列的数据如何集中存储。',[S('mode','组织方式','column',opt(['row','按行存储'],['column','按列存储'])),S('target','访问场景','score',opt(['score','统计成绩列'],['record','读取第2条记录']))],v=>{let rows=[['01','张三','计算机','86'],['02','李四','数学','98'],['03','王五','物理','75'],['04','赵六','化学','90']],groups=v.mode==='row'?rows:rows[0].map((_,j)=>rows.map(r=>r[j]));return table(['序号','姓名','专业','成绩'],rows)+`<div class="csi-storage">${groups.map((g,i)=>`<div class="${(v.mode==='row'&&v.target==='record'&&i===1)||(v.mode==='column'&&v.target==='score'&&i===3)?'csi-highlight':''}"><b>${v.mode==='row'?'行':'列'} ${i+1}</b> ${g.map(E).join(' / ')}</div>`).join('')}</div>`+note(v.mode==='column'?'同字段集中，通常适合列聚合。':'同记录集中，通常适合完整记录访问。');});
add('computer-new-13-85','average','数据库聚合：平均值','使用十个成绩演示 AVG；不执行实际数据库写操作。',[T('s','成绩列表（逗号分隔）','66,55,75,42,86,77,96,89,78,56',200)],v=>{let a=v.s.split(/[,，]/).map(s=>s.trim());if(!a.length||a.some(s=>!s||!Number.isFinite(+s)||+s<0||+s>100))return note('请输入0～100的有效成绩，使用逗号分隔。');a=a.map(Number);return bars(a.map((n,i)=>['记录'+(i+1),n]),100)+result('AVG(成绩)',F(a.reduce((a,b)=>a+b,0)/a.length,3),`${a.length}条记录`)+code('SELECT AVG(成绩) FROM Scores;');});
add('computer-new-13-87','like','Access Like 通配符','模拟常见Access ANSI-89规则：*任意长度，?单字符，#单数字；不含方括号字符组。',[T('p','匹配表达式','张*',40)],v=>{let rx='^'+[...v.p].map(c=>c==='*'?'.*':c==='?'?'.':c==='#'?'[0-9]':c.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('')+'$',r=new RegExp(rx,'i'),a=['张三','张小明','王涛','庄前','张智忠','杨梦逸','李明','A12'];return table(['数据','是否匹配'],a.map(s=>[s,r.test(s)?'匹配':'不匹配']))+result('匹配记录',`${a.filter(s=>r.test(s)).length} 条`);});
add('computer-new-13-88','distinct','SELECT DISTINCT 去重','对示例专业字段去重；COUNT字段与去重统计不同。',[S('mode','查询模式','all',opt(['all','普通 SELECT'],['distinct','SELECT DISTINCT']))],v=>{let a=['物理','物理','数学','数学','数学','计算机','计算机','计算机','计算机'],b=v.mode==='distinct'?[...new Set(a)]:a;return code(`SELECT ${v.mode==='distinct'?'DISTINCT ':''}专业 FROM Students;`)+table(['序号','专业'],b.map((s,i)=>[i+1,s]))+result('返回记录数',`${b.length} 条`);});
add('computer-new-13-88','group','WHERE、GROUP BY、HAVING','模拟查询执行过程，样例数据不写入题库。',[R('score','WHERE 成绩下限',75,50,100),R('n','HAVING 最少门数',2,1,4)],v=>{let a=[['A',82],['A',76],['B',90],['C',77],['D',68],['D',85],['D',56],['E',87],['E',67],['F',53],['G',71],['H',66],['H',75],['H',82]],b=a.filter(r=>r[1]>=v.score),m=new Map();for(const [s] of b)m.set(s,(m.get(s)||0)+1);let c=[...m].filter(r=>r[1]>=v.n);return code(`SELECT 学号, COUNT(*) AS 课程数\nFROM Scores\nWHERE 成绩 >= ${v.score}\nGROUP BY 学号\nHAVING COUNT(*) >= ${v.n};`)+flow([`原始 ${a.length} 条`,`WHERE ${b.length} 条`,`GROUP BY ${m.size} 组`,`HAVING ${c.length} 组`])+table(['学号','课程数'],c.length?c:[['无符合条件的数据','—']]);});
add('computer-ch3-28','slice','Python字符串切片','左闭右开；负索引从末尾计数。',[T('s','字符串','abcdefg',24),N('a','开始索引',3,-100,100),N('b','结束索引',7,-100,100)],v=>{let cs=[...v.s],n=cs.length,fix=x=>Math.min(n,Math.max(0,x<0?n+x:x)),a=fix(v.a),b=fix(v.b);return table(['字符',...cs], [['正索引',...cs.map((_,i)=>i)],['负索引',...cs.map((_,i)=>i-n)],['选中',...cs.map((_,i)=>i>=a&&i<b?'✓':'')]])+result(`s[${v.a}:${v.b}]`,JSON.stringify(cs.slice(a,b).join('')));});
add('computer-ch3-28','seconds','整除与取余：时间换算','利用 // 与 % 将秒数转换为时、分、秒。',[N('s','秒数',200000,0,1e10)],v=>result('换算结果',`${Math.floor(v.s/3600)} 小时 ${Math.floor(v.s/60)%60} 分 ${v.s%60} 秒`)+code('h = x // 3600\nm = x // 60 % 60\ns = x % 60'));
add('computer-ch3-28','format','Python浮点数格式控制','演示常见 %w.df 的宽度与小数位数；浮点舍入的边界细节以Python实际运行结果为准。',[N('x','数值',1233.567,-1e9,1e9,.001),R('w','最小输出宽度',13,1,24),R('d','小数位数',5,0,8)],v=>{let s=v.x.toFixed(v.d).padStart(v.w,' ');return code(`print("%${v.w}.${v.d}f" % ${v.x})`)+result('输出（·代表空格）',s.replace(/ /g,'·'));});
add('computer-new-14-90','grade','多分支结构：条件顺序','比较正确的降序判断和错误的升序判断。',[R('score','成绩',95,0,100),S('mode','判断顺序','desc',opt(['desc','从高分到低分'],['asc','从低分到高分']))],v=>{let rules=[[90,'优'],[80,'良'],[70,'中'],[60,'及格']];if(v.mode==='asc')rules.reverse();let a=rules.find(r=>v.score>=r[0]);return code(rules.map((r,i)=>`${i?'elif':'if'} mark >= ${r[0]}:\n    grade = "${r[1]}"`).join('\n')+'\nelse:\n    grade = "不及格"')+result('实际进入的分支',a?a[1]:'不及格')+note(v.mode==='asc'?'先判断 >=60，会拦截所有更高分。':'按从高到低判断，命中后不再执行后续分支。');});
add('computer-new-14-90','loop','break 与 continue','观察跳出循环与跳过本轮的区别。',[R('n','起始整数',20,1,40),R('d','触发倍数',6,2,10),S('mode','循环控制','break',opt('break','continue'))],v=>{let a=[],b=[];for(let i=v.n;i>0;i--){if(i%v.d===0){b.push(i);if(v.mode==='break')break;continue;}a.push(i);}return code(`for i in range(${v.n}, 0, -1):\n    if i % ${v.d} == 0:\n        ${v.mode}\n    print(i, end=" ")`)+result('输出',a.join(' ')||'无输出')+note('触发控制语句：'+(b.join('、')||'无'));});
add('computer-new-14-91','quadratic','一元二次方程求根','判别式与实根计算，a=0时不是一元二次方程。',[N('a','系数 a',1,-10000,10000,.1),N('b','系数 b',3,-10000,10000,.1),N('c','系数 c',2,-10000,10000,.1)],v=>{let {a,b,c}=v,d=b*b-4*a*c;return a===0?note('a不能为0。'):result('判别式 Δ',F(d))+(d<0?note('没有实根。'):result('实根',`${F((-b+Math.sqrt(d))/(2*a))}；${F((-b-Math.sqrt(d))/(2*a))}`));});
add('computer-new-14-91','charts','统计图选择','用同一组示例数据切换条形、折线、散点和饼图。',[S('mode','图形类型','bar',opt(['bar','条形图'],['line','折线图'],['scatter','散点图'],['pie','饼图']))],v=>{let a=[78,193,265,227],names=['计算机','数学','英语','物理'],colors=['#4f8c78','#7599b6','#b08b55','#937aa7'];let g='';if(v.mode==='pie'){let t=-Math.PI/2,total=a.reduce((a,b)=>a+b,0);a.forEach((n,i)=>{let end=t+2*Math.PI*n/total;g+=`<path d="M180 100 L${180+83*Math.cos(t)} ${100+83*Math.sin(t)} A83 83 0 ${end-t>Math.PI?1:0} 1 ${180+83*Math.cos(end)} ${100+83*Math.sin(end)} Z" fill="${colors[i]}"/>`;t=end;});}else{g=axes(28,174);let pts=[];a.forEach((n,i)=>{let x=65+i*75,y=174-n/300*155;pts.push([x,y]);if(v.mode==='bar')g+=`<rect x="${x-18}" y="${y}" width="36" height="${174-y}" fill="${colors[i]}"/>`;else g+=`<circle cx="${x}" cy="${y}" r="4" fill="${colors[i]}"/>`;g+=`<text x="${x}" y="193" font-size="11" text-anchor="middle" fill="currentColor">${names[i]}</text>`;});if(v.mode==='line')g+=line(pts.map(([x,y],i)=>`${i?'L':'M'}${x} ${y}`).join(' '));}return svg(g)+table(['类别','数量'],names.map((s,i)=>[s,a[i]]));});
add('computer-new-14-91','curve','函数曲线与阻尼振荡','修改振幅衰减和角频率，实时观察 y=e^(-kx)cos(wx)。',[R('k','衰减系数 k',.1,0,.5,.01),R('w','角频率 w',1,.2,3,.1)],v=>svg(axes(25,105)+line(path(x=>[25+x/50*320,105-82*Math.exp(-v.k*x)*Math.cos(v.w*x)],0,50,500)))+note(`y = e^(-${v.k}x) cos(${v.w}x)，x∈[0,50]`));
add('computer-new-14-91','flower','参数曲线：正弦团花','调整层数观察极坐标曲线。',[R('n','层数',7,1,7)],v=>svg(Array.from({length:v.n},(_,j)=>{let i=j+1;return line(path(a=>{let r=5*i+20*Math.abs(Math.cos(3*a))+2*i*Math.sin(12*a);return [180+1.35*r*Math.cos(a),105-1.35*r*Math.sin(a)]},0,2*Math.PI,600),['#27795b','#527da3','#a77b40'][j%3]);}).join(''))+note('r = 5i + 20|cos(3a)| + 2i sin(12a)'));
add('computer-new-14-97','gcd','辗转相除法：函数计算','以正整数为输入，逐轮显示余数。',[N('m','m',48,1,1e9),N('n','n',18,1,1e9)],v=>{let a=v.m,b=v.n,rows=[];while(b){rows.push([a,b,a%b]);[a,b]=[b,a%b];}return table(['m','n','m % n'],rows)+result('最大公约数',a);});
add('computer-new-14-97','params','函数参数传递与字符图案','位置参数、关键字参数表示同一调用。',[S('c','字符','▲',opt('▲','★','●')),R('n','行数',5,1,10),S('mode','调用方式','pos',opt(['pos','位置参数'],['kw','关键字参数']))],v=>code(v.mode==='pos'?`charmap("${v.c}", ${v.n})`:`charmap(c="${v.c}", n=${v.n})`)+`<div class="csi-tree">${Array.from({length:v.n},(_,i)=>`<div>${E(v.c.repeat(2*i+1))}</div>`).join('')}</div>`);
add('computer-new-14-95','peach','递推算法：猴子吃桃','从最后一天剩1个逆推。',[R('n','剩1个桃子的日期',7,2,15)],v=>{let a=Array.from({length:v.n},(_,i)=>3*2**(v.n-i-1)-2);return bars(a.map((x,i)=>[`第${i+1}天`,x]))+result('第一天桃子数',`${a[0]} 个`,'前一天 = 2 × (后一天 + 1)');});
add('computer-new-14-95','monte','蒙特卡罗法估算圆周率','四分之一单位圆，固定种子可复现；换种子观察随机波动。',[S('n','投点数量','500',opt(100,500,2000,10000)),N('seed','随机种子',42,0,4294967295)],v=>{let seed=v.seed>>>0,rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296},inside=0,points='';for(let i=0;i<+v.n;i++){let x=rand(),y=rand(),ok=x*x+y*y<=1;if(ok)inside++;if(i<2500)points+=`<circle cx="${20+180*x}" cy="${195-180*y}" r="${+v.n>1000?.8:1.6}" fill="${ok?'#27795b':'#b17b3c'}" opacity=".65"/>`;}return svg(`<rect x="20" y="15" width="180" height="180" fill="none" stroke="currentColor" opacity=".4"/><path d="M20 15 A180 180 0 0 1 200 195 L20 195Z" fill="#27795b" fill-opacity=".06" stroke="#27795b"/>${points}`,'0 0 220 210')+result('π 估计值',F(4*inside/+v.n),`4 × ${inside} ÷ ${v.n}`)+note(+v.n>2500?'为保持流畅仅绘制前2500个点，计算使用全部点。':'改变随机种子可重新投点。');});
add('computer-new-14-95','series','级数求和：π 与 e','有限项近似，观察误差随项数变化。',[S('mode','级数','pi',opt(['pi','莱布尼茨 π'],['e','阶乘级数 e'])),R('n','累加项数',12,1,20)],v=>{let s=0,f=1,rows=[];for(let i=0;i<v.n;i++){if(i>0)f*=i;let t=v.mode==='pi'?4*(-1)**i/(2*i+1):1/f;s+=t;rows.push([i+1,F(t,12),F(s,12)]);}return table(['项数','本项','累加值'],rows)+result('近似值',F(s,12),`绝对误差 ${Math.abs(s-(v.mode==='pi'?Math.PI:Math.E)).toExponential(4)}`);});
add('computer-new-14-95','newton','牛顿迭代法','示例方程 3x³−4x²−5x+13=0，初值不同可能不收敛。',[N('x','初始值',-2,-20,20,.1),R('n','最多迭代次数',8,1,20)],v=>{let x=v.x,f=x=>3*x*x*x-4*x*x-5*x+13,d=x=>9*x*x-8*x-5,rows=[];for(let i=0;i<v.n;i++){if(Math.abs(d(x))<1e-12||!Number.isFinite(x))break;let next=x-f(x)/d(x);rows.push([i+1,F(x,10),F(next,10),F(f(next),10)]);x=next;if(Math.abs(f(x))<1e-10)break;}return table(['次数','当前x','下一x','f(下一x)'],rows)+result('迭代值',F(x,10),Math.abs(f(x))<1e-8?'达到残差精度':'尚未达到残差精度或无法继续');});
add('computer-new-14-95','chicken','枚举法：百元买百鸡','鸡价固定为母鸡3元、公鸡2元、小鸡0.5元，改变总量与预算。',[N('n','总数量',100,0,300),N('budget','总金额（元）',100,0,1000,.5)],v=>{let rows=[];for(let x=0;x<=v.n;x++)for(let y=0;y<=v.n-x;y++){let z=v.n-x-y;if(6*x+4*y+z===2*v.budget)rows.push([x,y,z]);}return result('符合条件的非负整数方案',`${rows.length} 种`)+table(['母鸡','公鸡','小鸡'],rows.length?rows:[['无解','—','—']])+note('x+y+z=总数量；3x+2y+0.5z=总金额。');});
add('computer-new-14-95','factorial','递归与回归：阶乘','显示函数递归调用和返回值。',[R('n','正整数 n',4,1,12)],v=>{let f=1,rows=[];for(let i=1;i<=v.n;i++){f*=i;rows.unshift([`fac(${i})`,i===1?'1':`${i} × fac(${i-1})`,f]);}return table(['调用','递推关系','回归结果'],rows)+result(`${v.n}!`,F(f));});
add('computer-new-14-95','fractal','递归分形三角形','每一层将一个三角形替换成三个角部三角形。',[R('n','递归深度',4,1,7)],v=>{let m=(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2],rec=(a,b,c,n)=>{if(n===1)return `<polygon points="${[a,b,c].map(p=>p.join(',')).join(' ')}" fill="#27795b" fill-opacity=".12" stroke="#27795b" stroke-width=".6"/>`;let u=m(a,b),w=m(a,c),z=m(b,c);return rec(a,u,w,n-1)+rec(u,b,z,n-1)+rec(w,z,c,n-1);};return svg(rec([180,10],[10,195],[350,195],v.n))+result('三角形数量',3**(v.n-1),`3^(${v.n}−1)`);});
add('computer-new-14-98','complexity','算法时间复杂度增长趋势','比较常见增长函数的数值，而非真实程序运行时间。',[R('n','问题规模 n',6,1,16)],v=>{let n=v.n,a=[['log₂n',Math.log2(n)],['n',n],['n log₂n',n*Math.log2(n)],['n²',n*n],['2ⁿ',2**n]];return table(['增长函数','数值'],a.map(r=>[r[0],F(r[1],3)]))+bars(a.map(([s,n])=>[s,Math.log2(n+1)]),Math.log2(2**n+1))+note('条形长度按 log₂(数值+1) 缩放，便于比较不同量级。');});
// V2: six new independent demos.
add('computer-ch9-63','ean13','EAN-13 条码与校验位','输入12位主体数字，实时计算第13位及真实EAN-13条纹；输入13位可验证校验位。不判断商品来源或注册状态。',[T('digits','12位主体或13位完整条码','690123456789',13)],v=>{let s=v.digits.trim();if(!/^\d{12,13}$/.test(s))return note('请输入12或13位数字，保留前导0。');let a=s.slice(0,12),sum=[...a].reduce((t,c,i)=>t+(+c)*(i%2?3:1),0),ck=(10-sum%10)%10,full=a+ck;const L=['0001101','0011001','0010011','0111101','0100011','0110001','0101111','0111011','0110111','0001011'],G=['0100111','0110011','0011011','0100001','0011101','0111001','0000101','0010001','0001001','0010111'],P=['LLLLLL','LLGLGG','LLGGLG','LLGGGL','LGLLGG','LGGLLG','LGGGLL','LGLGLG','LGLGGL','LGGLGL'];let b='101'+[...full.slice(1,7)].map((c,i)=>(P[+full[0]][i]==='L'?L:G)[+c]).join('')+'01010'+[...full.slice(7)].map(c=>[...L[+c]].map(x=>x==='0'?'1':'0').join('')).join('')+'101';let im='<rect width="117" height="58" fill="white"/>'+[...b].map((c,i)=>c==='1'?`<rect x="${11+i}" y="2" width="1" height="${i<3||i>=92||(i>=45&&i<50)?47:42}" fill="#111"/>`:'').join('')+`<text x="58.5" y="55" font-size="5" text-anchor="middle" fill="#111" font-family="monospace">${full}</text>`;return svg(im,'0 0 117 58')+table(['位置','数字','权重','乘积'],[...a].map((c,i)=>[i+1,c,i%2?3:1,(+c)*(i%2?3:1)]))+result('校验位',ck,`(10 − ${sum} mod 10) mod 10`)+result('正确条码',full)+(s.length===13?note(s===full?'校验通过':'校验失败：末位应为 '+ck):'');});
// QR Model 2 version 1, byte mode, EC level L, fixed mask 0. 19 data + 7 EC words.
function qrV1(s){const data=[...new TextEncoder().encode(s)];if(data.length>17||!data.length)return null;let bits=[];const push=(v,n)=>{for(let i=n-1;i>=0;i--)bits.push((v>>i)&1)};push(4,4);push(data.length,8);for(const b of data)push(b,8);push(0,Math.min(4,152-bits.length));while(bits.length%8)bits.push(0);let d=[];for(let i=0;i<bits.length;i+=8)d.push(bits.slice(i,i+8).reduce((a,b)=>a*2+b,0));for(let i=0;d.length<19;i++)d.push(i%2?17:236);const mul=(a,b)=>{let x=0;while(b){if(b&1)x^=a;a<<=1;if(a&256)a^=285;b>>=1;}return x};let gen=[1],power=1;for(let i=0;i<7;i++){let g=Array(gen.length+1).fill(0);for(let j=0;j<gen.length;j++){g[j]^=gen[j];g[j+1]^=mul(gen[j],power)}gen=g;power=mul(power,2)}let rem=[...d,...Array(7).fill(0)];for(let i=0;i<19;i++){let f=rem[i];for(let j=0;j<gen.length;j++)rem[i+j]^=mul(gen[j],f)}let words=[...d,...rem.slice(19)],stream=words.flatMap(w=>Array.from({length:8},(_,i)=>(w>>(7-i))&1));let m=Array.from({length:21},()=>Array(21).fill(null));const set=(x,y,b)=>{if(x>=0&&x<21&&y>=0&&y<21)m[y][x]=b?1:0};for(const [cx,cy] of [[3,3],[17,3],[3,17]])for(let dy=-4;dy<=4;dy++)for(let dx=-4;dx<=4;dx++){let z=Math.max(Math.abs(dx),Math.abs(dy));set(cx+dx,cy+dy,z!==2&&z!==4)}for(let i=8;i<13;i++){set(i,6,i%2===0);set(6,i,i%2===0)}const format=0x77c4,bit=i=>(format>>i)&1;for(let i=0;i<6;i++)set(8,i,bit(i));set(8,7,bit(6));set(8,8,bit(7));set(7,8,bit(8));for(let i=9;i<15;i++)set(14-i,8,bit(i));for(let i=0;i<8;i++)set(20-i,8,bit(i));for(let i=8;i<15;i++)set(8,6+i,bit(i));set(8,13,1);let k=0,up=true;for(let x=20;x>=1;x-=2){if(x===6)x--;for(let j=0;j<21;j++){let y=up?20-j:j;for(let z=0;z<2;z++){let xx=x-z;if(m[y][xx]===null)m[y][xx]=(stream[k++]||0)^((xx+y)%2===0?1:0)}}up=!up}if(k!==208)throw Error('QR placement '+k);return m;}
add('computer-ch9-63','qr','二维码生成与结构','离线生成真实QR Code：版本1、L级纠错、字节模式、固定掩模0。限1–17个可打印ASCII字符，不发送网络请求。',[T('s','编码内容（ASCII）','CQZSB-2027',17),S('mode','观察模式','plain',opt(['plain','可扫描二维码'],['structure','定位图形着色示意']))],v=>{if(!/^[\x20-\x7e]{1,17}$/.test(v.s))return note('请输入1～17个可打印ASCII字符（英文、数字、符号）。');let m=qrV1(v.s),im='<rect width="29" height="29" fill="white"/>';for(let y=0;y<21;y++)for(let x=0;x<21;x++)if(m[y][x]){let finder=(x<7&&y<7)||(x>=14&&y<7)||(x<7&&y>=14),timing=x===6||y===6;im+=`<rect x="${x+4}" y="${y+4}" width="1" height="1" fill="${v.mode==='structure'?(finder?'#196d52':timing?'#a65c21':'#111'):'#111'}"/>`}return svg(im,'0 0 29 29')+result('编码内容',v.s,'21×21模块；四周保留4模块静区')+note(v.mode==='plain'?'当前模式可用手机相机或扫码软件扫描。':'绿色表示三个定位图形的深色模块；橙色表示部分定时图形。扫描时切回普通黑白模式。');});
add('computer-new-14-95','fib-tree','斐波那契递归调用树','按教材 F(1)=F(2)=1。逐层展开递归，观察重复调用及回归结果。',[R('n','n',6,1,8),R('level','展开深度',5,0,7)],v=>{let f=n=>n<=2?1:f(n-1)+f(n-2),count=n=>n<=2?1:1+count(n-1)+count(n-2),nodes=[],edges=[],leaf=0;function walk(n,depth){let a={n,depth,x:0};nodes.push(a);if(n>2&&depth<v.level){let l=walk(n-1,depth+1),r=walk(n-2,depth+1);a.x=(l.x+r.x)/2;edges.push([a,l],[a,r]);}else a.x=leaf++;return a;}walk(v.n,0);let w=Math.max(360,leaf*58+28),h=Math.max(90,(Math.max(...nodes.map(a=>a.depth))+1)*50+12),X=a=>leaf===1?w/2:29+a.x*(w-58)/(leaf-1),Y=a=>25+a.depth*50;let inner=edges.map(([a,b])=>`<path d="M${X(a)} ${Y(a)+12}L${X(b)} ${Y(b)-12}" fill="none" stroke="#829b90"/>`).join('')+nodes.map(a=>`<rect x="${X(a)-25}" y="${Y(a)-12}" width="50" height="24" rx="5" fill="${a.n<=2?'#dcefe5':'#eef2f4'}" stroke="#719b8a"/><text x="${X(a)}" y="${Y(a)+4}" font-size="10" fill="#234639" text-anchor="middle">F(${a.n})=${f(a.n)}</text>`).join('');return `<div style="overflow:auto"><svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="斐波那契调用树">${inner}</svg></div>`+result('F('+v.n+')',f(v.n),`完整朴素递归共 ${count(v.n)} 次调用；当前展开 ${nodes.length} 个节点`)+note('F(n)=F(n−1)+F(n−2)。同一子问题可能重复计算。未展开节点仍显示其返回值。');});
add('computer-new-14-92','class-object','面向对象：类、实例与方法','两个对象由同一个类创建，属性各自独立。改变调用对象和增量，观察方法如何改变实例状态。',[R('a','对象A初始分数',60,0,100),R('b','对象B初始分数',80,0,100),S('target','调用对象','A',opt('A','B')),R('delta','add_score 增量',10,-20,20)],v=>{let a=v.a+(v.target==='A'?v.delta:0),b=v.b+(v.target==='B'?v.delta:0);return code(`class Student:\n    def __init__(self, score):\n        self.score = score\n    def add_score(self, n):\n        self.score += n\n\nA = Student(${v.a})\nB = Student(${v.b})\n${v.target}.add_score(${v.delta})`)+table(['实例','调用前属性 score','调用后属性 score'],[['A',v.a,a],['B',v.b,b]])+result('被修改的实例',v.target,`${v.target}.score = ${v.target==='A'?a:b}`)+note('类定义方法；self 指向被调用的对象。另一个实例的属性保持不变。本示例未实现分数范围校验。');});
add('computer-new-13-86','primary-key','数据模型：主键与记录约束','在示例关系中模拟插入记录，观察主键唯一性与非空约束。选择普通字段可比较重复值。',[S('mode','主键字段','id',opt(['id','学号'],['name','姓名'])),T('id','拟插入学号','1003',12),T('name','拟插入姓名','张三',20)],v=>{let rows=[['1001','张三','计算机'],['1002','李四','数学']],i=v.mode==='id'?0:1,key=(i===0?v.id:v.name).trim(),dup=rows.some(r=>r[i]===key),ok=!!key&&!dup;return table([i===0?'学号（主键）':'学号',i===1?'姓名（主键）':'姓名','专业'],ok?[...rows,[v.id,v.name,'物理']]:rows)+result('插入检查',ok?'允许插入':!key?'拒绝：主键不能为空':'拒绝：主键重复',`主键值：${key||'空值'}`)+note('原表2条记录；每次调整输入都是一次独立模拟，不修改真实数据库。非主键字段可以重复；此处教学示例将空文本视为未提供主键。');});
add('computer-new-13-87','access-field','Access字段类型与属性','模拟常见字段的输入校验：类型、文本长度、必填和数值范围。不是Access数据库引擎，省略格式化、自动转换及版本差异。',[S('type','数据类型','text',opt(['text','短文本'],['int','数字：整数'],['bool','是/否'],['currency','货币'],['date','日期/时间（日期示例）'])),R('len','短文本字段大小',6,1,20),S('required','必填','yes',opt(['yes','是'],['no','否'])),T('value','输入字段值','240001',60)],v=>{let s=v.value.trim(),ok=true,reason='',rendered=s,details={text:'短文本按字符数限制；保留前导零。',int:'整数：−32768～32767（2字节Integer示例）。',bool:'教学示例接受 True/False、是/否、0/1。',currency:'货币示例接受至多4位小数；采用保守范围，绝对值小于922337203685477。',date:'日期示例使用 YYYY-MM-DD，校验真实日期。'};if(s===''){ok=v.required==='no';reason=ok?'可接受空值（NULL）':'必填字段不能为空';rendered='NULL'}else if(v.type==='text'){ok=[...v.value].length<=v.len;reason=ok?'文本长度符合字段大小':'文本长度超过字段大小';rendered=v.value}else if(v.type==='int'){ok=/^[+-]?\d+$/.test(s)&&+s>=-32768&&+s<=32767;reason=ok?'整数范围有效':'请输入范围内整数';rendered=String(+s)}else if(v.type==='bool'){ok=/^(true|false|是|否|0|1)$/i.test(s);reason=ok?'逻辑值有效':'不是本示例接受的逻辑值';rendered=/^(true|是|1)$/i.test(s)?'True':'False'}else if(v.type==='currency'){ok=/^[+-]?\d+(\.\d{1,4})?$/.test(s)&&Math.abs(+s)<922337203685477;reason=ok?'货币格式有效':'货币格式或范围不符合示例';}else{let a=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s);if(a){let d=new Date(0);d.setUTCFullYear(+a[1],+a[2]-1,+a[3]);ok=+a[1]>=100&&d.getUTCFullYear()===+a[1]&&d.getUTCMonth()===+a[2]-1&&d.getUTCDate()===+a[3]}else ok=false;reason=ok?'日期有效':'请输入有效日期'}return note(details[v.type])+result('字段验证',ok?'接受':'拒绝',reason)+(ok?result('示例存储值',rendered):'');});

const CSS=`
.csi-box{margin:22px 0;padding:16px;border:1px solid #9bb4a7;border-radius:12px;background:var(--csi-bg,transparent);color:inherit;min-width:0;line-height:1.65}
.csi-box *{box-sizing:border-box}.csi-box h4{margin:0 0 6px;font-size:1.08em}.csi-box p{margin:8px 0}.csi-box .csi-intro{opacity:.8;font-size:.88em}.csi-box .csi-menu{display:flex;flex-wrap:wrap;gap:6px;margin:12px 0}.csi-box button{border:1px solid #a2b6ab;background:transparent;color:inherit;border-radius:7px;padding:7px 10px;cursor:pointer;font:inherit;font-size:.88em}.csi-box button[aria-pressed=true]{background:#27795b;color:white;border-color:#27795b}.csi-box button:focus-visible,.csi-box input:focus-visible,.csi-box select:focus-visible{outline:2px solid #278665;outline-offset:2px}.csi-box .csi-title{font-weight:700;font-size:1em;margin:12px 0 0}.csi-box .csi-controls{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,170px),1fr));gap:10px;margin:12px 0}.csi-box label{display:flex;flex-direction:column;min-width:0;gap:4px;font-size:.88em}.csi-box label span{display:flex;justify-content:space-between;gap:4px}.csi-box label output{font-weight:700}.csi-box input:not([type=range]),.csi-box select{font:inherit;border:1px solid #a2b6ab;border-radius:6px;background:transparent;color:inherit;padding:7px;width:100%;min-width:0}.csi-box select option{color:#222;background:#fff}.csi-box input[type=range]{accent-color:#27795b;width:100%;margin:6px 0}.csi-box .csi-toolbar{display:flex;justify-content:flex-end;margin-bottom:8px}.csi-box .csi-output{min-width:0;overflow-wrap:anywhere}.csi-box .csi-result{border-left:3px solid #4f8c78;background:#4f8c7810;padding:10px 12px;margin:10px 0;border-radius:0 8px 8px 0;display:grid;gap:3px}.csi-box .csi-result span,.csi-box .csi-result small{font-size:.85em;opacity:.8}.csi-box .csi-result strong{font-size:1.3em;font-variant-numeric:tabular-nums}.csi-box .csi-note{font-size:.88em;opacity:.85}.csi-box .csi-tablewrap{overflow:auto;margin:10px 0;max-height:360px}.csi-box table{width:100%;border-collapse:collapse;font-size:.88em;margin:0}.csi-box th,.csi-box td{border:1px solid #9bb4a77d;text-align:left;padding:7px;white-space:normal}.csi-box th{background:#4f8c7818;position:sticky;top:0}.csi-box .csi-bits{display:flex;flex-wrap:wrap;gap:4px;margin:6px 0}.csi-box .csi-bits span{min-width:24px;flex:1;text-align:center;border:1px solid #9bb4a7;border-radius:5px;padding:5px 3px;font:600 1em ui-monospace,monospace}.csi-box .csi-bits .csi-first{color:#b64141;border-color:#bd7777}.csi-box .csi-flow{display:grid;gap:3px;text-align:center;margin:10px auto;max-width:520px}.csi-box .csi-flow div{border:1px solid #a2b6ab;background:#4f8c780c;border-radius:6px;padding:8px}.csi-box .csi-flow span{opacity:.6}.csi-box .csi-bars{display:grid;gap:6px;margin:10px 0}.csi-box .csi-bars>div{display:grid;grid-template-columns:80px minmax(0,1fr) 90px;align-items:center;gap:7px;font-size:.84em}.csi-box .csi-bars i{display:block;background:#619982;height:17px;border-radius:3px}.csi-box .csi-bars b{text-align:right;font-variant-numeric:tabular-nums}.csi-box .csi-svg{display:block;width:100%;max-width:640px;max-height:340px;margin:8px auto}.csi-box .csi-code{white-space:pre-wrap;overflow-wrap:anywhere;background:#7f939014;padding:10px;border-radius:6px;font:.86em/1.6 ui-monospace,Consolas,monospace;color:inherit;margin:8px 0}.csi-box .csi-storage{display:grid;gap:6px}.csi-box .csi-storage>div{border:1px solid #9bb4a7;border-radius:5px;padding:6px}.csi-box .csi-storage .csi-highlight{background:#4f8c7826;border-color:#27795b}.csi-box .csi-tree{text-align:center;line-height:1.3;color:#27795b;font-weight:600;font-family:monospace}.csi-box .csi-warning{color:#b64141}.csi-box .csi-foot{font-size:.78em;opacity:.72;margin:12px 0 0;border-top:1px solid #9bb4a760;padding-top:8px}.csi-box [hidden]{display:none!important}
@media(max-width:480px){.csi-box{padding:11px}.csi-box .csi-bars>div{grid-template-columns:65px minmax(0,1fr) 65px}.csi-box .csi-bits span{min-width:19px;padding:3px 1px}}
`;
const bySection=new Map();for(const d of demos){if(!bySection.has(d.section))bySection.set(d.section,[]);bySection.get(d.section).push(d);}
function ensureStyle(){if(document.getElementById('csi-styles'))return;const s=document.createElement('style');s.id='csi-styles';s.textContent=CSS;document.head.appendChild(s);}
function mount(host,sectionId){if(!host||!bySection.has(sectionId)||host.querySelector(`.csi-box[data-csi-section="${sectionId}"]`))return null;ensureStyle();const list=bySection.get(sectionId),root=document.createElement('section');root.className='csi-box';root.dataset.csiSection=sectionId;root.setAttribute('aria-label','知识点交互演示');root.innerHTML=`<h4>知识点交互演示</h4><p class="csi-intro">修改参数，实时查看原理和计算结果。不是刷题，不计入学习记录。</p><div class="csi-menu" role="group" aria-label="选择演示">${list.map(d=>`<button type="button" data-csi-demo="${E(d.id)}" aria-pressed="false">${E(d.title)}</button>`).join('')}</div><div class="csi-panel"></div><p class="csi-foot">教学示意 · 独立于题库、挖空及错题记录 · 参数仅在本次显示中有效</p>`;
const panel=root.querySelector('.csi-panel');let active=null;function show(d){active=d;root.querySelectorAll('[data-csi-demo]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.csiDemo===d.id)));panel.innerHTML=`<div class="csi-title">${E(d.title)}</div><p class="csi-note">${E(d.desc)}</p><div class="csi-controls">${d.controls.map(c=>{let range=c.type==='range',num=c.type==='number'||range;return `<label><span>${E(c.label)}${range?`<output data-csi-read="${E(c.key)}">${E(c.value)}</output>`:''}</span>${c.type==='select'?`<select data-csi-input="${E(c.key)}">${c.options.map(([val,label])=>`<option value="${E(val)}" ${String(c.value)===val?'selected':''}>${E(label)}</option>`).join('')}</select>`:`<input data-csi-input="${E(c.key)}" type="${c.type}" value="${E(c.value)}" ${num?`min="${c.min}" max="${c.max}" step="${c.step}"`:`maxlength="${c.maxLength}"`} autocomplete="off" spellcheck="false">`}</label>`;}).join('')}</div><div class="csi-toolbar"><button type="button" data-csi-reset>恢复默认参数</button></div><div class="csi-output" aria-live="polite"></div>`;
 const out=panel.querySelector('.csi-output');const redraw=()=>{const v={};for(const c of d.controls){const input=panel.querySelector(`[data-csi-input="${c.key}"]`);let value=input.value;if(c.type==='number'||c.type==='range'){value=Number(value);const rd=panel.querySelector(`[data-csi-read="${c.key}"]`);if(rd)rd.textContent=input.value;if(input.value.trim()===''||!Number.isFinite(value)||value<c.min||value>c.max||(c.step===1&&!Number.isInteger(value))){out.innerHTML=note(`请输入 ${c.min}～${c.max} 范围内的有效${c.step===1?'整数':'数值'}。`);return;}}v[c.key]=value;}
 try{out.innerHTML=d.draw(v);}catch(err){out.textContent='参数无法计算，请检查输入或恢复默认值。';console.error('CSI '+d.id,err);}};
 panel.querySelectorAll('[data-csi-input]').forEach(x=>{x.addEventListener('input',redraw);x.addEventListener('change',redraw);});panel.querySelector('[data-csi-reset]').onclick=()=>show(d);redraw();}
 root.querySelectorAll('[data-csi-demo]').forEach((b,i)=>b.onclick=()=>{if(active!==list[i])show(list[i]);});show(list[0]);const anchor=host.querySelector(':scope > label.input-row');if(anchor)host.insertBefore(root,anchor);else host.appendChild(root);return root;}
window.ComputerSpecialInteractive=Object.freeze({version:'2.0.0',mount,catalog:Object.freeze(demos.map(({section,id,title,desc,controls})=>({section,id,title,desc,controls}))) });
})();
/* CSI V1 END */
(()=>{
const storedData=window.COMPUTER_SPECIAL_DATA;
function originalBlocks(blocks){
 return blocks?.flatMap((block,index)=>{
  const change=block.r300Change;
  if(!change)return [block];
  if((change.type==='removed'&&blocks[index-1]?.r300Change?.type==='revised')||change.type==='added'||change.type==='evidence')return [];
  if(!change.prior&&!change.priorRuns?.length)return [];
  const {r300Change,...original}=block;
  return [{...original,runs:change.priorRuns?.length?change.priorRuns:[{text:change.prior}]}];
 });
}

function appendBookKnowledge(section){
 const additions=window.ComputerSpecialBookKnowledge?.[section.id]||[];
 if(!additions.length)return section;
 let number=Math.max(0,...section.parts.flatMap(part=>(part.blanks||[]).map(blank=>Number(blank.number)||0)));
 const page=section.parts.at(-1)?.page||1;
 const blocks=additions.map(item=>({kind:'book-knowledge',bookKind:item.bookKind,url:item.url,r19Notes:item.r19Notes,sourceBlocks:item.sourceBlocks,figures:item.figures,tableRows:item.tableRows,runs:item.runs.map(run=>run.blank?{...run,number:++number}:run)}));
 const blanks=blocks.flatMap(block=>block.runs.filter(run=>run.blank).map(run=>({id:run.blank,number:run.number,text:run.text,answer:run.text})));
 return {...section,parts:[...section.parts,{page,blocks,blanks,bookKnowledge:true}]};
}
function currentChapterSections(chapter) {

 return chapter.sections.map(section=>{
  const isFirstChapter=Number(chapter.number)===1;
  if(!isFirstChapter)return {...section,parts:section.parts.map(part=>({...part,blocks:originalBlocks(part.blocks)}))};
  const numbers=new Map();
  const parts=section.parts.map(part=>({...part,blocks:part.blocks
   ?.filter(block=>block.r300Change?.type!=='removed')
   .map(({r300Change,...block})=>({...block,runs:block.runs?.map(run=>{
    if(!run.blank)return run;
    if(!numbers.has(run.blank))numbers.set(run.blank,numbers.size+1);
    return {...run,number:numbers.get(run.blank)};
   })}))}));
  for(const part of parts)part.blanks=part.blanks?.filter(blank=>numbers.has(blank.id))
   .map(blank=>({...blank,number:numbers.get(blank.id)})).sort((a,b)=>a.number-b.number);
  return {...section,parts};
 });
}
const D={...storedData,chapters:storedData.chapters.map(chapter=>({...chapter,sections:currentChapterSections(chapter).map(appendBookKnowledge)}))},C=window.ComputerClozeCore,$=id=>document.getElementById(id),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let api,chapter=0,selected='',shown=new Set(),lastRendered='',onlyWeak=false,wholeChapter=false,compareOriginal=false;
const sections=()=>D.chapters.flatMap(c=>c.sections),sectionById=id=>sections().find(s=>s.id===id)||{parts:[]};
function state(){return api.get()||{records:{}};}
const targets=new Map();
for(const row of window.GongMigration){
 if(!targets.has(row[1]))targets.set(row[1],[]);
 targets.get(row[1]).push(row);
}
function legacy(records,locations){
 let best;
 for(const [sid,bid] of locations){
 const item=records?.[sid]?.weakBlanks?.[bid];
 if(typeof item?.value==='boolean'&&Date.parse(item.at)>=(Date.parse(best?.at)||0))best=item;
 }
 return best;
}
async function reconcile(){
 const pending={};
 for(const [id,,,locations] of window.GongMigration){
 const item=legacy(state().records,locations);
 if(item?.value&&!Gong8ClozeSync.get(id))pending[id]={status:'wrong',at:Date.parse(item.at)};
 }
 await Gong8ClozeSync.restore(pending);
}
function entry(id){
 const result=C.record(sectionById(id),state().records?.[id]||{});
 for(const [book,,key,locations] of targets.get(id)||[]){
 const shared=Gong8ClozeSync.record(book),prior=legacy(state().records,locations);
 if(shared)result.weakBlanks[key]={value:shared.status==='wrong',at:new Date(shared.at).toISOString()};
 else if(prior)result.weakBlanks[key]=prior;
 }
 return result;
}
async function update(id,patch){const s=structuredClone(state());s.records=s.records||{};s.records[id]={...entry(id),...patch,at:new Date().toISOString()};s.selected=id;const ok=await api.save(s);if($('computerSave'))$('computerSave').textContent=ok?'学习记录已保存':'保存失败，请重试或导出整站备份';return ok;}
function merge(a={},b={}){const out={...a,records:{...(a.records||{})}};if(!out.selected&&b.selected)out.selected=b.selected;for(const[id,item]of Object.entries(b.records||{}))out.records[id]=C.mergeRecord(sectionById(id),out.records[id]||{},item);return out;}
function visibleWeak(section, record){
 const marked=C.weakIds(section,record);
 if(!marked.size)return marked;
 const chapterData=D.chapters.find(chapter=>chapter.sections.includes(section));
 const html=section.parts.map(part=>renderPart(chapterData,part,marked,section.id,false)).join('');
 const visible=new Set([...html.matchAll(/data-computer-weak="([^"]+)"/g)].map(match=>match[1]));
 return new Set([...marked].filter(id=>visible.has(id)));
}
function reviewStatus(section){
 const record=entry(section.id);
 const weak=visibleWeak(section,record).size;
 return {record,weak,complete:!!record.reviewed?.value&&weak===0};
}
const chapterOneBooks={
 gong7:['龚沛曾、杨志强',7,'../R301_2027计算机完整红字版.pdf'],
 gong8:['龚沛曾、杨志强',8,'../R301_2027计算机完整红字版.pdf'],
 wang7:['王移芝等',7,'../R301_2027计算机完整红字版.pdf']
};
const chapterOneCaseSources={
 '01-1':['gong8','同文片段','3、4',791,'第 4 页'],
 '02-1':['gong8','同文片段','5',792,'第 5 页'],
 '03-1':['gong8','同文片段','2',1213,'第 2 页'],
 '04-1':['gong7','摘编片段','5–6',285,'第 5 页'],
 '05-1':['wang7','摘编片段','8、9',2300,'第 8 页'],
 '06-1':['gong8','同文片段','6–8',793,'第 6 页'],
 '07-1':['gong7','摘编片段','8–11',291,'第 8 页'],
 '08-1':['gong8','同文片段','6、8',793,'第 6 页'],
 '09-1':['gong7','摘编片段','18',296,'第 18 页'],
 '09-2':['gong7','摘编片段','19',297,'第 19 页'],
 '09-3':['gong7','摘编片段','19',297,'第 19 页'],
 '09-4':['gong7','摘编片段','20–22',777,'第 21 页'],
 '09-5':['gong7','摘编片段','20、22–24',298,'第 22 页'],
 '09-6':['wang7','摘编片段','172–175',2340,'第 172–173 页'],
 '10-1':['wang7','摘编片段','4',2299,'第 4 页']
};
const r300Changes={evidence:'补证',added:'＋ 新增',revised:'↺ 修改',removed:'− 删减'};
const completeBadge='<span class="computer-complete-badge">✓ 已完成</span>';
function chapterButton(ch,i){
 const statuses=ch.sections.map(reviewStatus);
 const trace=ch.r300ChapterMerge?'<span class="computer-r300-chapter">已更新</span>':'';
 const weak=statuses.reduce((total,status)=>total+status.weak,0);
 const complete=statuses.length>0&&statuses.every(status=>status.complete);
 return `<div class="computer-chapter-group"><button type="button" class="btn ${i===chapter?'primary':'neutral'} ${complete?'computer-completed':''}" data-computer-chapter="${i}">${esc(ch.displayLabel||`第${ch.number}章`)} · ${esc(ch.title)}${complete?completeBadge:''}${trace}</button>${weak?`<button type="button" class="mini-link computer-chapter-weak" data-computer-chapter-weak="${i}">本章不会 · ${weak} 空</button>`:''}</div>`;
}
function comparisonTable(caption,headers,rows,rowHeaders=false){
 return `<div class="computer-table-scroll" tabindex="0" role="region" aria-label="${esc(caption)}"><table class="computer-base-table"><caption>${esc(caption)}</caption><thead><tr>${headers.map(label=>`<th scope="col">${esc(label)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map((cell,i)=>i===0&&rowHeaders?`<th scope="row">${cell}</th>`:`<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function tableRows(block,runHTML){
 const blanks=[];
 const text=block.runs.map(run=>run.blank?`«${blanks.push(run)-1}»`:run.text).join('');
 return text.trim().split(/\n/).map(line=>line.trim().split(/\s+/).map(cell=>{
  const match=cell.match(/^«(\d+)»$/);
  return match?runHTML(blanks[Number(match[1])]):C.html(cell);
 }));
}
function displayBlocks(part,guide){
 const blocks=[];
 for(const block of C.blocks(part)){
  const first=block.runs[0]?.text||'';
  if(guide&&block.kind!=='book-knowledge'&&!block.runs.some(run=>run.blank)){
   const text=block.runs.map(run=>run.text).join('').trim();
   const chunks=text.split(/❖|(?=(?:10 计算机文化|16 字符编码|17 汉字编码)$)/);
   for(const chunk of chunks){
    const title=chunk.trim();
    if(!title)continue;
    const kind=/^(?:第[一二三四五六七]章|考纲要求$|主要考点$)/.test(title)?'guide-heading':/^\d{2}\s+\p{Script=Han}|^\d{2}\s+(?:CPU|HTML|IIS)$/u.test(title)?'guide-point':title.startsWith('·')?'guide-bullet':'paragraph';
    blocks.push({kind,runs:[{text:title}]});
   }
   continue;
  }
  if(block.kind==='formula'&&block.runs.length===1&&first.trim()==='2 2')continue;
  const previous=blocks.at(-1),tail=previous?.runs.at(-1)?.text?.trimEnd();
  const shortContinuation=/^[\p{Script=Han}]{1,3}[；，。！？]\s*$/u.test(first);
  const continuedHeading=previous?.kind==='subheading'&&tail&&!/[。！？；：:]$/.test(tail)&&!/^\s*(?:[（(]\d|\d+[、.．]|[①-⑩]|[-•·])/.test(first);
  if(previous&&!previous.r300Change&&!block.r300Change&&block.kind==='paragraph'&&(continuedHeading||shortContinuation)&&previous?.kind!=='formula'&&previous?.kind!=='case'){
   blocks[blocks.length-1]={...previous,runs:[...previous.runs,...block.runs]};
  }else blocks.push(block);
 }
 return blocks;
}
const inlineFigures = {
 "computer-ch8-57:4": {"title":"模拟声音数字化过程","path":"computer-special/figures/ch8-p04-audio.png","anchor":"其过程如下图"},
 "computer-ch10-71:2": {"title":"Word 2010 窗口界面","path":"computer-special/figures/ch10-p02-word.png","anchor":"窗口界面各项说明如下"},
 "computer-ch10-74:7": {"title":"Word 插入表格","path":"computer-special/figures/ch10-p07-table.png","anchor":"表格.*如下图所示"},
 "computer-ch10-75:10": {"title":"Word 邮件合并","path":"computer-special/figures/ch10-p10-mail.png","anchor":"选择收件人"},
 "computer-ch12-80:2": {"title":"Excel 工作界面","path":"computer-special/figures/ch12-p02-excel.png","anchor":"案例1"},

 "computer-ch4-37:16": {
  "anchor": "如下图所示",
  "title": "案例 2 · 剪贴板操作流程",
  "path": "computer-special/figures/ch4-p16-37-clipboard.png",
  "answer": false,
  "showWithMarkedContext": true
 },
 "computer-ch4-35:11": {
  "anchor": "在如下图所示的树形结构中",
  "title": "案例 2 · Windows 文件目录树",
  "path": "computer-special/figures/ch4-p11-35-directory-tree.png",
  "answer": false,
  "showWithMarkedContext": true
 },
 "computer-ch5-39:7": {"title": "OSI 七层之间的通信", "path": "computer-special/figures/ch5-p07-39.png", "anchor": "其结构如下图所示"},
 "computer-ch5-39:8": {"title": "OSI/RM 与 TCP/IP 层次对照", "path": "computer-special/figures/ch5-p08-39.png", "anchor": "对照关系如下图所示"},
 "computer-ch5-43:19": {"title": "IPv4 地址的类别及各位分配", "path": "computer-special/figures/ch5-p19-43.png", "anchor": ""},
 "computer-ch5-44:21": {"title": "IP 地址与子网掩码按位运算", "path": "computer-special/figures/ch5-p21-44.png", "anchor": "进行下列计算"},
 "computer-ch5-48:30": {"title": "家庭网络连接示意", "path": "computer-special/figures/ch5-p30-48.png", "anchor": "案例1"},
 "computer-ch5-48:31": {"title": "工作站 IP 配置输出", "path": "computer-special/figures/ch5-p31-48.png", "anchor": ""},
 "computer-ch5-48:32": {"title": "连通性测试输出", "path": "computer-special/figures/ch5-p32-48.png", "anchor": "执行ping 命令的结果如下图"},
 "computer-ch5-48:33": {"title": "学校有线网络设计", "path": "computer-special/figures/ch5-p33-48.png", "anchor": "案例2"},

 "computer-ch2-13:7": {
  "anchor": "小数点向右移动|一个字节的",
  "title": "二进制左移示意图",
  "path": "computer-special/figures/ch2-p7-13.png",
  "answer": false
 },
 "computer-ch2-15:13": {
  "anchor": "各类数据在计算机中的转换过程",
  "title": "各类数据的编码与解码",
  "path": "computer-special/figures/ch2-p13-15.png",
  "answer": false
 },
 "computer-ch2-17:17": {
  "anchor": "转换，过程如下图",
  "title": "汉字输入、交换、处理和输出的编码过程",
  "path": "computer-special/figures/ch2-p17-17.png",
  "answer": false
 },
 "computer-ch3-18:3": {
  "anchor": "一个完整的计算机系统",
  "title": "计算机系统的硬件和软件组成",
  "path": "computer-special/figures/ch3-p3-18.png?v=fit-1",
  "answer": false
 },
 "computer-ch3-18:4": {
  "anchor": "实线为数据流",
  "title": "冯·诺依曼计算机基本结构（实线为数据流，虚线为控制流）",
  "path": "computer-special/figures/ch3-p4-18.png?v=fit-1",
  "answer": false
 },
 "computer-ch3-19:6": {
  "anchor": null,
  "title": "指令执行与判断流程",
  "path": "computer-special/figures/ch3-p6-19.png",
  "answer": false
 },
 "computer-ch3-21:10": {
  "anchor": "在计算机开机时",
  "title": "计算机开机启动流程",
  "path": "computer-special/figures/ch3-p10-21.png",
  "answer": false
 },
 "computer-ch2-16:16": {
  "anchor": "将下表中ASCII",
  "title": "ASCII 编码表（原讲义答案）",
  "path": "computer-special/figures/ch2-p16-16.png",
  "answer": true
 }
};

function inlineFigureHTML(figure, source, markedContext = false) {
 if (!figure || (onlyWeak && !markedContext)) return '';
 const image = `<figure class="computer-inline-figure">
  <a class="computer-figure-image" href="${figure.path}" target="_blank" rel="noopener" aria-label="查看大图：${esc(figure.title)}"><img src="${figure.path}" alt="${esc(figure.title)}" loading="lazy"></a>
  <figcaption><strong>${esc(figure.title)}</strong><span>${esc(source.label)}</span><a href="${source.url}" target="_blank" rel="noopener">对照原页 ↗</a></figcaption>
 </figure>`;
 return figure.answer ? `<details class="computer-inline-answer"><summary>对照 ASCII 编码表答案</summary>${image}</details>` : image;
}

const figureClozeLayouts = {"ch2-p7-13.png": [716, 276, {"72": [17, 119, 426, 36], "73": [17, 216, 426, 36]}], "ch2-p13-15.png": [983, 348, {"94": [153, 91, 135, 33], "95": [466, 175, 52, 29], "96": [696, 91, 139, 33], "97": [153, 146, 86, 33], "98": [725, 146, 113, 33], "99": [152, 200, 180, 35], "100": [726, 200, 109, 35], "101": [215, 254, 96, 36], "102": [674, 254, 99, 36]}], "ch2-p17-17.png": [1039, 309, {"62": [210, 201, 82, 34], "63": [290, 265, 65, 27], "64": [366, 201, 81, 34], "65": [452, 265, 64, 27], "66": [520, 201, 80, 34], "67": [931, 79, 86, 36]}, {"66": [517, 82, 87, 33]}], "ch3-p3-18.png": [1073, 541, {"18": [315, 147, 108, 44], "19": [315, 430, 108, 44], "20": [620, 23, 56, 25], "21": [611, 122, 76, 26], "22": [611, 202, 77, 24], "23": [611, 243, 77, 24], "24": [611, 283, 77, 24], "25": [752, 1, 104, 25], "26": [752, 42, 101, 25], "27": [752, 82, 166, 26], "28": [752, 123, 148, 26], "29": [752, 164, 173, 26], "30": [483, 392, 64, 23], "31": [483, 490, 64, 23], "32": [613, 350, 70, 26], "33": [603, 391, 91, 25], "34": [613, 431, 70, 26], "35": [603, 471, 91, 23], "36": [603, 512, 91, 25]}], "ch3-p4-18.png": [784, 443, {"37": [147, 105, 31, 115], "38": [338, 156, 105, 31], "39": [604, 105, 31, 115], "40": [339, 74, 105, 29], "41": [349, 242, 84, 29], "42": [350, 325, 83, 29]}], "ch3-p6-19.png": [1039, 261, {"21": [155, 122, 85, 33], "22": [314, 122, 104, 33], "23": [791, 122, 107, 33]}], "ch3-p10-21.png": [371, 550, {"33": [98, 146, 170, 39], "34": [48, 257, 276, 37], "35": [102, 366, 166, 38]}]};

function figureClozeHTML(exercise,figure,source,runHTML){
 const key=figure.path.split('/').at(-1).split('?')[0];
 const [width,height,boxes,mirrors={}]=figureClozeLayouts[key];
 const boxStyle=([x,y,w,h])=>`left:${100*x/width}%;top:${100*y/height}%;width:${100*w/width}%;height:${100*h/height}%`;
 const runs=exercise.rows.flat().filter(run=>run.blank);
 const blanks=runs.map(run=>{
  const rect=boxes[run.number];
  return `<span class="computer-figure-slot ${key==='ch2-p7-13.png'?'computer-figure-bits':''} ${rect[3]>2*rect[2]?'computer-figure-vertical':''}" style="${boxStyle(rect)};--figure-characters:${Math.max(4,run.text.length)}">${runHTML(run)}</span>`;
 });
 const copies=runs.filter(run=>mirrors[run.number]).map(run=>
  `<span class="computer-figure-mirror" style="${boxStyle(mirrors[run.number])}" data-computer-figure-mirror="${esc(run.blank)}" aria-hidden="true" ${shown.has(run.blank)?'hidden':''}>____</span>`);
 return `<figure class="computer-inline-figure computer-figure-cloze">
  <div class="computer-figure-scroll" tabindex="0" aria-label="${esc(exercise.title)}图内填空，可横向查看">
   <div class="computer-figure-canvas" style="--figure-width:${width}px;--figure-min:${Math.min(width,680)}px">
    <img src="${figure.path}" width="${width}" height="${height}" loading="lazy" alt="${esc(exercise.title)}">
    ${blanks.join('')}${copies.join('')}
   </div>
  </div>
  <div class="computer-figure-speech-answer"></div>
  <figcaption><strong>${esc(exercise.title)}</strong><span>${esc(source.label)}</span><a href="${source.url}" target="_blank" rel="noopener">对照原页 ↗</a></figcaption>
 </figure>`;
}

function accessTable(part,blocks){
 const cells=blocks.flatMap(block=>block.runs);
 const blank=n=>[cells.find(run=>run.blank==='computer-new-13-87-blank-'+n)];
 const text=value=>[{text:value}];
 const field=(n,english,length,usage)=>[[...blank(n),...text('（'+english+'）')],text(length),text(usage)];
 if(part.page===8&&cells.some(run=>run.blank==='computer-new-13-87-blank-12')){
  const headers=['数据类型','字段长度','说明'];
  const start=blocks.findIndex(block=>block.runs.map(r=>r.text).join('').trim()===headers[0]);
  if(start<0)return null;
  const rows=[
   field(12,'Text','1～255 个字符','存储文本'),
   field(13,'Memo','不定长，最多 6.4 万个字符','存储较长的文本'),
   field(14,'Number','字节：1 字节；整型：2 字节；单精度：4 字节；双精度：8 字节','存储数值'),
   field(15,'Date/Time','系统固定 8 字节','存储日期和时间'),
   field(16,'Currency','系统固定 8 字节','存储货币值'),
   field(17,'AutoNumber','系统固定 4 字节','存储自动编号'),
   field(18,'Yes/No','系统固定 1 位（bit）','存储逻辑型数据'),
   field(19,'OLE Object','不定长，最多 1 GB','存储图像、声音等')
  ];
  return {start,end:start+7,headers,rows,caption:'Access 字段类型'};
 }
 if(part.page===10&&cells.some(run=>run.blank==='computer-new-13-87-blank-50')){
  const headers=['类型','运算符'];
  const start=blocks.findIndex(block=>block.runs.map(r=>r.text).join('').trim()===headers[0]);
  if(start<0)return null;
  const rows=[
   [text('算术运算符'),[...text('+（加）、-（减）、*（乘）、/（除）、'),...blank(50),...text('（整除）、'),...blank(51),...text('（求余）、^（乘方）')]],
   [text('字符运算符'),[...blank(52),...text('（字符串连接）')]],
   [text('关系运算符'),text('<、>、=、<>、<=、>=、between、like')],
   [text('逻辑运算符'),[...blank(53),...text('（逻辑非）、and（逻辑与）、'),...blank(54),...text('（逻辑或）')]]
  ];
  return {start,end:start+3,headers,rows,caption:'Access 常用运算符'};
 }
 return null;
}

function partHTML(part,weak,guide,figure,source,onlyWeak){
 const runHTML=run=>{if(!run.blank)return C.html(run.text);const open=shown.has(run.blank),marked=weak.has(run.blank),label='第'+run.number+'空'+(open?'，答案已显示':'，点击查看答案');
const paired=run.bookId?`<button type="button" class="mini-link" data-gong8-status="${esc(run.bookId)}" data-gong8-local-blank="${esc(run.blank)}" title="看完答案后可标为做对">未做</button><a class="mini-link" href="${esc(run.bookUrl)}" target="_blank" rel="noopener" aria-label="定位到原书对应空" title="定位到原书对应空">↗</a>`:'';
 return `<span class="computer-blank-unit"><button type="button" class="computer-blank ${open?'is-revealed':''}" data-computer-blank="${run.blank}" aria-label="${label}" aria-expanded="${open}" style="--blank-width:${Math.min(12,Math.max(2.8,run.text.length*.75+1.6))}em"><span class="blank-number">${String(run.number).padStart(2,'0')}</span><span class="blank-value"><span class="blank-answer" aria-hidden="${!open}">${C.html(run.text)}</span></span></button><button type="button" class="computer-weak-toggle ${marked?'is-weak':''}" data-computer-weak="${run.blank}" aria-label="${marked?'取消':'标记'}第${run.number}空不太会" aria-pressed="${marked}" title="${marked?'取消不太会标记':'标记不太会'}"><span aria-hidden="true">${marked?'⚑':'⚐'}</span></button>${paired}</span>`;};
 const blocks=displayBlocks(part,guide);
 const exercise=blocks.find(block=>block.kind==='figure-cloze');
 const visible=(...group)=>!onlyWeak||group.some(block=>block.runs.some(run=>run.blank&&weak.has(run.blank)));
 const legacyLayout=!part.pdf;
 const conversion=legacyLayout?blocks.findIndex(b=>b.runs.some(run=>run.blank==='computer-ch2-11-blank-36')):-1;
 const ascii=legacyLayout?blocks.findIndex(b=>b.runs.some(run=>run.blank==='computer-ch2-16-blank-14')):-1;
 const tableStart=legacyLayout?blocks.findIndex(b=>b.runs.some(run=>run.text==='进位制 二进制 八进制 十进制 十六进制')&&b.runs.some(run=>run.blank==='computer-ch2-11-blank-10')):-1;
 const formulaStart=tableStart>=0?blocks.findIndex(b=>b.runs[0]?.text?.startsWith('任意一个r进制数N可表示为')):-1;
 const anchor = figure?.anchor
  ? blocks.findIndex(block => new RegExp(figure.anchor).test(block.runs.map(run => run.text).join('')))
  : -1;
 const markedContext = figure?.showWithMarkedContext && anchor >= 0 && visible(blocks[anchor]);
 const figureMarkup = exercise
  ? visible(exercise) && (figureClozeHTML(exercise,figure,source,runHTML)
    +(figure?'<details class="computer-inline-answer"><summary>对照原图答案</summary>'+inlineFigureHTML(figure,source,true)+'</details>':''))
  : inlineFigureHTML(figure, source, markedContext);
 const access=accessTable(part,blocks);
 const paragraphs = blocks.map((b,index)=>{
  if(access&&index>=access.start&&index<=access.end){
   if(index!==access.start)return '';
   const rows=access.rows.filter(row=>!onlyWeak||row.flat().some(run=>run.blank&&weak.has(run.blank)));
   return rows.length?comparisonTable(access.caption,access.headers,rows.map(row=>row.map(cell=>cell.map(runHTML).join(''))))+'<p class="cloze-paragraph">说明：</p>':'';
  }
  if(b===exercise)return '';
  if(b.kind==='source-figure'){
   return onlyWeak ? '' : `<figure class="computer-inline-figure computer-original-art"><a href="${esc(b.image)}" target="_blank" rel="noopener"><img src="${esc(b.image)}" alt="${esc(b.caption)}" loading="lazy" ></a><figcaption>${esc(b.caption)}</figcaption></figure>`;
  }

  if(b.kind==='restored-table'){if(!visible(b))return '';const rows=b.cells.map(row=>row.map(cell=>cell.map(runHTML).join('')));return comparisonTable(b.caption,b.headers,rows,b.rowHeaders);}
  if(conversion>=0&&index>=conversion-2&&index<=conversion){
   if(index!==conversion||!visible(b))return '';
   const digits=new Map();
   for(const cells of tableRows(b,runHTML)){
    const [,octal,binaryOctal,decimalHex,hex,binaryHex,upper,upperHex,upperBinary]=cells;
    digits.set(decimalHex,[decimalHex,octal,binaryOctal,hex,binaryHex]);
    if(upper)digits.set(upper,[upper,'—','—',upperHex,upperBinary]);
   }
   const rows=[...digits.values()].sort((a,b)=>Number(a[0])-Number(b[0]));
   return comparisonTable('十进制、八进制与十六进制换算',['十进制','八进制','二进制（按三位分组）','十六进制','二进制（按四位分组）'],rows,true);
  }
  if(ascii>=0&&index>=ascii-1&&index<=ascii){
   return index===ascii&&visible(b)?comparisonTable('ASCII 编码对照',['字符','二进制','十进制','十六进制'],tableRows(b,runHTML),true):'';
  }
  const truth=legacyLayout&&b.runs.find(run=>/^computer-ch2-13-blank-(12|14|18|20|22|26)$/.test(run.blank||''));
  if(legacyLayout&&blocks[index+1]?.runs.some(run=>/^computer-ch2-13-blank-(12|14|18|22|26)$/.test(run.blank||'')))return '';
  if(truth){
   if(!visible(b))return '';
   const labels={12:'逻辑非',14:'逻辑与',18:'逻辑或',20:'逻辑或（续）',22:'逻辑异或',26:'逻辑同或'};
   return comparisonTable(labels[truth.number]+'真值表',truth.number===12?['A','结果 F']:['A','B','结果 F'],tableRows(b,runHTML));
  }
  if(index===tableStart){
   if(!visible(...blocks.slice(index,index+8)))return '';
   const byNumber=new Map(blocks.slice(index,index+8).flatMap(row=>row.runs).filter(run=>run.blank).map(run=>[run.number,run]));
   const blank=n=>runHTML(byNumber.get(n));
   const rows=[
    ['进退位规则',...[0,1,2,3].map(i=>`逢${blank(10+i*2)}进 1<br>借 1 当${blank(11+i*2)}`)],
    ['基数',...[18,19,20,21].map(n=>'r = '+blank(n))],
    ['基本符号','0、1','0–7','0–9','0–9、'+blank(22)],
    ['位权',...[23,24,25,26].map(n=>blank(n)+'<sup>i</sup>')],
    ['字母标记',...['Binary','Octal','Decimal','Hexadecimal'].map((label,i)=>blank(27+i)+'<br><small>'+label+'</small>')]
   ];
   return comparisonTable('常用进位制对照',['项目','二进制','八进制','十进制','十六进制'],rows,true);
  }
  if(tableStart>=0&&index>tableStart&&index<=tableStart+8)return '';
  if(!onlyWeak&&index===formulaStart){
   return '<p class="cloze-paragraph">任意一个 r 进制数 N 可按位权展开。</p><div class="cloze-formula"><div>(N)<sub>r</sub> = a<sub>n−1</sub>r<sup>n−1</sup> + ⋯ + a<sub>0</sub> + a<sub>−1</sub>r<sup>−1</sup> + ⋯ + a<sub>−m</sub>r<sup>−m</sup><br>= ∑ a<sub>i</sub>r<sup>i</sup>（i 从 −m 到 n−1）</div></div>';
  }
  if(!onlyWeak&&formulaStart>=0&&index>formulaStart&&index<=formulaStart+8&&!b.runs.some(run=>run.blank))return '';
  if(!onlyWeak&&formulaStart>=0&&index===formulaStart+10&&b.runs.length===1&&b.runs[0].text.trim()==='𝑖')return '';
  if(!visible(b))return '';
  const proseFormula=b.kind==='formula'&&b.runs[0]?.text?.startsWith('数 。 例 如');
  const html=proseFormula?b.runs.map(run=>run.blank?runHTML(run):C.html(run.text.replace(/(?<=[\p{Script=Han}，。]) (?=[\p{Script=Han}，。])/gu,''))).join(''):b.runs.map(runHTML).join('');
  if(b.r300Change){
   const {type,pages,prior,priorRuns,sources,context}=b.r300Change;
   if(!html&&!prior)return '';
   const links=sources
     ? sources.map(({label,url})=>`<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${C.html(label)}</a>`).join('')
     : pages.map(page=>`<a href="computer-2027/R300.pdf#page=${page}" target="_blank" rel="noopener">新版讲义第 ${page} 页</a>`).join('');
   const next=blocks[index+1]?.r300Change;
   const deletion=type==='revised'&&next?.type==='removed'&&next.prior?next:null;
   if(type==='removed'&&blocks[index-1]?.r300Change?.type==='revised')return '';
   const toggle=(label,key,extra='')=>`<button type="button" class="computer-r300-badge ${extra}" data-computer-compare="${key}" aria-expanded="false">${label}</button>`;
   const panel=(change,key,label)=>`<div class="computer-r300-compare" hidden data-computer-panel="${key}"><small>${label} · 原讲义第 ${part.page} 页</small><p class="computer-r300-prior">${change.priorRuns?change.priorRuns.map(runHTML).join(''):C.html(change.prior)}</p></div>`;
   const badge=prior?toggle(r300Changes[type],'prior'):`<strong class="computer-r300-badge">${r300Changes[type]}</strong>`;
   const original=prior?panel(b.r300Change,'prior',type==='removed'?'原位置删去的内容':'修改前原文'):'';
   const deletedToggle=deletion?toggle(r300Changes.removed,'deleted','computer-r300-deleted-toggle'):'';
   const deletedPanel=deletion?panel(deletion,'deleted','本处删去的原文'):'';
   return `<div class="computer-r300-change" data-r300-change="${type}"><div class="computer-r300-meta"><span class="computer-r300-sources">${links}</span></div>${context?`<div class="computer-annotation-context">对应正文 · ${C.html(context)}</div>`: ''}${html?`<p class="cloze-paragraph">${html}</p>`:''}</div>`;
  }
  if(b.kind==='source-page'&&b.caption)return `<figure class="computer-inline-figure" style="width:min(100%,${Number(b.width)||520}px);box-sizing:border-box;margin:1rem auto;text-align:center;padding:.65rem"><a href="${esc(b.image)}" target="_blank" rel="noopener"><img src="${esc(b.image)}" loading="lazy" alt="${esc(b.caption)}" style="display:block;margin:auto;max-width:100%;height:auto"></a><figcaption style="margin-top:.45rem;font-size:.875rem;line-height:1.4">${esc(b.caption)}</figcaption></figure>`;
  if(b.kind==='source-page')return `<figure class="computer-inline-figure"><a href="${esc(b.image||b.runs[0].text)}" target="_blank" rel="noopener"><img src="${esc(b.image||b.runs[0].text)}" loading="lazy" alt="${esc(b.image?b.runs[0].text:"讲义原页")}" style="max-width:100%;height:auto"></a></figure>`;


  if(b.kind==='book-knowledge'){
   const source=(b.r19Notes?'<details><summary>教材疑点与修正说明</summary>'+b.r19Notes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</details>':'');
   const figures=source+(b.figures||[]).map(({image,caption})=>`<figure class="computer-inline-figure"><a href="${esc(image)}" target="_blank" rel="noopener" title="查看原尺寸高清图"><img src="${esc(image)}" alt="${esc(caption)}" loading="lazy" style="display:block;max-width:100%;height:auto;cursor:zoom-in"></a><figcaption>${esc(caption)} · <a href="${esc(image)}" target="_blank" rel="noopener">查看高清原图</a></figcaption></figure>`).join('');
   const bookHtml=b.runs.map(run=>{const chunk=runHTML(run).replace(/\n/g,'<br>');return run.sup?`<sup>${chunk}</sup>`:chunk;}).join('');
   if(b.bookKind==='table'){const rows=b.tableRows||[];return `<figure class="computer-inline-figure"><figcaption>${bookHtml}</figcaption><div style="overflow-x:auto"><table style="border-collapse:collapse;width:100%">${rows.map((row,i)=>`<tr>${row.map(cell=>{const tag=i?'td':'th';return `<${tag} style="border:1px solid var(--line,#bbb);padding:.5rem;text-align:left">${C.html(cell)}</${tag}>`;}).join('')}</tr>`).join('')}</table></div></figure>`+figures;}
   if(b.bookKind==='code')return `<pre class="computer-book-code" style="white-space:pre-wrap;overflow-wrap:anywhere"><code>${C.html(b.runs.map(run=>run.text).join(''))}</code></pre>`+figures;
   return (b.bookKind==='heading'?`<h4 class="computer-guide-heading">${bookHtml}</h4>`:b.bookKind==='formula'?`<div class="cloze-formula">${bookHtml}</div>`:`<p class="cloze-paragraph">${bookHtml}</p>`)+figures;
  }
  if(b.kind==='guide-heading')return `<h4 class="computer-guide-heading">${html}</h4>`;
  if(b.kind==='guide-point')return `<h5 class="computer-guide-point">${html}</h5>`;
  if(b.kind==='guide-bullet')return `<p class="computer-guide-bullet">${html}</p>`;
  if(b.kind==='case'){
   const caseNumber=b.runs.map(run=>run.text).join('').match(/^案例\s*(\d+)$/)?.[1];
   const sectionNumber=source?.sectionId?.match(/^computer-ch1-(\d+)$/)?.[1];
   const entry=chapterOneCaseSources[sectionNumber+'-'+caseNumber];
   if(!entry)return `<h4 class="cloze-case">${html}</h4>`;
   const [book,kind,pages,target,linkedPage]=entry;
   const [author,edition,pdf]=chapterOneBooks[book];
   return `<div class="computer-case-heading"><h4 class="cloze-case">${html}</h4><div class="computer-case-provenance"><span class="computer-case-source-badge">考纲教材</span><strong>${author}《大学计算机》（第 ${edition} 版）</strong><span class="computer-case-source-location">${kind} · 印刷第 ${pages} 页</span><a href="${esc(pdf)}#page=${target}" target="_blank" rel="noopener">查看原页（${linkedPage}）↗</a></div></div>`;
  }
  if(b.kind==='subheading'){
   const comma=b.runs.findIndex(run=>!run.blank&&run.text.includes('，'));
   if(comma>=0){
    const {text}=b.runs[comma],separator=text.indexOf('，');
    const heading=b.runs.slice(0,comma).map(runHTML).join('')+C.html(text.slice(0,separator));
    const body=C.html(text.slice(separator+1))+b.runs.slice(comma+1).map(runHTML).join('');
    return `<div class="computer-numbered-item"><h5 class="cloze-subheading">${heading.replace(/^01、(?=8、)/,'')}</h5><p class="cloze-paragraph">${body}</p></div>`;
   }
   return `<h5 class="cloze-subheading">${html}</h5>`;
  }
  if(b.kind==='formula'&&!proseFormula)return `<div class="cloze-formula"><small>公式 / 表格 · 可对照原页</small><div>${html}</div></div>`;
  return `<p class="cloze-paragraph">${html}</p>`;
 });
 if (figureMarkup) paragraphs.splice(anchor + 1, 0, figureMarkup);
 return paragraphs.join('');
}
function renderPart(chapterData,p,weak,sectionId,filter=onlyWeak){
 const section = chapterData.sections.find(item => item.id === sectionId);
 const source = {
  sectionId,
  label: `第${chapterData.number}章 ${chapterData.title} · ${section.number} ${section.title} · 原 PDF 第 ${p.page} 页`,
  url: (p.pdf || chapterData.pdf) + '#page=' + p.page
 };
 const html=partHTML(p,weak,sectionId.endsWith('-intro'),p.pdf||p.bookKnowledge?undefined:inlineFigures[sectionId+':'+p.page],source,filter);
 return html?`<div class="computer-page-part computer-reading-flow${p.bookKnowledge?' computer-book-supplement-b':''}" data-computer-page="${p.page}"><div class="computer-text">${html}</div></div>`:'';}
function renderSources(chapterData,parts){
 const pages=[...new Map(parts.filter(part=>!part.bookKnowledge).flatMap(part=>part.pages || [part]).filter(part=>part.image||part.pdf||chapterData.pdf).map(part=>[(part.pdf || chapterData.pdf)+'#'+part.page,part])).values()];
 if(!pages.length)return '';
 return `<details class="computer-original computer-source-archive"><summary>查看讲义原图</summary>${pages.map(part=>{
  const source=part.pdf||chapterData.pdf||part.image,isPdf=/\.pdf(?:[?#]|$)/i.test(source),label=isPdf?`原 PDF 第 ${part.page} 页`:'讲义来源图片';
  const href=source+(isPdf?'#page='+part.page:'');
  return `<details><summary>${label}</summary><a href="${esc(href)}" target="_blank" rel="noopener">${part.image?`<img src="${esc(part.image)}" loading="lazy" alt="${label}">`:`打开${label}`}</a></details>`;
 }).join('')}</details>`;
}



function reviewButton(section){

 const marked=entry(section.id).reviewed?.value===true;
 return `<button type="button" class="study-stamp computer-reviewed" data-computer-reviewed="${section.id}" aria-pressed="${marked}"><i aria-hidden="true">▣</i><span><strong>${marked?'已复习完':'标记已复习完'}</strong><small>${marked?'本节已盖章 · 点此取消':'复习完本节后点一下'}</small></span></button>`;
}
function bindReviewButtons(host){
 host.querySelectorAll('[data-computer-reviewed]').forEach(button=>button.onclick=async()=>{
  const id=button.dataset.computerReviewed,marked=button.getAttribute('aria-pressed')==='true';
  button.disabled=true;
  const saved=await update(id,{reviewed:{value:!marked,at:new Date().toISOString()}});
  if(!saved){button.textContent='保存失败，点击重试';button.disabled=false;return;}
  if(!button.isConnected)return;
  render();
  host.querySelector('[data-computer-reviewed="'+id+'"]')?.focus({preventScroll:true});
 });
}
function speechPages(section,options={},correction=''){
 return section.parts.map((part,index)=>{
  const tail=index===section.parts.length-1&&correction?'\n'+correction:'';
  const segments=[];
  let text='';
  for(const block of C.blocks(part,options)){
   for(const run of block.runs){
    if(run.blank){
     if(text.trim())segments.push({text});
     text='';
     segments.push({blank:run.blank,number:run.number,answer:C.spoken(run.text)});
    }else text+=C.spoken(run.text);
   }
   text+='\n';
  }
  text+=tail;
  if(text.trim())segments.push({text});
  return {page:part.page,text:C.text({...section,parts:[part]},shown,options)+tail,segments};
 });
}

const pairedStatusLabels={seen:'已看',right:'✓ 做对',wrong:'错空'};
function paintPairedStatus(id,value){
 $('computerSpecialView').querySelectorAll('[data-gong8-status]').forEach(button=>{
  if(button.dataset.gong8Status!==id)return;
  button.textContent=pairedStatusLabels[value]||'未做';
  button.dataset.status=value||'new';
  const flag=button.parentElement.querySelector('[data-computer-weak]');
  if(flag&&id.startsWith('gong8-sync-')){
    const wrong=value==='wrong';
    flag.setAttribute('aria-pressed',String(wrong));
    flag.classList.toggle('is-weak',wrong);
    flag.querySelector('span').textContent=wrong?'⚑':'⚐';
    flag.title=wrong?'取消不太会标记':'标记不太会';
    flag.setAttribute('aria-label',flag.getAttribute('aria-label').replace(/^(取消|标记)/,wrong?'取消':'标记'));
  }
 });
}
function bindAnswers(host,showId,hideId){
 const sync=window.Gong8ClozeSync;
 const links=[...host.querySelectorAll('[data-gong8-status]')];
 const byBlank=new Map(links.map(link=>[link.dataset.gong8LocalBlank,link.dataset.gong8Status]));
 if(sync)void sync.load([...byBlank.values()]).then(()=>{for(const id of byBlank.values())paintPairedStatus(id,sync.get(id));});

 const buttons=[...host.querySelectorAll('[data-computer-blank]')];
 function setAnswer(button,open){
  const id=button.dataset.computerBlank;
  if(open)shown.add(id);else shown.delete(id);
  button.closest('.computer-figure-cloze')?.querySelectorAll('[data-computer-figure-mirror]').forEach(mask=>{
   if(mask.dataset.computerFigureMirror===id)mask.hidden=open;
  });
  button.classList.toggle('is-revealed',open);
  button.setAttribute('aria-expanded',String(open));
  button.setAttribute('aria-label','第'+button.querySelector('.blank-number').textContent+'空，'+(open?'答案已显示':'点击查看答案'));
  button.querySelector('.blank-answer').setAttribute('aria-hidden',String(!open));
 }
 buttons.forEach(button=>button.onclick=()=>{
  const id=button.dataset.computerBlank;
  const open=!shown.has(id);
  buttons.filter(candidate=>candidate.dataset.computerBlank===id).forEach(candidate=>setAnswer(candidate,open));
  if(open){
   const bookId=byBlank.get(id);
   if(bookId&&sync&&!sync.get(bookId))void sync.set(bookId,'seen');
   window.ComputerSpeech.selectBlank(id);
  }
  else window.ComputerSpeech.refreshText();
 });
 const setAll=open=>{buttons.forEach(button=>setAnswer(button,open));window.ComputerSpeech.refreshText();};
 if($(showId))$(showId).onclick=()=>setAll(true);
 if($(hideId))$(hideId).onclick=()=>setAll(false);
 return buttons;
}
function renderChapter(ch) {
 const host=$('computerSpecialView');
 const paper=host.querySelector('.computer-paper');
 paper.innerHTML=`<div class="computer-section-title"><span>${esc(ch.displayLabel||`第${ch.number}章`)} · 整章阅读</span><h3>${esc(ch.title)}${ch.sections.every(section=>reviewStatus(section).complete)?completeBadge:''}</h3><p>${ch.sections.length} 节连续显示 · 点编号看答案，点旗标标记“不太会”。</p></div><div class="computer-cloze-toolbar" role="group" aria-label="整章答案"><div><button type="button" class="btn neutral" id="computerChapterShowAll">显示全章答案</button><button type="button" class="mini-link" id="computerChapterHideAll">遮住全章答案</button></div></div><div id="computerChapterSpeech"></div>
 ${ch.sections.map(section=>{const e=entry(section.id),weak=visibleWeak(section,e);return `<section class="computer-chapter-unit ${e.reviewed?.value?'is-reviewed':''}" id="computer-unit-${section.id}" data-computer-unit="${section.id}"><header><h4>${esc(section.number)} · ${esc(section.title)}${e.reviewed?.value&&!weak.size?completeBadge:''}</h4><div class="computer-unit-actions">${reviewButton(section)}<button type="button" class="mini-link" data-computer-detail="${section.id}">本节朗读与笔记 →</button></div></header>
 ${section.dec14CaseHtml&&!onlyWeak?section.dec14CaseHtml+'<details class="computer-original"><summary>查看旧版练习与已有复习记录</summary>'+section.parts.filter(part=>!part.bookKnowledge).map(part=>renderPart(ch,part,weak,section.id)).join('')+'</details>'+section.parts.filter(part=>part.bookKnowledge).map(part=>renderPart(ch,part,weak,section.id)).join(''):section.parts.map(part=>renderPart(ch,part,weak,section.id)).join('')}</section>`;}).join('')}${renderSources(ch,ch.sections.flatMap(section=>section.parts))}`;
 /* CSI HOOK CHAPTER */ ch.sections.forEach(section=>window.ComputerSpecialInteractive?.mount(document.getElementById(`computer-unit-${section.id}`),section.id));
 window.ComputerSpeech.attachChapter(ch.number,ch.sections.map(section=>{
  return {
   id:section.id,
   title:section.title,
   get items(){return [section.title,C.text(section,shown)];},
   get pages(){return speechPages(section);}
  };
 }),$('computerChapterSpeech'));
 bindReviewButtons(host);
 host.querySelectorAll('[data-computer-section]').forEach(button=>button.onclick=()=>$(`computer-unit-${button.dataset.computerSection}`)?.scrollIntoView({block:'start'}));
 paper.querySelectorAll('[data-computer-detail]').forEach(button=>button.onclick=()=>{window.ComputerSpeech.cancel();wholeChapter=false;selected=button.dataset.computerDetail;render();window.scrollTo(0,0);});
 const answerButtons=bindAnswers(paper,'computerChapterShowAll','computerChapterHideAll');
 $('computerChapterShowAll').disabled=$('computerChapterHideAll').disabled=!answerButtons.length;
 paper.querySelectorAll('[data-computer-weak]').forEach(button=>button.onclick=async()=>{
  const section=sectionById(button.closest('[data-computer-unit]').dataset.computerUnit),id=button.dataset.computerWeak;
  const record=entry(section.id),marked=!C.weakIds(section,record).has(id);
  button.disabled=true;
  try { if(await update(section.id,{weakBlanks:C.markWeak(section,record,id,marked).weakBlanks})){renderInPlace();host.querySelector('[data-computer-weak="'+id+'"]')?.focus({preventScroll:true});} }
  finally {button.disabled=false;}
 });
}
function renderInPlace(){const x=window.scrollX,y=window.scrollY;render();window.scrollTo(x,y);}
function render(){const all=sections();if(!selected)selected=state().selected||all.find(s=>C.blanks(s).length)?.id||all[0].id;if(!all.some(x=>x.id===selected))selected=all[0].id;if(lastRendered!==selected){shown=new Set();lastRendered=selected;}chapter=D.chapters.findIndex(c=>c.sections.some(s=>s.id===selected));const c=D.chapters[chapter],section=c.sections.find(x=>x.id===selected),e=entry(selected),blanks=C.blanks(section),weak=visibleWeak(section,e),nav=onlyWeak?c.sections.filter(s=>visibleWeak(s,entry(s.id)).size):c.sections,index=nav.findIndex(s=>s.id===selected),visibleParts=section.parts.filter(p=>!onlyWeak||C.blocks(p,{onlyWeak:true,weakIds:weak}).length);
const paper=visibleParts.length?visibleParts.map(p=>renderPart(c,p,weak,section.id)).join(''):'<div class="computer-weak-empty"><strong>本节没有标记“不太会”的空。</strong><p>取消“本节只看不会”，可继续查看完整内容。</p></div>';
$('computerSpecialView').innerHTML=`<header class="computer-heading"><p class="eyebrow">COMPUTER STUDY</p><h2>计算机专项</h2><p>点击编号看答案 · 点旗标标记“不太会”，再集中复习</p><a class="btn neutral" href="gong8-lecture/book-text/01.html" target="_blank" rel="noopener">龚8原书文字版</a><a class="btn neutral" href="pdf-map/index.html" target="_blank" rel="noopener">第一章 PDF 导图</a>${c.id==="computer-new-13"?`<a class="btn neutral" href="computer-special/database-topic-09-answers-20261214.pdf" target="_blank" rel="noopener">专题09 数据库技术 · 原题与答案</a>`:''}</header><div class="computer-chapters">${D.chapters.map(chapterButton).join('')}</div><div class="computer-mode"><button type="button" class="btn neutral" id="computerMode">${wholeChapter?'切换单节精练':'查看整章知识点'}</button><span>${wholeChapter?'整章阅读':'单节精练'}</span></div><div class="computer-layout"><aside class="computer-index"><p>本章目录</p>${c.sections.map(s=>{const {record,weak:count,complete}=reviewStatus(s);return `<button type="button" class="computer-section ${s.id===selected?'selected':''} ${complete?'computer-completed':record.reviewed?.value?'is-reviewed':''}" data-computer-section="${s.id}"><span>${esc(s.number)}</span><strong>${esc(s.title)}</strong><small>${complete?completeBadge:[record.reviewed?.value?'已复习完':record.read?'已读':'',count?'不会 '+count+' 空':''].filter(Boolean).join(' · ')}</small></button>`;}).join('')}<a href="${c.pdf}" target="_blank" rel="noopener">打开本章原 PDF ↗</a></aside><article class="computer-paper"><div class="computer-section-title"><span>${esc(c.displayLabel||`第${c.number}章`)} / ${esc(section.number)}</span><h3>${esc(section.title)}${e.reviewed?.value&&!weak.size?completeBadge:''}</h3></div>${reviewButton(section)}<div id="computerSpeechHost"></div>${D.errata.filter(x=>x.section===section.id).map(x=>`<aside class="computer-errata"><strong>原文核对 · ${esc(x.title)}</strong><p>${esc(x.text)}</p><a href="${x.url}" target="_blank" rel="noopener">核对标准依据 ↗</a></aside>`).join('')}<div class="computer-cloze-toolbar"><div><strong>${blanks.length?'本节 '+blanks.length+' 个空':'章节导读'}</strong><span>${blanks.length?'已看 '+shown.size+' 个 · 不太会 '+weak.size+' 个':'这一节没有填空，可直接阅读'}</span></div>${blanks.length?`<div><label class="computer-weak-filter"><input type="checkbox" id="computerOnlyWeak" ${onlyWeak?'checked':''}>本节只看不会</label><button type="button" class="btn neutral" id="computerShowAll" ${blanks.length?'':'disabled'}>显示本节答案</button><button type="button" class="mini-link" id="computerHideAll" ${blanks.length?'':'disabled'}>全部遮住</button></div>`:''}</div>${onlyWeak?'<p class="computer-filter-note">保留不会的空所在段落，方便结合上下文复习。标记不计错题次数，也不改变已读和听完记录。</p>':''}${section.dec14CaseHtml&&!wholeChapter&&!onlyWeak?section.dec14CaseHtml+'<details class="computer-original"><summary>查看旧版练习与已有复习记录</summary>'+visibleParts.filter(part=>!part.bookKnowledge).map(part=>renderPart(c,part,weak,section.id)).join('')+renderSources(c,visibleParts)+'</details>'+visibleParts.filter(part=>part.bookKnowledge).map(part=>renderPart(c,part,weak,section.id)).join(''):paper+renderSources(c,visibleParts)}<label class="input-row"><span>本节笔记 · 自动保存</span><textarea id="computerNote" rows="3" placeholder="记下易混淆处或老师补充的内容"></textarea></label><div class="computer-bottom"><button class="btn neutral" id="computerPrev" ${index<=0?'disabled':''}>← ${onlyWeak?'上个不会小节':'上一节'}</button><button class="btn ${e.read?'neutral':'primary'}" id="computerRead">${e.read?'✓ 本节已读过':'标记本节已读过'}</button><button class="btn neutral" id="computerNext" ${index>=nav.length-1||!nav.length?'disabled':''}>${onlyWeak?'下个不会小节':'下一节'} →</button></div><p class="fine-note">已完整听完 ${e.plays.length} 次 · 已读过只作学习进度，不记为答题正确。</p><p id="computerSave" role="status">记录随整站备份一起保留。</p></article></div>`;
$('computerMode').onclick=()=>{window.ComputerSpeech.cancel();wholeChapter=!wholeChapter;onlyWeak=false;render();};
async function choose(id){if(!id)return;window.ComputerSpeech.cancel();selected=id;const saved=update(id,{});render();window.scrollTo({top:0,behavior:'auto'});return saved;}
document.querySelectorAll('[data-computer-chapter]').forEach(b=>b.onclick=()=>{onlyWeak=false;return choose(D.chapters[Number(b.dataset.computerChapter)].sections[0].id);});document.querySelectorAll('[data-computer-chapter-weak]').forEach(b=>b.onclick=()=>{const ch=D.chapters[Number(b.dataset.computerChapterWeak)],next=ch.sections.find(s=>visibleWeak(s,entry(s.id)).size);if(next){wholeChapter=false,compareOriginal=false;onlyWeak=true;return choose(next.id);}});document.querySelectorAll('[data-computer-section]').forEach(b=>b.onclick=()=>choose(b.dataset.computerSection));$('computerPrev').onclick=()=>choose(nav[index-1]?.id);$('computerNext').onclick=()=>choose(nav[index+1]?.id);$('computerRead').onclick=async()=>{if(await update(section.id,{read:true}))render();};$('computerNote').value=e.note||'';$('computerNote').onchange=()=>update(section.id,{note:$('computerNote').value});window.Gong8ClozeSync.bindNote($('computerNote'),section.id,v=>update(section.id,{note:v}));
bindAnswers($('computerSpecialView'),'computerShowAll','computerHideAll');document.querySelectorAll('[data-computer-weak]').forEach(button=>button.onclick=async()=>{const id=button.dataset.computerWeak,next=C.markWeak(section,entry(section.id),id,!C.weakIds(section,entry(section.id)).has(id));if(await update(section.id,{weakBlanks:next.weakBlanks})){renderInPlace();(document.querySelector('[data-computer-weak="'+id+'"]')||$('computerOnlyWeak')).focus({preventScroll:true});}});if($('computerOnlyWeak'))$('computerOnlyWeak').onchange=ev=>{onlyWeak=ev.target.checked;render();};
if(wholeChapter){renderChapter(c);return;}
/* CSI HOOK SINGLE */ if(!onlyWeak)window.ComputerSpecialInteractive?.mount($('computerSpecialView').querySelector('.computer-paper'),section.id);
bindReviewButtons($('computerSpecialView'));
const correction=D.errata.filter(x=>x.section===section.id).map(x=>'原文核对。'+x.text).join('。');window.ComputerSpeech.attachText(section.id,section.title,C.text(section,shown,{onlyWeak,weakIds:weak})+(correction?'\n'+correction:''),$('computerSpeechHost'),async()=>{await update(section.id,{plays:[...entry(section.id).plays,new Date().toISOString()]});if(selected===section.id&&!$('computerSpecialView').classList.contains('hidden'))renderInPlace();},speechPages(section,{onlyWeak,weakIds:weak},correction));}
document.getElementById('computerSpecialView').addEventListener('change',event=>{
 if(event.target.matches('.computer-change-legend input'))compareOriginal=event.target.checked;
});
document.getElementById('computerSpecialView').addEventListener('click',event=>{


 const grade=event.target.closest('[data-gong8-status]');
 if(grade){
  const sync=window.Gong8ClozeSync;
  if(!sync)return;
  const id=grade.dataset.gong8Status;
  if(!shown.has(grade.dataset.gong8LocalBlank)){
   grade.parentElement.querySelector('[data-computer-blank]')?.click();
   return;
  }
  void sync.set(id,sync.get(id)==='right'?'seen':'right');
  return;
 }
 const weakButton=event.target.closest('[data-computer-weak]');
 const paired=weakButton?.parentElement.querySelector('[data-gong8-status]');
 if(paired)void window.Gong8ClozeSync?.set(paired.dataset.gong8Status,weakButton.getAttribute('aria-pressed')==='true'?'seen':'wrong');
 const button=event.target.closest('[data-computer-compare]');
 if(!button)return;
 const panel=button.closest('.computer-r300-change').querySelector(`[hidden data-computer-panel="${button.dataset.computerCompare}"]`);
 panel.hidden=!panel.hidden;
 button.setAttribute('aria-expanded',String(!panel.hidden));
});
window.Gong8ClozeSync?.listen(paintPairedStatus);
window.addEventListener('focus',()=>{
 const ids=[...$('computerSpecialView').querySelectorAll('[data-gong8-status]')].map(button=>button.dataset.gong8Status);
 void window.Gong8ClozeSync?.load(ids);
});
window.ComputerSpecialUI={init:x=>api=x,render,merge,reconcile};
})();
