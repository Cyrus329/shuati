'use strict';
(() => {
  const C = window.ComputerClozeCore;
  const h = C.html;
  const groups = {
    C01:[[9,'函数及其性质'],[11,'基本函数图像'],[19,'极限、无穷小与求极限'],[25,'连续性、间断点与闭区间定理']],
    C02:[[8,'导数、求导法与微分'],[10,'洛必达法则与未定式'],[16,'函数性态与图像'],[21,'中值定理与证明方法']],
    C03:[[7,'原函数与不定积分'],[15,'定积分与广义积分'],[21,'积分的几何应用']],
    C04:[[5,'二元函数、偏导数与全微分'],[7,'多元函数极值'],[14,'二重积分及其计算']],
    C05:[[6,'一阶微分方程'],[12,'二阶常系数齐次微分方程']],
    C06:[[6,'数项级数与基本性质'],[12,'正项级数审敛'],[19,'幂级数及其收敛域']],
    C07:[[8,'行列式'],[18,'矩阵、逆矩阵与秩'],[26,'线性方程组']],
    C08:[[7,'空间坐标与向量'],[10,'平面方程与位置关系'],[14,'空间直线与综合判断']],
    C09:[[5,'随机事件与概率定义'],[12,'概率计算与独立性'],[16,'随机变量与分布'],[19,'数学期望与方差']]
  };
  const pages = {...window.M115Pages,...window.M115ChapterPages};
  const terms = /收敛半径|点法式|增广矩阵|基础解系|代数余子式|充分必要条件|必要条件|等价无穷小|无穷小量|绝对收敛|条件收敛|初等行变换|可分离变量|分部积分|第一类间断点|第二类间断点|可去间断点|跳跃间断点|无穷间断点|振荡间断点|左右极限相等|极限存在|内层定义域|有定义的自变量|定义域|复合函数|值域|单调递增|单调递减|严格单调|单调性|偶函数|奇函数|对称区间|关于原点|关于原点对称|关于\s*y\s*轴|反函数|连续性|最小正周期|有界性|上界|下界|闭区间|开区间|导数存在|导数为零|极值点|驻点|去心邻域|原函数|可导|可微|连续|收敛|发散|独立|互斥|方差|数学期望|概率/;
  const references = ['formulas','evidence'];
  const pilotPlans = window.SpecialtyClozePlans?.math || [];
  let pilotFlags={};
  try{pilotFlags=JSON.parse(localStorage.getItem('personalStudy.specialtyClozePilot.math.v1')||'{}')||{};}catch{}
  const modules = [['C','按章学考点'],['S','十五专项'],['weak','集中复习错题'],['formulas','公式速查'],['evidence','疑问与勘误']];
  const moduleOf = id => id.startsWith('C')?'C':id.startsWith('S')?'S':id;
  const parity = odd => '<math aria-label="'+(odd?'f 负 x 等于负 f x':'f 负 x 等于 f x')+'"><mrow><mi>f</mi><mo>(</mo><mo>−</mo><mi>x</mi><mo>)</mo><mo>=</mo>'+(odd?'<mo>−</mo>':'')+'<mi>f</mi><mo>(</mo><mi>x</mi><mo>)</mo></mrow></math>';
  const redFormulaScans = new Set(["chapter-figures/10-7.webp", "chapter-figures/101-10.webp", "chapter-figures/101-4.webp", "chapter-figures/101-9.webp", "chapter-figures/102-3.webp", "chapter-figures/102-5.webp", "chapter-figures/102-6.webp", "chapter-figures/102-8.webp", "chapter-figures/102-9.webp", "chapter-figures/103-11.webp", "chapter-figures/103-3.webp", "chapter-figures/103-4.webp", "chapter-figures/103-5.webp", "chapter-figures/103-7.webp", "chapter-figures/103-8.webp", "chapter-figures/103-9.webp", "chapter-figures/104-3.webp", "chapter-figures/104-5.webp", "chapter-figures/104-6.webp", "chapter-figures/104-7.webp", "chapter-figures/104-8.webp", "chapter-figures/104-9.webp", "chapter-figures/105-3.webp", "chapter-figures/105-4.webp", "chapter-figures/105-5.webp", "chapter-figures/105-6.webp", "chapter-figures/105-7.webp", "chapter-figures/105-8.webp", "chapter-figures/106-3.webp", "chapter-figures/106-5.webp", "chapter-figures/106-7.webp", "chapter-figures/109-3.webp", "chapter-figures/109-7.webp", "chapter-figures/11-5.webp", "chapter-figures/110-3.webp", "chapter-figures/110-4.webp", "chapter-figures/110-5.webp", "chapter-figures/110-6.webp", "chapter-figures/110-7.webp", "chapter-figures/110-8.webp", "chapter-figures/111-3.webp", "chapter-figures/111-4.webp", "chapter-figures/111-5.webp", "chapter-figures/111-6.webp", "chapter-figures/111-7.webp", "chapter-figures/112-3.webp", "chapter-figures/112-4.webp", "chapter-figures/112-5.webp", "chapter-figures/112-6.webp", "chapter-figures/112-7.webp", "chapter-figures/112-8.webp", "chapter-figures/113-11.webp", "chapter-figures/113-3.webp", "chapter-figures/113-4.webp", "chapter-figures/113-5.webp", "chapter-figures/113-6.webp", "chapter-figures/113-7.webp", "chapter-figures/115-3.webp", "chapter-figures/115-5.webp", "chapter-figures/116-3.webp", "chapter-figures/116-7.webp", "chapter-figures/117-3.webp", "chapter-figures/117-8.webp", "chapter-figures/118-3.webp", "chapter-figures/118-4.webp", "chapter-figures/118-6.webp", "chapter-figures/119-3.webp", "chapter-figures/119-5.webp", "chapter-figures/12-4.webp", "chapter-figures/12-5.webp", "chapter-figures/121-3.webp", "chapter-figures/122-3.webp", "chapter-figures/123-3.webp", "chapter-figures/124-3.webp", "chapter-figures/125-3.webp", "chapter-figures/126-3.webp", "chapter-figures/127-3.webp", "chapter-figures/129-3.webp", "chapter-figures/129-5.webp", "chapter-figures/13-5.webp", "chapter-figures/13-6.webp", "chapter-figures/130-3.webp", "chapter-figures/130-5.webp", "chapter-figures/131-3.webp", "chapter-figures/131-5.webp", "chapter-figures/132-3.webp", "chapter-figures/132-5.webp", "chapter-figures/133-3.webp", "chapter-figures/133-5.webp", "chapter-figures/133-7.webp", "chapter-figures/134-3.webp", "chapter-figures/134-5.webp", "chapter-figures/135-3.webp", "chapter-figures/135-5.webp", "chapter-figures/135-7.webp", "chapter-figures/137-3.webp", "chapter-figures/137-5.webp", "chapter-figures/138-3.webp", "chapter-figures/138-5.webp", "chapter-figures/139-3.webp", "chapter-figures/139-5.webp", "chapter-figures/14-4.webp", "chapter-figures/14-5.webp", "chapter-figures/140-3.webp", "chapter-figures/140-5.webp", "chapter-figures/141-3.webp", "chapter-figures/141-5.webp", "chapter-figures/141-7.webp", "chapter-figures/142-3.webp", "chapter-figures/142-5.webp", "chapter-figures/143-3.webp", "chapter-figures/143-5.webp", "chapter-figures/143-6.webp", "chapter-figures/144-3.webp", "chapter-figures/144-5.webp", "chapter-figures/146-3.webp", "chapter-figures/146-5.webp", "chapter-figures/147-3.webp", "chapter-figures/147-5.webp", "chapter-figures/148-3.webp", "chapter-figures/148-5.webp", "chapter-figures/148-7.webp", "chapter-figures/149-3.webp", "chapter-figures/149-5.webp", "chapter-figures/149-7.webp", "chapter-figures/15-4.webp", "chapter-figures/150-3.webp", "chapter-figures/150-5.webp", "chapter-figures/150-7.webp", "chapter-figures/151-3.webp", "chapter-figures/151-5.webp", "chapter-figures/151-7.webp", "chapter-figures/152-3.webp", "chapter-figures/152-5.webp", "chapter-figures/153-3.webp", "chapter-figures/153-5.webp", "chapter-figures/154-3.webp", "chapter-figures/154-5.webp", "chapter-figures/154-7.webp", "chapter-figures/155-3.webp", "chapter-figures/155-5.webp", "chapter-figures/155-7.webp", "chapter-figures/16-5.webp", "chapter-figures/166-10.webp", "chapter-figures/166-5.webp", "chapter-figures/167-5.webp", "chapter-figures/167-7.webp", "chapter-figures/167-9.webp", "chapter-figures/168-5.webp", "chapter-figures/168-7.webp", "chapter-figures/169-11.webp", "chapter-figures/169-3.webp", "chapter-figures/169-5.webp", "chapter-figures/169-7.webp", "chapter-figures/17-5.webp", "chapter-figures/17-6.webp", "chapter-figures/170-5.webp", "chapter-figures/170-7.webp", "chapter-figures/170-9.webp", "chapter-figures/171-11.webp", "chapter-figures/171-5.webp", "chapter-figures/171-7.webp", "chapter-figures/171-9.webp", "chapter-figures/172-5.webp", "chapter-figures/172-7.webp", "chapter-figures/174-10.webp", "chapter-figures/174-13.webp", "chapter-figures/174-4.webp", "chapter-figures/174-7.webp", "chapter-figures/175-10.webp", "chapter-figures/175-13.webp", "chapter-figures/175-4.webp", "chapter-figures/175-7.webp", "chapter-figures/176-12.webp", "chapter-figures/176-3.webp", "chapter-figures/176-6.webp", "chapter-figures/176-9.webp", "chapter-figures/177-12.webp", "chapter-figures/177-3.webp", "chapter-figures/177-6.webp", "chapter-figures/177-9.webp", "chapter-figures/178-12.webp", "chapter-figures/178-15.webp", "chapter-figures/178-3.webp", "chapter-figures/178-6.webp", "chapter-figures/178-9.webp", "chapter-figures/179-10.webp", "chapter-figures/179-13.webp", "chapter-figures/179-16.webp", "chapter-figures/179-3.webp", "chapter-figures/179-7.webp", "chapter-figures/18-7.webp", "chapter-figures/18-8.webp", "chapter-figures/180-10.webp", "chapter-figures/180-7.webp", "chapter-figures/185-13.webp", "chapter-figures/186-15.webp", "chapter-figures/189-10.webp", "chapter-figures/189-4.webp", "chapter-figures/189-5.webp", "chapter-figures/19-4.webp", "chapter-figures/190-4.webp", "chapter-figures/190-6.webp", "chapter-figures/191-4.webp", "chapter-figures/191-5.webp", "chapter-figures/191-8.webp", "chapter-figures/192-2.webp", "chapter-figures/192-5.webp", "chapter-figures/193-2.webp", "chapter-figures/193-3.webp", "chapter-figures/193-7.webp", "chapter-figures/193-8.webp", "chapter-figures/194-4.webp", "chapter-figures/194-6.webp", "chapter-figures/196-11.webp", "chapter-figures/197-10.webp", "chapter-figures/197-3.webp", "chapter-figures/198-12.webp", "chapter-figures/198-16.webp", "chapter-figures/198-18.webp", "chapter-figures/198-3.webp", "chapter-figures/198-7.webp", "chapter-figures/199-10.webp", "chapter-figures/199-3.webp", "chapter-figures/199-8.webp", "chapter-figures/20-4.webp", "chapter-figures/20-5.webp", "chapter-figures/200-12.webp", "chapter-figures/200-15.webp", "chapter-figures/200-3.webp", "chapter-figures/200-5.webp", "chapter-figures/201-11.webp", "chapter-figures/201-12.webp", "chapter-figures/201-14.webp", "chapter-figures/201-16.webp", "chapter-figures/201-3.webp", "chapter-figures/201-7.webp", "chapter-figures/201-9.webp", "chapter-figures/202-12.webp", "chapter-figures/202-14.webp", "chapter-figures/202-3.webp", "chapter-figures/202-5.webp", "chapter-figures/202-8.webp", "chapter-figures/21-4.webp", "chapter-figures/21-6.webp", "chapter-figures/22-4.webp", "chapter-figures/22-5.webp", "chapter-figures/22-6.webp", "chapter-figures/23-4.webp", "chapter-figures/23-5.webp", "chapter-figures/23-6.webp", "chapter-figures/23-7.webp", "chapter-figures/23-8.webp", "chapter-figures/24-4.webp", "chapter-figures/24-6.webp", "chapter-figures/24-7.webp", "chapter-figures/25-4.webp", "chapter-figures/26-11.webp", "chapter-figures/27-2.webp", "chapter-figures/28-2.webp", "chapter-figures/30-4.webp", "chapter-figures/30-6.webp", "chapter-figures/31-13.webp", "chapter-figures/32-5.webp", "chapter-figures/32-9.webp", "chapter-figures/33-4.webp", "chapter-figures/33-7.webp", "chapter-figures/34-5.webp", "chapter-figures/34-8.webp", "chapter-figures/35-2.webp", "chapter-figures/37-4.webp", "chapter-figures/37-6.webp", "chapter-figures/37-9.webp", "chapter-figures/39-3.webp", "chapter-figures/40-4.webp", "chapter-figures/40-6.webp", "chapter-figures/41-4.webp", "chapter-figures/41-7.webp", "chapter-figures/42-4.webp", "chapter-figures/42-6.webp", "chapter-figures/42-9.webp", "chapter-figures/43-4.webp", "chapter-figures/44-4.webp", "chapter-figures/44-6.webp", "chapter-figures/46-4.webp", "chapter-figures/47-3.webp", "chapter-figures/47-5.webp", "chapter-figures/55-5.webp", "chapter-figures/56-10.webp", "chapter-figures/56-5.webp", "chapter-figures/57-5.webp", "chapter-figures/58-5.webp", "chapter-figures/58-7.webp", "chapter-figures/61-12.webp", "chapter-figures/61-5.webp", "chapter-figures/61-9.webp", "chapter-figures/62-3.webp", "chapter-figures/62-6.webp", "chapter-figures/62-8.webp", "chapter-figures/63-2.webp", "chapter-figures/63-4.webp", "chapter-figures/64-12.webp", "chapter-figures/64-4.webp", "chapter-figures/64-8.webp", "chapter-figures/65-4.webp", "chapter-figures/65-6.webp", "chapter-figures/66-14.webp", "chapter-figures/66-4.webp", "chapter-figures/67-9.webp", "chapter-figures/69-11.webp", "chapter-figures/69-3.webp", "chapter-figures/69-7.webp", "chapter-figures/69-9.webp", "chapter-figures/70-3.webp", "chapter-figures/70-5.webp", "chapter-figures/70-7.webp", "chapter-figures/71-5.webp", "chapter-figures/71-7.webp", "chapter-figures/72-3.webp", "chapter-figures/72-6.webp", "chapter-figures/73-3.webp", "chapter-figures/74-3.webp", "chapter-figures/74-7.webp", "chapter-figures/75-10.webp", "chapter-figures/75-4.webp", "chapter-figures/75-6.webp", "chapter-figures/75-8.webp", "chapter-figures/76-3.webp", "chapter-figures/76-5.webp", "chapter-figures/76-7.webp", "chapter-figures/78-10.webp", "chapter-figures/78-3.webp", "chapter-figures/79-3.webp", "chapter-figures/79-5.webp", "chapter-figures/79-7.webp", "chapter-figures/79-8.webp", "chapter-figures/80-3.webp", "chapter-figures/80-5.webp", "chapter-figures/80-6.webp", "chapter-figures/81-3.webp", "chapter-figures/81-7.webp", "chapter-figures/82-3.webp", "chapter-figures/82-5.webp", "chapter-figures/82-6.webp", "chapter-figures/83-4.webp", "chapter-figures/83-6.webp", "chapter-figures/85-3.webp", "chapter-figures/85-6.webp", "chapter-figures/86-3.webp", "chapter-figures/86-5.webp", "chapter-figures/86-7.webp", "chapter-figures/87-3.webp", "chapter-figures/87-4.webp", "chapter-figures/87-6.webp", "chapter-figures/87-7.webp", "chapter-figures/88-3.webp", "chapter-figures/88-4.webp", "chapter-figures/88-6.webp", "chapter-figures/88-7.webp", "chapter-figures/89-3.webp", "chapter-figures/89-4.webp", "chapter-figures/89-7.webp", "chapter-figures/89-8.webp", "chapter-figures/90-3.webp", "chapter-figures/90-5.webp", "chapter-figures/90-8.webp", "chapter-figures/91-10.webp", "chapter-figures/91-3.webp", "chapter-figures/91-4.webp", "chapter-figures/91-6.webp", "chapter-figures/91-7.webp", "chapter-figures/93-10.webp", "chapter-figures/93-15.webp", "chapter-figures/93-16.webp", "chapter-figures/93-3.webp", "chapter-figures/93-5.webp", "chapter-figures/93-8.webp", "chapter-figures/94-3.webp", "chapter-figures/95-3.webp", "chapter-figures/95-5.webp", "chapter-figures/96-4.webp", "chapter-figures/96-9.webp", "chapter-figures/97-7.webp", "chapter-figures/97-9.webp", "chapter-figures/98-2.webp", "chapter-figures/98-4.webp", "chapter-figures/98-6.webp", "chapter-figures/99-3.webp", "chapter-figures/99-7.webp", "figures/240-1.webp", "figures/240-2.webp", "figures/240-3.webp", "figures/240-4.webp", "figures/240-5.webp", "figures/240-6.webp", "figures/240-7.webp", "figures/241-1.webp", "figures/241-2.webp", "figures/241-3.webp", "figures/241-4.webp", "figures/241-5.webp", "figures/242-1.webp", "figures/242-2.webp", "figures/242-3.webp", "figures/242-4.webp", "figures/242-5.webp", "figures/242-6.webp", "figures/242-7.webp", "figures/243-1.webp", "figures/243-2.webp", "figures/243-3.webp", "figures/243-4.webp", "figures/243-5.webp", "figures/243-6.webp", "figures/243-7.webp", "figures/244-1.webp", "figures/244-2.webp", "figures/244-3.webp", "figures/244-4.webp", "figures/244-5.webp", "figures/244-6.webp", "figures/244-7.webp", "figures/245-1.webp", "figures/245-2.webp", "figures/245-3.webp", "figures/245-4.webp", "figures/245-5.webp", "figures/245-6.webp", "figures/245-7.webp", "figures/246-1.webp", "figures/246-2.webp", "figures/246-3.webp", "figures/247-1.webp", "figures/247-2.webp", "figures/247-3.webp", "figures/247-4.webp", "figures/247-5.webp", "figures/247-6.webp", "figures/247-7.webp", "figures/248-1.webp", "figures/248-2.webp", "figures/248-3.webp", "figures/249-1.webp", "figures/249-2.webp", "figures/249-3.webp", "figures/249-4.webp", "figures/249-5.webp", "figures/249-6.webp", "figures/249-7.webp", "figures/250-1.webp", "figures/250-2.webp", "figures/251-1.webp", "figures/251-2.webp", "figures/251-3.webp", "figures/251-4.webp", "figures/251-5.webp", "figures/251-6.webp", "figures/251-7.webp", "figures/252-1.webp", "figures/252-2.webp", "figures/252-3.webp", "figures/252-4.webp", "figures/252-5.webp", "figures/253-1.webp", "figures/253-2.webp", "figures/253-3.webp", "figures/253-4.webp", "figures/253-5.webp", "figures/253-6.webp", "figures/253-7.webp", "figures/254-1.webp", "figures/254-2.webp", "figures/254-3.webp", "figures/254-4.webp", "figures/254-5.webp", "figures/254-6.webp", "figures/254-7.webp", "figures/255-1.webp", "figures/255-2.webp", "figures/255-3.webp", "figures/255-4.webp", "figures/255-5.webp", "figures/255-6.webp", "figures/255-7.webp", "figures/255-8.webp", "figures/256-1.webp", "figures/256-2.webp", "figures/256-3.webp", "figures/256-4.webp", "figures/256-5.webp", "figures/257-1.webp", "figures/257-2.webp", "figures/257-3.webp", "figures/257-4.webp", "figures/257-5.webp", "figures/257-6.webp", "figures/257-7.webp", "figures/258-1.webp", "figures/258-2.webp", "figures/258-3.webp", "figures/258-4.webp", "figures/258-5.webp", "figures/258-6.webp", "figures/258-7.webp", "figures/514-1.webp", "figures/514-2.webp", "figures/514-3.webp", "figures/514-4.webp", "figures/515-1.webp", "figures/515-2.webp", "figures/515-3.webp", "figures/515-4.webp", "figures/516-1.webp", "figures/516-2.webp", "figures/516-3.webp", "figures/517-1.webp", "figures/517-2.webp", "figures/517-3.webp", "figures/517-4.webp", "figures/517-5.webp", "figures/518-1.webp", "figures/518-2.webp", "figures/518-3.webp", "figures/518-4.webp", "figures/518-5.webp", "figures/519-1.webp", "figures/519-2.webp", "figures/519-3.webp", "figures/520-1.webp", "figures/520-2.webp", "figures/520-3.webp", "figures/521-1.webp", "figures/521-2.webp", "figures/521-3.webp", "figures/521-4.webp", "figures/522-1.webp", "figures/522-2.webp", "figures/522-3.webp", "figures/522-4.webp", "figures/523-1.webp", "figures/523-2.webp", "figures/523-3.webp", "figures/524-1.webp", "figures/524-2.webp", "figures/524-3.webp", "figures/524-4.webp", "figures/525-1.webp", "figures/525-2.webp", "figures/525-3.webp", "figures/525-4.webp", "figures/526-1.webp", "figures/526-2.webp", "figures/526-3.webp", "figures/526-4.webp", "figures/526-5.webp", "figures/527-1.webp", "figures/527-2.webp", "figures/527-3.webp", "figures/528-1.webp", "figures/528-2.webp", "figures/528-3.webp", "figures/528-4.webp", "figures/529-1.webp", "figures/529-2.webp", "figures/529-3.webp", "figures/529-4.webp", "figures/530-1.webp", "figures/530-2.webp", "figures/530-3.webp", "figures/530-4.webp", "figures/531-1.webp", "figures/531-2.webp", "figures/531-3.webp", "figures/531-4.webp", "figures/531-5.webp", "figures/532-1.webp", "figures/532-2.webp", "figures/533-1.webp", "figures/533-2.webp", "figures/533-3.webp", "figures/533-4.webp", "figures/534-1.webp", "figures/534-2.webp", "figures/534-3.webp", "figures/534-4.webp", "figures/535-1.webp", "figures/535-2.webp", "figures/535-3.webp", "figures/536-1.webp", "figures/536-2.webp", "figures/536-3.webp", "figures/536-4.webp", "figures/537-1.webp", "figures/537-2.webp", "figures/537-3.webp", "figures/538-1.webp", "figures/538-2.webp", "figures/538-3.webp", "figures/538-4.webp", "figures/539-1.webp", "figures/539-2.webp", "figures/539-3.webp", "figures/539-4.webp", "figures/540-1.webp", "figures/540-2.webp", "figures/540-3.webp", "figures/541-1.webp", "figures/541-2.webp", "figures/541-3.webp", "figures/541-4.webp", "figures/542-1.webp", "figures/542-2.webp", "figures/542-3.webp", "figures/542-4.webp", "figures/543-1.webp", "figures/543-2.webp", "figures/543-3.webp", "figures/543-4.webp", "figures/543-5.webp", "figures/543-6.webp", "figures/544-1.webp", "figures/544-2.webp", "figures/544-3.webp", "figures/544-4.webp", "figures/545-1.webp", "figures/545-2.webp", "figures/545-3.webp", "figures/545-4.webp", "figures/546-1.webp", "figures/546-2.webp", "figures/546-3.webp", "figures/546-4.webp", "figures/546-5.webp", "figures/547-1.webp", "figures/547-2.webp", "figures/547-3.webp", "figures/547-4.webp", "figures/547-5.webp", "figures/548-1.webp", "figures/548-2.webp"]);
  const nativeFormula = new Map([
    ["85-3.webp",{label:"",html:'<math aria-label="z 等于 f(x, y)，D 是二维实数空间的子集"><mrow><mi>z</mi><mo>=</mo><mi>f</mi><mo>(</mo><mi>x</mi><mo>,</mo><mi>y</mi><mo>)</mo><mo>,</mo><mspace width=".65em"/><mi>D</mi><mo>⊆</mo><msup><mi>ℝ</mi><mn>2</mn></msup></mrow></math>'}],
    ['12-4.webp',{label:'奇函数',html:parity(true)}],
    ['12-5.webp',{label:'偶函数',html:parity(false)}]
  ]);
  // Quick contrasts sit alongside the full explanations; conditions stay in their own column.
  const chapterChecks={
    C02:['求导与微分的常用关系',[
      ['幂函数求导','<math><mrow><mo>(</mo><msup><mi>x</mi><mi>n</mi></msup><mo>)</mo><mo>′</mo><mo>=</mo><mi>n</mi><msup><mi>x</mi><mrow><mi>n</mi><mo>−</mo><mn>1</mn></mrow></msup></mrow></math>','在原函数可导的区间使用。'],
      ['链式法则','<math><mrow><mi>y</mi><mo>′</mo><mo>=</mo><mi>f</mi><mo>′</mo><mo>(</mo><mi>g</mi><mo>(</mo><mi>x</mi><mo>)</mo><mo>)</mo><mi>g</mi><mo>′</mo><mo>(</mo><mi>x</mi><mo>)</mo></mrow></math>','先求外层导数，再乘内层导数。']
    ]],
    C03:['积分方法怎么选',[
      ['凑微分','识别内层函数和它的导数','定积分用新变量积分时同步换限。'],
      ['分部积分','把较容易求导的因子选作被微分的部分','定积分先算边界项，再算剩余积分。'],
      ['计算平面面积','按横切或竖切确定两条边界','上下或左右关系改变时分段。']
    ]],
    C04:['偏导数、全微分和二重积分',[
      ['一阶偏导','对一个变量求导，另一变量暂视为常数','偏导数存在本身不能保证可微。'],
      ['全微分','一阶项由两个偏导数与对应增量组成','一阶偏导在该点邻域存在并在该点连续是充分条件。'],
      ['极坐标下的二重积分','先确定角度与半径的范围','面积微元含半径因子。']
    ]],
    C05:['一阶方程识别',[
      ['可分离变量','分别整理成只含自变量和只含因变量的两侧','除以因变量的函数前先检查常数解。'],
      ['一阶线性','写成导数项、一次项和已知函数的标准形','先确认导数系数非零，再确定积分因子。']
    ]],
    C06:['审敛时容易混淆的结论',[
      ['通项不趋零','级数发散','通项趋零只满足必要条件。'],
      ['比值或根值极限小于 1','相应级数收敛','等于 1 时需换其他方法。'],
      ['幂级数端点','把端点分别代回原级数','求出收敛半径后，再确认端点是否纳入。']
    ]],
    C07:['矩阵和线性方程组',[
      ['行列式','只有方阵有行列式','交换两行时行列式变号。'],
      ['可逆矩阵','方阵的行列式非零当且仅当它可逆','求逆可将单位矩阵并列做初等行变换。'],
      ['非齐次方程组','比较系数矩阵的秩与增广矩阵的秩','相等才有解。是否唯一还要与未知量个数比较。']
    ]],
    C08:['向量运算分清用途',[
      ['数量积','结果是数，常用于求夹角或判断垂直','判断夹角时两个向量都须非零。'],
      ['向量积','结果是向量，常用于求法向量或面积','平行四边形面积等于向量积的模。'],
      ['线面关系','比较直线的方向向量与平面的法向量','方向关系相同的情形还需代点检查是否包含。']
    ]],
    C09:['概率与分布常用辨析',[
      ['互斥','两个事件不能同时发生','互斥与独立是不同概念。'],
      ['独立','同时发生的概率等于各自发生概率的乘积','多事件两两独立不能代替相互独立。'],
      ['期望与方差','分别描述平均水平和围绕均值的离散程度','加常数会改变期望，方差保持原值。']
    ]]
  };
  function chapterTable(id){
    const entry=chapterChecks[id];
    if(!entry)return '';
    const [caption,rows]=entry;
    return `<div class="chapter-compare"><table><caption>${caption}</caption><thead><tr><th scope="col">知识点</th><th scope="col">结论或方法</th><th scope="col">条件与易错点</th></tr></thead><tbody>${rows.map(([name,body,note])=>`<tr><th scope="row">${name}</th><td>${body}</td><td>${note}</td></tr>`).join('')}</tbody></table></div>`;
  }
  const chapterOneLessons=window.M115ChapterOne;
  const chapterOneGaps=new Set(chapterOneLessons.flatMap(l=>l.blocks.flatMap(b=>b.rows.flatMap(r=>r.chunks||[]))).map(r=>r.id));
  function originalSection(item){
    let start=0;
    const original=item.fullPages;
    const ordered=item.id==='C01'?[...original.slice(0,9),...original.slice(17,19),...original.slice(9,17),...original.slice(19)]:original;
    const plan = groups[item.id] || item.fullPages.map((n,i)=>[i+1,'']);
    return {...item,lessons:plan.map(([end,title])=>{
      const source=ordered.slice(start,end);
      start=end;
      const blocks=source.map(n=>parsePage(n,!references.includes(item.id)));
      return {id:item.id+'/'+source[0],title:title||blocks[0].title,blocks};
    })};
  }
  const sections = [...window.M115ChapterSections,...window.M115Sections].map(item=>
    item.id==='C01'?{...item,lessons:chapterOneLessons}:originalSection(item));
  const oldChapterOne=originalSection(window.M115ChapterSections.find(item=>item.id==='C01'));
  oldChapterOne.lessons=oldChapterOne.lessons.map(l=>({...l,id:l.id.replace('C01/','C01-legacy/'),title:'第一章旧版 · '+l.title,blocks:l.blocks.map(b=>({
    ...b,rows:b.rows.filter(r=>!chapterOneGaps.has(r.id)&&!r.chunks?.some(x=>chapterOneGaps.has(x.id)))
  }))}));
  function parsePage(n, interactive) {
    const template = document.createElement('template');
    template.innerHTML = pages[n];
    const title=(template.content.querySelector('h4')?.textContent||'').replace(/^S\d+\s+/,'');
    let textUsed=false, formulaUsed=false;
    const rows=[];
    const pilotIndex=pilotPlans.findIndex(p=>p.page===n);
    const pilotAnswers=pilotPlans[pilotIndex]?.answers||[];
    for(const [index,node] of [...template.content.children].entries()){
      const text=node.textContent.trim();
      if(node.matches('h4')||!text&&!node.matches('figure'))continue;
      if(!node.matches('figure')&&/^(?:其余等价式为推导|考纲(?:对应|\s*G)|返回|验收记录|来源[:：]|题源统计|[ABC]\s*[级档]\s*[/／]|印刷页|PDF物理页|教材\s*\d+页|M\d{3}(?:\s+|\s*[：:]))/u.test(text))continue;
      if(interactive&&node.matches('p')&&!textUsed){
        const legacy=pilotAnswers.map((answer,i)=>({answer,i,index:text.indexOf(answer)})).filter(x=>x.index>=0).sort((a,b)=>a.index-b.index);
        if(legacy.length){
          const chunks=[];let from=0;
          for(const item of legacy){
            if(item.index<from)continue;
            chunks.push({left:text.slice(from,item.index),id:n+'/legacy-'+item.i,answer:h(item.answer),pilotKey:pilotIndex===0?String(item.i):pilotIndex+':'+item.i});
            from=item.index+item.answer.length;
          }
          rows.push({chunks,right:text.slice(from)});
          textUsed=true;
          continue;
        }
        const match=terms.exec(text);
        if(!pilotAnswers.length&&match && text.length>match[0].length+7 && !text.startsWith('教材')){
          textUsed=true;
          rows.push({id:n+'/term',left:text.slice(0,match.index),answer:h(match[0]),right:text.slice(match.index+match[0].length)});
          continue;
        }
      }
      const img=node.querySelector('img');
      const replacement=img&&nativeFormula.get(img.getAttribute('src').split('/').at(-1));
      if(n===23&&img?.getAttribute('src').endsWith('/23-4.webp')){
        const equivalent='<math aria-label="正弦 x 等价于 x，正切 x 等价于 x，e 的 x 次方减一等价于 x"><mrow><mi>sin</mi><mi>x</mi><mo>∼</mo><mi>x</mi><mo>,</mo><mspace width="0.65em"/><mi>tan</mi><mi>x</mi><mo>∼</mo><mi>x</mi><mo>,</mo><mspace width="0.65em"/><msup><mi>e</mi><mi>x</mi></msup><mo>−</mo><mn>1</mn><mo>∼</mo><mi>x</mi></mrow></math>';
        rows.push({html:'<p class="cloze-paragraph math-example">'+equivalent+'</p>'});
      }
      if(replacement){
        if(replacement.label&&interactive&&!formulaUsed){
          formulaUsed=true;
          rows.push({id:n+'/formula',label:replacement.label,answer:replacement.html});
        }else rows.push({html:'<div class="math-native-row">'+(replacement.label?'<span>'+replacement.label+'</span>':'')+replacement.html+'</div>'});
        continue;
      }
      if(img&&(redFormulaScans.has(img.getAttribute('src').split('/').slice(-2).join('/'))||(Number(img.height)<=185&&Number(img.width)>=1.9*Number(img.height)))){
        img.classList.add('math-compact-scan');
      }
      if(interactive&&img&&!formulaUsed&&Number(img.width)>=1.9*Number(img.height)&&Number(img.height)<=185){
        formulaUsed=true;
        img.classList.add('math-lecture-formula');
        rows.push({id:n+'/formula',label:title+'的公式',answer:img.outerHTML,scan:true});
        continue;
      }
      if(node.matches('p')) node.classList.add('cloze-paragraph');
      if(node.matches('h5')) {
        node.classList.add('cloze-subheading');
        node.textContent=text.replace(/^[A-Z]\d+\s+/,'');
      }
      rows.push({html:node.outerHTML,index,scan:img?.classList.contains('math-compact-scan')});
    }
    return {n,title,rows};
  }
  const ids = new Set(sections.flatMap(s=>[s.id,...s.lessons.map(l=>l.id)]));
  const refs = 'math-m115/M115_2027数学红字整合交付版.pdf';
  let api, selected='', activeLesson='', mode='', whole=false, onlyWeak=false, showSource=false;
  const shown=new Set();
  function merge(current, incoming) {
    const records={},weak={};
    for(const source of [current,incoming]) {
      for(const [id,entry] of Object.entries(source?.records||{})) {
        if(typeof entry?.read==='boolean'&&typeof entry.at==='string'&&(!records[id]||entry.at>records[id].at))records[id]=entry;
      }
      for(const [id,entry] of Object.entries(source?.weak||{})) {
        if(typeof entry?.value==='boolean'&&typeof entry.at==='string'&&(!weak[id]||entry.at>weak[id].at))weak[id]=entry;
      }
    }
    const latest=[current,incoming].filter(s=>sections.some(x=>x.id===s?.selected)).sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')))[0];
    return {records,weak,selected:latest?.selected||'C01',at:latest?.at||''};
  }
  const button=(label,action,value='',active=false)=>`<button type="button" class="btn ${active?'primary':'neutral'}" data-math-action="${action}" data-value="${h(value)}">${h(label)}</button>`;
  const rowList=(lessons,includeScans=true)=>lessons.flatMap(l=>l.blocks.flatMap(b=>b.rows.filter(r=>includeScans||!r.scan).flatMap(r=>r.chunks||(r.id?[r]:[]))));
  function blank(row,number,marked){return pilotBlank(row,number,marked);}
  function pilotBlank(row,number,marked){
    const visible=shown.has(row.id);
    const label='第 '+number+' 空，'+(visible?'隐藏答案':'显示答案');
    return `<span class="computer-blank-unit chapter-one-unit"><button type="button" class="computer-blank ${visible?'is-revealed':''}" data-math-action="answer" data-value="${row.id}" aria-expanded="${visible}" aria-label="${label}"><span class="blank-value" aria-hidden="${!visible}">${row.answer}</span></button><button type="button" class="computer-weak-toggle ${marked?'is-weak':''}" data-math-action="flag" data-value="${row.id}" aria-label="第 ${number} 空，切换错题标记" title="切换错题标记" aria-pressed="${marked}">${marked?'⚑ 错题':'⚐ 标错'}</button></span>`;
  }
  function refreshPilotAnswers(host,rows,visible){
    for(const gap of host.querySelectorAll('.chapter-one-unit [data-math-action=answer]')){
      const id=gap.dataset.value;
      const open=shown.has(id);
      gap.classList.toggle('is-revealed',open);
      gap.setAttribute('aria-expanded',String(open));
      gap.setAttribute('aria-label','第 '+(rows.get(id)||1)+' 空，'+(open?'隐藏答案':'显示答案'));
      gap.querySelector('.blank-value').setAttribute('aria-hidden',String(!open));
    }
    const counter=host.querySelector('[data-math-pilot-count]');
    if(counter)counter.textContent='已显示 '+visible.filter(r=>shown.has(r.id)).length+' / '+visible.length+' 处重点';
  }
  const mathSupplement=new Map(window.MathLecture2027Data.chapters.flatMap(c=>c.sections.flatMap(s=>s.points)).map(p=>[p.sourcePage,p]));
  const practiceSource = String.raw`10 求 √(x−1)/(x−3) 的定义域。|x≥1 且 x≠3，故为 [1,3)∪(3,+∞)。
11 f(x)=x²−3x，求 f(−2)。|代入得 4+6=10。
12 判断 f(x)=x³/(1+x²) 的奇偶性。|定义域为 ℝ，f(−x)=−f(x)，是奇函数。
13 求 sin(3x−π/4) 的最小正周期。|T=2π/3。
14 用定义证明 f(x)=1/x 在 (0,+∞) 上严格递减。|任取 0&lt;x₁&lt;x₂，差 f(x₁)−f(x₂)=(x₂−x₁)/(x₁x₂)&gt;0。
15 判断 f(x)=x/(1+x²) 在实数域是否有界。|由 1+x²≥2 倍的 x 的绝对值，知函数绝对值不超过 1/2。
16 f(t)=√t，g(x)=1−x²，求 f(g(x)) 和定义域。|f(g(x))=√(1−x²)，定义域 [−1,1]。
17 求 f(x)=x²+1（x≥0）的反函数及定义域。|由 y=x²+1 得 x=√(y−1)，故 f⁻¹(x)=√(x−1)，x≥1。
18 写出 y=|x−2|+1 的对称轴和顶点。|从 y=|x| 向右平移2、向上平移1，对称轴 x=2，顶点 (2,1)。
19 判断 x→0 时 |x|/x 是否存在极限。|左极限 −1，右极限 1，故不存在。
20 求 lim(x→2)(x²+3x)/(x+1)。|分母极限非零，可直接代入，得 10/3。
21 x→0⁺ 时，说明 x² 和 1/x² 的极限。|前者趋于0，是无穷小；后者趋于 +∞，是无穷大。
22 x→0 时，比较 x² 与 x 的阶。|x²/x=x→0，故 x² 是比 x 高阶的无穷小。
23 求 lim(x→0)(eˣ−1)/sin x。|分子分母都等价于 x，极限为 1。
24 求 lim(x→0)(1+2x)^(1/x)。|写成 [(1+2x)^(1/(2x))]²，极限为 e²。
25 用夹逼准则求 lim(x→0)x²sin(1/x)。|绝对值≤x²，故极限为0。
27 比较 x²、2ˣ 和 log₂x 在 x=4 处的值。|x²=16，2ˣ=16，log₂x=2。
28 求 arcsin(sin(2π/3))，并说明为何不能直接消去。|arcsin 的值域是 [−π/2,π/2]；与 2π/3 正弦相等的该区间角为 π/3。
30 f(x)=(x²−1)/(x−1)（x≠1），f(1)=2。判断在1处是否连续。|极限等于 x+1 在1处的值2，与 f(1) 相等，连续。
31 将 f(x)=|x|/x（x≠0）在0处的间断点分类。|两侧有限极限不等，0是跳跃间断点。
32 f(x)=sin x/x（x≠0），f(0)=a。求使 f 在0处连续的 a。|由重要极限可知 a=1。
33 求 f(x)=x²−2x 在 [0,3] 上的最大值和最小值。|f(x)=(x−1)²−1，最大值3，最小值−1。
34 证明方程 x³+x−1=0 在 (0,1) 内有解。|多项式连续，端点异号，由零点存在定理可知至少有一解。
35 f(x) 在 x&lt;1 时等于 x，在 x≥1 时等于 x+1。画出接合点并判断间断类型。|左侧端点 (1,1) 为空心，右侧起点 (1,2) 为实心，x=1 为跳跃间断点。
37 用导数定义求 f(x)=x² 在 x=2 处的切线斜率。|差商为 4+h，令 h→0 得 4。
38 f(x)=|x| 在 x=0 是否连续、可导？|连续；左右导数分别为 −1、1，不可导。
39 求 f(x)=3x⁴+eˣ−cos x 的导数。|f′(x)=12x³+eˣ+sin x。
42 已知 x=t²、y=t³（t&gt;0），求 dy/dx。|由 (dy/dt)/(dx/dt)=3t/2。
43 求 f(x)=sin x 的三阶导数。|一阶 cos x，二阶 −sin x，三阶 −cos x。
44 求 y=ln x 在 x=2 处的微分。|dy=(1/2)dx。
49 f(x)=x³ 在 x=0 处有极值吗？|f′(0)=0，但 f 在0两边均严格递增，无极值。
51 求 y=x³ 的拐点。|y″=6x 在0两边变号，拐点是 (0,0)。
53 结合单调性和渐近线描述 y=1/x 的图像。|两支分别严格递减，渐近线是 x=0 和 y=0，位于第一、第三象限。
55 对 f(x)=x²−1 在 [−1,1] 上应用罗尔定理，求对应 ξ。|两端函数值相同且满足连续、可导条件；2ξ=0，得 ξ=0。
56 对 f(x)=x² 在 [1,3] 上应用拉格朗日中值定理，求 ξ。|平均变化率为4，2ξ=4，得 ξ=2。
57 对 f(x)=x²、g(x)=x³ 在 [1,2] 上应用柯西中值定理，求 ξ。|增量比为3/7，导数比 2/(3ξ)=3/7，得 ξ=14/9。
58 写出 eˣ 在 x=0 处的二阶泰勒多项式。|1+x+x²/2。
61 求 2x 的所有原函数。|x²+C，其中 C 为任意实常数。
62 计算 ∫(x³+eˣ)dx。|x⁴/4+eˣ+C。
63 计算 ∫[cos x+1/(1+x²)]dx。|sin x+arctan x+C。
65 用 x=sin t 计算 ∫ dx/√(1−x²)。|取 t∈(−π/2,π/2)，被积式变成 dt，故为 arcsin x+C。
67 求 ∫xe^(x²)dx 并用求导验算。|令 u=x²，结果 (1/2)e^(x²)+C；求导得到原被积函数。
69 用几何意义计算 ∫₀¹√(1−x²)dx。|图形是单位圆第一象限四分之一，结果 π/4。
70 不求原函数，估计 ∫₀¹ 1/(1+x²)dx。|被积函数介于 1/2 和1，所以积分也介于两者之间。
75 利用对称性求 ∫₋₁¹(x³+x²)dx。|奇函数项积分为0；偶函数项等于 2∫₀¹x²dx=2/3。
76 判断 ∫₁^∞ 1/x² dx 的敛散性并求值。|取上限 b 后算得 1−1/b，令 b→∞，收敛到1。
78 用积分表示变密度细杆的质量：长度2，线密度 ρ(x)=x+1。|微元质量 (x+1)dx，总质量 ∫₀²(x+1)dx=4。
80 关于 y 积分，求 x=y² 与 x=2y 围成面积。|交于 y=0、2，积分 ∫₀²(2y−y²)dy=4/3。
82 求 y=√x 与 x=1、x轴围成图形绕 y 轴旋转的体积。|y∈[0,1]，外半径1，内半径 y²，体积 π∫₀¹(1−y⁴)dy=4π/5。
83 求 y=x 与 y=x² 在 [0,2] 间的总面积。|交点 x=1，按 [0,1]、[1,2] 分段，面积 1/6+5/6=1。
85 求 f(x,y)=ln(1−x²−y²) 的定义域。|x²+y²&lt;1，单位开圆盘。
86 判断 xy/(x²+y²) 在 (0,0) 处的极限是否存在。|沿 y=0 得0，沿 y=x 得1/2，故不存在。
87 f(x,y)=x²y+sin y，求一阶偏导。|fₓ=2xy，fᵧ=x²+cos y。
88 f(x,y)=x²y³，求混合偏导 fₓᵧ。|先对 x 求导得 2xy³，再对 y 求导得 6xy²。
89 求 f(x,y)=x²+xy 在 (1,2) 处的全微分。|fₓ=2x+y=4，fᵧ=x=1，故 df=4dx+dy。
93 D=[0,2]×[0,3]，计算 ∬ᴅ 2 dA。|常数乘面积，结果2×6=12。
97 在矩形 [0,1]×[0,2] 上积分 y；按 y=1 分割后分别求积分。|下半积分1/2，上半积分3/2，合计2。
99 在单位圆盘 D 上计算 ∬ᴅ xy dA。|区域关于 y 轴对称，被积函数对 x 为奇函数，结果0。
101 判断 y″+xy′+y=0 的阶数和线性性。|最高阶导数为二阶，且 y 及各阶导数线性出现，故为二阶线性方程。
106 判断 y′+xy=x 的类别。|y′+P(x)y=Q(x)，是一阶线性非齐次方程。
108 若 yₚ=x 是 y″=0 的一个解，求该方程的通解。|直接积分两次，得 y=C₁x+C₂。
109 写出 y″−3y′+2y=0 的特征方程并分类。|r²−3r+2=0，有相异实根1、2。
115 求 ∑(n=1 到 N) 1/[n(n+1)] 并判断级数。|裂项相消得 1−1/(N+1)，极限为1，收敛。
116 判断 ∑(n=1 到 ∞) n/(n+1) 是否收敛。|通项趋于1而非0，级数发散。
117 已知 ∑aₙ=2、∑bₙ=3，求 ∑(2aₙ−bₙ)。|由收敛级数线性运算得 2×2−3=1。
118 求 ∑(n=0 到 ∞)(1/3)ⁿ。|等比和 1/(1−1/3)=3/2。
119 对比 ∑1/n 与 ∑1/n² 的敛散性。|p=1 的调和级数发散，p=2 的级数收敛。
121 正项级数部分和单调递增且不超过2，是否收敛？|有上界的单调递增序列收敛，故级数收敛。
122 用比较判别法判断 ∑1/(n²+1)。|0&lt;1/(n²+1)≤1/n²，由 p 级数收敛。
123 用极限比较法判断 ∑1/(2n+1)。|与 1/n 的比趋于1/2，故同样发散。
124 用比值法判断 ∑1/n!。|相邻项比为 1/(n+1)→0，故收敛。
125 用根值法判断 ∑[(2n+1)/(3n)]ⁿ。|n 次方根趋于2/3，小于1，故收敛。
126 为什么相邻项比趋于1不能判定敛散？|∑1/n 发散而 ∑1/n² 收敛，两者的相邻项比均趋于1。
127 为 ∑n/2ⁿ 选择判敛方法并判断。|比值法：相邻项比趋于1/2，因此收敛。
129 写出 ∑(x−2)ⁿ/n 的中心和前三项（n从1起）。|中心2；前三项为 (x−2)、(x−2)²/2、(x−2)³/3。
130 求 ∑xⁿ/n! 的收敛半径。|相邻项绝对值比 |x|/(n+1)→0，对所有 x 收敛，半径为 +∞。
132 求 ∑xⁿ/n（n≥1）的收敛域。|半径1；x=−1 收敛，x=1 发散，故 [−1,1)。
134 在 |x|&lt;1 时求 ∑xⁿ+∑(x/2)ⁿ（均从0起）。|逐个求几何级数和，得 1/(1−x)+1/(1−x/2)。
135 在 |x|&lt;1 内，对 ∑(n=0 到 ∞)xⁿ 逐项求导。|得 ∑(n=1 到 ∞)nx^(n−1)=1/(1−x)²。
137 求排列 3,1,2 的逆序数及对应符号。|逆序对 (3,1)、(3,2) 共2个，符号为正。
138 计算二阶行列式 |2 1; 3 4|。|2×4−1×3=5。
139 一个三阶行列式交换两行后，其值如何变？|值变为原值的相反数。
140 对矩阵 [1 2;3 4] 求元素 a₁₂ 的代数余子式。|去掉第1行第2列得 3，乘 (−1)³，答案 −3。
141 沿首行展开 |2 0 0; 1 3 0; 4 5 6|。|只有 a₁₁ 项非零，值 2×18=36。
142 求上三角行列式 |1 2 3;0 4 5;0 0 6|。|等于对角线元素乘积24。
144 行列式某一行是另一行的两倍，应怎样快速求值？|两行成比例，行列式值为0。
146 [1 0;0 1] 属于哪些常见矩阵类型？|是单位矩阵，也属于方阵、对角矩阵和对称矩阵。
147 若 A=[1 2]，B=[3 4]，求 2A−B。|按对应元素算，得 [−1 0]。
148 计算 [1 2] 乘列向量 [3;4]。|内积 1×3+2×4=11。
149 给定 A 为 2×3、B 为 3×4，问 (AB)ᵀ 的尺寸与表达式。|4×2；(AB)ᵀ=BᵀAᵀ。
150 判断 [1 2;2 4] 是否可逆。|行列式为0，不可逆。
151 用伴随矩阵求 [2 1;1 1] 的逆。|行列式为1，逆为 [1 −1;−1 2]。
152 对 [1 2;3 4] 执行 R₂←R₂−3R₁。|结果 [1 2;0 −2]。
153 用初等行变换求对角矩阵 diag(2,3) 的逆。|将 [A|I] 的两行分别除以2、3，右侧得到 diag(1/2,1/3)。
154 求矩阵 [1 2;2 4] 的秩。|第二行是第一行两倍且第一行非零，秩为1。
155 已知 A=diag(2,3)，AX=[4;9]，求 X。|分量分别除以2、3，X=[2;3]。
157 写出方程 x+y=3、2x−y=0 的增广矩阵。|[1 1|3; 2 −1|0]。
158 一个三元齐次方程组系数矩阵的秩为2，是否有非零解？|秩小于未知数个数，存在非零解，有一个自由变量。
160 方程 x+y=1、2x+2y=3 有解吗？|第二行减第一行的两倍得到 0=1，无解。
161 写出 x+y=2 的一个特解和通解。|取特解 (2,0)，齐次解方向 (−1,1)，通解 (2,0)+t(−1,1)。
164 非齐次方程中 r(A)=r([A|b])=n，n 是未知数个数，解有几个？|唯一解。
166 A=(1,2,3)、B=(1,2,7)，求两点距离。|只有 z 坐标不同，距离是4。
167 向量 a=(2,−1,2)，求其模。|√(4+1+4)=3。
168 求 a=(1,2,2) 的方向余弦。|单位化得 (1/3,2/3,2/3)。
169 若 a=(1,0,2)、b=(0,3,1)，求 2a−b。|按分量计算得 (2,−3,3)。
170 求 a=(1,1,0) 与 b=(1,−1,0) 的夹角。|点积为0，且均非零，夹角为90°。
171 向量 (2,0,0)、(0,3,0) 张成的平行四边形面积是多少？|叉积为 (0,0,6)，面积6。
172 判断 (1,2,3) 和 (2,4,6) 是否平行。|后者是前者的2倍，两向量平行。
174 写出过 (1,2,3) 且法向量为 (1,0,2) 的平面。|x−1+2(z−3)=0，即 x+2z−7=0。
175 将 x/2+y/3+z/6=1 化为一般式。|同乘6，得 3x+2y+z−6=0。
176 判断平面 x=1 与 y=2 的位置关系。|法向量互相垂直，因此两平面垂直相交。
177 写出过 (1,0,2)、方向向量 (2,1,0) 的直线参数方程。|x=1+2t，y=t，z=2。
178 x 轴与经过 (0,0,1) 的 y 向直线有交点吗？|方向不同，且分别在 z=0、z=1，无交点，是异面直线。
179 判断直线 (t,0,1) 与平面 z=0 的位置关系。|方向向量垂直于平面法向量，并且直线上各点 z=1，故平行且不在平面内。
182 掷一枚骰子，写出样本空间和事件“点数大于4”。|样本空间 {1,2,3,4,5,6}，事件 {5,6}。
183 掷骰子时 A={1,2}、B={3,4} 互斥吗？对立吗？|交集为空，因此互斥；并集并非样本空间，故不对立。
184 A={1,2,3}，B={2,4}，求 A∩B 与 A\B。|A∩B={2}，A\B={1,3}。
185 把“至少有一个事件不发生”用 A、B 的交集与补集表示。|Aᶜ∪Bᶜ=(A∩B)ᶜ。
186 某事件在500次独立重复试验中出现120次，计算其频率。|频率为 120/500=0.24。
191 已知 P(A∩B)=0.2、P(B)=0.5，求 P(A|B)。|0.2/0.5=0.4。
192 已知 P(A)=0.5、P(B)=0.4、P(A∩B)=0.2，两事件独立吗？|乘积等于交集概率，故独立。
196 掷两枚硬币，以正面个数为 X。X 属于哪种随机变量？|X 只取 0、1、2，是离散型随机变量。
198 X~B(3,1/2)，求 P(X=2)。|C(3,2)(1/2)³=3/8。
199 F(x)=0（x&lt;0）、F(x)=x（0≤x≤1）、F(x)=1（x&gt;1）。求 P(0.2&lt;X≤0.6)。|F(0.6)−F(0.2)=0.4。`;
  const practice = new Map(practiceSource.trim().split(/\r?\n/).map(line=>{
    const separator=line.search(/[。？]\|/)+1;
    const firstSpace=line.indexOf(' ');
    return [Number(line.slice(0,firstSpace)),[line.slice(firstSpace+1,separator),line.slice(separator+1)]];
  }));
  function practiceExample(n){
    const point=mathSupplement.get(n);
    if(!point)return '';
    const template=document.createElement('template');
    template.innerHTML=point.bodyHtml;
    const original=template.content.querySelector('.ml-example:not(.r03-group):not(.r03-example)');
    if(!original)return '';
    original.querySelector('h5')?.remove();
    for(const button of original.querySelectorAll('[data-cloze]')){
      const answer=button.querySelector('.ml-answer');
      if(answer)button.replaceWith(...answer.childNodes);
    }
    return '<div class="math-practice-example"><h5>'+h(point.title)+'</h5>'+original.outerHTML+'</div>';
  }
  const combinedPractice = new Map([
    [10,[10,11]], [14,[14,13,15]], [16,[16,17,28]], [21,[21,22]], [25,[25,26]],
    [30,[30,32]], [31,[31,35]], [33,[33,34]]
  ]);
  const r03Pages = {"10": [["M01-01-01", "函数概念与定义域"], ["M01-01-02", "函数值"]], "12": [["M01-01-03", "奇偶性"]], "16": [["M01-01-08", "反函数"], ["M01-01-07", "复合函数"]], "19": [["M01-02-01", "极限概念与性质"]], "20": [["M01-02-02", "极限四则运算"]], "25": [["M01-02-08", "求极限方法选择"], ["M01-02-07", "极限存在准则"]], "24": [["M01-02-06", "两个重要极限"]], "21": [["M01-02-03", "无穷小与无穷大"], ["M01-02-04", "无穷小比较"]], "23": [["M01-02-05", "常用等价无穷小"]], "30": [["M01-03-01", "连续的定义与判定"]], "31": [["M01-03-02", "间断点分类"]], "33": [["M01-03-05", "介值定理与零点存在定理"]]};
  const r03Points = new Map(window.MathLecture2027Data.chapters[0].sections.flatMap(s=>s.points).map(p=>[p.id,p]));
  function exampleRecordKey(group,kind,source){
    if(group.startsWith('r23:')){
      const id=source.trim().split(' · ').at(-1);
      const prior=formerKeys.get(id);
      return prior?'example:'+prior.group+':'+kind+':'+prior.source:'example:r23:'+kind+':'+id;
    }
    return 'example:'+group+':'+kind+':'+source;
  }
  function exampleProgress(group,sources,records){
    const mastered=sources.filter(source=>records[exampleRecordKey(group,'mastered',source)]?.read).length;
    return {mastered,total:sources.length,complete:mastered===sources.length,text:(mastered===sources.length?'✓ 全部掌握 ':'已掌握 ')+mastered+' / '+sources.length};
  }
  function exampleProgressMarkup(group,sources,records){
    const progress=exampleProgress(group,sources,records);
    return '<span class="example-group-progress" data-example-progress data-total="'+progress.total+'" data-mastered="'+progress.mastered+'" data-complete="'+progress.complete+'" aria-live="polite">'+progress.text+'</span>';
  }
  function refreshLessonProgress(){
    const host=document.getElementById('mathM115View');
    for(const row of host.querySelectorAll('[data-math-action="lesson"]')){
      const section=document.getElementById('math-lesson-'+row.dataset.value.replace('/','-'));
      let total=0,mastered=0;
      for(const badge of section?.querySelectorAll('[data-example-progress]')||[]){
        total+=Number(badge.dataset.total);
        mastered+=Number(badge.dataset.mastered);
      }
      const progress=row.querySelector('[data-lesson-example-progress]');
      progress.textContent=total?'例题 '+total+' / '+mastered+' · '+(mastered===total?'全部掌握':'剩 '+(total-mastered)+' 道'):'';
      progress.title=total?'例题总数 / 已掌握数':'';
    }
  }
  function openExamples(trigger, allExamples, title) {
    if (!allExamples.length) return;
    let examples=allExamples;
    const dialog=document.createElement('dialog');
    dialog.className='m115-example-dialog'+(trigger.dataset.exampleR23?' math-r23':'');
    dialog.setAttribute('aria-label',title);
    dialog.innerHTML='<header><div><p class="example-topic"></p><p class="example-source"></p></div><button type="button" data-linked-question hidden>查看题库同题</button><button type="button" data-example-unmastered aria-pressed="false">只看未掌握</button><button type="button" data-example-overview aria-expanded="false">例题总览</button><button type="button" data-close>返回正文</button></header><article></article><footer><button type="button" class="btn neutral" data-example-mark="read">标记看完</button><button type="button" class="btn neutral" data-example-mark="mastered">标记掌握</button><button type="button" data-prev>上一题</button><label>选择例题 <select></select></label><button type="button" data-next>下一题</button></footer>';
    const article=dialog.querySelector('article');
    const select=dialog.querySelector('select');
    const previous=dialog.querySelector('[data-prev]');
    const next=dialog.querySelector('[data-next]');
    let index=0;
    dialog.querySelector('.example-topic').textContent=title;
    const filterButton=dialog.querySelector('[data-example-unmastered]');
    const marks=[...dialog.querySelectorAll('[data-example-mark]')];
    const group=trigger.dataset.exampleGroup;
    const recordKey=(item,kind)=>exampleRecordKey(group,kind,item.source);
    function refreshGroupProgress(){
      const badge=trigger.parentElement?.querySelector('[data-example-progress]');
      if(!badge)return;
      const progress=exampleProgress(group,allExamples.map(item=>item.source),merge(api.get()).records);
      badge.textContent=progress.text;
      badge.dataset.complete=String(progress.complete);
      badge.dataset.mastered=String(progress.mastered);
      refreshLessonProgress();
    }
    const overview=dialog.querySelector('[data-example-overview]');
    let saving=false;
    function status(item, records){
      if(records[recordKey(item,'mastered')]?.read)return ['mastered','已掌握'];
      if(records[recordKey(item,'read')]?.read)return ['read','已看完'];
      return ['new','未看'];
    }
    function refreshQueue(){
      const current=examples[index];
      const records=merge(api.get()).records;
      examples=filterButton.getAttribute('aria-pressed')==='true'
        ?allExamples.filter(item=>status(item,records)[0]!=='mastered'):allExamples;
      const retained=examples.indexOf(current);
      show(retained>=0?retained:Math.min(index,Math.max(0,examples.length-1)));
    }
    filterButton.onclick=()=>{
      if(saving)return;
      const filtered=filterButton.getAttribute('aria-pressed')!=='true';
      filterButton.setAttribute('aria-pressed',String(filtered));
      filterButton.textContent=filtered?'显示全部例题':'只看未掌握';
      refreshQueue();
    };
    function refreshMarks(){
      const records=merge(api.get()).records;
      for(const button of marks){
        const kind=button.dataset.exampleMark;
        const state=status(examples[index],records)[0];
        const marked=kind==='mastered'?state==='mastered':state!=='new';
        button.setAttribute('aria-pressed',String(marked));
        button.textContent=(marked?'已':'标记')+(kind==='read'?'看完':'掌握');
        button.classList.toggle('primary',marked);
        button.classList.toggle('neutral',!marked);
        button.dataset.state=marked?kind:'new';
        button.disabled=saving||(kind==='read'&&state==='mastered');
      }
      select.replaceChildren(...examples.map((item,i)=>new Option((i+1)+' / '+examples.length+' · '+status(item,records)[1]+' · '+item.source,i)));
      select.value=String(index);
    }
    for(const button of marks)button.onclick=async()=>{
      if(saving)return;
      const before=merge(api.get());
      const latest=merge(before);
      const key=recordKey(examples[index],button.dataset.exampleMark);
      const read=!latest.records[key]?.read;
      const at=new Date().toISOString();
      latest.records[key]={read,at};
      if(read&&button.dataset.exampleMark==='mastered'){
        latest.records[recordKey(examples[index],'read')]={read:true,at};
      }
      saving=true;
      marks.forEach(item=>item.disabled=true);
      try{
        if(await api.save(latest)===false)throw new Error('保存失败');
        refreshGroupProgress();
        button.removeAttribute('title');
      }catch{
        await api.save(before);
        button.title='保存失败，请重试';
      }finally{
        saving=false;
        if(filterButton.getAttribute('aria-pressed')==='true')refreshQueue();
        else refreshMarks();
      }
    };
    overview.onclick=()=>{
      if(overview.getAttribute('aria-expanded')==='true'){show(index);return;}
      const records=merge(api.get()).records;
      const list=document.createElement('ol');
      list.className='example-overview-list';
      examples.forEach((item,i)=>{
        const [state,label]=status(item,records);
        const row=document.createElement('li');
        const link=document.createElement('button');
        link.type='button';
        link.dataset.state=state;
        if(i===index)link.setAttribute('aria-current','true');
        link.textContent=label+' · '+item.source;
        link.onclick=()=>{show(i);overview.focus();};
        row.append(link);
        list.append(row);
      });
      overview.setAttribute('aria-expanded','true');
      overview.textContent='返回当前例题';
      dialog.querySelector('footer').classList.add('example-overview-open');
      article.replaceChildren(list);
      article.scrollTop=0;
    };
    // Measure the rendered math, preserving the same note column across a solution.
    function fitWorkedSteps(){
      if(!dialog.open)return;
      const rows=Array.from(article.querySelectorAll('.worked-row'));
      if(!rows.length)return;
      const width=rows[0].clientWidth;
      if(!width)return;
      const share=width<480 ? .67 : .60;
      for(const r of rows){
        r.style.gridTemplateColumns='minmax(0,'+(share*100)+'%) minmax(0,1fr)';
        r.firstElementChild.style.gridColumn='';
        r.firstElementChild.style.fontSize='';
        r.lastElementChild.style.gridColumn='';
        r.lastElementChild.style.textAlign='';
      }
      const sizes=rows.map(r=>r.firstElementChild.scrollWidth);
      rows.forEach((r,i)=>{
        if(sizes[i]<=share*width+1)return;
        const formula=r.firstElementChild,note=r.lastElementChild;
        if(sizes[i]<share*width*1.10){
          formula.style.fontSize='90%';
          return;
        }
        formula.style.gridColumn='1 / -1';
        note.style.gridColumn='1 / -1';
        note.style.textAlign='right';
        if(sizes[i]>width)formula.style.fontSize='90%';
      });
    }
    const stepSizeObserver=new ResizeObserver(fitWorkedSteps);
    stepSizeObserver.observe(article);
    dialog.addEventListener('close',()=>stepSizeObserver.disconnect(),{once:true});
    function show(i){
      overview.setAttribute('aria-expanded','false');
      overview.textContent='例题总览';
      dialog.querySelector('footer').classList.remove('example-overview-open');
      index=i;
      const item=examples[i];
      const linkedButton=dialog.querySelector('[data-linked-question]');
      const linkedId=item&&api.linkedQuestion?.(item.source.split(' · ').at(-1).trim());
      linkedButton.hidden=!linkedId;
      linkedButton.onclick=linkedId?()=>api.openQuestion(linkedId):null;
      overview.disabled=!item;
      select.disabled=!item;
      if(!item){
        marks.forEach(button=>button.disabled=true);
        previous.disabled=next.disabled=true;
        select.replaceChildren();
        dialog.querySelector('.example-source').textContent='';
        article.textContent='本组例题已全部掌握。';
        return;
      }
      previous.disabled=i===0;
      next.disabled=i===examples.length-1;
      dialog.querySelector('.example-source').textContent=item.source;
      article.replaceChildren(item.content.cloneNode(true));
      // Break prose steps only on the displayed copy. Keep MathML and figures intact.
      for (const line of article.querySelectorAll('.example-solution, .example-solution p')) {
        if (line.closest('figure,table,svg,math,pre')) continue;
        for (const node of Array.from(line.childNodes)) {
          if (node.nodeType !== Node.TEXT_NODE) continue;
          const parts = node.data.split(/(?<=[。；;])(?![”’）】])|(?<=，)(?=(?:所以|因此|从而|故定义域|取交集|取并集|反正切定义域|对数要求|分母要求|根式要求))/u);
          const next = node.nextSibling;
          if (/[。；;]\s*$/u.test(node.data) && next?.matches?.('math[display="inline"],span,em,b')) parts.push('');
          if (parts.length < 2) continue;
          const fragment = document.createDocumentFragment();
          parts.forEach((part, index) => {
            if (index && (part.trim() || next?.matches?.('math[display="inline"],span,em,b'))) {
              const br = document.createElement('br');
              br.className = 'example-step-break';
              fragment.append(br);
            }
            fragment.append(part);
          });
          node.replaceWith(fragment);
        }
      }

      fitWorkedSteps();
      if(item.typeset)window.FeatureLoader.ensure('mathRender').then(async()=>{
        await window.MathJax?.startup?.promise;
        if(dialog.open&&examples[index]===item)await window.MathJax?.typesetPromise?.([article]);
      }).catch(console.error);
      article.scrollTop=0;
      refreshMarks();
    }
    select.onchange=()=>show(Number(select.value));
    previous.onclick=()=>show(index-1);
    next.onclick=()=>show(index+1);
    dialog.querySelector('[data-close]').onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{dialog.remove();trigger.focus({preventScroll:true});},{once:true});
    document.body.append(dialog);
    show(0);
    dialog.showModal();
  }
  const r23=window.MathChapterOneR23;
  function formulaBody(html){
    const template=document.createElement('template');
    template.innerHTML=html;
    const explanatory=/^(?:易错(?:判断|点|提醒|辨析)|常见误区|反例|例[：:]|教材勘误|原教材印刷|先求.+再写|证明题方法归纳|使用原则|构造辅助函数|差商变形（本节例题归纳）)/;
    for(const node of template.content.querySelectorAll('p,li')){
      const text=node.textContent.trim();
      if(explanatory.test(text)||/^(?:先判断未定式|证明不等式[：:]|根的个数[：:]|在闭区间连续、开区间可导条件下可由罗尔定理证明)/.test(text)){
        node.remove();
        continue;
      }
      const notes=/（(?:原教材|讲义)第[^）]*）|（(?:本节|本题)?例题(?:补充|归纳)）|采用蓝色森林讲义的凹凸术语。/g;
      const walker=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
      while(walker.nextNode()){
        const leaf=walker.currentNode;
        if(!leaf.parentElement.closest('math'))leaf.data=leaf.data.replace(notes,'');
      }
    }
    return template.innerHTML;
  }
  const c2=r23.chapterTwoR33;
  const c2Source=r=>[r.source,r.loc,r.id].join(' · ');
  const chapterTwoStudySections=sections.find(section=>section.id==='C02').lessons.map(lesson=>({...lesson,blocks:[]}));
  for(const [index,[id,point]] of Object.entries(c2.knowledge).entries()){
    const sectionIndex=id.startsWith('2.1.')?0:id==='2.2.4'?1:id.startsWith('2.2.')?2:3;
    chapterTwoStudySections[sectionIndex].blocks.push({
      n:-3300-index,
      title:point.title.replaceAll('$x_0$','x₀'),
      r33Topic:id,
      rows:[{html:'<div class="r33-knowledge math-r23">'+formulaBody(point.bodyHtml)+'</div>'}]
    });
  }
  function c2Examples(id,records){
    const examples=c2.records.filter(r=>r.topic===id);
    return '<section class="math-example-footer"><button type="button" class="btn neutral" data-example-c2="'+id+'" data-example-group="C2:'+id+'">查看 '+examples.length+' 道对应例题 ↗</button>'+exampleProgressMarkup('C2:'+id,examples.map(c2Source),records)+'</section>';
  }
  const r23Pages={10:['1.1.1','1.1.2','1.1.3','1.2.1'],12:['1.4.1','1.4.2'],16:['1.2.2','1.2.3','1.3.1'],19:['2.1.1','2.1.2','2.2.10'],20:['2.2.1','2.2.2'],21:['2.2.6','2.2.7'],23:['2.2.8'],24:['2.2.3','2.2.4'],25:['2.2.5','2.2.9'],27:['1.5.1'],30:['3.1.1'],31:['3.1.2'],33:['3.2.1']};
  const formerKeys=new Map();
  for(const group of new Set(Object.values(r03Pages).flat().map(([id])=>id))){
    const t=document.createElement('template');
    t.innerHTML=r03Points.get(group).bodyHtml;
    for(const entry of t.content.querySelectorAll('.r03-example > summary')){
      const source=entry.textContent;
      formerKeys.set(source.trim().split(' · ').at(-1),{group,source});
    }
  }
  const r23Source=r=>formerKeys.get(r.id)?.source||[r.source,r.loc,r.id].join(' · ');
  const lingyunChapterOne=window.LINGYUN_PAPERS.find(p=>p.id==='math1').entries;
  const r23Records=id=>[
    ...r23.records.filter(r=>r.topic===id),
    ...lingyunChapterOne.filter(q=>q.exampleTopic===id&&q.workedAnalysis).map(q=>({
      id:'LINGYUN-M1-'+q.n,source:'凌云卷例题',loc:'数学第一章第 '+q.n+' 题',lingyun:q
    }))
  ];
  function lingyunContent(q,paperId){
    const content=document.createElement('div');
    content.className='example-text ml-root';
    content.innerHTML='<p>'+h(q.stem)+'</p>'+Object.entries(q.options||{}).map(([letter,option])=>'<p>'+letter+'. '+h(option)+'</p>').join('')+
      '<section class="example-solution"><strong>完整解题步骤</strong>'+(q.workedAnalysis||q.analysis).split('\n').map(step=>'<p>'+h(step)+'</p>').join('')+
      (paperId==='math1' && r23.chapterOneWorkedNotes?.[q.n] ? r23.chapterOneWorkedNotes[q.n] : q.workedDerivation?'<div class="r23-display-scroll">'+h(q.workedDerivation)+'</div>':'')+
      (q.workedFigure?'<figure><img style="width:100%;max-width:750px" src="'+h(q.workedFigure)+'" alt="定义域的三个条件及其交集"></figure>':'')+
      '<p><strong>答案</strong> '+h(q.answer)+'</p><p><a href="lingyun/index.html#'+paperId+'/'+q.n+'">查看凌云原卷 ↗</a></p></section>';
    const textbookMethod=paperId==='math1'&&r23.lingyunChapterOneTextbookMethods?.[q.n];
    // 保留一份完整解答，不重复追加同题教材方法。
    return content;
  }
  function chapterOneFormulaBody(id,html){
    const body=formulaBody(html);
    if(id!=='1.1.1')return body;
    const template=document.createElement('template');
    template.innerHTML=body;
    for(const annotation of template.content.querySelectorAll('annotation')){
      const rule=annotation.textContent;
      const paragraph=annotation.closest('p');
      if(!paragraph)continue;
      if(rule.includes('（同时限制）'))paragraph.textContent='有多个限制时，只保留同时满足所有条件的 x。';
      if(rule.includes('（分段）'))paragraph.textContent='分段函数先在每段指定的范围内找出有定义的 x，再把各段的结果合在一起。';
    }
    return template.innerHTML;
  }
  function r03Examples(n,records){
    return (r23Pages[n]||[]).map(id=>{
      const point=r23.knowledge[id], examples=r23Records(id);
      return '<section class="lecture-supplement ml-root math-knowledge-card"><h5>'+h(point.title)+'</h5>'+
        '<div class="r33-knowledge math-r23">'+chapterOneFormulaBody(id,point.bodyHtml)+'</div>'+
        '<section class="math-example-footer"><button type="button" class="btn neutral" data-example-r23="'+id+'" data-example-group="r23:'+id+'">查看 '+examples.length+' 道对应例题 ↗</button>'+
        exampleProgressMarkup('r23:'+id,examples.map(r23Source),records)+'</section></section>';
    }).join('');
  }
  const lingyunExamples={85:[1,'二元函数定义域'],86:[2,'二元函数连续性']};
  const lingyunSource=n=>'凌云卷例题 · 数学第四章 · 第 '+n+' 题';
  function lingyunCard(page,records){
    const [n,title]=lingyunExamples[page]||[];
    if(!n)return '';
    return '<section class="lecture-supplement ml-root"><h5>'+h(title)+' · 凌云卷例题</h5>'+
      '<button type="button" class="btn neutral" data-example-lingyun="'+n+'" data-example-group="lingyun-math4">查看 1 道对应例题 ↗</button>'+
      exampleProgressMarkup('lingyun-math4',[lingyunSource(n)],records)+'</section>';
  }
  function supplement(n,records){
    const content=(combinedPractice.get(n)||[n]).map(practiceExample).join('');
    if(!content)return '';
    const template=document.createElement('template');
    template.innerHTML=content;
    const sources=[...template.content.children].map(item=>item.querySelector('h5').textContent);
    const count=sources.length;
    if(count<2&&selected!=='C01')return '';
    const group='page-'+n;
    return '<section class="lecture-supplement ml-root"><button type="button" class="btn neutral" data-example-legacy data-example-group="page-'+h(n)+'">查看 '+count+' 道对应例题 ↗</button>'+exampleProgressMarkup(group,sources,records)+'<template>'+content+'</template></section>';
  }
  function paper(lesson,numbers,weak,filter,showHeading,records){
    const out=[];
    for(const block of lesson.blocks){
      if(filter&&!block.rows.some(r=>weak(r.id)||r.chunks?.some(x=>weak(x.id))))continue;
      const html=block.rows.map(r=>{
        if(r.scan&&!showSource&&!references.includes(mode)&&!((mode==='weak'||onlyWeak)&&weak(r.id)))return '';
        if(filter&&r.chunks&&!r.chunks.some(x=>weak(x.id)))return '';
        if(r.chunks)return `<p class="cloze-paragraph">${r.chunks.map(x=>(x.prefix||'')+h(x.left)+(filter&&!weak(x.id)?x.answer:blank(x,numbers.get(x.id),weak(x.id)))).join('')}${h(r.right)}${r.suffix||''}</p>`;
        if(filter&&!weak(r.id))return '';
        if(!r.id)return r.html;
        const unit=blank(r,numbers.get(r.id),weak(r.id));
        return r.left!==undefined?`<p class="cloze-paragraph">${h(r.left)}${unit}${h(r.right)}</p>`:`<div class="math-formula-gap"><span>${h(r.label||block.title)}</span>${unit}</div>`;
      }).join('');
      if(!filter&&mode==='C'&&selected==='C01'){
        const knowledge=r03Examples(block.n,records);
        if(knowledge)out.push(`<div data-m115-page="${block.n}">${knowledge}</div>`);
        continue;
      }
      if(block.r33Topic){
        out.push(`<section class="lecture-supplement ml-root math-knowledge-card" data-m115-page="${block.n}"><h5>${h(block.title)}</h5>${html}${c2Examples(block.r33Topic,records)}</section>`);
        continue;
      }
      out.push(`<div data-m115-page="${block.n}">${block.title===lesson.title?'':`<h5 class="math-point-title">${h(block.title)}</h5>`}${html}${!filter&&!references.includes(mode)?((mode==='C'&&selected==='C01'?r03Examples(block.n,records)+(block.n===27?supplement(block.n,records):''):'')||supplement(block.n,records))+(mode==='C'&&selected==='C04'?lingyunCard(block.n,records):''):''}</div>`);
    }
    return out.length?`<section id="math-lesson-${lesson.id.replace('/','-')}">${showHeading?`<h4 class="cloze-case">${h(lesson.title)}</h4>`:''}${out.join('')}${!filter&&!references.includes(mode)?stamp(lesson.id,'本节',records):''}</section>`:'';
  }
  const stamp=(id,label,records)=>`<button type="button" class="btn neutral math-review-toggle" data-math-action="stamp" data-value="${h(id)}" aria-pressed="${!!records[id]?.read}">${records[id]?.read?'✓ '+label+'已复习':'标记'+label+'已复习'}</button>`;
  function render(){
    const host=document.getElementById('mathM115View'), state=merge(api.get());
    const section=sections.find(s=>s.id===selected)||sections.find(s=>s.id===state.selected);
    selected=section.id;
    if(!mode)mode=moduleOf(selected);
    const lessonChoices=mode==='C'&&selected==='C02'&&!onlyWeak?chapterTwoStudySections:section.lessons;
    const lesson=lessonChoices.find(l=>l.id===activeLesson)||lessonChoices[0];
    activeLesson=lesson.id;
    const pilot=new Map(rowList(sections.flatMap(s=>s.lessons)).filter(r=>r.pilotKey!==undefined).map(r=>[r.id,r.pilotKey]));
    const weak=id=>Boolean(state.weak[id]?.value??pilotFlags[pilot.get(id)]);
    const weakCount=lessons=>rowList(lessons).filter(r=>weak(r.id)).length;
    const related=mode==='weak'?sections.filter(s=>weakCount(s.lessons)):sections.filter(s=>moduleOf(s.id)===mode);
    const compactChapterTwo=mode==='C'&&selected==='C02'&&!onlyWeak;
    const compactKnowledge=mode==='C'&&['C01','C02'].includes(selected)&&!onlyWeak;
    const all=compactChapterTwo?chapterTwoStudySections:mode==='weak'?[...related.flatMap(s=>s.lessons),...oldChapterOne.lessons.filter(l=>weakCount([l]))]:section.lessons;
    const chapterOne=mode==='C'||mode==='S';
    const visible=mode==='weak'||whole||chapterOne?all:[lesson];
    const filter=mode==='weak'||onlyWeak;
    const rows=rowList(visible,showSource||filter||references.includes(mode)).filter(r=>!filter||weak(r.id));
    const numbers=new Map(rowList(all).map((r,i)=>[r.id,i+1]));
    const readingKey=whole?selected:lesson.id;
    const read=state.records[readingKey]?.read;
    host.innerHTML=`<header class="computer-heading"><h2>数学专项 · 2027新版</h2></header>
    <nav class="computer-chapters" aria-label="数学学习模块">${modules.map(([id,label])=>button(label,'module',id,mode===id)).join('')}</nav>
    ${related.length>1&&mode!=='weak'?`<nav class="computer-chapters" aria-label="切换章节与专项">${related.map(s=>button((mode==='C'?'第 '+Number(s.id.slice(1))+' 章 · ':'专项 '+s.id.slice(1)+' · ')+s.title+(state.records[s.id]?.read?' ✓':''),'section',s.id,s.id===selected)).join('')}</nav>`:''}
    <div class="computer-layout"><aside class="computer-index"><p>${mode==='weak'?'错题小节':'本章目录'}</p>
    ${all.filter(l=>!filter||weakCount([l])).map((l,i)=>`<button type="button" class="computer-section ${l===lesson?'selected':''}" data-math-action="lesson" data-value="${l.id}"><span>${String(i+1).padStart(2,'0')}</span><strong>${h(l.title)}</strong><small>${weakCount([l])?'不会 '+weakCount([l])+' 空':state.records[l.id]?.read?'✓ 已复习':''}</small><small data-lesson-example-progress style="grid-column:2/-1;text-align:start" aria-live="polite"></small></button>`).join('')}</aside>
    <article class="computer-paper ${chapterOne?'math-chapter-one':''}"><div class="computer-section-title">${!chapterOne&&mode!=='weak'&&!whole&&section.title!==lesson.title?`<span>${h(section.title)}</span>`:''}<h3>${h(mode==='weak'?'集中复习错题':chapterOne?(mode==='C'?'第'+Number(section.id.slice(1))+'章　':'专项 '+section.id.slice(1)+'　')+section.title:whole?section.title:lesson.title)}</h3></div>
    ${chapterOne?`<div class="computer-cloze-toolbar chapter-one-toolbar"><div>${button('显示全部答案','show')}${button('重新挖空','hide')}</div><span data-math-pilot-count aria-live="polite">已显示 ${rows.filter(r=>shown.has(r.id)).length} / ${rows.length} 处重点</span><div><label class="computer-weak-filter"><input type="checkbox" data-math-weak ${onlyWeak?'checked':''}>只看本章错题</label>${stamp(selected,mode==='C'?'本章':'本专题',state.records)}</div></div>`:references.includes(mode)?'':`<div class="computer-cloze-toolbar"><div><strong>当前 ${rows.length} 个空</strong><span>已看 ${rows.filter(r=>shown.has(r.id)).length} 个 · 不太会 ${rows.filter(r=>weak(r.id)).length} 个</span></div><div>${mode!=='weak'?`<label class="computer-weak-filter"><input type="checkbox" data-math-weak ${onlyWeak?'checked':''}>只看本章错题</label>`:''}${button('显示全部答案','show')}${button('全部遮住','hide')}${mode==='C'||mode==='S'?`${button(whole?'切换单节精练':'查看整章知识点','whole')}`:''}${mode==='C'||mode==='S'?`<button type="button" class="btn neutral math-review-toggle" data-math-action="stamp" aria-pressed="${!!read}"><span><strong>${read?'已复习完':'标记已复习完'}</strong></span></button>`:''}</div></div>`}
    ${mode==='evidence'?`<p><a href="${refs}#page=549" target="_blank" rel="noopener">查看疑问与原文证据 ↗</a></p>`:''}
    <div class="computer-text computer-reading-flow">${!filter&&mode==='C'&&!compactKnowledge?chapterTable(selected):''}${visible.map(l=>paper(l,numbers,weak,filter,mode==='weak'||whole||chapterOne,state.records)).join('')||'<p class="computer-weak-empty">这里还没有标记错题。</p>'}</div>${chapterOne&&selected!=='C01'&&!compactChapterTwo?`<label class="math-source-switch"><input type="checkbox" data-math-source ${showSource?'checked':''}> 查看主稿参考公式（待与教材核对）</label>`:''}</article></div>`;
    host.classList.toggle('has-math-chapter-one',chapterOne);
    host.classList.toggle('math-r23',mode==='C'&&selected==='C01');
    refreshLessonProgress();
    host.onclick=async event=>{
      const exampleTrigger=event.target.closest('[data-example-c2],[data-example-r23],[data-example-legacy],[data-example-lingyun]');
      if(exampleTrigger){
        if(exampleTrigger.dataset.exampleC2){
          const topic=exampleTrigger.dataset.exampleC2;
          const examples=c2.records.filter(r=>r.topic===topic).map(record=>{
            const content=document.createElement('div');content.className='example-text ml-root math-r23';
            content.innerHTML=record.questionHtml.replace(/src="figures\//g,'src="math-m115/r33/figures/')+'<section class="example-solution"><strong>解：</strong>'+record.solutionHtml.replace(/^(\s*<p>)?\s*解[：:]\s*/, '$1')+'</section>';
            for(const f of [...(record.questionFigures||[]),...(['JY-C2-79-第二节计算7','JC-C2-76-第二节例36','QFW-C2-125-例23'].includes(record.id)?record.figures||[]:[])]){
              if([...content.querySelectorAll('img')].some(img=>img.getAttribute('src')==='math-m115/r33/'+f.file))continue;
              const figure=document.createElement('figure');const image=new Image();image.src='math-m115/r33/'+f.file;image.alt=f.caption||record.id;image.style.maxWidth='100%';figure.append(image);
              if(f.caption){const cap=document.createElement('figcaption');cap.textContent=f.caption;figure.append(cap);}
              if((record.questionFigures||[]).includes(f))content.insertBefore(figure,content.querySelector('.example-solution'));else content.querySelector('.example-solution').append(figure);
            }
            const groups=c2.duplicateRelations.groups.filter(g=>g.ids.includes(record.id));
            if(groups.length){const note=document.createElement('p');note.textContent='同题关联（作答记录独立）：'+groups.flatMap(g=>g.ids.filter(id=>id!==record.id)).join('、');content.append(note);}
            return {source:c2Source(record),content};
          });
          openExamples(exampleTrigger,examples,c2.knowledge[topic].title);return;
        }
        const id=exampleTrigger.dataset.exampleR23;
        const number=Number(exampleTrigger.dataset.exampleLingyun);
        if(number){
          const q=window.LINGYUN_PAPERS.find(p=>p.id==='math4').entries.find(q=>q.n===number&&q.workedExample);
          if(!q)return;
          openExamples(exampleTrigger,[{source:lingyunSource(number),content:lingyunContent(q,'math4'),typeset:true}],'凌云卷例题');
        }else if(id){
          const examples=r23Records(id).map(record=>{
            if(record.lingyun)return {source:r23Source(record),content:lingyunContent(record.lingyun,'math1'),typeset:true};
            const content=document.createElement('div');
            content.className='example-text ml-root';
            content.innerHTML=record.questionHtml+'<section class="example-solution"><strong>解：</strong>'+record.solutionDisplayHtml.replace(/^(\s*<p>)?\s*解[：:]\s*/, '$1')+'</section>';
            // 仅画图题展示额外解答示意图；原题图与资料仍保留。
            for(const f of (['LSX-1-计算5','LSX-1-计算9'].includes(record.id)?record.figures:[])){
              const figure=document.createElement('figure');
              const image=new Image();
              image.src='math-m115/r23/'+f.path;
              image.alt=f.anchor||f.kind;
              figure.append(image);
              if(f.noteHtml){
                const caption=document.createElement('figcaption');
                caption.innerHTML=f.noteHtml;
                figure.append(caption);
              }
              content.lastElementChild.append(figure);
            }
            // 同一题只显示一份解答，历史补充保留在原数据和备份中。
            return {source:r23Source(record),content,typeset:!!record.textbookMethodHtml};
          });
          openExamples(exampleTrigger,examples,r23.knowledge[id].title);
        }else{
          const content=exampleTrigger.parentElement.querySelector('template').content;
          const examples=[...content.children].map(item=>{
            const copy=item.cloneNode(true);
            copy.classList.add('ml-root','example-text');
            copy.querySelectorAll('details').forEach(child=>child.open=true);
            return {source:item.querySelector('h5').textContent,content:copy};
          });
          openExamples(exampleTrigger,examples,'对应例题');
        }
        return;
      }

      const b=event.target.closest('[data-math-action]');
      if(!b)return;
      const {mathAction:action,value}=b.dataset;
      const top=scrollY;
      if(action==='section'||action==='module'){
        if(action==='section')selected=value;
        else{
          mode=value;
          if(value!=='weak')selected=sections.find(s=>moduleOf(s.id)===value).id;
        }
        whole=onlyWeak=false;activeLesson='';
        if(mode!=='weak')void api.save({...merge(api.get()),selected,at:new Date().toISOString()});
        render();return;
      }
      if(action==='lesson'){
        activeLesson=value;render();
        document.getElementById('math-lesson-'+value.replace('/','-'))?.scrollIntoView({block:'start'});return;
      }
      if(action==='whole'){whole=!whole;onlyWeak=false;}
      if(action==='answer'){if(shown.has(value))shown.delete(value);else shown.add(value);}
      if(action==='show'||action==='hide')rows.forEach(r=>action==='show'?shown.add(r.id):shown.delete(r.id));
      if(['answer','show','hide'].includes(action)){refreshPilotAnswers(host,numbers,rows);return;}
      if(action==='stamp'||action==='flag'){
        const latest=merge(api.get()),at=new Date().toISOString();
        const reviewId=value||readingKey;
        if(action==='stamp'&&ids.has(reviewId))latest.records[reviewId]={read:!latest.records[reviewId]?.read,at};
        if(action==='flag')latest.weak[value]={value:!weak(value),at};
        const saved=await api.save(latest);
        if(!b.isConnected)return;
        if(saved===false){b.title='保存失败，请重试';return;}
      }
      render();scrollTo(0,top);
      [...host.querySelectorAll('[data-math-action]')].find(x=>x.dataset.mathAction===action&&x.dataset.value===value)?.focus({preventScroll:true});
    };
    host.onchange=e=>{
      if(e.target.type!=='checkbox')return;
      const source=e.target.hasAttribute('data-math-source');
      if(source)showSource=e.target.checked;else onlyWeak=e.target.checked;
      const y=scrollY;
      render();if(source){host.querySelector('.computer-reading-flow')?.scrollIntoView({block:'start'});}else scrollTo(0,y);host.querySelector(source?'[data-math-source]':'[data-math-weak]')?.focus({preventScroll:true});
    };
  }
  window.MathM115Reader={init:adapter=>{api=adapter;},render,merge};
})();


