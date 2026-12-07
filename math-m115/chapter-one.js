'use strict';
(() => {
  const escape = text => String(text).replace(/[&<>]/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;'}[char]));
  const atom = token => {
    if (/^<m\w+[>\s]/.test(token)) return token;
    const tag = /^\d+(?:\.\d+)?$/.test(token) ? 'mn' : /^[A-Za-zαβπδγεℝ]+$/.test(token) ? 'mi' : 'mo';
    return `<${tag}>${escape(token)}</${tag}>`;
  };
  const seq = expression => Array.isArray(expression) ? expression.map(atom).join('') : expression.split(' ').filter(Boolean).map(atom).join('');
  const group = expression => '<mrow>'+seq(expression)+'</mrow>';
  const math = expression => '<math>'+group(expression)+'</math>';
  const fraction = (top,bottom) => '<mfrac>'+group(top)+group(bottom)+'</mfrac>';
  const power = (base,exponent) => '<msup>'+group(base)+group(exponent)+'</msup>';
  const sub = (base,index) => '<msub>'+group(base)+group(index)+'</msub>';
  const root = (body,index) => index ? '<mroot>'+group(body)+group(index)+'</mroot>' : '<msqrt>'+group(body)+'</msqrt>';
  const limit = approach => '<munder><mo>lim</mo>'+group(approach)+'</munder>';
  const p = html => ({html:`<p class="cloze-paragraph">${html}</p>`});
  const eq = expression => ({html:`<p class="cloze-paragraph math-display">${math(expression)}</p>`});
  const chunk = (left,id,answer,prefix='') => ({left,id,answer,prefix});
  const line = (chunks,right='',suffix='') => ({chunks,right,suffix});
  const gap = (left,id,answer,right,prefix='',suffix='') => line([chunk(left,id,answer,prefix)],right,suffix);
  const block = (n,title,rows) => ({n,title,rows});
  const fn = new Map([
    ['x2',math(['y','=',power('x','2')])],
    ['x3',math(['y','=',power('x','3')])],
    ['ax',math(['y','=',power('a','x')])],
    ['log',math(['y','=',sub('log','a'),'x'])],
    ['sin',math('y = sin x')],
    ['arcsin',math('y = arcsin x')]
  ]);

  function graph(label,caption,domain,evaluate,options={}) {
    const [x0,x1,y0,y1]=options.bounds||[-2,2,-2,2];
    const x = value => 18 + (value-x0)*148/(x1-x0);
    const y = value => 90 - (value-y0)*76/(y1-y0);
    const ox = x(0), oy = y(0);
    const paths = domain.map(([lo,hi])=>Array.from({length:65},(_,i)=>{
      const input=lo+(hi-lo)*i/64;
      return (i?'L':'M')+x(input).toFixed(2)+' '+y(evaluate(input,(lo+hi)/2)).toFixed(2);
    }).join(' ')).join(' ');
    const circle = options.open ? `<circle cx="${x(options.open[0])}" cy="${y(options.open[1])}" r="3" fill="var(--paper,white)" stroke="currentColor" stroke-width="1.4"/>`:'';
    return `<figure class="math-ch1-graph"><svg viewBox="0 0 190 108" width="190" height="108" role="img" aria-label="${escape(label)}"><path d="M18 ${oy}H170m-4-2 4 2-4 2 M${ox} 91V9m-2 4 2-4 2 4" fill="none" stroke="currentColor" opacity=".55"/><path d="${paths}" fill="none" stroke="var(--accent,currentColor)" stroke-width="2"/>${circle}<g fill="currentColor" font-size="10"><text x="174" y="${oy+11}">x</text><text x="${ox+4}" y="12">y</text></g></svg><figcaption>${caption}</figcaption></figure>`;
  }
  const graphs = (...items) => ({html:`<div class="math-ch1-graphs">${items.join('')}</div>`});

  const functions = {
    id:'C01/10',title:'第一节　函数的概念与性质',
    blocks:[
      block(10,'函数、定义域与函数值',[
        p('设给定一个非空实数集。若按确定的规则，对于集合中的每个自变量，都有唯一的实数与之对应，就得到一个函数。常用表示方法有解析法、列表法和图像法。'),
        gap('一个函数的两个要素是','10/term','定义域','和对应法则。只有两者都相同，才是同一个函数。'),
        p('求定义域时，在原式中一起检查各项限制：分母不为零，偶次根式的被开方数非负，对数的真数为正。每项限制都要满足，因此取各可行范围的交集。约分和化简不能补回原式无定义的点。'),
        p('分段函数先判断输入属于哪一段，再代入该段的式子。每段既要满足自身表达式的限制，也要满足分段区间，最后把各段有效范围合并。代入负数或复合式时用括号保留整体。'),
      ]),
      block(12,'函数的奇偶性',[
        gap('判断函数奇偶性，先检查定义域是否','C01-parity-domain','关于原点对称','，再比较对应位置的函数值。'),
        line([
          chunk('，则该函数为','C01-parity-even','偶函数','若 '+math('f ( − x ) = f ( x )')),
          chunk('，图像关于','C01-parity-axis','纵轴'),
        ],'对称。'),
        line([
          chunk('，则该函数为','C01-parity-odd','奇函数','若 '+math('f ( − x ) = − f ( x )')),
          chunk('，图像关于','C01-parity-origin','原点'),
        ],'对称。'),
        graphs(
          graph('偶函数的图像关于纵轴对称',fn.get('x2'),[[-1.38,1.38]],x=>x*x),
          graph('奇函数的图像关于原点对称',fn.get('x3'),[[-1.23,1.23]],x=>x*x*x)
        ),
        p('零函数在对称定义域上既是奇函数又是偶函数。奇函数在零点有定义时，函数值为零。在共同的对称定义域内，同奇偶性的两个函数相乘得偶函数，一奇一偶相乘得奇函数。'),
        p('复合时仍要先检查定义域。定义域对称且内层为偶时，复合式也为偶；内层为奇时，再根据外层的奇偶性判断能否传递。'),
      ]),
      block(14,'单调性、周期性与有界性',[
        p('在同一区间取 '+math([sub('x','1'),'<',sub('x','2')])+'。如果始终有 '+math(['f','(',sub('x','1'),')','<','f','(',sub('x','2'),')'])+'，函数严格递增；若始终反向，则严格递减。单调性针对指定区间，彼此断开的区间应分别判断。'),
        gap('当定义域在正数 T 的平移下保持不变，且对于所有定义域内的自变量都有','C01-period',math('f ( x + T ) = f ( x )'),'时，T 是一个正周期。一个正周期不一定是最小正周期。'),
        p('判断有界性，先明确讨论的范围。在该范围内，如果所有函数值的绝对值都不超过同一个定值，函数就在该范围内有界。单独有上界或有下界，都不足以说明有界。'),
        p('正弦、余弦的值域都是 '+math('[ − 1 , 1 ]')+'，最小正周期都是 '+math('2 π')+'。正切的最小正周期是 '+math('π')+'，但它在每个连续分支上无界。'),
      ]),
      block(16,'复合函数、反函数与反三角函数',[
        p('复合函数按从内到外的顺序计算。求定义域时先让内层表达式有意义，再检查内层的输出是否属于外层定义域。内层分段时，还要检查内层输出落在哪一个外层分段。'),
        p('求反函数时先确定原函数在哪个区间上一一对应，再由函数关系反解，并交换自变量和函数值的记号。原函数的值域是反函数的定义域，原函数的定义域是反函数的值域。两者图像关于直线 '+math('y = x')+' 对称。'),
        gap('反正弦的值域是','C01-arcsin-range',math(['[','−',fraction('π','2'),',',fraction('π','2'),']']),'。','', '反余弦的值域是 '+math('[ 0 , π ]')+'。'),
        p('反正弦、反余弦的定义域均为 '+math('[ − 1 , 1 ]')+'。前者递增，后者递减。反正切在全体实数上递增，值域为 '+math(['(','−',fraction('π','2'),',',fraction('π','2'),')'])+'。反三角函数与原函数复合时，先核对主值区间，再决定能否消去。'),
      ])
    ]
  };
  const elementary = {
    id:'C01/27',title:'基本初等函数与图像',
    blocks:[
      block(27,'幂函数、指数函数与对数函数',[
        p('幂函数的解析式为 '+math(['y','=',power('x','α')])+'。随指数变化，定义域、单调区间和图像都可能改变。先判断指数对实数底数的限制，再画图；不能把一种幂函数的性质套给所有幂函数。'),
        p('指数函数 '+fn.get('ax')+' 和对数函数 '+fn.get('log')+' 的底数满足 '+math('a > 0 , a ≠ 1')+'。指数函数定义域为全体实数、值域为正实数；对数函数的定义域为正实数、值域为全体实数。'),
        gap('当底数大于 1 时，指数、对数函数都','C01-exp-log','严格递增','。底数在 0 与 1 之间时，两者都严格递减。'),
        graphs(
          graph('底数为二的指数函数图像',math(['y','=',power('2','x')]),[[-2,1.42]],x=>2**x,{bounds:[-2,2,-1,2.8]}),
          graph('底数为二的对数函数图像',math(['y','=',sub('log','2'),'x']),[[.26,2.5]],x=>Math.log2(x),{bounds:[-.5,2.6,-2,2]})
        )
      ]),
      block(28,'三角函数与反三角函数图像',[
        p('正弦是奇函数，余弦是偶函数。正切是奇函数，在每个连续分支递增，定义域排除 '+math(['(', 'k','+',fraction('1','2'),')','π'])+'，其中 k 为整数。余切的定义域排除 π 的整数倍，在每个连续分支递减。'),
        p('构造反函数时，取正弦在 '+math(['[','−',fraction('π','2'),',',fraction('π','2'),']'])+' 上的限制作为反正弦的原函数。比较两条曲线时，要同时交换定义域和值域。'),
        graphs(
          graph('正弦在主值区间内的图像',fn.get('sin')+'（限制在主值区间）',[[-Math.PI/2,Math.PI/2]],x=>Math.sin(x),{bounds:[-2,2,-1.65,1.65]}),
          graph('反正弦函数图像',fn.get('arcsin'),[[-1,1]],x=>Math.asin(x),{bounds:[-1.65,1.65,-2,2]})
        ),
        p('常见三角等式可从单位圆或正弦、余弦的定义理解。使用正切时须保证分母所用的余弦不为零。'),
        eq([power('sin','2'),'x','+',power('cos','2'),'x','=','1']),
        p('使用三角公式时注意角所在象限。常用特殊角以弧度表示，同一个角的正弦和余弦可以对照记忆。'),
        {html:`<table class="math-ch1-table"><caption>常用特殊角三角函数值</caption><thead><tr><th scope="col">角（弧度）</th><th scope="col">${math('0')}</th><th scope="col">${math([fraction('π','6')])}</th><th scope="col">${math([fraction('π','4')])}</th><th scope="col">${math([fraction('π','3')])}</th><th scope="col">${math([fraction('π','2')])}</th></tr></thead><tbody><tr><th scope="row">正弦</th><td>0</td><td>${math([fraction('1','2')])}</td><td>${math([fraction([root('2')],'2')])}</td><td>${math([fraction([root('3')],'2')])}</td><td>1</td></tr><tr><th scope="row">余弦</th><td>1</td><td>${math([fraction([root('3')],'2')])}</td><td>${math([fraction([root('2')],'2')])}</td><td>${math([fraction('1','2')])}</td><td>0</td></tr><tr><th scope="row">正切</th><td>0</td><td>${math([fraction([root('3')],'3')])}</td><td>1</td><td>${math([root('3')])}</td><td>无定义</td></tr></tbody></table>`}
      ])
    ]
  };
  const limits = {
    id:'C01/19',title:'第二节　极限',
    blocks:[
      block(19,'极限概念、左右极限与性质',[
        p('数列极限描述序号无限增大时各项的趋向。函数极限描述自变量趋近指定点，或沿给定方向趋于无穷时函数值的趋向。趋近某一点时考察的是该点附近的值，函数在该点是否有定义另行判断。'),
        gap('在定义域两侧都可以趋近某点时，双侧极限存在要求左右极限分别','C01-sided-limits','存在且相等','。如果只讨论一侧，按题目给出的方向判断。'),
        p('有限极限具有唯一性、局部有界性和局部保号性。若极限为正，则充分靠近该点时函数值为正；函数在附近取正值并不能反推出极限是正数。无界也不能直接推出变量趋于无穷。'),
      ]),
      block(20,'极限的运算',[
        p('若两项分别趋于有限值，则和、差、积的极限可以分别运算。商法则还要求分母的极限不为零。不能将尚未证明存在的极限直接拆成分项极限。'),
        gap('能直接代入时先代入。对于分子、分母同时趋零的情形，可考虑因式分解、约分或','C01-rationalize','有理化','。无穷远处的有理函数可比较分子分母的最高次项。'),
        p('对根式差有理化时，乘以对应的共轭式，把分子转化成两项的平方差。进行这类变形时仍需保留原式在去心邻域的定义条件。'),
      ]),
      block(21,'无穷小、无穷大与阶数比较',[
        gap('当自变量按给定方式变化时，极限为','C01-infinitesimal','零','的变量称为无穷小。绝对值趋于无穷的变量称为无穷大。'),
        p('有限个无穷小的和仍为无穷小。有界量乘无穷小仍为无穷小。非零无穷小的倒数是无穷大；若无穷小反复变号，其倒数不一定趋于某个固定符号的无穷。'),
        p('比较同一趋近过程中两个无穷小时，在去心邻域有定义的前提下考察它们的商。商趋于零时，分子是比分母高阶的无穷小；商趋于有限非零常数时，两者同阶；商趋于 1 时，两者等价。商的绝对值趋于无穷时，分子是低阶无穷小。'),
      ]),
      block(23,'常用等价无穷小',[
        p('下面各组关系都在 '+math('x → 0')+' 时成立。三角函数的自变量以弧度计。'),
        p('<strong>一阶 · 三角与反三角</strong>'),
        gap('','C01-equiv-sinx',math('x'),'，',math('sin x ∼')+' ',math('tan x ∼ x')+'。'),
        eq('arcsin x ∼ x , arctan x ∼ x'),
        p('<strong>一阶 · 指数、对数与根式</strong>'),
        gap('','C01-equiv-expx',math('x'),'，',math([power('e','x'),'−','1','∼'])+' ',math('ln ( 1 + x ) ∼ x')+'。'),
        eq([root('1 + x','n'),'−','1','∼',fraction('x','n')]),
        p('<strong>二阶、三阶 · 差值与主项抵消</strong>'),
        eq(['1','−','cos','x','∼',fraction([power('x','2')],'2')]),
        eq(['x','−','sin','x','∼',fraction([power('x','3')],'6'),',','tan','x','−','x','∼',fraction([power('x','3')],'3')]),
        eq(['tan','x','−','sin','x','∼',fraction([power('x','3')],'2')]),
        p('根式公式中 n 为正整数。含复合式时，先确认内层量确实趋于零。等价关系可以替换乘积和商中的因子；加减尤其是主项相消时，必须重新确定最低的非零阶，不能只替换同阶的第一项。'),
      ]),
      block(24,'两个重要极限',[
        p('<strong>第一个 · 正弦与自变量的比值</strong>'),
        eq([limit('x → 0'),fraction('sin x','x'),'=','1']),
        p('<strong>第二个 · 底数趋于 1 的幂</strong>'),
        eq([limit('x → + ∞'),power(['(','1','+',fraction('1','x'),')'],'x'),'=','e']),
        p('第二个极限的等价形式'),
        eq([limit('u → 0'),power('( 1 + u )',[fraction('1','u')]),'=','e']),
        p('第一个重要极限要将分母凑成与正弦内部相同的趋零量。第二个重要极限先看底数是否趋于 1 且最终为正，再把指数与底数增量配成标准形式。'),
      ]),
      block(25,'极限存在准则与方法选择',[
        p('夹逼准则：若在相应的趋近范围内始终有 '+math('g ≤ f ≤ h')+'，且上下界趋于同一个有限值，则中间量也趋于该值。振荡因子有界时，通常先估计其绝对值。'),
        gap('单调有界准则：单调递增且有上界的数列','C01-monotone-seq','收敛','；单调递减且有下界的数列也收敛。递推数列先证明极限存在，再在连续性允许的情况下对递推式取极限。'),
        p('选方法时先看趋近方向和式子结构。分界点分别求左右极限；多项式消零优先分解；根式相减优先检查有理化；无穷远有理式比较最高阶；振荡乘趋零量时考虑夹逼。高阶相消需要保留对应阶的项。'),
      ])
    ]
  };
  const continuity = {
    id:'C01/30',title:'第三节　连续与间断',
    blocks:[
      block(30,'连续的判定',[
        p('在可以双侧趋近的点判断连续时，先检查函数在该点有定义，再求左右极限，最后比较极限与该点的函数值。闭区间端点在区间内部的一侧判断连续。'),
        gap('函数在该点连续，要求相应的极限','C01-continuous','等于该点的函数值','。左右极限相等只说明双侧极限存在，还要检查函数值。'),
        p('连续函数的和、差、积仍然连续；分母非零时，商也连续。复合函数要检查内层在该点连续、外层在相应的函数值处连续。初等函数在有定义且连续的范围内，可直接代入求极限。'),
        p('判定含参分段函数的连续性时，把分界点的左极限、右极限及函数值分别写出，再按三者相等列条件。若题目只要求极限存在，则比较两侧极限即可。'),
      ]),
      block(31,'间断点的分类',[
        gap('左右极限都存在且有限、彼此相等，但函数值不存在或与该极限不同，是','C01-removable','可去间断点','。可通过在该点补上极限值恢复连续。'),
        gap('两侧极限都存在且有限，但左右极限不相等，是','C01-jump','跳跃间断点','。这两类都是第一类间断点。'),
        p('至少一个单侧极限不存在或趋于无穷大时，属于第二类间断点。常见情形有无穷间断和振荡间断。判断分段或复合式时，要先确定完整表达式，再求各侧极限。'),
        graphs(
          graph('可去间断点，原点有一个空心圆','可去间断',[[-1.7,-.055],[.055,1.7]],x=>x,{open:[0,0]}),
          graph('跳跃间断点，左右函数值趋于不同高度','跳跃间断',[[-1.8,-.065],[.065,1.8]],(x,side)=>Math.sign(side)*.7),
          graph('无穷间断点，至少一侧趋于无穷','无穷间断',[[-1.8,-.33],[.33,1.8]],x=>1/x,{bounds:[-2,2,-3.1,3.1]}),
          graph('振荡间断点，零点附近不断振荡','振荡间断',[[-1.8,-.055],[.055,1.8]],x=>Math.sin(1/x),{bounds:[-2,2,-1.2,1.2]})
        ),
        p('图中的空心点表示该处未取到。图像可帮助定位间断，严格分类仍依据单侧极限和函数值。'),
      ]),
      block(33,'闭区间上连续函数的性质',[
        p('在闭区间上连续的函数有界，并且一定能取到最大值和最小值。仅说函数有界不能推出它取到最值。开区间上的连续性也不能代替这些定理要求的闭区间条件。'),
        p('介值定理：函数在闭区间上连续时，介于两个端点函数值之间的值，必能在区间内取到。'),
        gap('若函数在闭区间上连续且两端函数值','C01-zero-theorem','异号','，则区间内部至少有一个零点。'),
        p('证明方程有根时，先移项构造连续函数，再验证区间端点函数值异号，由零点存在定理得到至少一个根。若还要证明唯一，可另证函数严格单调。'),
      ])
    ]
  };
  window.M115ChapterOne = [functions,elementary,limits,continuity];
})();

