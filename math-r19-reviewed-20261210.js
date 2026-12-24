'use strict';
// Verified R19 changes for live IDs. Original source answers, images and attempts remain in the bank.
(()=>{
const patches={
  "CQZSB-AUDIT-773a34fb5dfc8e2d": {
    "stem": "【快/慢】计算极限 \\(\\lim_{x\\to0}(1+3x)^{\\frac{2}{\\sin x}}\\)。",
    "analysis": "取对数2 ln(1+3x)/sin x~6x/sin x→6。\n\nR19 独立推导 · 由原图转录。x近0时1+3x>0，取对数2ln(1+3x)/sin x=6·[ln(1+3x)/(3x)]·[x/sin x]→6，故原极限e⁶。",
    "mathLesson": {
      "steps": [
        "由原图转录。x近0时1+3x>0，取对数2ln(1+3x)/sin x=6·[ln(1+3x)/(3x)]·[x/sin x]→6，故原极限e⁶。"
      ],
      "conclusion": "e^6",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-ab1742f6faea821d": {
    "stem": "【快/慢】计算极限 \\(\\lim_{x\\to0}\\frac{x^3\\cos(1/x)}{1-\\cos x}\\)。",
    "analysis": "1−cos x~x²/2，原式与2x cos(1/x)有同样极限0。\n\nR19 独立推导 · 由原图转录。原式=[x²/(1−cos x)]·x cos(1/x)，第一因子→2，第二因子绝对值≤|x|→0，乘积趋0。",
    "mathLesson": {
      "steps": [
        "由原图转录。原式=[x²/(1−cos x)]·x cos(1/x)，第一因子→2，第二因子绝对值≤|x|→0，乘积趋0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-5e6b2a28f0cd7475": {
    "stem": "计算 \\(\\lim_{x\\to\\infty}\\frac{3x^2+2x}{2x^2+1}\\)。",
    "analysis": "同次有理式取最高次系数比。\n\nR19 独立推导 · 同除x²得(3+2/x)/(2+1/x²)→3/2。",
    "mathLesson": {
      "steps": [
        "同除x²得(3+2/x)/(2+1/x²)→3/2。"
      ],
      "conclusion": "3/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-03ab7ade4d3d7e9f": {
    "stem": "计算 \\(\\lim_{x\\to0}\\frac{\\sqrt{1+x}-\\sqrt{1-x}}x\\)。",
    "analysis": "有理化后为2/(√(1+x)+√(1−x))→1。\n\nR19 独立推导 · 有理化得2/[√(1+x)+√(1−x)]→1。",
    "mathLesson": {
      "steps": [
        "有理化得2/[√(1+x)+√(1−x)]→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-2dc909aee576bfe2": {
    "stem": "计算 \\(\\lim_{x\\to0}(\\frac1{x+1})^{\\frac1x+1}\\)。",
    "analysis": "取对数−(1/x+1)ln(1+x)→−1。\n\nR19 独立推导 · 取对数−(1+x)ln(1+x)/x→−1；底数近0时为正，故e^(−1)。",
    "mathLesson": {
      "steps": [
        "取对数−(1+x)ln(1+x)/x→−1；底数近0时为正，故e^(−1)。"
      ],
      "conclusion": "e^(−1)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0e14d6a53a8bffe6": {
    "stem": "当 \\(x\\to0\\) 时，\\((1-ax^2)^{1/4}-1\\) 与 \\(x\\sin x\\) 是等价无穷小，求 \\(a\\)。",
    "analysis": "四次根式减1~−ax²/4，x sin x~x²。\n\nR19 独立推导 · 令u=−ax²；分子=−ax²/4+o(x²)，分母=x²+o(x²)，比值→−a/4=1，故a=−4。",
    "mathLesson": {
      "steps": [
        "令u=−ax²；分子=−ax²/4+o(x²)，分母=x²+o(x²)，比值→−a/4=1，故a=−4。"
      ],
      "conclusion": "a=−4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-59707468109a4d74": {
    "stem": "若\\(\\lim_{x\\to2}f(x)\\)存在，且满足\\(f(x)=x^2+e^{2x}+2\\lim_{x\\to2}f(x)\\)，则\\(\\lim_{x\\to2}f(x)=\\)____。",
    "analysis": "令L=lim[x→2]f(x)，代入关系得L=4+e⁴+2L。\n\nR19 独立推导 · 设L=lim(x→2)f(x)，取极限得L=4+e⁴+2L，故L=−4−e⁴。",
    "mathLesson": {
      "steps": [
        "设L=lim(x→2)f(x)，取极限得L=4+e⁴+2L，故L=−4−e⁴。"
      ],
      "conclusion": "−4−e^4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-bbb42237d00f2703": {
    "stem": "设 \\(f(x)=\\begin{cases}\\frac{\\sin3x}{x},&x<0\\\\a+5,&x\\ge0\\end{cases}\\)，已知 \\(\\lim_{x\\to0}f(x)\\) 存在，求 \\(a\\)。",
    "analysis": "左极限sin3x/x→3，右极限a+5，令其相等。\n\nR19 独立推导 · 左极限3lim sin(3x)/(3x)=3；右极限a+5，令相等得a=−2。",
    "mathLesson": {
      "steps": [
        "左极限3lim sin(3x)/(3x)=3；右极限a+5，令相等得a=−2。"
      ],
      "conclusion": "a=−2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-cf2368354faef8fc": {
    "stem": "计算 \\(\\lim_{x\\to\\infty}\\frac{2x^3+1}{3x^2-4}\\sin\\frac1x\\)。",
    "analysis": "sin(1/x)~1/x，与有理式相乘后取最高次系数比2/3。\n\nR19 独立推导 · 拆为[(2+1/x³)/(3−4/x²)]·[sin(1/x)/(1/x)]→2/3。",
    "mathLesson": {
      "steps": [
        "拆为[(2+1/x³)/(3−4/x²)]·[sin(1/x)/(1/x)]→2/3。"
      ],
      "conclusion": "2/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0f0b7ddcf304479f": {
    "stem": "计算 \\(\\lim_{x\\to1}\\frac{x^2+x-2}{x-1}\\)。",
    "analysis": "x²+x−2=(x−1)(x+2)，约分后代入1。\n\nR19 独立推导 · 分子=(x−1)(x+2)，约去x−1后趋于3。",
    "mathLesson": {
      "steps": [
        "分子=(x−1)(x+2)，约去x−1后趋于3。"
      ],
      "conclusion": "3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-39b2bef242b32ddf": {
    "stem": "计算 \\(\\lim_{x\\to0}\\frac{\\tan2x}{\\sin3x}\\)。",
    "options": {
      "A": "\\(2/3\\)",
      "B": "\\(3/2\\)",
      "C": "\\(1/3\\)",
      "D": "2"
    },
    "analysis": "tan2x~2x，sin3x~3x。\n\nR19 独立推导 · (2/3)[tan(2x)/(2x)]/[sin(3x)/(3x)]→2/3，选A。",
    "mathLesson": {
      "steps": [
        "(2/3)[tan(2x)/(2x)]/[sin(3x)/(3x)]→2/3，选A。"
      ],
      "conclusion": "A",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a4b67aa15d7868a4": {
    "stem": "设 \\(f(x)=\\begin{cases}-x^2-3x+a,&x<0\\\\2+\\ln(1+x),&x\\ge0\\end{cases}\\)，且 \\(\\lim_{x\\to0}f(x)\\) 存在，求 \\(a\\)。",
    "analysis": "左极限a，右极限2+ln1=2。\n\nR19 独立推导 · 左极限a，右极限2+ln1=2；故a=2。",
    "mathLesson": {
      "steps": [
        "左极限a，右极限2+ln1=2；故a=2。"
      ],
      "conclusion": "a=2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-f4131cba79e06293": {
    "stem": "计算极限\\(\\lim_{x\\to0^+}x^{\\sin x}\\)。",
    "analysis": "x^(sin x)=exp(sin x·ln x)，x→0⁺时sin x·ln x~x ln x→0。\n\nR19 独立推导 · x>0，取对数：sin x·ln x=(sin x/x)·(x ln x)。第一因子→1，第二因子由洛必达 ln x/(1/x)→0，故原极限=e⁰=1。",
    "mathLesson": {
      "steps": [
        "x>0，取对数：sin x·ln x=(sin x/x)·(x ln x)。第一因子→1，第二因子由洛必达 ln x/(1/x)→0，故原极限=e⁰=1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-572956ebe4519362": {
    "stem": "计算极限\\(\\lim_{x\\to0^+}\\frac{\\ln\\sin2x}{\\ln\\sin3x}\\)。",
    "analysis": "ln sin2x=ln x+ln2+o(1)，ln sin3x=ln x+ln3+o(1)，主导项都是ln x，商趋于1。\n\nR19 独立推导 · x→0⁺时两对数均趋−∞，应用洛必达：比值导数=(2 cos2x/sin2x)/(3 cos3x/sin3x)=(2/3)·(cos2x/cos3x)·(sin3x/sin2x)→1。",
    "mathLesson": {
      "steps": [
        "x→0⁺时两对数均趋−∞，应用洛必达：比值导数=(2 cos2x/sin2x)/(3 cos3x/sin3x)=(2/3)·(cos2x/cos3x)·(sin3x/sin2x)→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-4ae0b967a3ce1f7b": {
    "stem": "计算 \\(\\lim_{x\\to0^+}x^3\\ln x\\)。",
    "analysis": "x³ln x=ln x/x^(−3)，用洛必达或幂胜对数可得0。\n\nR19 独立推导 · 化为ln x/(x^(−3))，为−∞/∞型；洛必达得(1/x)/(−3/x⁴)=−x³/3→0。",
    "mathLesson": {
      "steps": [
        "化为ln x/(x^(−3))，为−∞/∞型；洛必达得(1/x)/(−3/x⁴)=−x³/3→0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-4d1bf18f68ee891a": {
    "stem": "计算极限\\(\\lim_{x\\to0}\\left(\\frac1{x^2}-\\frac1{x\\tan x}\\right)\\)。",
    "analysis": "通分为(tan x−x)/(x² tan x)，用tan x−x~x³/3。\n\nR19 独立推导 · 通分后为(tan x−x)/(x² tan x)；tan x∼x，因此只需计算(tan x−x)/x³的极限。洛必达得tan²x/(3x²)→1/3。",
    "mathLesson": {
      "steps": [
        "通分后为(tan x−x)/(x² tan x)；tan x∼x，因此只需计算(tan x−x)/x³的极限。洛必达得tan²x/(3x²)→1/3。"
      ],
      "conclusion": "1/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0f5211ca07f24215": {
    "stem": "计算 \\(\\lim_{x\\to0}\\frac{\\arcsin\\frac{x}{\\sqrt{1-x^2}}}{\\ln(1-x)}\\)。",
    "analysis": "arcsin[x/√(1−x²)]~x，ln(1−x)~−x。\n\nR19 独立推导 · 令u=x/√(1−x²)→0，零点附近arcsin定义良好。arcsin u/u→1，u/x→1，ln(1−x)/x→−1，商极限−1。",
    "mathLesson": {
      "steps": [
        "令u=x/√(1−x²)→0，零点附近arcsin定义良好。arcsin u/u→1，u/x→1，ln(1−x)/x→−1，商极限−1。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-d5c7c94ae0bdc792": {
    "stem": "计算 \\(\\lim_{x\\to\\infty}\\frac{x+\\arctan x}{x-\\arctan x}\\)。",
    "analysis": "x→∞时arctan x有界，分子分母同除以x，均趋于1。\n\nR19 独立推导 · arctan x有界；同除x，得[1+arctan x/x]/[1−arctan x/x]→1。",
    "mathLesson": {
      "steps": [
        "arctan x有界；同除x，得[1+arctan x/x]/[1−arctan x/x]→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-afe3e9040bb027f0": {
    "stem": "当 \\(x\\to0\\) 时，\\((1+ax^2)^{1/3}-1\\) 与 \\(1-\\cos x\\) 是等价无穷小，求 \\(a\\)。",
    "analysis": "(1+ax²)^(1/3)−1~ax²/3，与1−cos x~x²/2等价，得a/3=1/2。\n\nR19 独立推导 · 分子=ax²/3+o(x²)，分母=x²/2+o(x²)，比值2a/3=1，a=3/2。",
    "mathLesson": {
      "steps": [
        "分子=ax²/3+o(x²)，分母=x²/2+o(x²)，比值2a/3=1，a=3/2。"
      ],
      "conclusion": "a=3/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-eb265d4e6c6208b7": {
    "stem": "计算极限\\(\\lim_{x\\to+\\infty}\\frac{\\sqrt{x}\\cos x}{x+1}\\)。",
    "analysis": "|∛x cos x/(x+1)|≤|x|^(1/3)/|x+1|→0。\n\nR19 独立推导 · 绝对值≤√x/(x+1)=1/(√x+1/√x)→0，由夹逼得0。",
    "mathLesson": {
      "steps": [
        "绝对值≤√x/(x+1)=1/(√x+1/√x)→0，由夹逼得0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-30c4b5eda3e0bc3f": {
    "stem": "计算 \\(\\lim_{x\\to0}(1+2\\sin x)^{1/x}\\)。",
    "analysis": "取对数ln(1+2sin x)/x~2sin x/x→2。\n\nR19 独立推导 · 取对数ln(1+2sin x)/x→2；底数近0时正，指数连续得e²。",
    "mathLesson": {
      "steps": [
        "取对数ln(1+2sin x)/x→2；底数近0时正，指数连续得e²。"
      ],
      "conclusion": "e²",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-5d2ac346161f4e32": {
    "stem": "计算 \\(\\lim_{x\\to\\infty}(\\frac{x^2-2x+1}{x^2-x+2})^{3x}\\)。",
    "analysis": "底数=1−(x+1)/(x²−x+2)，乘指数3x后对数极限−3。\n\nR19 独立推导 · 底数=1+u，u=(−x−1)/(x²−x+2)→0，3xu→−3。取对数3x ln(1+u)→−3，原极限e^(−3)。",
    "mathLesson": {
      "steps": [
        "底数=1+u，u=(−x−1)/(x²−x+2)→0，3xu→−3。取对数3x ln(1+u)→−3，原极限e^(−3)。"
      ],
      "conclusion": "e^(−3)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-737a9c6f735930f7": {
    "stem": "计算 \\(\\lim_{x\\to2}(\\frac x2)^{1/(x-2)}\\)。",
    "analysis": "ln(x/2)/(x−2)~(x−2)/(2(x−2))→1/2。\n\nR19 独立推导 · 令t=(x−2)/2，底数1+t近2时正；ln(1+t)/(2t)→1/2，故√e。",
    "mathLesson": {
      "steps": [
        "令t=(x−2)/2，底数1+t近2时正；ln(1+t)/(2t)→1/2，故√e。"
      ],
      "conclusion": "√e",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-6aebf45617fe9ec0": {
    "stem": "已知 \\(\\lim_{x\\to+\\infty}(\\frac{x+a}{x-a})^x=9\\)，求 \\(a\\)。",
    "analysis": "对数极限2a，e^(2a)=9。\n\nR19 独立推导 · 底数=1+2a/(x−a)，取对数极限2a（a=0时恒为0），故e^(2a)=9，a=ln3。",
    "mathLesson": {
      "steps": [
        "底数=1+2a/(x−a)，取对数极限2a（a=0时恒为0），故e^(2a)=9，a=ln3。"
      ],
      "conclusion": "a=ln3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-44dd136011840c2a": {
    "stem": "计算 \\(\\lim_{n\\to\\infty}\\frac{(2n-1)^3(3n+2)^{97}}{(3n+1)^{100}}\\)。",
    "analysis": "总次数100，最高次系数2³·3⁹⁷/3¹⁰⁰=8/27。\n\nR19 独立推导 · 分子分母同除n^100，得(2−1/n)^3(3+2/n)^97/(3+1/n)^100→8/27。",
    "mathLesson": {
      "steps": [
        "分子分母同除n^100，得(2−1/n)^3(3+2/n)^97/(3+1/n)^100→8/27。"
      ],
      "conclusion": "8/27",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-cef3e5965994d9bc": {
    "stem": "计算 \\(\\lim_{n\\to\\infty}\\frac{3^n+7^{n+1}}{2^n+7^n}\\)。",
    "analysis": "同除以7^n，分子7^(n+1)/7^n=7。\n\nR19 独立推导 · 同除7^n，[(3/7)^n+7]/[(2/7)^n+1]→7。",
    "mathLesson": {
      "steps": [
        "同除7^n，[(3/7)^n+7]/[(2/7)^n+1]→7。"
      ],
      "conclusion": "7",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-c4ba163d5ae5a9df": {
    "stem": "计算 \\(\\lim_{x\\to+\\infty}x(\\sqrt{x^2+1}-x)\\)。",
    "analysis": "有理化后为x/[√(x²+1)+x]，x→+∞时得1/2。\n\nR19 独立推导 · 有理化得x/(√(x²+1)+x)=1/(√(1+1/x²)+1)→1/2。",
    "mathLesson": {
      "steps": [
        "有理化得x/(√(x²+1)+x)=1/(√(1+1/x²)+1)→1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-11a014addd624646": {
    "stem": "计算 \\(\\lim_{x\\to1}(\\frac1{1-x}-\\frac3{1-x^3})\\)。",
    "analysis": "1−x³=(1−x)(1+x+x²)，通分并约去1−x后为−(x+2)/(x²+x+1)，代入1。\n\nR19 独立推导 · 通分得(x²+x−2)/[(1−x)(1+x+x²)]=−(x+2)/(1+x+x²)→−1。",
    "mathLesson": {
      "steps": [
        "通分得(x²+x−2)/[(1−x)(1+x+x²)]=−(x+2)/(1+x+x²)→−1。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-f2d83c749104cc87": {
    "stem": "计算极限\\(\\lim_{x\\to1}\\frac{\\sqrt{3x+1}-2}{x^2-1}\\)。",
    "analysis": "有理化，分子3(x−1)，再约去分母(x−1)(x+1)，代入1。\n\nR19 独立推导 · 分子有理化并约去x−1，原式=3/[(x+1)(√(3x+1)+2)]→3/(2×4)=3/8。",
    "mathLesson": {
      "steps": [
        "分子有理化并约去x−1，原式=3/[(x+1)(√(3x+1)+2)]→3/(2×4)=3/8。"
      ],
      "conclusion": "3/8",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-c109ce264d73fe11": {
    "stem": "计算 \\(\\lim_{x\\to1}(\\frac1{x-1}-\\frac2{x^2-1})\\)。",
    "analysis": "通分为1/(x+1)，再令x→1。\n\nR19 独立推导 · 通分得(x+1−2)/[(x−1)(x+1)]=1/(x+1)→1/2。",
    "mathLesson": {
      "steps": [
        "通分得(x+1−2)/[(x−1)(x+1)]=1/(x+1)→1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-28e56f647dc222f9": {
    "stem": "计算 \\(\\lim_{x\\to4}\\frac{x^2-7x+12}{x^2-5x+4}\\)。",
    "analysis": "约去x−4，得(x−3)/(x−1)，代入4。\n\nR19 独立推导 · 因式分解(x−3)(x−4)/[(x−1)(x−4)]，约分后趋(4−3)/(4−1)=1/3。",
    "mathLesson": {
      "steps": [
        "因式分解(x−3)(x−4)/[(x−1)(x−4)]，约分后趋(4−3)/(4−1)=1/3。"
      ],
      "conclusion": "1/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a1f3a67520911a2e": {
    "stem": "已知极限\\(\\lim_{x\\to1}\\frac{x^2+ax+6}{1-x}=5\\)，求\\(a\\)。",
    "analysis": "有限极限要求1+a+6=0，解得−7；约分后极限确为5。\n\nR19 独立推导 · 有限极限要求1+a+6=0，故a=−7。代回：x²−7x+6=(x−1)(x−6)，原式=6−x→5，满足原条件。",
    "mathLesson": {
      "steps": [
        "有限极限要求1+a+6=0，故a=−7。代回：x²−7x+6=(x−1)(x−6)，原式=6−x→5，满足原条件。"
      ],
      "conclusion": "a=−7",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-8d5ab21694e8a785": {
    "stem": "设\\(f(x)=\\begin{cases}1+x,&x\\le1,\\\\2-x,&x>1\\end{cases}\\)，则函数在\\(x=1\\)处（ ）。",
    "options": {
      "A": "\\(\\lim_{x\\to1^-}f(x)\\)不存在",
      "B": "\\(\\lim_{x\\to1^+}f(x)\\)不存在",
      "C": "\\(\\lim_{x\\to1^-}f(x)\\ne\\lim_{x\\to1^+}f(x)\\)",
      "D": "以上都不对"
    },
    "analysis": "左支1+x在1处趋于2，右支2−x趋于1，两侧极限不等。\n\nR19 独立推导 · 左极限2，右极限1，二者各自存在但不相等，故C。",
    "mathLesson": {
      "steps": [
        "左极限2，右极限1，二者各自存在但不相等，故C。"
      ],
      "conclusion": "C",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-34bc20153a8c2470": {
    "stem": "已知 \\(f(x)=\\begin{cases}a+\\sin2x,&x<0\\\\x+2,&x\\ge0\\end{cases}\\)，且 \\(\\lim_{x\\to0}f(x)\\) 存在，求 \\(a\\)。",
    "analysis": "左支a+sin2x趋于a，右支x+2趋于2。\n\nR19 独立推导 · 左右极限分别a、2；相等得a=2。",
    "mathLesson": {
      "steps": [
        "左右极限分别a、2；相等得a=2。"
      ],
      "conclusion": "a=2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-4b9291c23a597ab8": {
    "stem": "若\\(\\lim_{x\\to1}f(x)\\)存在，且\\(f(x)=2x^2+2\\lim_{x\\to1}f(x)\\)，求\\(f(x)\\)。",
    "analysis": "令L=lim[x→1]f(x)，得L=2+2L，故L=−2。\n\nR19 独立推导 · 设L=lim(x→1)f(x)，取极限L=2+2L，故L=−2。代回f(x)=2x²−4。",
    "mathLesson": {
      "steps": [
        "设L=lim(x→1)f(x)，取极限L=2+2L，故L=−2。代回f(x)=2x²−4。"
      ],
      "conclusion": "f(x)=2x²−4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-8f3909070e629742": {
    "stem": "若\\(\\lim_{x\\to x_0}f(x)\\)存在，则\\(f(x)\\)在点\\(x_0\\)处（ ）。",
    "options": {
      "A": "一定有定义",
      "B": "一定没有定义",
      "C": "可以有定义，也可以没有定义",
      "D": "以上都不对"
    },
    "analysis": "极限只取决于去心邻域，与该点是否定义无必然关系。\n\nR19 独立推导 · 极限只取决于去心邻域内的函数值，不要求f(x₀)存在。例如f(x)=1在x₀处可定义为1，也可仅定义于x≠x₀，两者极限均为1，故C。",
    "mathLesson": {
      "steps": [
        "极限只取决于去心邻域内的函数值，不要求f(x₀)存在。例如f(x)=1在x₀处可定义为1，也可仅定义于x≠x₀，两者极限均为1，故C。"
      ],
      "conclusion": "C",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a11c90ac0b3a4f5a": {
    "stem": "当\\(x\\to0\\)时，\\(\\arcsin x^3\\)是\\(1-\\sqrt{1-2x^3}\\)的（ ）。",
    "options": {
      "A": "高阶无穷小",
      "B": "低阶无穷小",
      "C": "同阶但非等价无穷小",
      "D": "等价无穷小"
    },
    "analysis": "arcsin(x³)~x³，1−√(1−2x³)~x³，商趋于1。\n\nR19 独立推导 · arcsin(x³)∼x³；1−√(1−2x³)=2x³/(1+√(1−2x³))∼x³，比值→1，故等价无穷小D。",
    "mathLesson": {
      "steps": [
        "arcsin(x³)∼x³；1−√(1−2x³)=2x³/(1+√(1−2x³))∼x³，比值→1，故等价无穷小D。"
      ],
      "conclusion": "D",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0999fe2e487f9c16": {
    "stem": "当\\(x\\to0\\)时，\\(\\ln(1+kx^2)\\)与\\(1-\\cos x\\)为等价无穷小，则常数\\(k\\)的值为（ ）。",
    "options": {
      "A": "\\(\\frac14\\)",
      "B": "\\(\\frac12\\)",
      "C": "1",
      "D": "2"
    },
    "analysis": "ln(1+kx²)~kx²，与x²/2等价要求k=1/2。\n\nR19 独立推导 · 若k=0则不等价；否则ln(1+kx²)∼kx²，1−cos x∼x²/2，比值→2k，令2k=1得k=1/2，选B。",
    "mathLesson": {
      "steps": [
        "若k=0则不等价；否则ln(1+kx²)∼kx²，1−cos x∼x²/2，比值→2k，令2k=1得k=1/2，选B。"
      ],
      "conclusion": "B（1/2）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-bfd9ad61f2035578": {
    "stem": "求极限\\(\\lim_{x\\to\\infty}\\frac{x}{x^2+1}(2+\\cos x)\\)。",
    "analysis": "x/(x²+1)→0，(2+cos x)有界。\n\nR19 独立推导 · x/(x²+1)→0，|2+cos x|≤3，故有界量乘无穷小趋0。",
    "mathLesson": {
      "steps": [
        "x/(x²+1)→0，|2+cos x|≤3，故有界量乘无穷小趋0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-accc5944416da211": {
    "stem": "求极限\\(\\lim_{x\\to+\\infty}\\left(\\frac2\\pi\\arctan x\\right)^x\\)。",
    "analysis": "arctan x=π/2−1/x+o(1/x)，底数=1−2/(πx)+o(1/x)，取对数得−2/π。\n\nR19 独立推导 · x>0时arctan x=π/2−arctan(1/x)。令u=−(2/π)arctan(1/x)→0，则xu→−2/π；底数1+u最终为正，x ln(1+u)→−2/π，故原极限=e^(−2/π)。",
    "mathLesson": {
      "steps": [
        "x>0时arctan x=π/2−arctan(1/x)。令u=−(2/π)arctan(1/x)→0，则xu→−2/π；底数1+u最终为正，x ln(1+u)→−2/π，故原极限=e^(−2/π)。"
      ],
      "conclusion": "e^(−2/π)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-90abe6aa443efa6d": {
    "stem": "计算 \\(\\lim_{x\\to\\pi/2}(1+\\cos x)^{3\\sec x}\\)。",
    "analysis": "u=cos x→0，3ln(1+u)/u→3。\n\nR19 独立推导 · 底数为正，取对数3ln(1+cos x)/cos x→3，故e³。",
    "mathLesson": {
      "steps": [
        "底数为正，取对数3ln(1+cos x)/cos x→3，故e³。"
      ],
      "conclusion": "e³",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-db00c768bd97f8b8": {
    "stem": "求极限\\(\\lim_{x\\to0}\\left(\\frac1x-\\frac1{e^x-1}\\right)\\)。",
    "analysis": "1/(e^x−1)=1/x−1/2+O(x)，相减为1/2。\n\nR19 独立推导 · 通分为(e^x−1−x)/[x(e^x−1)]。分母∼x²；分子除以x²应用洛必达得(e^x−1)/(2x)→1/2，故原极限1/2。",
    "mathLesson": {
      "steps": [
        "通分为(e^x−1−x)/[x(e^x−1)]。分母∼x²；分子除以x²应用洛必达得(e^x−1)/(2x)→1/2，故原极限1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-d4b99109f993659e": {
    "stem": "计算 \\(\\lim_{x\\to\\pi}(x-\\pi)\\cos\\frac1{x-\\pi}\\)。",
    "analysis": "|cos[1/(x−π)]|≤1，与趋零的x−π相乘。\n\nR19 独立推导 · 绝对值≤|x−π|→0，夹逼得0。",
    "mathLesson": {
      "steps": [
        "绝对值≤|x−π|→0，夹逼得0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-8cc1dcbe75af1c0f": {
    "stem": "计算 \\(\\lim_{n\\to\\infty}\\frac{2^n+4^n}{3^n+4^n}\\)。",
    "analysis": "同除以4^n，两个较小底数的比值幂趋零。\n\nR19 独立推导 · 同除4^n得[(1/2)^n+1]/[(3/4)^n+1]→1。",
    "mathLesson": {
      "steps": [
        "同除4^n得[(1/2)^n+1]/[(3/4)^n+1]→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-979c49e940bcd4d8": {
    "stem": "求极限\\(\\lim_{x\\to0}\\frac{x-\\sin2x}{x}\\)。",
    "analysis": "原式1−sin2x/x，极限1−2=−1。\n\nR19 独立推导 · 原式=1−2·sin(2x)/(2x)→1−2=−1。",
    "mathLesson": {
      "steps": [
        "原式=1−2·sin(2x)/(2x)→1−2=−1。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e6c10398a7ee52de": {
    "stem": "计算 \\(\\lim_{n\\to\\infty}(\\frac1{\\sqrt{4n^2+1}}+\\frac1{\\sqrt{4n^2+2}}+\\cdots+\\frac1{\\sqrt{4n^2+n}})\\)。",
    "analysis": "n项和夹在n/√(4n²+n)与n/√(4n²+1)之间，两端均趋于1/2。\n\nR19 独立推导 · 设和为S_n，n/√(4n²+n)≤S_n≤n/√(4n²+1)。两端分别=1/√(4+1/n)、1/√(4+1/n²)，同趋1/2。",
    "mathLesson": {
      "steps": [
        "设和为S_n，n/√(4n²+n)≤S_n≤n/√(4n²+1)。两端分别=1/√(4+1/n)、1/√(4+1/n²)，同趋1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-d905e9e6c3932439": {
    "stem": "设 \\(\\lim_{x\\to\\infty}(\\frac{x^2+x+1}{x}-ax-b)=0\\)，求 \\(a,b\\)。",
    "analysis": "原式=(1−a)x+1−b+1/x，消去发散项和常数项。\n\nR19 独立推导 · 原式=(1−a)x+(1−b)+1/x。有限极限要求a=1，再由极限0得b=1。",
    "mathLesson": {
      "steps": [
        "原式=(1−a)x+(1−b)+1/x。有限极限要求a=1，再由极限0得b=1。"
      ],
      "conclusion": "a=1，b=1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-b6e42d6394ad0227": {
    "stem": "计算极限\\(\\lim_{x\\to0}\\left[\\frac2{\\ln(1+x)}-\\frac2x\\right]\\)。",
    "analysis": "1/ln(1+x)=1/x+1/2+O(x)，乘2再减2/x得1。\n\nR19 独立推导 · 通分为2[x−ln(1+x)]/[x ln(1+x)]。分母∼x²；分子除以x²应用洛必达得2[1−1/(1+x)]/(2x)=1/(1+x)→1。",
    "mathLesson": {
      "steps": [
        "通分为2[x−ln(1+x)]/[x ln(1+x)]。分母∼x²；分子除以x²应用洛必达得2[1−1/(1+x)]/(2x)=1/(1+x)→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9ed9e51bf19b44ee": {
    "stem": "求极限\\(\\lim_{x\\to2}\\frac{\\tan(x^2-4)}{x^2+x-6}\\)。",
    "analysis": "tan(x²−4)~x²−4，约分后为(x+2)/(x+3)，代入2。\n\nR19 独立推导 · 令u=x²−4→0，原式=(tan u/u)·[(x+2)/(x+3)]→1×4/5。",
    "mathLesson": {
      "steps": [
        "令u=x²−4→0，原式=(tan u/u)·[(x+2)/(x+3)]→1×4/5。"
      ],
      "conclusion": "4/5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-fc8543e840e81167": {
    "stem": "计算 \\(\\lim_{x\\to+\\infty}\\sqrt{x}(\\sqrt{x+2}-\\sqrt{x-3})\\)。",
    "analysis": "有理化得5√x/(√(x+2)+√(x−3))→5/2。\n\nR19 独立推导 · 有理化得5√x/(√(x+2)+√(x−3))=5/[√(1+2/x)+√(1−3/x)]→5/2。",
    "mathLesson": {
      "steps": [
        "有理化得5√x/(√(x+2)+√(x−3))=5/[√(1+2/x)+√(1−3/x)]→5/2。"
      ],
      "conclusion": "5/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-d904f9737457b6ac": {
    "stem": "计算 \\(\\lim_{x\\to2}(\\frac1{x^2-3x+2}-\\frac1{x-2})\\)。",
    "analysis": "通分约分得−1/(x−1)，代入2。\n\nR19 独立推导 · 通分得[1−(x−1)]/[(x−1)(x−2)]=−1/(x−1)→−1。",
    "mathLesson": {
      "steps": [
        "通分得[1−(x−1)]/[(x−1)(x−2)]=−1/(x−1)→−1。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-73ce38288829d87b": {
    "stem": "计算 \\(\\lim_{x\\to0}\\frac{\\sqrt{1-2x}-\\sqrt{1+2x}}x\\)。",
    "analysis": "有理化后为−4/[√(1−2x)+√(1+2x)]，令x→0。\n\nR19 独立推导 · 有理化得−4/[√(1−2x)+√(1+2x)]→−2。",
    "mathLesson": {
      "steps": [
        "有理化得−4/[√(1−2x)+√(1+2x)]→−2。"
      ],
      "conclusion": "−2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a72fb1896362b71a": {
    "stem": "计算 \\(\\lim_{x\\to\\infty}\\frac{3x-4}{x^2-x+3}\\)。",
    "analysis": "分母比分子高一次。\n\nR19 独立推导 · 同除x²得(3/x−4/x²)/(1−1/x+3/x²)→0。",
    "mathLesson": {
      "steps": [
        "同除x²得(3/x−4/x²)/(1−1/x+3/x²)→0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e461bcecc6e83385": {
    "stem": "计算 \\(\\lim_{x\\to\\infty}\\frac{(2x-1)^3(3x-2)^2}{(x+1)^5}\\)。",
    "analysis": "同次多项式最高次系数比2³·3²=72。\n\nR19 独立推导 · 同除x⁵，得(2−1/x)^3(3−2/x)^2/(1+1/x)^5→2³·3²=72。",
    "mathLesson": {
      "steps": [
        "同除x⁵，得(2−1/x)^3(3−2/x)^2/(1+1/x)^5→2³·3²=72。"
      ],
      "conclusion": "72",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9b57d56be0dbf8fe": {
    "stem": "计算 \\(\\lim_{x\\to2}\\frac{x^3+1}{x^2+2x+6}\\)。",
    "analysis": "在x=2处直接代入，分子9、分母14。\n\nR19 独立推导 · 分母在2为14≠0，直接代入得9/14。",
    "mathLesson": {
      "steps": [
        "分母在2为14≠0，直接代入得9/14。"
      ],
      "conclusion": "9/14",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-c169af57d8d48986": {
    "stem": "计算 \\(\\lim_{x\\to0}\\frac{x^3+4x^2-2x}{x^2-x}\\)。",
    "analysis": "约去因子x，得(x²+4x−2)/(x−1)，再代入0。\n\nR19 独立推导 · 约去x得(x²+4x−2)/(x−1)→2。",
    "mathLesson": {
      "steps": [
        "约去x得(x²+4x−2)/(x−1)→2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-35aec9e4504a9dc8": {
    "stem": "已知 \\(f(x)=\\begin{cases}x^2-1,&x<0\\\\2x+a,&x>0\\end{cases}\\)，若 \\(\\lim_{x\\to0}f(x)\\) 存在，求 \\(a\\)。",
    "options": {
      "A": "−1",
      "B": "0",
      "C": "1",
      "D": "2"
    },
    "analysis": "左极限x²−1→−1，右极限2x+a→a。\n\nR19 独立推导 · 左极限−1，右极限a，故a=−1，选A。",
    "mathLesson": {
      "steps": [
        "左极限−1，右极限a，故a=−1，选A。"
      ],
      "conclusion": "A",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-b84708c20765f74a": {
    "stem": "已知\\(\\lim_{x\\to1}f(x)\\)存在，且\\(f(x)=\\arctan x+x^2-\\lim_{x\\to1}f(x)\\)，求\\(f(x)\\)。",
    "analysis": "令L=lim[x→1]f(x)，得L=π/4+1−L，L=π/8+1/2，再代回。\n\nR19 独立推导 · 设L=lim(x→1)f(x)，取极限L=π/4+1−L，故L=π/8+1/2。代回得f(x)=arctan x+x²−π/8−1/2。",
    "mathLesson": {
      "steps": [
        "设L=lim(x→1)f(x)，取极限L=π/4+1−L，故L=π/8+1/2。代回得f(x)=arctan x+x²−π/8−1/2。"
      ],
      "conclusion": "f(x)=arctan x+x²−π/8−1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-1365a30a043ea4": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 D。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 左极限为 sin0+1=1，右极限为 cos0−1=0；左右极限不等，故双侧极限不存在。f(0)=0 与极限存在性无关。",
    "mathLesson": {
      "steps": [
        "左极限为 sin0+1=1，右极限为 cos0−1=0；左右极限不等，故双侧极限不存在。f(0)=0 与极限存在性无关。"
      ],
      "conclusion": "D（不存在）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a1aebbc1d58757": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 A。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子x²−2x+1=(x−1)²；分母x³−1=(x−1)(x²+x+1)。约去x−1后得(x−1)/(x²+x+1)，x→1时趋于0。",
    "mathLesson": {
      "steps": [
        "分子x²−2x+1=(x−1)²；分母x³−1=(x−1)(x²+x+1)。约去x−1后得(x−1)/(x²+x+1)，x→1时趋于0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-9f5066901c8d14": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 A。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 通分：1/x−1/[x(x+1)]=[(x+1)−1]/[x(x+1)]=1/(x+1)，故x→0时极限为1。",
    "mathLesson": {
      "steps": [
        "通分：1/x−1/[x(x+1)]=[(x+1)−1]/[x(x+1)]=1/(x+1)，故x→0时极限为1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-3df7696f47a373": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 A。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 展开分子：(2x²+1)(x+1)=2x³+2x²+x+1。除以x³得2+2/x+1/x²+1/x³，x→∞时趋于2。",
    "mathLesson": {
      "steps": [
        "展开分子：(2x²+1)(x+1)=2x³+2x²+x+1。除以x³得2+2/x+1/x²+1/x³，x→∞时趋于2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-359c9ff95f6d37": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 C。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令t=1/x，则x→∞时t→0，x sin(1/x)=sin t/t→1。",
    "mathLesson": {
      "steps": [
        "令t=1/x，则x→∞时t→0，x sin(1/x)=sin t/t→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-ae57c628a511b6": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 D。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 利用重要极限：(1+x)^(1/x)→e，因此(1+x)^(3/x)=[(1+x)^(1/x)]³→e³。",
    "mathLesson": {
      "steps": [
        "利用重要极限：(1+x)^(1/x)→e，因此(1+x)^(3/x)=[(1+x)^(1/x)]³→e³。"
      ],
      "conclusion": "e^3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-18f2097e326313": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第1页逐题对应；正确答案为 C。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 当x→0时，ln(1+5x)~5x，arctan(2x)~2x，故比值趋于5/2。",
    "mathLesson": {
      "steps": [
        "当x→0时，ln(1+5x)~5x，arctan(2x)~2x，故比值趋于5/2。"
      ],
      "conclusion": "5/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a449c6107ddd51": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第2页逐题对应；正确答案为 A。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 若分式在x→1时极限存在且有限，分母趋于0时分子必须趋于0。代入x=1得1+a−2=0，所以a=1。代回后分子=(x−1)(x+2)，极限为3，确实存在。",
    "mathLesson": {
      "steps": [
        "若分式在x→1时极限存在且有限，分母趋于0时分子必须趋于0。代入x=1得1+a−2=0，所以a=1。代回后分子=(x−1)(x+2)，极限为3，确实存在。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-5255da4f0bf8ff": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第2页逐题对应；正确答案为 C。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 左极限：lim(x→0−)tan(ax)/x=a·lim(u→0)tan u/u=a。右极限：lim(x→0+) (x+2)=2。极限存在要求左右相等，故a=2。",
    "mathLesson": {
      "steps": [
        "左极限：lim(x→0−)tan(ax)/x=a·lim(u→0)tan u/u=a。右极限：lim(x→0+) (x+2)=2。极限存在要求左右相等，故a=2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4b41a21fa446b9": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第2页逐题对应；正确答案为 C。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 通分：1/(1−x)−3/(1−x³)=[(1+x+x²)−3]/[(1−x)(1+x+x²)]。分子x²+x−2=(x−1)(x+2)，而1−x=−(x−1)，约去后为−(x+2)/(1+x+x²)，代入x=1得−3/3=−1。",
    "mathLesson": {
      "steps": [
        "通分：1/(1−x)−3/(1−x³)=[(1+x+x²)−3]/[(1−x)(1+x+x²)]。分子x²+x−2=(x−1)(x+2)，而1−x=−(x−1)，约去后为−(x+2)/(1+x+x²)，代入x=1得−3/3=−1。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-ab5d79943ed1c4": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第2页逐题对应；正确答案为 B。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 当n→∞时，分子、分母同除以n³，得到(1+4/n+8/n³)/(a+4/n+2/n³)→1/a。题设1/a=1/3，故a=3。",
    "mathLesson": {
      "steps": [
        "当n→∞时，分子、分母同除以n³，得到(1+4/n+8/n³)/(a+4/n+2/n³)→1/a。题设1/a=1/3，故a=3。"
      ],
      "conclusion": "3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-7b0699d08b75e9": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第3页逐题对应；正确答案为 D。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 t=x/5^n。因 x 为非零常数，n→∞ 时 t→0，且\n5^n sin(x/5^n)=x·[sin(x/5^n)/(x/5^n)]。\n由 lim(t→0) sin t/t=1，原极限为 x。",
    "mathLesson": {
      "steps": [
        "令 t=x/5^n。因 x 为非零常数，n→∞ 时 t→0，且\n5^n sin(x/5^n)=x·[sin(x/5^n)/(x/5^n)]。\n由 lim(t→0) sin t/t=1，原极限为 x。"
      ],
      "conclusion": "x",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-5ace5af7021355": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第3页逐题对应；正确答案为 B。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 t=1/x→0，有 2x sin(1/x)=2 sin t/t→2。另 |sin3x/x|≤1/|x|→0，原式趋于2。",
    "mathLesson": {
      "steps": [
        "令 t=1/x→0，有 2x sin(1/x)=2 sin t/t→2。另 |sin3x/x|≤1/|x|→0，原式趋于2。"
      ],
      "conclusion": "B（2）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-d8a1a04379c8a1": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第3页逐题对应；正确答案为 A。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 t=1/x，则 x→∞ 时 t→0。原式\nx²(1−cos(1/x))=(1−cos t)/t²。\n由 1−cos t~t²/2，极限为 1/2。",
    "mathLesson": {
      "steps": [
        "令 t=1/x，则 x→∞ 时 t→0。原式\nx²(1−cos(1/x))=(1−cos t)/t²。\n由 1−cos t~t²/2，极限为 1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-5ad52a17fc030a": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第3页逐题对应；正确答案为 C。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 对正底数取对数。设 L=lim(x→0)(1−mx)^(1/x)，则\nln L=lim(x→0) ln(1−mx)/x。\n由 ln(1+u)~u，取 u=−mx，得 ln L=−m。因此 e^(−m)=e²，−m=2，m=−2。",
    "mathLesson": {
      "steps": [
        "对正底数取对数。设 L=lim(x→0)(1−mx)^(1/x)，则\nln L=lim(x→0) ln(1−mx)/x。\n由 ln(1+u)~u，取 u=−mx，得 ln L=−m。因此 e^(−m)=e²，−m=2，m=−2。"
      ],
      "conclusion": "-2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-801cd5a41835a7": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第4页逐题对应；正确答案为 D。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分左右两侧讨论。\n当 x→5⁺ 时，|x−5|/(x−5)=1；当 x→5⁻ 时，|x−5|/(x−5)=−1。\n左右极限不相等，故双侧极限不存在。",
    "mathLesson": {
      "steps": [
        "分左右两侧讨论。\n当 x→5⁺ 时，|x−5|/(x−5)=1；当 x→5⁻ 时，|x−5|/(x−5)=−1。\n左右极限不相等，故双侧极限不存在。"
      ],
      "conclusion": "不存在",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-b837103dd35ff6": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第4页逐题对应；正确答案为 B。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 设 L=lim(x→0)(1+2sin x)^(1/x)。取对数：\nln L=lim(x→0) ln(1+2sin x)/x。\n因 sin x~x 且 ln(1+u)~u，故 ln(1+2sin x)/x→2，因而 ln L=2，L=e²。",
    "mathLesson": {
      "steps": [
        "设 L=lim(x→0)(1+2sin x)^(1/x)。取对数：\nln L=lim(x→0) ln(1+2sin x)/x。\n因 sin x~x 且 ln(1+u)~u，故 ln(1+2sin x)/x→2，因而 ln L=2，L=e²。"
      ],
      "conclusion": "e²",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-b21719d79086a9": {
    "analysis": "x→0+时3^(1/x)→∞，极限0；x→0−时其趋0，极限1/2，双侧不存在。\n\nR19 独立推导 · x→0⁺时 1/x→+∞，3^(1/x)→+∞，左式趋0；x→0⁻时 1/x→−∞，3^(1/x)→0，左式趋1/2。两单侧极限不同，故不存在。",
    "mathLesson": {
      "steps": [
        "x→0⁺时 1/x→+∞，3^(1/x)→+∞，左式趋0；x→0⁻时 1/x→−∞，3^(1/x)→0，左式趋1/2。两单侧极限不同，故不存在。"
      ],
      "conclusion": "D（不存在）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-fe197fdc19414f": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第5页逐题对应；官方答案为 0。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子是二次多项式，分母的最高次数为三次：\n(3x²−x+5)/(5x²+2x³−1)\n=[(3/x)−(1/x²)+(5/x³)]/[(5/x)+(2)−(1/x³)]，当 x→∞ 时趋于0。",
    "mathLesson": {
      "steps": [
        "分子是二次多项式，分母的最高次数为三次：\n(3x²−x+5)/(5x²+2x³−1)\n=[(3/x)−(1/x²)+(5/x³)]/[(5/x)+(2)−(1/x³)]，当 x→∞ 时趋于0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-0c52fca49ce68e": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第5页逐题对应；官方答案为 1。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 u=x−1，则 x→1 时 u→0。原式为 sin u/u，由第一重要极限，结果为1。",
    "mathLesson": {
      "steps": [
        "令 u=x−1，则 x→1 时 u→0。原式为 sin u/u，由第一重要极限，结果为1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-ca422ab7cf0220": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第5页逐题对应；官方答案为 -1。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 当 x→0 时，eˣ=1+x+o(x)，故 1−eˣ=−x+o(x)；同时 sin x=x+o(x)。因此\n(1−eˣ)/sin x→−1。",
    "mathLesson": {
      "steps": [
        "当 x→0 时，eˣ=1+x+o(x)，故 1−eˣ=−x+o(x)；同时 sin x=x+o(x)。因此\n(1−eˣ)/sin x→−1。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-2e215cd8a24231": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第5页逐题对应；官方答案为 \\(\\frac12\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 u=1/(2x)，则 x→∞ 时 u→0，且 x=1/(2u)。原式\nx(e^(1/(2x))−1)=(1/(2u))(eᵘ−1)。\n由 eᵘ−1~u，极限为1/2。",
    "mathLesson": {
      "steps": [
        "令 u=1/(2x)，则 x→∞ 时 u→0，且 x=1/(2u)。原式\nx(e^(1/(2x))−1)=(1/(2u))(eᵘ−1)。\n由 eᵘ−1~u，极限为1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-6b944960b3e110": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第6页逐题对应；官方答案为 \\(\\frac{\\sqrt2}{2}\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子分母同除以 √x：\n[√x+x^(1/3)+x^(1/4)]/√(2x+1)\n=[1+x^(−1/6)+x^(−1/4)]/√(2+1/x)。\n当 x→∞，两个负指数项趋于0，分母趋于√2，结果为1/√2=√2/2。",
    "mathLesson": {
      "steps": [
        "分子分母同除以 √x：\n[√x+x^(1/3)+x^(1/4)]/√(2x+1)\n=[1+x^(−1/6)+x^(−1/4)]/√(2+1/x)。\n当 x→∞，两个负指数项趋于0，分母趋于√2，结果为1/√2=√2/2。"
      ],
      "conclusion": "√2/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-92312f65f4fa85": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第6页逐题对应；官方答案为 \\(2^{1426}\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 将分子各因式提出最高次幂：\n\\[\n\\frac{(x^3+1)^{200}(2x+3)^{1426}}{x^{2026}}\n=\\left(1+\\frac1{x^3}\\right)^{200}\\left(2+\\frac3x\\right)^{1426}\\frac{x^{600}x^{1426}}{x^{2026}}.\n\\]\n因为 \\(600+1426=2026\\)，最后一个幂次比为1。令 \\(x\\to+\\infty\\)，前两个因子分别趋于1和 \\(2^{1426}\\)，故极限为 \\(2^{1426}\\)。",
    "mathLesson": {
      "steps": [
        "将分子各因式提出最高次幂：\n\\[\n\\frac{(x^3+1)^{200}(2x+3)^{1426}}{x^{2026}}\n=\\left(1+\\frac1{x^3}\\right)^{200}\\left(2+\\frac3x\\right)^{1426}\\frac{x^{600}x^{1426}}{x^{2026}}.\n\\]\n因为 \\(600+1426=2026\\)，最后一个幂次比为1。令 \\(x\\to+\\infty\\)，前两个因子分别趋于1和 \\(2^{1426}\\)，故极限为 \\(2^{1426}\\)。"
      ],
      "conclusion": "2^1426",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-e2cdf8662b714a": {
    "analysis": "原题为 x→0⁺。此时 x²→0，而 arctan(1/x)→π/2（有界），故乘积极限为 0。\n\nR19 独立推导 · arctan(1/x) 的绝对值不超过 π/2，故 |x² arctan(1/x)|≤πx²/2→0，由夹逼定理得0。",
    "mathLesson": {
      "steps": [
        "arctan(1/x) 的绝对值不超过 π/2，故 |x² arctan(1/x)|≤πx²/2→0，由夹逼定理得0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-05bd5f0cef8996": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第6页逐题对应；官方答案为 0。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 当 \\(x\\to0\\) 时，\\(\\ln(1-x^2)\\sim -x^2\\)。因此\n\\[\n\\frac{x^3\\sin(1/x)}{\\ln(1-x^2)}\n= x\\sin\\frac1x\\cdot\\frac{x^2}{\\ln(1-x^2)}.\n\\]\n其中 \\(\\left|x\\sin(1/x)\\right|\\le |x|\\to0\\)，且 \\(x^2/\\ln(1-x^2)\\to-1\\)，故乘积趋于0。",
    "mathLesson": {
      "steps": [
        "当 \\(x\\to0\\) 时，\\(\\ln(1-x^2)\\sim -x^2\\)。因此\n\\[\n\\frac{x^3\\sin(1/x)}{\\ln(1-x^2)}\n= x\\sin\\frac1x\\cdot\\frac{x^2}{\\ln(1-x^2)}.\n\\]\n其中 \\(\\left|x\\sin(1/x)\\right|\\le |x|\\to0\\)，且 \\(x^2/\\ln(1-x^2)\\to-1\\)，故乘积趋于0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-de5b4bcb6f4043": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第6页逐题对应；官方答案为 \\(e^{-10}\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 先将底数改写为\n\\[\n\\frac{x-2}{x+3}=1-\\frac5{x+3}.\n\\]\n令原极限为 \\(L\\)，取对数：\n\\[\n\\ln L=\\lim_{x\\to+\\infty}2x\\ln\\left(1-\\frac5{x+3}\\right).\n\\]\n利用 \\(\\ln(1+u)\\sim u\\)，得\n\\[\n\\ln L=\\lim_{x\\to+\\infty}-\\frac{10x}{x+3}=-10,\n\\]\n所以 \\(L=e^{-10}\\)。",
    "mathLesson": {
      "steps": [
        "先将底数改写为\n\\[\n\\frac{x-2}{x+3}=1-\\frac5{x+3}.\n\\]\n令原极限为 \\(L\\)，取对数：\n\\[\n\\ln L=\\lim_{x\\to+\\infty}2x\\ln\\left(1-\\frac5{x+3}\\right).\n\\]\n利用 \\(\\ln(1+u)\\sim u\\)，得\n\\[\n\\ln L=\\lim_{x\\to+\\infty}-\\frac{10x}{x+3}=-10,\n\\]\n所以 \\(L=e^{-10}\\)。"
      ],
      "conclusion": "e^-10",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4e7ec92e589d86": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第6页逐题对应；官方答案为 2。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 \\(u=\\dfrac{2x}{x^2+1}\\)，则 \\(u\\to0\\)。利用 \\(\\sin u/u\\to1\\)：\n\\[\nx\\sin\\frac{2x}{x^2+1}\n= x\\frac{2x}{x^2+1}\\cdot\\frac{\\sin u}{u}\n=\\frac{2x^2}{x^2+1}\\cdot\\frac{\\sin u}{u}\\to2.\n\\]",
    "mathLesson": {
      "steps": [
        "令 \\(u=\\dfrac{2x}{x^2+1}\\)，则 \\(u\\to0\\)。利用 \\(\\sin u/u\\to1\\)：\n\\[\nx\\sin\\frac{2x}{x^2+1}\n= x\\frac{2x}{x^2+1}\\cdot\\frac{\\sin u}{u}\n=\\frac{2x^2}{x^2+1}\\cdot\\frac{\\sin u}{u}\\to2.\n\\]"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-41f2cf5959f7ac": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第7页逐题对应；官方答案为 0。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 因为 \\(|\\sin(1/x)|\\le1\\)，且\n\\[\n0\\le1-\\cos x=2\\sin^2\\frac{x}{2}\\le\\frac{x^2}{2},\n\\]\n所以\n\\[\n\\left|(1-\\cos x)\\sin\\frac1x\\right|\\le1-\\cos x\\le\\frac{x^2}{2}\\to0.\n\\]\n由夹逼定理，极限为0。",
    "mathLesson": {
      "steps": [
        "因为 \\(|\\sin(1/x)|\\le1\\)，且\n\\[\n0\\le1-\\cos x=2\\sin^2\\frac{x}{2}\\le\\frac{x^2}{2},\n\\]\n所以\n\\[\n\\left|(1-\\cos x)\\sin\\frac1x\\right|\\le1-\\cos x\\le\\frac{x^2}{2}\\to0.\n\\]\n由夹逼定理，极限为0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-02cbc0b5b2b47a": {
    "analysis": "原题分子第一因子为 x³−2x+1。x→∞ 时 (x³−2x+1)/(3x⁴+x²+2)→0，另一因子有界，故极限为 0。\n\nR19 独立推导 · 将第一分式的分子分母同除以 x⁴，得 (1/x−2/x³+1/x⁴)/(3+1/x²+2/x⁴)→0；|1+sin2x−cosx|≤3，故乘积趋0。",
    "mathLesson": {
      "steps": [
        "将第一分式的分子分母同除以 x⁴，得 (1/x−2/x³+1/x⁴)/(3+1/x²+2/x⁴)→0；|1+sin2x−cosx|≤3，故乘积趋0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-40f21dd10eeccc": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第7页逐题对应；官方答案为 -2。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · “等价无穷小”表示两者之比趋于1。将分子有理化：\n\\[\n\\frac{\\sqrt{1-ax^2}-1}{x\\sin x}\n=\\frac{-ax^2}{(\\sqrt{1-ax^2}+1)x\\sin x}\n=\\frac{-a x}{(\\sqrt{1-ax^2}+1)\\sin x}.\n\\]\n当 \\(x\\to0\\) 时，\\(x/\\sin x\\to1\\)，且根式趋于1，故比值趋于 \\(-a/2\\)。令 \\(-a/2=1\\)，得 \\(a=-2\\)。",
    "mathLesson": {
      "steps": [
        "“等价无穷小”表示两者之比趋于1。将分子有理化：\n\\[\n\\frac{\\sqrt{1-ax^2}-1}{x\\sin x}\n=\\frac{-ax^2}{(\\sqrt{1-ax^2}+1)x\\sin x}\n=\\frac{-a x}{(\\sqrt{1-ax^2}+1)\\sin x}.\n\\]\n当 \\(x\\to0\\) 时，\\(x/\\sin x\\to1\\)，且根式趋于1，故比值趋于 \\(-a/2\\)。令 \\(-a/2=1\\)，得 \\(a=-2\\)。"
      ],
      "conclusion": "-2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-539eb94d321933": {
    "analysis": "原题指数为 3cot x。利用第二重要极限，(1−2tan x)^(3cot x)→e^(−6)。\n\nR19 独立推导 · 底数在 \\(x\\) 充分接近0时为正，可取对数。令极限为 \\(L\\)，则\n\\[\n\\ln L=\\lim_{x\\to0}3\\cot x\\,\\ln(1-2\\tan x).\n\\]\n由 \\(\\tan x\\sim x\\)、\\(\\cot x\\sim1/x\\) 及 \\(\\ln(1+u)\\sim u\\)，有\n\\[\n\\ln L=\\lim_{x\\to0}3\\cot x\\cdot(-2\\tan x)=-6.\n\\]\n所以 \\(L=e^{-6}\\)。",
    "mathLesson": {
      "steps": [
        "底数在 \\(x\\) 充分接近0时为正，可取对数。令极限为 \\(L\\)，则\n\\[\n\\ln L=\\lim_{x\\to0}3\\cot x\\,\\ln(1-2\\tan x).\n\\]\n由 \\(\\tan x\\sim x\\)、\\(\\cot x\\sim1/x\\) 及 \\(\\ln(1+u)\\sim u\\)，有\n\\[\n\\ln L=\\lim_{x\\to0}3\\cot x\\cdot(-2\\tan x)=-6.\n\\]\n所以 \\(L=e^{-6}\\)。"
      ],
      "conclusion": "e^-6",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-45def73ba40b17": {
    "analysis": "原题根式的根指数为 x，且 x→0。即 f(x)=(1−5x)^(1/x)，按第二重要极限，结果为 e^(−5)。\n\nR19 独立推导 · 根式的根指数为 \\(x\\)，故\n\\[\nf(x)=\\sqrt[x]{1-5x}=(1-5x)^{1/x}.\n\\]\n当 \\(x\\to0\\) 时底数在邻域内为正。取对数：\n\\[\n\\ln f(x)=\\frac{\\ln(1-5x)}x\\to-5,\n\\]\n因此 \\(f(x)\\to e^{-5}\\)。",
    "mathLesson": {
      "steps": [
        "根式的根指数为 \\(x\\)，故\n\\[\nf(x)=\\sqrt[x]{1-5x}=(1-5x)^{1/x}.\n\\]\n当 \\(x\\to0\\) 时底数在邻域内为正。取对数：\n\\[\n\\ln f(x)=\\frac{\\ln(1-5x)}x\\to-5,\n\\]\n因此 \\(f(x)\\to e^{-5}\\)。"
      ],
      "conclusion": "e^-5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-7ae9d244c39386": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第8页逐题对应；官方答案为 \\(\\frac13\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 函数在 \\(x=0\\) 附近连续，直接代入：\n\\[\n\\lim_{x\\to0}\\frac{2^x}{3+\\ln(1+x)}\n=\\frac{2^0}{3+\\ln1}=\\frac13.\n\\]",
    "mathLesson": {
      "steps": [
        "函数在 \\(x=0\\) 附近连续，直接代入：\n\\[\n\\lim_{x\\to0}\\frac{2^x}{3+\\ln(1+x)}\n=\\frac{2^0}{3+\\ln1}=\\frac13.\n\\]"
      ],
      "conclusion": "1/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a81918ce7ee558": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第8页逐题对应；官方答案为 \\(\\frac12\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子、分母在 \\(x=1\\) 处均为0，因式分解：\n\\[\n\\frac{x^2-3x+2}{x^2-4x+3}\n=\\frac{(x-1)(x-2)}{(x-1)(x-3)}\n=\\frac{x-2}{x-3}\\quad(x\\ne1).\n\\]\n故\n\\[\n\\lim_{x\\to1}\\frac{x-2}{x-3}=\\frac{-1}{-2}=\\frac12.\n\\]",
    "mathLesson": {
      "steps": [
        "分子、分母在 \\(x=1\\) 处均为0，因式分解：\n\\[\n\\frac{x^2-3x+2}{x^2-4x+3}\n=\\frac{(x-1)(x-2)}{(x-1)(x-3)}\n=\\frac{x-2}{x-3}\\quad(x\\ne1).\n\\]\n故\n\\[\n\\lim_{x\\to1}\\frac{x-2}{x-3}=\\frac{-1}{-2}=\\frac12.\n\\]"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-39c3fbf34c7583": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第8页逐题对应；官方答案为 \\(\\frac23\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子、分母同除以 \\(x^2\\)：\n\\[\n\\frac{2x^2+x-1}{3x^2-2x+5}\n=\\frac{2+1/x-1/x^2}{3-2/x+5/x^2}.\n\\]\n当 \\(x\\to+\\infty\\) 时，分子趋于2、分母趋于3，故极限为 \\(2/3\\)。",
    "mathLesson": {
      "steps": [
        "分子、分母同除以 \\(x^2\\)：\n\\[\n\\frac{2x^2+x-1}{3x^2-2x+5}\n=\\frac{2+1/x-1/x^2}{3-2/x+5/x^2}.\n\\]\n当 \\(x\\to+\\infty\\) 时，分子趋于2、分母趋于3，故极限为 \\(2/3\\)。"
      ],
      "conclusion": "2/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-edd098131bb02a": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第8、9页逐题对应；官方答案为 \\(\\frac32\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 因 \\(x\\to+\\infty\\)，可在根式中提出 \\(x^2\\)：\n\\[\n\\frac{3x}{\\sqrt{x^2+2x-1}+x}\n=\\frac{3}{\\sqrt{1+2/x-1/x^2}+1}.\n\\]\n令 \\(x\\to+\\infty\\)，得到 \\(3/(1+1)=3/2\\)。",
    "mathLesson": {
      "steps": [
        "因 \\(x\\to+\\infty\\)，可在根式中提出 \\(x^2\\)：\n\\[\n\\frac{3x}{\\sqrt{x^2+2x-1}+x}\n=\\frac{3}{\\sqrt{1+2/x-1/x^2}+1}.\n\\]\n令 \\(x\\to+\\infty\\)，得到 \\(3/(1+1)=3/2\\)。"
      ],
      "conclusion": "3/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-19052d4a510572": {
    "analysis": "原题核对：\\(\\lim_{x\\to\\infty}x^2\\sin\\dfrac{2}{x^3}\\)。因 \\(\\sin\\dfrac{2}{x^3}\\sim\\dfrac{2}{x^3}\\)，故原式 \\(\\sim\\dfrac{2}{x}\\to0\\)。\n\nR19 独立推导 · 令 \\(u=2/x^3\\)，则 \\(u\\to0\\)，且\n\\[\nx^2\\sin\\frac2{x^3}=x^2\\cdot\\frac2{x^3}\\cdot\\frac{\\sin u}{u}\n=\\frac2x\\cdot\\frac{\\sin u}{u}\\to0.\n\\]",
    "mathLesson": {
      "steps": [
        "令 \\(u=2/x^3\\)，则 \\(u\\to0\\)，且\n\\[\nx^2\\sin\\frac2{x^3}=x^2\\cdot\\frac2{x^3}\\cdot\\frac{\\sin u}{u}\n=\\frac2x\\cdot\\frac{\\sin u}{u}\\to0.\n\\]"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-62b95df00b34c4": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第9页逐题对应；官方答案为 2。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 利用恒等式 \\(1-\\cos2x=2\\sin^2x\\)：\n\\[\n\\frac{1-\\cos2x}{x\\sin x}=\\frac{2\\sin^2x}{x\\sin x}=2\\frac{\\sin x}{x}\\to2.\n\\]",
    "mathLesson": {
      "steps": [
        "利用恒等式 \\(1-\\cos2x=2\\sin^2x\\)：\n\\[\n\\frac{1-\\cos2x}{x\\sin x}=\\frac{2\\sin^2x}{x\\sin x}=2\\frac{\\sin x}{x}\\to2.\n\\]"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-f0ff2a346a04f6": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第9页逐题对应；官方答案为 1。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 \\(u=1/x\\)，则 \\(u\\to0\\)。改写为\n\\[\n\\frac{x^2}{x+1}\\sin\\frac1x\n=\\frac{x}{x+1}\\cdot\\frac{\\sin(1/x)}{1/x}.\n\\]\n两因子分别趋于1，故极限为1。",
    "mathLesson": {
      "steps": [
        "令 \\(u=1/x\\)，则 \\(u\\to0\\)。改写为\n\\[\n\\frac{x^2}{x+1}\\sin\\frac1x\n=\\frac{x}{x+1}\\cdot\\frac{\\sin(1/x)}{1/x}.\n\\]\n两因子分别趋于1，故极限为1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-d85c9951fb2bcb": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第9页逐题对应；官方答案为 5。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 当 \\(x\\to+\\infty\\) 时，\\(3/x\\to0\\)、\\(1/x^2\\to0\\)，因此\n\\[\n\\lim_{x\\to+\\infty}\\left(5+\\frac3x-\\frac1{x^2}\\right)=5.\n\\]",
    "mathLesson": {
      "steps": [
        "当 \\(x\\to+\\infty\\) 时，\\(3/x\\to0\\)、\\(1/x^2\\to0\\)，因此\n\\[\n\\lim_{x\\to+\\infty}\\left(5+\\frac3x-\\frac1{x^2}\\right)=5.\n\\]"
      ],
      "conclusion": "5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a26f7ee67740ef": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第9页逐题对应；官方答案为 \\(\\frac12\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 通分并利用立方差公式：\n\\[\n\\begin{aligned}\n\\frac1{x-2}-\\frac{12}{x^3-8}\n&=\\frac{x^2+2x+4-12}{(x-2)(x^2+2x+4)}\\\\\n&=\\frac{(x-2)(x+4)}{(x-2)(x^2+2x+4)}.\n\\end{aligned}\n\\]\n约去 \\(x-2\\) 后令 \\(x\\to2\\)，得 \\(6/(4+4+4)=1/2\\)。",
    "mathLesson": {
      "steps": [
        "通分并利用立方差公式：\n\\[\n\\begin{aligned}\n\\frac1{x-2}-\\frac{12}{x^3-8}\n&=\\frac{x^2+2x+4-12}{(x-2)(x^2+2x+4)}\\\\\n&=\\frac{(x-2)(x+4)}{(x-2)(x^2+2x+4)}.\n\\end{aligned}\n\\]\n约去 \\(x-2\\) 后令 \\(x\\to2\\)，得 \\(6/(4+4+4)=1/2\\)。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-ed9e8993b23b82": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第9页逐题对应；官方答案为 2。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 \\(g(x)=(1+2x)^{1/4}\\)，则 \\(g(0)=1\\)，且\n\\[\ng'(0)=\\frac14(1+2\\cdot0)^{-3/4}\\cdot2=\\frac12.\n\\]\n因此 \\((1+2x)^{1/4}-1\\sim x/2\\)，从而\n\\[\n\\lim_{x\\to0}\\frac{x}{\\sqrt[4]{1+2x}-1}=2.\n\\]",
    "mathLesson": {
      "steps": [
        "令 \\(g(x)=(1+2x)^{1/4}\\)，则 \\(g(0)=1\\)，且\n\\[\ng'(0)=\\frac14(1+2\\cdot0)^{-3/4}\\cdot2=\\frac12.\n\\]\n因此 \\((1+2x)^{1/4}-1\\sim x/2\\)，从而\n\\[\n\\lim_{x\\to0}\\frac{x}{\\sqrt[4]{1+2x}-1}=2.\n\\]"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-6224da1d24f696": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第10页逐题对应；官方答案为 0。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 有理化：\n\\[\n\\sqrt{x^2+2}-\\sqrt{x^2-2}\n=\\frac{(x^2+2)-(x^2-2)}{\\sqrt{x^2+2}+\\sqrt{x^2-2}}\n=\\frac4{\\sqrt{x^2+2}+\\sqrt{x^2-2}}.\n\\]\n当 \\(x\\to+\\infty\\) 时，分母趋于正无穷，故极限为0。",
    "mathLesson": {
      "steps": [
        "有理化：\n\\[\n\\sqrt{x^2+2}-\\sqrt{x^2-2}\n=\\frac{(x^2+2)-(x^2-2)}{\\sqrt{x^2+2}+\\sqrt{x^2-2}}\n=\\frac4{\\sqrt{x^2+2}+\\sqrt{x^2-2}}.\n\\]\n当 \\(x\\to+\\infty\\) 时，分母趋于正无穷，故极限为0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-10ac0c077bc4ae": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第10页逐题对应；官方答案为 \\(\\frac12\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 有理化：\n\\[\nn(\\sqrt{n^2+1}-n)=\\frac{n[(n^2+1)-n^2]}{\\sqrt{n^2+1}+n}\n=\\frac{n}{\\sqrt{n^2+1}+n}.\n\\]\n分子、分母同除以 \\(n\\)（\\(n\\to+\\infty\\)）：\n\\[\n\\frac1{\\sqrt{1+1/n^2}+1}\\to\\frac12.\n\\]",
    "mathLesson": {
      "steps": [
        "有理化：\n\\[\nn(\\sqrt{n^2+1}-n)=\\frac{n[(n^2+1)-n^2]}{\\sqrt{n^2+1}+n}\n=\\frac{n}{\\sqrt{n^2+1}+n}.\n\\]\n分子、分母同除以 \\(n\\)（\\(n\\to+\\infty\\)）：\n\\[\n\\frac1{\\sqrt{1+1/n^2}+1}\\to\\frac12.\n\\]"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-2e1e25b7cb7caf": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第10页逐题对应；官方答案为 1。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 将分子有理化：\n\\[\n\\begin{aligned}\n\\frac{\\sqrt{1+x}-\\sqrt{1-x}}{x}\n&=\\frac{(1+x)-(1-x)}{x\\left(\\sqrt{1+x}+\\sqrt{1-x}\\right)}\\\\\n&=\\frac{2}{\\sqrt{1+x}+\\sqrt{1-x}}\\longrightarrow 1.\n\\end{aligned}\n\\]",
    "mathLesson": {
      "steps": [
        "将分子有理化：\n\\[\n\\begin{aligned}\n\\frac{\\sqrt{1+x}-\\sqrt{1-x}}{x}\n&=\\frac{(1+x)-(1-x)}{x\\left(\\sqrt{1+x}+\\sqrt{1-x}\\right)}\\\\\n&=\\frac{2}{\\sqrt{1+x}+\\sqrt{1-x}}\\longrightarrow 1.\n\\end{aligned}\n\\]"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a1850434518ebd": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第10页逐题对应；官方答案为 1。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 将分母有理化：\n\\[\n\\begin{aligned}\n\\frac{\\sin x}{\\sqrt{1+x}-\\sqrt{1-x}}\n&=\\frac{\\sin x\\left(\\sqrt{1+x}+\\sqrt{1-x}\\right)}{2x}\\\\\n&=\\frac{\\sin x}{x}\\cdot\\frac{\\sqrt{1+x}+\\sqrt{1-x}}2\\longrightarrow1.\n\\end{aligned}\n\\]",
    "mathLesson": {
      "steps": [
        "将分母有理化：\n\\[\n\\begin{aligned}\n\\frac{\\sin x}{\\sqrt{1+x}-\\sqrt{1-x}}\n&=\\frac{\\sin x\\left(\\sqrt{1+x}+\\sqrt{1-x}\\right)}{2x}\\\\\n&=\\frac{\\sin x}{x}\\cdot\\frac{\\sqrt{1+x}+\\sqrt{1-x}}2\\longrightarrow1.\n\\end{aligned}\n\\]"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-af430a7a151f14": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第10页逐题对应；官方答案为 \\(\\frac23\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子、分母同除以 x：\n\\[\n\\frac{2x+\\cos x}{3x-\\sin x}\n=\\frac{2+\\frac{\\cos x}{x}}{3-\\frac{\\sin x}{x}}.\n\\]\n因 \\(\\cos x\\)、\\(\\sin x\\) 有界，故 \\(\\cos x/x\\to0\\)、\\(\\sin x/x\\to0\\)，极限为 \\(2/3\\)。",
    "mathLesson": {
      "steps": [
        "分子、分母同除以 x：\n\\[\n\\frac{2x+\\cos x}{3x-\\sin x}\n=\\frac{2+\\frac{\\cos x}{x}}{3-\\frac{\\sin x}{x}}.\n\\]\n因 \\(\\cos x\\)、\\(\\sin x\\) 有界，故 \\(\\cos x/x\\to0\\)、\\(\\sin x/x\\to0\\)，极限为 \\(2/3\\)。"
      ],
      "conclusion": "2/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-c05939e13cec05": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第11页逐题对应；官方答案为 \\(\\frac16\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 通分原式=(x−sin x)/x³，利用 sin x=x−x³/6+o(x³)，原式趋于1/6。",
    "mathLesson": {
      "steps": [
        "通分原式=(x−sin x)/x³，利用 sin x=x−x³/6+o(x³)，原式趋于1/6。"
      ],
      "conclusion": "1/6",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a9307468895c88": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第11页逐题对应；官方答案为 \\(e^3\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 拆分指数：\n\\[\n\\left(1+\\frac3x\\right)^{x+2}\n=\\left(1+\\frac3x\\right)^x\\left(1+\\frac3x\\right)^2.\n\\]\n由第二重要极限 \\(\\lim_{x\\to\\infty}(1+\\frac ax)^x=e^a\\)，第一因子趋于 \\(e^3\\)，第二因子趋于1，故极限为 \\(e^3\\)。",
    "mathLesson": {
      "steps": [
        "拆分指数：\n\\[\n\\left(1+\\frac3x\\right)^{x+2}\n=\\left(1+\\frac3x\\right)^x\\left(1+\\frac3x\\right)^2.\n\\]\n由第二重要极限 \\(\\lim_{x\\to\\infty}(1+\\frac ax)^x=e^a\\)，第一因子趋于 \\(e^3\\)，第二因子趋于1，故极限为 \\(e^3\\)。"
      ],
      "conclusion": "e^3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a2a5f18f471a9b": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第11页逐题对应；官方答案为 \\(e\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 \\(u=1/n\\)，则 \\(u\\to0^+\\)，且 \\(\\sin(1/n)\\sim1/n\\)。因此\n\\[\n\\left(1+\\sin\\frac1n\\right)^n\n=\\exp\\left[n\\ln\\left(1+\\sin\\frac1n\\right)\\right].\n\\]\n当 \\(n\\to\\infty\\) 时，\\(n\\ln(1+\\sin(1/n))\\sim n\\sin(1/n)\\to1\\)，故极限为 \\(e\\)。",
    "mathLesson": {
      "steps": [
        "令 \\(u=1/n\\)，则 \\(u\\to0^+\\)，且 \\(\\sin(1/n)\\sim1/n\\)。因此\n\\[\n\\left(1+\\sin\\frac1n\\right)^n\n=\\exp\\left[n\\ln\\left(1+\\sin\\frac1n\\right)\\right].\n\\]\n当 \\(n\\to\\infty\\) 时，\\(n\\ln(1+\\sin(1/n))\\sim n\\sin(1/n)\\to1\\)，故极限为 \\(e\\)。"
      ],
      "conclusion": "e",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-cab22d5adb9951": {
    "analysis": "原题指数分母是 3，不是 5。按第二重要极限，结果为 e^(−1/3)。\n\nR19 独立推导 · 先取对数：\n\\[\n\\begin{aligned}\n\\ln L&=\\lim_{x\\to\\infty}\\frac{x-1}{3}\\ln\\left(\\frac{x+4}{x+5}\\right)\\\\\n&=\\lim_{x\\to\\infty}\\frac{x-1}{3}\\ln\\left(1-\\frac1{x+5}\\right)=-\\frac13,\n\\end{aligned}\n\\]\n其中使用 \\(\\ln(1+t)\\sim t\\)（\\(t\\to0\\)）。所以 \\(L=e^{-1/3}\\)。",
    "mathLesson": {
      "steps": [
        "先取对数：\n\\[\n\\begin{aligned}\n\\ln L&=\\lim_{x\\to\\infty}\\frac{x-1}{3}\\ln\\left(\\frac{x+4}{x+5}\\right)\\\\\n&=\\lim_{x\\to\\infty}\\frac{x-1}{3}\\ln\\left(1-\\frac1{x+5}\\right)=-\\frac13,\n\\end{aligned}\n\\]\n其中使用 \\(\\ln(1+t)\\sim t\\)（\\(t\\to0\\)）。所以 \\(L=e^{-1/3}\\)。"
      ],
      "conclusion": "e^(-1/3)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-894286b8b3b6d8": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第11页逐题对应；官方答案为 \\(e^{1/2}\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 设 \\(L\\) 为所求极限，因底数在 \\(x\\to2\\) 附近为正，取对数：\n\\[\n\\ln L=\\lim_{x\\to2}\\frac{\\ln(x/2)}{x-2}.\n\\]\n由 \\(\\ln(x/2)=\\ln x-\\ln2\\)，该极限为 \\(\\left.\\frac1x\\right|_{x=2}=1/2\\)。故 \\(L=e^{1/2}\\)。",
    "mathLesson": {
      "steps": [
        "设 \\(L\\) 为所求极限，因底数在 \\(x\\to2\\) 附近为正，取对数：\n\\[\n\\ln L=\\lim_{x\\to2}\\frac{\\ln(x/2)}{x-2}.\n\\]\n由 \\(\\ln(x/2)=\\ln x-\\ln2\\)，该极限为 \\(\\left.\\frac1x\\right|_{x=2}=1/2\\)。故 \\(L=e^{1/2}\\)。"
      ],
      "conclusion": "e^(1/2)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-d9bd94509c8f25": {
    "analysis": "原题指数为 1/(2x·arcsin x)，不是 1/(2x·sin x)。tan²x~x²、arcsin x~x，故结果为 e^(1/2)。\n\nR19 独立推导 · 底数在零点附近为正。取对数 ln(1+tan²x)/(2x arcsin x)=[ln(1+tan²x)/tan²x]·(tan x/x)²·[x/(2arcsin x)]→1×1×1/2，故极限e^(1/2)。",
    "mathLesson": {
      "steps": [
        "底数在零点附近为正。取对数 ln(1+tan²x)/(2x arcsin x)=[ln(1+tan²x)/tan²x]·(tan x/x)²·[x/(2arcsin x)]→1×1×1/2，故极限e^(1/2)。"
      ],
      "conclusion": "e^(1/2)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-3a23731faea108": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第12页逐题对应；官方答案为 \\(\\frac12\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · tan x−sin x=sin x(1−cos x)/cos x，原式=(1−cos x)/(sin²x cos x)=1/[(1+cos x)cos x]→1/2。",
    "mathLesson": {
      "steps": [
        "tan x−sin x=sin x(1−cos x)/cos x，原式=(1−cos x)/(sin²x cos x)=1/[(1+cos x)cos x]→1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-e3ecec482f8ae8": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第12页逐题对应；官方答案为 \\(-\\frac14\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · cos x 在0附近为正。ln(cos x)=ln[1+(cos x−1)]∼cos x−1∼−x²/2，故除以2x²得−1/4。",
    "mathLesson": {
      "steps": [
        "cos x 在0附近为正。ln(cos x)=ln[1+(cos x−1)]∼cos x−1∼−x²/2，故除以2x²得−1/4。"
      ],
      "conclusion": "−1/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-32dc9e946af563": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第13页逐题对应；官方答案为 1。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令 \\(u=x-\\sin x\\)，则 \\(u\\to0\\)，并且\n\\[\n\\frac{e^x-e^{\\sin x}}{x-\\sin x}\n=e^{\\sin x}\\cdot\\frac{e^{x-\\sin x}-1}{x-\\sin x}.\n\\]\n当 \\(x\\to0\\) 时，\\(e^{\\sin x}\\to1\\)，且 \\((e^u-1)/u\\to1\\)，所以极限为1。",
    "mathLesson": {
      "steps": [
        "令 \\(u=x-\\sin x\\)，则 \\(u\\to0\\)，并且\n\\[\n\\frac{e^x-e^{\\sin x}}{x-\\sin x}\n=e^{\\sin x}\\cdot\\frac{e^{x-\\sin x}-1}{x-\\sin x}.\n\\]\n当 \\(x\\to0\\) 时，\\(e^{\\sin x}\\to1\\)，且 \\((e^u-1)/u\\to1\\)，所以极限为1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-19f72198ded0ef": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第13页逐题对应；官方答案为 \\(\\frac32\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 这是首项为1、公比为 \\(1/3\\) 的等比数列前 \\(n+1\\) 项和：\n\\[\nx_n=\\frac{1-(1/3)^{n+1}}{1-1/3}\n=\\frac32\\left(1-\\left(\\frac13\\right)^{n+1}\\right).\n\\]\n因 \\((1/3)^{n+1}\\to0\\)，故 \\(\\lim_{n\\to\\infty}x_n=3/2\\)。",
    "mathLesson": {
      "steps": [
        "这是首项为1、公比为 \\(1/3\\) 的等比数列前 \\(n+1\\) 项和：\n\\[\nx_n=\\frac{1-(1/3)^{n+1}}{1-1/3}\n=\\frac32\\left(1-\\left(\\frac13\\right)^{n+1}\\right).\n\\]\n因 \\((1/3)^{n+1}\\to0\\)，故 \\(\\lim_{n\\to\\infty}x_n=3/2\\)。"
      ],
      "conclusion": "3/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-7eec18591d7fe9": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第13页逐题对应；官方答案为 \\(\\frac23\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 分子、分母同除以 \\(\\pi^x\\)：\n\\[\n\\frac{2\\pi^x-\\pi^{-2x}}{3\\pi^x+\\pi^{-2x}}\n=\\frac{2-\\pi^{-3x}}{3+\\pi^{-3x}}.\n\\]\n因 \\(\\pi>1\\)，当 \\(x\\to+\\infty\\) 时 \\(\\pi^{-3x}\\to0\\)，故极限为 \\(2/3\\)。",
    "mathLesson": {
      "steps": [
        "分子、分母同除以 \\(\\pi^x\\)：\n\\[\n\\frac{2\\pi^x-\\pi^{-2x}}{3\\pi^x+\\pi^{-2x}}\n=\\frac{2-\\pi^{-3x}}{3+\\pi^{-3x}}.\n\\]\n因 \\(\\pi>1\\)，当 \\(x\\to+\\infty\\) 时 \\(\\pi^{-3x}\\to0\\)，故极限为 \\(2/3\\)。"
      ],
      "conclusion": "2/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-507d0118c41128": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第13页逐题对应；官方答案为 2。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 先利用对数差公式化简：\n\\[\n\\begin{aligned}\n x[\\ln(x+2)-\\ln x]\n &=x\\ln\\frac{x+2}{x}\n =x\\ln\\left(1+\\frac2x\\right)\\\\\n &=2\\cdot\\frac{\\ln(1+2/x)}{2/x}\\longrightarrow 2,\n\\end{aligned}\n\\]\n其中使用 \\(\\lim_{t\\to0}\\ln(1+t)/t=1\\)。",
    "mathLesson": {
      "steps": [
        "先利用对数差公式化简：\n\\[\n\\begin{aligned}\n x[\\ln(x+2)-\\ln x]\n &=x\\ln\\frac{x+2}{x}\n =x\\ln\\left(1+\\frac2x\\right)\\\\\n &=2\\cdot\\frac{\\ln(1+2/x)}{2/x}\\longrightarrow 2,\n\\end{aligned}\n\\]\n其中使用 \\(\\lim_{t\\to0}\\ln(1+t)/t=1\\)。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-5ca52f7578eaf1": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第13、14页逐题对应；官方答案为 \\(\\ln2\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 令原极限为 \\(L=8\\)，先取对数：\n\\[\n\\begin{aligned}\n\\ln L\n&=\\lim_{x\\to\\infty}x\\ln\\frac{x+2a}{x-a}\\\\\n&=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac{3a}{x-a}\\right)\n=3a.\n\\end{aligned}\n\\]\n因此 \\(3a=\\ln8=3\\ln2\\)，所以 \\(a=\\ln2\\)。",
    "mathLesson": {
      "steps": [
        "令原极限为 \\(L=8\\)，先取对数：\n\\[\n\\begin{aligned}\n\\ln L\n&=\\lim_{x\\to\\infty}x\\ln\\frac{x+2a}{x-a}\\\\\n&=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac{3a}{x-a}\\right)\n=3a.\n\\end{aligned}\n\\]\n因此 \\(3a=\\ln8=3\\ln2\\)，所以 \\(a=\\ln2\\)。"
      ],
      "conclusion": "ln 2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-bf4f73eaa277bb": {
    "analysis": "本题已按蓝色森林《第一章 第二节 极限》官方答案解析第14页逐题对应；官方答案为 \\(-\\frac{e^3+6}{2}\\)。完整推导见下方原版逐题解析图。\n\nR19 独立推导 · 设 L=lim(x→3)f(x)，对恒等式两边取极限，L=e³+6+3L，得 L=−(e³+6)/2。",
    "mathLesson": {
      "steps": [
        "设 L=lim(x→3)f(x)，对恒等式两边取极限，L=e³+6+3L，得 L=−(e³+6)/2。"
      ],
      "conclusion": "−(e³+6)/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-d9ee79efa1def8": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 已知 \\(b_n\\to3\\)。数列收敛时，去掉有限项或将下标平移有限个单位，不改变极限。因此 \\(b_{n+2}\\to3\\)，选择 A。",
    "mathLesson": {
      "steps": [
        "已知 \\(b_n\\to3\\)。数列收敛时，去掉有限项或将下标平移有限个单位，不改变极限。因此 \\(b_{n+2}\\to3\\)，选择 A。"
      ],
      "conclusion": "A（3）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-baf62b4d723f24": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 因 \\(x^2-1=(x-1)(x+1)\\)，当 \\(x\\ne1\\) 时\n\\[\n\\frac{x-1}{x^2-1}=\\frac1{x+1}.\n\\]\n所以\n\\[\n\\lim_{x\\to1}\\frac{x-1}{x^2-1}=\\frac1{1+1}=\\frac12,\n\\]\n选择 C。",
    "mathLesson": {
      "steps": [
        "因 \\(x^2-1=(x-1)(x+1)\\)，当 \\(x\\ne1\\) 时\n\\[\n\\frac{x-1}{x^2-1}=\\frac1{x+1}.\n\\]\n所以\n\\[\n\\lim_{x\\to1}\\frac{x-1}{x^2-1}=\\frac1{1+1}=\\frac12,\n\\]\n选择 C。"
      ],
      "conclusion": "C（1/2）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-c47077a3e70eea": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · (1−cos x)/x=2 sin²(x/2)/x∼x/2→0，所以1−cos x为x的高阶无穷小。",
    "mathLesson": {
      "steps": [
        "(1−cos x)/x=2 sin²(x/2)/x∼x/2→0，所以1−cos x为x的高阶无穷小。"
      ],
      "conclusion": "B（高阶无穷小）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-e643455fa10678": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · |arctan(1/x³)|≤π/2，故 |x³ arctan(1/x³)|≤π|x|³/2→0。",
    "mathLesson": {
      "steps": [
        "|arctan(1/x³)|≤π/2，故 |x³ arctan(1/x³)|≤π|x|³/2→0。"
      ],
      "conclusion": "C（0）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-beb21a8a11b5a5": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 当 \\(x\\to0\\) 时，利用二项式等价无穷小：\n\\[\n(1-ax^2)^{1/4}-1\\sim\\frac14(-ax^2)=-\\frac a4x^2.\n\\]\n又因为 \\(\\tan x\\sim x\\)，所以 \\(x\\tan x\\sim x^2\\)。题设要求两者等价，即比值趋于1：\n\\[\n\\frac{-a x^2/4}{x^2}\\to1\\quad\\Longrightarrow\\quad -\\frac a4=1.\n\\]\n故 \\(a=-4\\)，选择 D。",
    "mathLesson": {
      "steps": [
        "当 \\(x\\to0\\) 时，利用二项式等价无穷小：\n\\[\n(1-ax^2)^{1/4}-1\\sim\\frac14(-ax^2)=-\\frac a4x^2.\n\\]\n又因为 \\(\\tan x\\sim x\\)，所以 \\(x\\tan x\\sim x^2\\)。题设要求两者等价，即比值趋于1：\n\\[\n\\frac{-a x^2/4}{x^2}\\to1\\quad\\Longrightarrow\\quad -\\frac a4=1.\n\\]\n故 \\(a=-4\\)，选择 D。"
      ],
      "conclusion": "D（−4）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-80caad4e8542ee": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · A：|x sin(1/x)|≤|x|→0，错误；B：x→∞时 x sin(1/x)→1，正确；C：|x sin x/(x²+1)|≤|x|/(x²+1)→0，错误；D：|sin x/x|≤1/|x|→0，错误。",
    "mathLesson": {
      "steps": [
        "A：|x sin(1/x)|≤|x|→0，错误；B：x→∞时 x sin(1/x)→1，正确；C：|x sin x/(x²+1)|≤|x|/(x²+1)→0，错误；D：|sin x/x|≤1/|x|→0，错误。"
      ],
      "conclusion": "B",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-164303a3480a65": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子、分母同除以最高次幂 \\(x^3\\)：\n\\[\n\\lim_{x\\to\\infty}\\frac{3x^3-x^2+1}{2x^3+x-9}\n=\\lim_{x\\to\\infty}\\frac{3-1/x+1/x^3}{2+1/x^2-9/x^3}\n=\\frac32.\n\\]\n选择 C。",
    "mathLesson": {
      "steps": [
        "分子、分母同除以最高次幂 \\(x^3\\)：\n\\[\n\\lim_{x\\to\\infty}\\frac{3x^3-x^2+1}{2x^3+x-9}\n=\\lim_{x\\to\\infty}\\frac{3-1/x+1/x^3}{2+1/x^2-9/x^3}\n=\\frac32.\n\\]\n选择 C。"
      ],
      "conclusion": "C（3/2）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-1fcc9adaeefda3": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子是四次多项式，分母最高次数为 \\(n+1\\)。要使极限为有限非零数1，必须有\n\\[\nn+1=4\\quad\\Longrightarrow\\quad n=3.\n\\]\n再比较最高次项系数：\n\\[\n\\lim_{x\\to\\infty}\\frac{3x^4-2x^2+1}{(x+2)(mx^3-1)}=\\frac3m=1,\n\\]\n故 \\(m=3\\)。选择 C。",
    "mathLesson": {
      "steps": [
        "分子是四次多项式，分母最高次数为 \\(n+1\\)。要使极限为有限非零数1，必须有\n\\[\nn+1=4\\quad\\Longrightarrow\\quad n=3.\n\\]\n再比较最高次项系数：\n\\[\n\\lim_{x\\to\\infty}\\frac{3x^4-2x^2+1}{(x+2)(mx^3-1)}=\\frac3m=1,\n\\]\n故 \\(m=3\\)。选择 C。"
      ],
      "conclusion": "C（m=3，n=3）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-293d999c5de44f": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 将底数写成接近1的形式：\n\\[\n\\left(\\frac{2x+3}{2x+5}\\right)^x\n=\\left(1-\\frac2{2x+5}\\right)^x.\n\\]\n取对数：\n\\[\nx\\ln\\left(1-\\frac2{2x+5}\\right)\\longrightarrow -1,\n\\]\n因为 \\(x\\cdot[-2/(2x+5)]\\to-1\\)，且 \\(\\ln(1+t)\\sim t\\)。所以原极限为 \\(e^{-1}=1/e\\)，选择 D。",
    "mathLesson": {
      "steps": [
        "将底数写成接近1的形式：\n\\[\n\\left(\\frac{2x+3}{2x+5}\\right)^x\n=\\left(1-\\frac2{2x+5}\\right)^x.\n\\]\n取对数：\n\\[\nx\\ln\\left(1-\\frac2{2x+5}\\right)\\longrightarrow -1,\n\\]\n因为 \\(x\\cdot[-2/(2x+5)]\\to-1\\)，且 \\(\\ln(1+t)\\sim t\\)。所以原极限为 \\(e^{-1}=1/e\\)，选择 D。"
      ],
      "conclusion": "D（1/e）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-1c8ba9665717e6": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 已知 \\(\\lim_{n\\to\\infty}a_n=A\\)。对于固定正整数2022，数列 \\(a_{n+2022}\\) 只是原数列删去有限项后得到的尾数列，其极限与原数列相同：\n\\[\n\\lim_{n\\to\\infty}a_{n+2022}=A.\n\\]",
    "mathLesson": {
      "steps": [
        "已知 \\(\\lim_{n\\to\\infty}a_n=A\\)。对于固定正整数2022，数列 \\(a_{n+2022}\\) 只是原数列删去有限项后得到的尾数列，其极限与原数列相同：\n\\[\n\\lim_{n\\to\\infty}a_{n+2022}=A.\n\\]"
      ],
      "conclusion": "A",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-9acc335945bb82": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令极限为 \\(L\\)，在 \\(x\\) 充分接近0时底数 \\(1-2x>0\\)，可取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac{\\ln(1-2x)}{\\ln(1-x)}.\n\\]\n利用 \\(\\ln(1+u)\\sim u\\)：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac{-2x}{-x}=2.\n\\]\n因此 \\(L=e^2\\)。",
    "mathLesson": {
      "steps": [
        "令极限为 \\(L\\)，在 \\(x\\) 充分接近0时底数 \\(1-2x>0\\)，可取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac{\\ln(1-2x)}{\\ln(1-x)}.\n\\]\n利用 \\(\\ln(1+u)\\sim u\\)：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac{-2x}{-x}=2.\n\\]\n因此 \\(L=e^2\\)。"
      ],
      "conclusion": "e^2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-63ee267320565f": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子、分母同除以最高次幂 \\(x^3\\)：\n\\[\n\\begin{aligned}\n\\lim_{x\\to\\infty}\\frac{2x^3+3x-2020}{-x^3-x+2020}\n&=\\lim_{x\\to\\infty}\\frac{2+3/x^2-2020/x^3}{-1-1/x^2+2020/x^3}\\\\\n&=\\frac{2}{-1}=-2.\n\\end{aligned}\n\\]\n",
    "mathLesson": {
      "steps": [
        "分子、分母同除以最高次幂 \\(x^3\\)：\n\\[\n\\begin{aligned}\n\\lim_{x\\to\\infty}\\frac{2x^3+3x-2020}{-x^3-x+2020}\n&=\\lim_{x\\to\\infty}\\frac{2+3/x^2-2020/x^3}{-1-1/x^2+2020/x^3}\\\\\n&=\\frac{2}{-1}=-2.\n\\end{aligned}\n\\]\n"
      ],
      "conclusion": "-2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-c800d4f2c0a958": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 按原截图字面将分母读作 \\(\\sin(x^2)\\)。利用\n\\[\n1-\\cos 2x=2\\sin^2x\\sim 2x^2,\\qquad \\sin(x^2)\\sim x^2,\n\\]\n所以\n\\[\n\\lim_{x\\to0}\\frac{1-\\cos2x}{\\sin(x^2)}=\\frac{2x^2}{x^2}=2.\n\\]\n原截图中指数写在 \\(x\\) 上方，排版上容易与 \\(\\sin^2x\\) 混淆；即使按 \\((\\sin x)^2\\) 理解，极限也仍为2，但建议排版时明确括号或上标位置。",
    "mathLesson": {
      "steps": [
        "按原截图字面将分母读作 \\(\\sin(x^2)\\)。利用\n\\[\n1-\\cos 2x=2\\sin^2x\\sim 2x^2,\\qquad \\sin(x^2)\\sim x^2,\n\\]\n所以\n\\[\n\\lim_{x\\to0}\\frac{1-\\cos2x}{\\sin(x^2)}=\\frac{2x^2}{x^2}=2.\n\\]\n原截图中指数写在 \\(x\\) 上方，排版上容易与 \\(\\sin^2x\\) 混淆；即使按 \\((\\sin x)^2\\) 理解，极限也仍为2，但建议排版时明确括号或上标位置。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-e5ec423b16b642": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 先把底数写成 \\(1+\\dfrac{2}{x-1}\\)：\n\\[\n\\left(\\frac{x+1}{x-1}\\right)^x=\\left(1+\\frac{2}{x-1}\\right)^x.\n\\]\n取对数，设极限为 \\(L\\)：\n\\[\n\\ln L=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac{2}{x-1}\\right)=2,\n\\]\n其中使用 \\(\\ln(1+t)\\sim t\\)。故 \\(L=e^2\\)。",
    "mathLesson": {
      "steps": [
        "先把底数写成 \\(1+\\dfrac{2}{x-1}\\)：\n\\[\n\\left(\\frac{x+1}{x-1}\\right)^x=\\left(1+\\frac{2}{x-1}\\right)^x.\n\\]\n取对数，设极限为 \\(L\\)：\n\\[\n\\ln L=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac{2}{x-1}\\right)=2,\n\\]\n其中使用 \\(\\ln(1+t)\\sim t\\)。故 \\(L=e^2\\)。"
      ],
      "conclusion": "e^2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-2c3b114ada99ad": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 要使 \\(\\lim_{x\\to0}f(x)\\) 存在，左右极限必须相等。\n\\[\n\\lim_{x\\to0^-}(x^2+a)=a,\n\\qquad\n\\lim_{x\\to0^+}\\frac{x+1}{x+2}=\\frac{1}{2}.\n\\]\n令两侧相等，得到 \\(a=\\dfrac12\\)。注意题目只要求极限存在，不要求 \\(f(0)\\) 有定义。",
    "mathLesson": {
      "steps": [
        "要使 \\(\\lim_{x\\to0}f(x)\\) 存在，左右极限必须相等。\n\\[\n\\lim_{x\\to0^-}(x^2+a)=a,\n\\qquad\n\\lim_{x\\to0^+}\\frac{x+1}{x+2}=\\frac{1}{2}.\n\\]\n令两侧相等，得到 \\(a=\\dfrac12\\)。注意题目只要求极限存在，不要求 \\(f(0)\\) 有定义。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-ed9cbefb65c1aa": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · arcsin 在√2/2处连续，直接代入得2+arcsin(√2/2)=2+π/4。",
    "mathLesson": {
      "steps": [
        "arcsin 在√2/2处连续，直接代入得2+arcsin(√2/2)=2+π/4。"
      ],
      "conclusion": "2+π/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-5ce92ec2572829": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令 \\(t=\\dfrac{2}{x}\\)，则 \\(x\\to\\infty\\) 时 \\(t\\to0\\)，并且\n\\[\n\\frac{\\sin(2/x)}{4/x}\n=\\frac12\\cdot\\frac{\\sin(2/x)}{2/x}\n\\longrightarrow\\frac12\\cdot1=\\frac12.\n\\]\n",
    "mathLesson": {
      "steps": [
        "令 \\(t=\\dfrac{2}{x}\\)，则 \\(x\\to\\infty\\) 时 \\(t\\to0\\)，并且\n\\[\n\\frac{\\sin(2/x)}{4/x}\n=\\frac12\\cdot\\frac{\\sin(2/x)}{2/x}\n\\longrightarrow\\frac12\\cdot1=\\frac12.\n\\]\n"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-b18bdaaeedc00c": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 先通分并利用 \\(x-9=(\\sqrt{x}-3)(\\sqrt{x}+3)\\)：\n\\[\n\\begin{aligned}\n\\frac1{\\sqrt{x}-3}-\\frac6{x-9}\n&=\\frac{\\sqrt{x}+3-6}{x-9}\\\\\n&=\\frac{\\sqrt{x}-3}{(\\sqrt{x}-3)(\\sqrt{x}+3)}\\\\\n&=\\frac1{\\sqrt{x}+3}.\n\\end{aligned}\n\\]\n因此\n\\[\n\\lim_{x\\to9}\\left(\\frac1{\\sqrt{x}-3}-\\frac6{x-9}\\right)=\\frac16.\n\\]\n",
    "mathLesson": {
      "steps": [
        "先通分并利用 \\(x-9=(\\sqrt{x}-3)(\\sqrt{x}+3)\\)：\n\\[\n\\begin{aligned}\n\\frac1{\\sqrt{x}-3}-\\frac6{x-9}\n&=\\frac{\\sqrt{x}+3-6}{x-9}\\\\\n&=\\frac{\\sqrt{x}-3}{(\\sqrt{x}-3)(\\sqrt{x}+3)}\\\\\n&=\\frac1{\\sqrt{x}+3}.\n\\end{aligned}\n\\]\n因此\n\\[\n\\lim_{x\\to9}\\left(\\frac1{\\sqrt{x}-3}-\\frac6{x-9}\\right)=\\frac16.\n\\]\n"
      ],
      "conclusion": "1/6",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-63e87a12404937": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · n>0；有理化为 3n/[√(n²+3n)+n]=3/[√(1+3/n)+1]→3/2。",
    "mathLesson": {
      "steps": [
        "n>0；有理化为 3n/[√(n²+3n)+n]=3/[√(1+3/n)+1]→3/2。"
      ],
      "conclusion": "3/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-b14042d8e2e52d": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子、分母同除以 \\(e^x\\)：\n\\[\n\\frac{e^x-2^x}{e^x-1}\n=\\frac{1-(2/e)^x}{1-e^{-x}}.\n\\]\n当 \\(x\\to+\\infty\\) 时，因 \\(0<2/e<1\\)，有 \\((2/e)^x\\to0\\)，且 \\(e^{-x}\\to0\\)。故极限为 \\(\\dfrac{1-0}{1-0}=1\\)。",
    "mathLesson": {
      "steps": [
        "分子、分母同除以 \\(e^x\\)：\n\\[\n\\frac{e^x-2^x}{e^x-1}\n=\\frac{1-(2/e)^x}{1-e^{-x}}.\n\\]\n当 \\(x\\to+\\infty\\) 时，因 \\(0<2/e<1\\)，有 \\((2/e)^x\\to0\\)，且 \\(e^{-x}\\to0\\)。故极限为 \\(\\dfrac{1-0}{1-0}=1\\)。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-1b169900a6f198": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 将底数改写为 \\((1+x/2)^{-1}\\)。设极限为 \\(L\\)，取对数：\n\\[\n\\begin{aligned}\n\\ln L\n&=\\lim_{x\\to0}\\frac3x\\ln\\frac{2}{2+x}\\\\\n&=-3\\lim_{x\\to0}\\frac{\\ln(1+x/2)}x\\\\\n&=-3\\cdot\\frac12=-\\frac32.\n\\end{aligned}\n\\]\n所以 \\(L=e^{-3/2}\\)。",
    "mathLesson": {
      "steps": [
        "将底数改写为 \\((1+x/2)^{-1}\\)。设极限为 \\(L\\)，取对数：\n\\[\n\\begin{aligned}\n\\ln L\n&=\\lim_{x\\to0}\\frac3x\\ln\\frac{2}{2+x}\\\\\n&=-3\\lim_{x\\to0}\\frac{\\ln(1+x/2)}x\\\\\n&=-3\\cdot\\frac12=-\\frac32.\n\\end{aligned}\n\\]\n所以 \\(L=e^{-3/2}\\)。"
      ],
      "conclusion": "e^(-3/2)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-9bc77c103f72e7": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 设极限为 \\(L\\)，取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac5x\\left[\\ln(1+2x)-\\ln(1+3x)\\right].\n\\]\n由 \\(\\ln(1+ax)\\sim ax\\)，括号内 \\(\\sim2x-3x=-x\\)，因此 \\(\\ln L=-5\\)，从而 \\(L=e^{-5}\\)。",
    "mathLesson": {
      "steps": [
        "设极限为 \\(L\\)，取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac5x\\left[\\ln(1+2x)-\\ln(1+3x)\\right].\n\\]\n由 \\(\\ln(1+ax)\\sim ax\\)，括号内 \\(\\sim2x-3x=-x\\)，因此 \\(\\ln L=-5\\)，从而 \\(L=e^{-5}\\)。"
      ],
      "conclusion": "e^(-5)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4eed893da787f1": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 设极限为 \\(L\\)，取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac2x\\ln(1+2x).\n\\]\n因为 \\(\\ln(1+2x)\\sim2x\\)，故 \\(\\ln L=4\\)，因此 \\(L=e^4\\)。",
    "mathLesson": {
      "steps": [
        "设极限为 \\(L\\)，取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac2x\\ln(1+2x).\n\\]\n因为 \\(\\ln(1+2x)\\sim2x\\)，故 \\(\\ln L=4\\)，因此 \\(L=e^4\\)。"
      ],
      "conclusion": "e^4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-80cf345324cec1": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令原极限为 L。先将底数化为 1 的形式：\n\\[\n\\left(\\frac{2x+2}{2x-2}\\right)^{2x}\n=\\left(\\frac{1+1/x}{1-1/x}\\right)^{2x}.\n\\]\n取对数：\n\\[\n\\begin{aligned}\n\\ln L\n&=\\lim_{x\\to\\infty}2x\\left[\\ln\\left(1+\\frac1x\\right)-\\ln\\left(1-\\frac1x\\right)\\right]\\\\\n&=\\lim_{x\\to\\infty}2x\\left[\\frac1x+\\frac1x+o\\left(\\frac1x\\right)\\right]=4.\n\\end{aligned}\n\\]\n因此 \\(L=e^4\\)。",
    "mathLesson": {
      "steps": [
        "令原极限为 L。先将底数化为 1 的形式：\n\\[\n\\left(\\frac{2x+2}{2x-2}\\right)^{2x}\n=\\left(\\frac{1+1/x}{1-1/x}\\right)^{2x}.\n\\]\n取对数：\n\\[\n\\begin{aligned}\n\\ln L\n&=\\lim_{x\\to\\infty}2x\\left[\\ln\\left(1+\\frac1x\\right)-\\ln\\left(1-\\frac1x\\right)\\right]\\\\\n&=\\lim_{x\\to\\infty}2x\\left[\\frac1x+\\frac1x+o\\left(\\frac1x\\right)\\right]=4.\n\\end{aligned}\n\\]\n因此 \\(L=e^4\\)。"
      ],
      "conclusion": "e^4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-3680d65e5f3c48": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 原式=(1+1/x²)^(2x²)。令t=1/x²→0⁺，[(1+t)^(1/t)]²→e²。",
    "mathLesson": {
      "steps": [
        "原式=(1+1/x²)^(2x²)。令t=1/x²→0⁺，[(1+t)^(1/t)]²→e²。"
      ],
      "conclusion": "e²",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-80667657bfebb9": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 已知\n\\[\n\\lim_{x\\to\\infty}\\left(\\frac{ax+3}{ax-3}\\right)^{3x}=e.\n\\]\n须有 \\(a\\ne0\\)。将底数写成\n\\[\n\\frac{ax+3}{ax-3}=1+\\frac{6}{ax-3}.\n\\]\n取对数：\n\\[\n\\begin{aligned}\n1=\\ln e\n&=\\lim_{x\\to\\infty}3x\\ln\\left(1+\\frac{6}{ax-3}\\right)\\\\\n&=\\lim_{x\\to\\infty}3x\\cdot\\frac{6}{ax-3}=\\frac{18}{a}.\n\\end{aligned}\n\\]\n所以 \\(a=18\\)。",
    "mathLesson": {
      "steps": [
        "已知\n\\[\n\\lim_{x\\to\\infty}\\left(\\frac{ax+3}{ax-3}\\right)^{3x}=e.\n\\]\n须有 \\(a\\ne0\\)。将底数写成\n\\[\n\\frac{ax+3}{ax-3}=1+\\frac{6}{ax-3}.\n\\]\n取对数：\n\\[\n\\begin{aligned}\n1=\\ln e\n&=\\lim_{x\\to\\infty}3x\\ln\\left(1+\\frac{6}{ax-3}\\right)\\\\\n&=\\lim_{x\\to\\infty}3x\\cdot\\frac{6}{ax-3}=\\frac{18}{a}.\n\\end{aligned}\n\\]\n所以 \\(a=18\\)。"
      ],
      "conclusion": "a=18",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-613a711817bbc8": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 将底数改写为\n\\[\n\\frac{x+2a}{x-3a}=1+\\frac{5a}{x-3a}.\n\\]\n取对数：\n\\[\n\\begin{aligned}\n\\ln 7\n&=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac{5a}{x-3a}\\right)\\\\\n&=\\lim_{x\\to\\infty}x\\cdot\\frac{5a}{x-3a}=5a.\n\\end{aligned}\n\\]\n因此 \\(a=\\dfrac{\\ln7}{5}\\)。",
    "mathLesson": {
      "steps": [
        "将底数改写为\n\\[\n\\frac{x+2a}{x-3a}=1+\\frac{5a}{x-3a}.\n\\]\n取对数：\n\\[\n\\begin{aligned}\n\\ln 7\n&=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac{5a}{x-3a}\\right)\\\\\n&=\\lim_{x\\to\\infty}x\\cdot\\frac{5a}{x-3a}=5a.\n\\end{aligned}\n\\]\n因此 \\(a=\\dfrac{\\ln7}{5}\\)。"
      ],
      "conclusion": "a=ln(7)/5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-fe87666eaac2c2": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 这是分母在 \\(x=0\\) 处不为零的有理函数，直接代入：\n\\[\n\\lim_{x\\to0}\\frac{x^2-x-6}{x^2-2x-3}\n=\\frac{-6}{-3}=2.\n\\]",
    "mathLesson": {
      "steps": [
        "这是分母在 \\(x=0\\) 处不为零的有理函数，直接代入：\n\\[\n\\lim_{x\\to0}\\frac{x^2-x-6}{x^2-2x-3}\n=\\frac{-6}{-3}=2.\n\\]"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-8f4efc9b455e45": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子是二次多项式，分母是三次多项式。分子、分母同除以 \\(x^3\\)：\n\\[\n\\lim_{x\\to\\infty}\\frac{2x^2+x+1}{3x^3+2x+1}\n=\\lim_{x\\to\\infty}\\frac{2/x+1/x^2+1/x^3}{3+2/x^2+1/x^3}=0.\n\\]",
    "mathLesson": {
      "steps": [
        "分子是二次多项式，分母是三次多项式。分子、分母同除以 \\(x^3\\)：\n\\[\n\\lim_{x\\to\\infty}\\frac{2x^2+x+1}{3x^3+2x+1}\n=\\lim_{x\\to\\infty}\\frac{2/x+1/x^2+1/x^3}{3+2/x^2+1/x^3}=0.\n\\]"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-84733c64722fcc": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 因为 \\(\\pi>e\\)，所以 \\(0<e/\\pi<1\\)。分子、分母同除以 \\(\\pi^x\\)：\n\\[\n\\frac{\\pi^x}{\\pi^x-e^x}=\\frac{1}{1-(e/\\pi)^x}.\n\\]\n当 \\(x\\to+\\infty\\) 时，\\((e/\\pi)^x\\to0\\)，故极限为\n\\[\n\\frac{1}{1-0}=1.\n\\]",
    "mathLesson": {
      "steps": [
        "因为 \\(\\pi>e\\)，所以 \\(0<e/\\pi<1\\)。分子、分母同除以 \\(\\pi^x\\)：\n\\[\n\\frac{\\pi^x}{\\pi^x-e^x}=\\frac{1}{1-(e/\\pi)^x}.\n\\]\n当 \\(x\\to+\\infty\\) 时，\\((e/\\pi)^x\\to0\\)，故极限为\n\\[\n\\frac{1}{1-0}=1.\n\\]"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-0d0ec8b1dfded8": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子有理化：\n\\[\n\\begin{aligned}\n\\frac{1-\\sqrt{1-3x^2}}{2x^2}\n&=\\frac{(1-\\sqrt{1-3x^2})(1+\\sqrt{1-3x^2})}{2x^2(1+\\sqrt{1-3x^2})}\\\\\n&=\\frac{3x^2}{2x^2(1+\\sqrt{1-3x^2})}\\\\\n&=\\frac{3}{2(1+\\sqrt{1-3x^2})}.\n\\end{aligned}\n\\]\n令 \\(x\\to0\\)，得 \\(\\dfrac{3}{2(1+1)}=\\dfrac34\\)。",
    "mathLesson": {
      "steps": [
        "分子有理化：\n\\[\n\\begin{aligned}\n\\frac{1-\\sqrt{1-3x^2}}{2x^2}\n&=\\frac{(1-\\sqrt{1-3x^2})(1+\\sqrt{1-3x^2})}{2x^2(1+\\sqrt{1-3x^2})}\\\\\n&=\\frac{3x^2}{2x^2(1+\\sqrt{1-3x^2})}\\\\\n&=\\frac{3}{2(1+\\sqrt{1-3x^2})}.\n\\end{aligned}\n\\]\n令 \\(x\\to0\\)，得 \\(\\dfrac{3}{2(1+1)}=\\dfrac34\\)。"
      ],
      "conclusion": "3/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-32873cb4ca3ef8": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 使用 x→0 时的等价无穷小：\n\\[\n\\sin x-x\\sim-\\frac{x^3}{6},\\qquad \\ln(1-x)\\sim-x.\n\\]\n因此\n\\[\n\\frac{\\sin x-x}{x^2\\ln(1-x)}\\sim\n\\frac{-x^3/6}{-x^3}=\\frac16.\n\\]\n故极限为 \\(\\dfrac16\\)。",
    "mathLesson": {
      "steps": [
        "使用 x→0 时的等价无穷小：\n\\[\n\\sin x-x\\sim-\\frac{x^3}{6},\\qquad \\ln(1-x)\\sim-x.\n\\]\n因此\n\\[\n\\frac{\\sin x-x}{x^2\\ln(1-x)}\\sim\n\\frac{-x^3/6}{-x^3}=\\frac16.\n\\]\n故极限为 \\(\\dfrac16\\)。"
      ],
      "conclusion": "1/6",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-901a851ace0468": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分别因式分解：\n\\[\n\\begin{aligned}\nx^5-1&=(x-1)(x^4+x^3+x^2+x+1),\\\\\nx^4-1&=(x-1)(x^3+x^2+x+1).\n\\end{aligned}\n\\]\n在 \\(x\\ne1\\) 的去心邻域约去公因子 \\(x-1\\)，再令 \\(x\\to1\\)：\n\\[\n\\frac{1+1+1+1+1}{1+1+1+1}=\\frac54.\n\\]",
    "mathLesson": {
      "steps": [
        "分别因式分解：\n\\[\n\\begin{aligned}\nx^5-1&=(x-1)(x^4+x^3+x^2+x+1),\\\\\nx^4-1&=(x-1)(x^3+x^2+x+1).\n\\end{aligned}\n\\]\n在 \\(x\\ne1\\) 的去心邻域约去公因子 \\(x-1\\)，再令 \\(x\\to1\\)：\n\\[\n\\frac{1+1+1+1+1}{1+1+1+1}=\\frac54.\n\\]"
      ],
      "conclusion": "5/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-371b580ae9f1f0": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令 \\(h=x-\\pi\\)，则 \\(h\\to0\\)。利用三角函数周期性：\n\\[\n\\sin3x=\\sin(3\\pi+3h)=-\\sin3h\\sim-3h,\n\\]\n\\[\n\\tan5x=\\tan(5\\pi+5h)=\\tan5h\\sim5h.\n\\]\n所以\n\\[\n\\lim_{x\\to\\pi}\\frac{\\sin3x}{\\tan5x}=\\frac{-3h}{5h}=-\\frac35.\n\\]",
    "mathLesson": {
      "steps": [
        "令 \\(h=x-\\pi\\)，则 \\(h\\to0\\)。利用三角函数周期性：\n\\[\n\\sin3x=\\sin(3\\pi+3h)=-\\sin3h\\sim-3h,\n\\]\n\\[\n\\tan5x=\\tan(5\\pi+5h)=\\tan5h\\sim5h.\n\\]\n所以\n\\[\n\\lim_{x\\to\\pi}\\frac{\\sin3x}{\\tan5x}=\\frac{-3h}{5h}=-\\frac35.\n\\]"
      ],
      "conclusion": "-3/5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-2933b04bdf72bf": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令 \\(L=\\lim_{x\\to0}(1+2x)^{1/(3x)}\\)。取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac{\\ln(1+2x)}{3x}\n=\\frac13\\lim_{x\\to0}\\frac{\\ln(1+2x)}{2x}\\cdot2=\\frac23.\n\\]\n因此 \\(L=e^{2/3}\\)。",
    "mathLesson": {
      "steps": [
        "令 \\(L=\\lim_{x\\to0}(1+2x)^{1/(3x)}\\)。取对数：\n\\[\n\\ln L=\\lim_{x\\to0}\\frac{\\ln(1+2x)}{3x}\n=\\frac13\\lim_{x\\to0}\\frac{\\ln(1+2x)}{2x}\\cdot2=\\frac23.\n\\]\n因此 \\(L=e^{2/3}\\)。"
      ],
      "conclusion": "\\(e^{2/3}\\)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-19ada0f5afca3d": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · x>0，取对数 sin x·ln x=(sin x/x)(x ln x)；x ln x→0（令t=1/x，−ln t/t→0），所以对数趋0，原式趋1。",
    "mathLesson": {
      "steps": [
        "x>0，取对数 sin x·ln x=(sin x/x)(x ln x)；x ln x→0（令t=1/x，−ln t/t→0），所以对数趋0，原式趋1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-f16d16f9ebc735": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 等价无穷小意味着两者之比趋于1。由二项展开（或有理化）\n\\[\n\\sqrt{1-ax^2}-1=\\frac{-ax^2}{\\sqrt{1-ax^2}+1}\\sim-\\frac a2x^2.\n\\]\n又 \\(x\\sin x\\sim x^2\\)。故\n\\[\n\\lim_{x\\to0}\\frac{\\sqrt{1-ax^2}-1}{x\\sin x}=-\\frac a2=1,\n\\]\n所以 \\(a=-2\\)。",
    "mathLesson": {
      "steps": [
        "等价无穷小意味着两者之比趋于1。由二项展开（或有理化）\n\\[\n\\sqrt{1-ax^2}-1=\\frac{-ax^2}{\\sqrt{1-ax^2}+1}\\sim-\\frac a2x^2.\n\\]\n又 \\(x\\sin x\\sim x^2\\)。故\n\\[\n\\lim_{x\\to0}\\frac{\\sqrt{1-ax^2}-1}{x\\sin x}=-\\frac a2=1,\n\\]\n所以 \\(a=-2\\)。"
      ],
      "conclusion": "−2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-649d610ead86ff": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 当 \\(x\\to0^-\\) 时，函数取 \\(\\cos x+1\\)，故左极限为\n\\[\n\\lim_{x\\to0^-}(\\cos x+1)=2.\n\\]\n当 \\(x\\to0^+\\) 时，\n\\[\n\\lim_{x\\to0^+}\\frac{\\sin kx}{x}\n=k\\lim_{x\\to0^+}\\frac{\\sin kx}{kx}=k.\n\\]\n极限存在要求左右极限相等，因此 \\(k=2\\)。",
    "mathLesson": {
      "steps": [
        "当 \\(x\\to0^-\\) 时，函数取 \\(\\cos x+1\\)，故左极限为\n\\[\n\\lim_{x\\to0^-}(\\cos x+1)=2.\n\\]\n当 \\(x\\to0^+\\) 时，\n\\[\n\\lim_{x\\to0^+}\\frac{\\sin kx}{x}\n=k\\lim_{x\\to0^+}\\frac{\\sin kx}{kx}=k.\n\\]\n极限存在要求左右极限相等，因此 \\(k=2\\)。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4db63c7dbb49b6": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 极限仅由去心邻域内函数值决定。以 sin x/x 在0处为例，既可不定义也可另行补定义，而极限仍为1，故无法判断该点是否有定义。",
    "mathLesson": {
      "steps": [
        "极限仅由去心邻域内函数值决定。以 sin x/x 在0处为例，既可不定义也可另行补定义，而极限仍为1，故无法判断该点是否有定义。"
      ],
      "conclusion": "D",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-7d8589ee0fbf06": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分别考察左右极限：\n\\[\n\\lim_{x\\to0^+}\\arctan\\frac1x=\\frac\\pi2,\n\\qquad\n\\lim_{x\\to0^-}\\arctan\\frac1x=-\\frac\\pi2.\n\\]\n左右极限不相等，所以双侧极限不存在，选D。",
    "mathLesson": {
      "steps": [
        "分别考察左右极限：\n\\[\n\\lim_{x\\to0^+}\\arctan\\frac1x=\\frac\\pi2,\n\\qquad\n\\lim_{x\\to0^-}\\arctan\\frac1x=-\\frac\\pi2.\n\\]\n左右极限不相等，所以双侧极限不存在，选D。"
      ],
      "conclusion": "D（不存在）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4ad1f2fbd04fa2": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · x→1⁻时 1/(1−x)→+∞，指数趋+∞；x→1⁺时指数趋−∞，函数趋0，两侧不同，双侧极限不存在。",
    "mathLesson": {
      "steps": [
        "x→1⁻时 1/(1−x)→+∞，指数趋+∞；x→1⁺时指数趋−∞，函数趋0，两侧不同，双侧极限不存在。"
      ],
      "conclusion": "C（不存在）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-6297a645fc58bd": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · x→1时，A→−1、B=ln x→0、C→1、D→cos1≠0，故仅B为无穷小。",
    "mathLesson": {
      "steps": [
        "x→1时，A→−1、B=ln x→0、C→1、D→cos1≠0，故仅B为无穷小。"
      ],
      "conclusion": "B（ln x）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-cf83955ab7e987": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · |arctan x/x|≤π/(2|x|)→0，故极限0。",
    "mathLesson": {
      "steps": [
        "|arctan x/x|≤π/(2|x|)→0，故极限0。"
      ],
      "conclusion": "B（0）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-d3c833c479cf03": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分母 \\(n^2-2n+1\\) 的最高次数为2，分子 \\(n+1\\) 的次数为1。两边同除以 \\(n^2\\)：\n\\[\n\\frac{n+1}{n^2-2n+1}\n=\\frac{1/n+1/n^2}{1-2/n+1/n^2}\\longrightarrow0.\n\\]\n所以选A。",
    "mathLesson": {
      "steps": [
        "分母 \\(n^2-2n+1\\) 的最高次数为2，分子 \\(n+1\\) 的次数为1。两边同除以 \\(n^2\\)：\n\\[\n\\frac{n+1}{n^2-2n+1}\n=\\frac{1/n+1/n^2}{1-2/n+1/n^2}\\longrightarrow0.\n\\]\n所以选A。"
      ],
      "conclusion": "A（0）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-21481b4a526cf2": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 将底数化为1的形式：\n\\[\n\\left(\\frac{2x+1}{2x-1}\\right)^x\n=\\left(1+\\frac2{2x-1}\\right)^x.\n\\]\n取对数：\n\\[\n\\ln L=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac2{2x-1}\\right)\n=\\lim_{x\\to\\infty}\\frac{2x}{2x-1}=1.\n\\]\n故 \\(L=e\\)，选B。",
    "mathLesson": {
      "steps": [
        "将底数化为1的形式：\n\\[\n\\left(\\frac{2x+1}{2x-1}\\right)^x\n=\\left(1+\\frac2{2x-1}\\right)^x.\n\\]\n取对数：\n\\[\n\\ln L=\\lim_{x\\to\\infty}x\\ln\\left(1+\\frac2{2x-1}\\right)\n=\\lim_{x\\to\\infty}\\frac{2x}{2x-1}=1.\n\\]\n故 \\(L=e\\)，选B。"
      ],
      "conclusion": "B（e）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-6b57de2879b9fe": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 由基本等价无穷小：\n\\[\nx\\sin(ax^2)\\sim a x^3,\n\\qquad\n\\sqrt{1-x^3}-1\n=\\frac{-x^3}{\\sqrt{1-x^3}+1}\\sim-\\frac12x^3.\n\\]\n两者等价要求比值趋于1，因此\n\\[\n\\frac{a}{-1/2}=-2a=1,\n\\]\n解得 \\(a=-\\frac12\\)，选D。",
    "mathLesson": {
      "steps": [
        "由基本等价无穷小：\n\\[\nx\\sin(ax^2)\\sim a x^3,\n\\qquad\n\\sqrt{1-x^3}-1\n=\\frac{-x^3}{\\sqrt{1-x^3}+1}\\sim-\\frac12x^3.\n\\]\n两者等价要求比值趋于1，因此\n\\[\n\\frac{a}{-1/2}=-2a=1,\n\\]\n解得 \\(a=-\\frac12\\)，选D。"
      ],
      "conclusion": "D（−1/2）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4ad0fcad087779": {
    "analysis": "xsin(x^(n+1))主阶x^(n+2)，1−cos(x²)为4阶，sin2x为1阶；需1<n+2<4，给出的1、2、3、4中仅n=1满足。\n\nR19 独立推导 · n≥0时，x sin(x^(n+1))∼x^(n+2)，1−cos(x²)∼x⁴/2，sin2x∼2x。分别要求 n+2<4 与 n+2>1，所以n=0或1。n=−1时第一项与sin2x同阶；n≤−2时 sin(x^(n+1))振荡，不是sin2x的高阶无穷小，故均不合。给定选项1、2、3、4中仅A符合；若题意要求唯一整数，应把整数改成正整数。",
    "mathLesson": {
      "steps": [
        "n≥0时，x sin(x^(n+1))∼x^(n+2)，1−cos(x²)∼x⁴/2，sin2x∼2x。分别要求 n+2<4 与 n+2>1，所以n=0或1。n=−1时第一项与sin2x同阶；n≤−2时 sin(x^(n+1))振荡，不是sin2x的高阶无穷小，故均不合。给定选项1、2、3、4中仅A符合；若题意要求唯一整数，应把整数改成正整数。"
      ],
      "conclusion": "A（n=1；若不限定选项则 n=0或1）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-3f97bd1e226053": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 原式为\n\\[\n\\frac{an^3-bn^2+n}{n^2+1}.\n\\]\n若 \\(a\\ne0\\)，主项约为 \\(an\\)，不可能有有限极限2，因此 \\(a=0\\)。此时\n\\[\n\\lim_{n\\to\\infty}\\frac{-bn^2+n}{n^2+1}=-b=2,\n\\]\n故 \\(b=-2\\)。",
    "mathLesson": {
      "steps": [
        "原式为\n\\[\n\\frac{an^3-bn^2+n}{n^2+1}.\n\\]\n若 \\(a\\ne0\\)，主项约为 \\(an\\)，不可能有有限极限2，因此 \\(a=0\\)。此时\n\\[\n\\lim_{n\\to\\infty}\\frac{-bn^2+n}{n^2+1}=-b=2,\n\\]\n故 \\(b=-2\\)。"
      ],
      "conclusion": "a=0，b=−2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-328cfd6ed61a14": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子、分母同除以 \\(e^x\\)：\n\\[\n\\frac{2x+e^x}{3x+e^x}\n=\\frac{2xe^{-x}+1}{3xe^{-x}+1}.\n\\]\n由于 \\(xe^{-x}\\to0\\)，故极限为\n\\[\n\\frac{0+1}{0+1}=1.\n\\]",
    "mathLesson": {
      "steps": [
        "分子、分母同除以 \\(e^x\\)：\n\\[\n\\frac{2x+e^x}{3x+e^x}\n=\\frac{2xe^{-x}+1}{3xe^{-x}+1}.\n\\]\n由于 \\(xe^{-x}\\to0\\)，故极限为\n\\[\n\\frac{0+1}{0+1}=1.\n\\]"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-f003139636f7b2": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 实值根式要求a≥0（a=0时−x+1最终为负，不符合定义域），x→+∞时原式/x→2−√a。若原极限有限，该比值必须趋0，故a=4。代入有理化得 (x−1)/[2x+√(4x²−x+1)]→1/4，验证充分性。",
    "mathLesson": {
      "steps": [
        "实值根式要求a≥0（a=0时−x+1最终为负，不符合定义域），x→+∞时原式/x→2−√a。若原极限有限，该比值必须趋0，故a=4。代入有理化得 (x−1)/[2x+√(4x²−x+1)]→1/4，验证充分性。"
      ],
      "conclusion": "a=4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-d4a0985663b3ae": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 利用 \\(1-x^3=(1-x)(1+x+x^2)\\)，通分得\n\\[\n\\begin{aligned}\n\\frac1{1-x}-\\frac3{1-x^3}\n&=\\frac{1+x+x^2-3}{(1-x)(1+x+x^2)}\\\\\n&=\\frac{(x+2)(x-1)}{(1-x)(1+x+x^2)}\\\\\n&=-\\frac{x+2}{1+x+x^2}.\n\\end{aligned}\n\\]\n令 \\(x\\to1\\)，结果为 \\(-\\frac33=-1\\)。",
    "mathLesson": {
      "steps": [
        "利用 \\(1-x^3=(1-x)(1+x+x^2)\\)，通分得\n\\[\n\\begin{aligned}\n\\frac1{1-x}-\\frac3{1-x^3}\n&=\\frac{1+x+x^2-3}{(1-x)(1+x+x^2)}\\\\\n&=\\frac{(x+2)(x-1)}{(1-x)(1+x+x^2)}\\\\\n&=-\\frac{x+2}{1+x+x^2}.\n\\end{aligned}\n\\]\n令 \\(x\\to1\\)，结果为 \\(-\\frac33=-1\\)。"
      ],
      "conclusion": "−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-01113433a176e1": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 正底数实指数定义，取对数 ln(1−5x)/x→−5，指数连续。",
    "mathLesson": {
      "steps": [
        "正底数实指数定义，取对数 ln(1−5x)/x→−5，指数连续。"
      ],
      "conclusion": "e^{-5}",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-3a29ff6ad9d3a7": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令u=2x/(x³+1)，原式=2x³/(x³+1)·sin u/u→2。",
    "mathLesson": {
      "steps": [
        "令u=2x/(x³+1)，原式=2x³/(x³+1)·sin u/u→2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-7731d8e3d2ed01": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · x→0⁺，ln(1+x)/x→1；由洛必达 x ln x→0，故乘积趋0。",
    "mathLesson": {
      "steps": [
        "x→0⁺，ln(1+x)/x→1；由洛必达 x ln x→0，故乘积趋0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-2a145902189283": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 有限极限要求 x=1 时分子为0，否则分母趋0且商无有限极限，得1+2−a=0，即a=3。代入：(x²+2x−3)/(x−1)=x+3→4，满足题设。",
    "mathLesson": {
      "steps": [
        "有限极限要求 x=1 时分子为0，否则分母趋0且商无有限极限，得1+2−a=0，即a=3。代入：(x²+2x−3)/(x−1)=x+3→4，满足题设。"
      ],
      "conclusion": "a=3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-6b53fce97007e9": {
    "analysis": "写x²/e^x，用洛必达两次得2/e^x→0，指数增长快于多项式。\n\nR19 独立推导 · x²/e^x连续两次洛必达得2/e^x→0。",
    "mathLesson": {
      "steps": [
        "x²/e^x连续两次洛必达得2/e^x→0。"
      ],
      "conclusion": "A（0）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-cfac7dfef56314": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 有理化，原式=2/[√(1+1/x²)+1]→1。",
    "mathLesson": {
      "steps": [
        "有理化，原式=2/[√(1+1/x²)+1]→1。"
      ],
      "conclusion": "C（1）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-478e9cbbef2b6d": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 原式=(sin²x−x²)/x⁴。由sin x=x−x³/6+o(x³)，平方得sin²x=x²−x⁴/3+o(x⁴)，故极限−1/3。",
    "mathLesson": {
      "steps": [
        "原式=(sin²x−x²)/x⁴。由sin x=x−x³/6+o(x³)，平方得sin²x=x²−x⁴/3+o(x⁴)，故极限−1/3。"
      ],
      "conclusion": "−1/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-2042ccbee79f25": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · cos x=1−x²/2+o(x²)，sin²x=x²+o(x²)，所以底数=1+x²/2+o(x²)。取对数并除以x²趋1/2；原极限e^(1/2)。",
    "mathLesson": {
      "steps": [
        "cos x=1−x²/2+o(x²)，sin²x=x²+o(x²)，所以底数=1+x²/2+o(x²)。取对数并除以x²趋1/2；原极限e^(1/2)。"
      ],
      "conclusion": "e^(1/2)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-dad1fe334415a4": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 分子分母分别有理化，约去非零的x后得 [√(1+x)+1]/[√(4+x)+2]→2/4=1/2。",
    "mathLesson": {
      "steps": [
        "分子分母分别有理化，约去非零的x后得 [√(1+x)+1]/[√(4+x)+2]→2/4=1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-4f03c63e118ddc": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令u=tan x−x∼x³/3。原式=e^(−x)·[(e^u−1)/u]·[u/x³]→1·1·1/3=1/3。",
    "mathLesson": {
      "steps": [
        "令u=tan x−x∼x³/3。原式=e^(−x)·[(e^u−1)/u]·[u/x³]→1·1·1/3=1/3。"
      ],
      "conclusion": "1/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-0aac0813c19ac7": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 令h=x−1，(1−x²)tan(πx/2)=h(2+h)cot(πh/2)→4/π。",
    "mathLesson": {
      "steps": [
        "令h=x−1，(1−x²)tan(πx/2)=h(2+h)cot(πh/2)→4/π。"
      ],
      "conclusion": "4/π",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-a6412b34749468": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 对k=1,…,n，1≤√k≤√n，故 1/(n+√n)≤1/(n+√k)≤1/(n+1)。求和后 n/(n+√n)≤S_n≤n/(n+1)，两端趋1，夹逼得1。",
    "mathLesson": {
      "steps": [
        "对k=1,…,n，1≤√k≤√n，故 1/(n+√n)≤1/(n+√k)≤1/(n+1)。求和后 n/(n+√n)≤S_n≤n/(n+1)，两端趋1，夹逼得1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-03236631ff9817": {
    "analysis": "本题保留题源参考答案；解题过程尚待补充，不能把答案字母当成完整解析。\n\nR19 独立推导 · 多项式除法得(1−a)x+(b−1)+2/(x+1)；极限为0要求a=b=1。",
    "mathLesson": {
      "steps": [
        "多项式除法得(1−a)x+(b−1)+2/(x+1)；极限为0要求a=b=1。"
      ],
      "conclusion": "a=1,b=1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-ae9e1a336650e9": {
    "analysis": "极限为e^{-1/k}，与e^{-1}比较得k=1。\n\nR19 独立推导 · k≠0，取对数 x ln(1−1/(kx))→−1/k=−1，故k=1。",
    "mathLesson": {
      "steps": [
        "k≠0，取对数 x ln(1−1/(kx))→−1/k=−1，故k=1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-52a9a3d9be3627": {
    "analysis": "分子分母同为二次，极限等于最高次项系数之比2。\n\nR19 独立推导 · 分子分母同除以x²得(2−3/x+2024/x²)/(1−2/x−2024/x²)→2。",
    "mathLesson": {
      "steps": [
        "分子分母同除以x²得(2−3/x+2024/x²)/(1−2/x−2024/x²)→2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-20261027-7396ec1eba6fa8": {
    "analysis": "右极限为1，左极限为-1，左右极限不相等，因此极限不存在。\n\nR19 独立推导 · x<1时比值−1，x>1时比值1，左右极限不等。",
    "mathLesson": {
      "steps": [
        "x<1时比值−1，x>1时比值1，左右极限不等。"
      ],
      "conclusion": "D（不存在）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "MATH-C1-20261104-111": {
    "analysis": "逐图核对本人标记；绿色做对、空输入按本人约定做对、明确“错”与错选记录保留。\n\nR19 独立推导 · 令 S_n=nΣ_{k=1}^n 1/(n²+k)。因 1≤k≤n，n²/(n²+n)≤S_n≤n²/(n²+1)。两端均趋于1，夹逼得 S_n→1。",
    "mathLesson": {
      "steps": [
        "令 S_n=nΣ_{k=1}^n 1/(n²+k)。因 1≤k≤n，n²/(n²+n)≤S_n≤n²/(n²+1)。两端均趋于1，夹逼得 S_n→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "MATH-C1-20261104-132-选择9": {
    "analysis": "逐图核对本人标记；绿色做对、空输入按本人约定做对、明确“错”与错选记录保留。\n\nR19 独立推导 · 在x→1时分子趋3、分母趋0⁺，故x=1为垂直渐近线。x→±∞时 (2x+1)/(x−1)²→0，故y=0为水平渐近线；斜渐近线斜率为0，不另计，合计2条。",
    "mathLesson": {
      "steps": [
        "在x→1时分子趋3、分母趋0⁺，故x=1为垂直渐近线。x→±∞时 (2x+1)/(x−1)²→0，故y=0为水平渐近线；斜渐近线斜率为0，不另计，合计2条。"
      ],
      "conclusion": "B（2条）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-2171125d1dfa6448": {
    "analysis": "两者之比为k−2x+3x²，极限为k。等价要求比值极限为1，故k=1。\n\nR19 独立推导 · 等价要求 (kx−2x²+3x³)/x=k−2x+3x²→1，因此 k=1。",
    "mathLesson": {
      "steps": [
        "等价要求 (kx−2x²+3x³)/x=k−2x+3x²→1，因此 k=1。"
      ],
      "conclusion": "B（1）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-70eaec5922eb5ed7": {
    "analysis": "A、B、C均二阶，x−tan x~−x³/3为三阶。\n\nR19 独立推导 · x²、1−cos x∼x²/2、√(1−x²)−1∼−x²/2，前三者均二阶；x−tan x∼−x³/3为三阶，故D。",
    "mathLesson": {
      "steps": [
        "x²、1−cos x∼x²/2、√(1−x²)−1∼−x²/2，前三者均二阶；x−tan x∼−x³/3为三阶，故D。"
      ],
      "conclusion": "D",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e47622a038031f0d": {
    "analysis": "(x+sin x)/x=1+sin x/x→2，比值为非零有限常数但不是1，故同阶不等价。\n\nR19 独立推导 · (x+sin x)/x=1+sin x/x→2，非零有限且不等于1，故同阶但不等价。",
    "mathLesson": {
      "steps": [
        "(x+sin x)/x=1+sin x/x→2，非零有限且不等于1，故同阶但不等价。"
      ],
      "conclusion": "D（同阶非等价）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-79ae36b624ff5bf6": {
    "analysis": "第一项绝对值不超过|tan x|，趋于0；第二项sin(ax²)/x²→a。结果为−a。\n\nR19 独立推导 · |tan x cos(1/x)|≤|tan x|→0；固定实数a，sin(ax²)/x²→a（a=0时恒0），所以极限−a。",
    "mathLesson": {
      "steps": [
        "|tan x cos(1/x)|≤|tan x|→0；固定实数a，sin(ax²)/x²→a（a=0时恒0），所以极限−a。"
      ],
      "conclusion": "C（−a）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a2b4e402e68b025e": {
    "analysis": "sin(x/√5)~x/√5，平方后系数为1/5。\n\nR19 独立推导 · 令u=x/√5，原式=(1/5)(sin u/u)²→1/5。",
    "mathLesson": {
      "steps": [
        "令u=x/√5，原式=(1/5)(sin u/u)²→1/5。"
      ],
      "conclusion": "1/5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-c0f4586c7dd82bd7": {
    "analysis": "有理化得(tan x−sin x)/[x³(√(2+tan x)+√(2+sin x))]。tan x−sin x=tan x(1−cos x)~x³/2，根式之和→2√2，故结果1/(4√2)=√2/8。\n\nR19 独立推导 · 有理化：原式=(tan x−sin x)/[x³(√(2+tan x)+√(2+sin x))]。因tan x−sin x=tan x(1−cos x)∼x³/2，根式和→2√2，得1/(4√2)=√2/8。",
    "mathLesson": {
      "steps": [
        "有理化：原式=(tan x−sin x)/[x³(√(2+tan x)+√(2+sin x))]。因tan x−sin x=tan x(1−cos x)∼x³/2，根式和→2√2，得1/(4√2)=√2/8。"
      ],
      "conclusion": "√2/8",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a7c643f804b404ca": {
    "analysis": "底数=1+1/(x+2)。取对数，3x ln(1+1/(x+2))→3，故原极限e³。\n\nR19 独立推导 · 底数=(x+3)/(x+2)=1+1/(x+2)，x充分大时为正。设 u=1/(x+2)，取对数 3x ln(1+u)=[3x/(x+2)]·[ln(1+u)/u]→3；指数连续，原极限=e³。",
    "mathLesson": {
      "steps": [
        "底数=(x+3)/(x+2)=1+1/(x+2)，x充分大时为正。设 u=1/(x+2)，取对数 3x ln(1+u)=[3x/(x+2)]·[ln(1+u)/u]→3；指数连续，原极限=e³。"
      ],
      "conclusion": "e^3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-bfcc435645a2dd02": {
    "analysis": "取对数ln x/(1−x)~(x−1)/(1−x)=−1，故极限e^(−1)。\n\nR19 独立推导 · x→1时 x>0，取对数 ln x/(1−x)=−ln(1+(x−1))/(x−1)→−1，故原式→e^(−1)。",
    "mathLesson": {
      "steps": [
        "x→1时 x>0，取对数 ln x/(1−x)=−ln(1+(x−1))/(x−1)→−1，故原式→e^(−1)。"
      ],
      "conclusion": "e^(-1)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-d8de49128fbefb60": {
    "analysis": "取对数为2n ln(1+1/(n+1))~2n/(n+1)→2，原极限e²。\n\nR19 独立推导 · 令 u=1/(n+1)。取对数 2n ln(1+u)=[2n/(n+1)]·[ln(1+u)/u]→2，原极限=e²。",
    "mathLesson": {
      "steps": [
        "令 u=1/(n+1)。取对数 2n ln(1+u)=[2n/(n+1)]·[ln(1+u)/u]→2，原极限=e²。"
      ],
      "conclusion": "e^2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-67b1291d6de9ff51": {
    "analysis": "u=1/x+1/x²→0，取对数得x ln(1+u)~xu=1+1/x→1，故原式→e。\n\nR19 独立推导 · 令 u=1/x+1/x²→0，x充分大时底数为正。取对数 x ln(1+u)=(1+1/x)·[ln(1+u)/u]→1，故原极限=e。",
    "mathLesson": {
      "steps": [
        "令 u=1/x+1/x²→0，x充分大时底数为正。取对数 x ln(1+u)=(1+1/x)·[ln(1+u)/u]→1，故原极限=e。"
      ],
      "conclusion": "e",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e801d3765b6d746f": {
    "analysis": "B令t=1/x→0，sin t/t→1。A可写为x sin(1/x)且x→0，极限0；C同为0；D在x→∞时极限1而不是0。\n\nR19 独立推导 · A、C均为x→0时x sin(1/x)，绝对值≤|x|→0；B、D在x→∞时令u=1/x，sin u/u→1。只有B正确。",
    "mathLesson": {
      "steps": [
        "A、C均为x→0时x sin(1/x)，绝对值≤|x|→0；B、D在x→∞时令u=1/x，sin u/u→1。只有B正确。"
      ],
      "conclusion": "B",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9fa61dd62a26d097": {
    "analysis": "最高次项系数比1/4。\n\nR19 独立推导 · 分子分母同除以 n²，得 (1+2/n−1/n²)/(2+1/n)²→1/4，对应C。",
    "mathLesson": {
      "steps": [
        "分子分母同除以 n²，得 (1+2/n−1/n²)/(2+1/n)²→1/4，对应C。"
      ],
      "conclusion": "C（1/4）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-5793e6f9ce79ddef": {
    "analysis": "分子分母的次数均为2025，取最高次系数比为3^2025/2^2025=(3/2)^2025。原图输入与参考答案代数等价，应记为做对，原平台红色是表达形式造成的误判。\n\nR19 独立推导 · 分子分母同除以 x^2025，原式=(3+1/x)^2024(3−2/x)/(2−1/x)^2025→3^2025/2^2025=(3/2)^2025。",
    "mathLesson": {
      "steps": [
        "分子分母同除以 x^2025，原式=(3+1/x)^2024(3−2/x)/(2−1/x)^2025→3^2025/2^2025=(3/2)^2025。"
      ],
      "conclusion": "(3/2)^2025",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-725c1faf230fa735": {
    "analysis": "同次多项式之比的无穷远极限等于最高次项系数比2/1=2。\n\nR19 独立推导 · 分子分母同除以 x³，得 (2−3/x+1/x³)/(1+2/x+1/x²)→2。",
    "mathLesson": {
      "steps": [
        "分子分母同除以 x³，得 (2−3/x+1/x³)/(1+2/x+1/x²)→2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a04f533f1d69d852": {
    "analysis": "有理化得1/(√(n+1)+√n)，分母→+∞，结果为0。\n\nR19 独立推导 · 有理化：√(n+1)−√n=1/[√(n+1)+√n]。分母趋于+∞，故极限为0。",
    "mathLesson": {
      "steps": [
        "有理化：√(n+1)−√n=1/[√(n+1)+√n]。分母趋于+∞，故极限为0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-bfc2b7fe885faaf4": {
    "analysis": "因x→+∞，√(x²+x)=x√(1+1/x)。除以x后为1/(√(1+1/x)+1)→1/2。\n\nR19 独立推导 · x→+∞，故 x>0。√(x²+x)=x√(1+1/x)，原式=1/[√(1+1/x)+1]→1/2。",
    "mathLesson": {
      "steps": [
        "x→+∞，故 x>0。√(x²+x)=x√(1+1/x)，原式=1/[√(1+1/x)+1]→1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-7e1d9cddf6a33de4": {
    "analysis": "分子分母同除以n²，最高次项系数比为1/4。注意本题分母是(2n−1)²，与此前(2n+1)²题不同。\n\nR19 独立推导 · 同除以 n²，得 (1+2/n−1/n²)/(2−1/n)²→1/4。",
    "mathLesson": {
      "steps": [
        "同除以 n²，得 (1+2/n−1/n²)/(2−1/n)²→1/4。"
      ],
      "conclusion": "1/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-b1c6a640186a261c": {
    "analysis": "有限极限要求分子在x=1时为0，得3+b+c=0。又由约分或洛必达，极限为(6+b)/2=2，得b=−2，继而c=−1。\n\nR19 独立推导 · 有限极限要求3+b+c=0。此时分子=(x−1)(3x+b+3)，约分得(3x+b+3)/(x+1)→(6+b)/2=2，解得b=−2、c=−1。",
    "mathLesson": {
      "steps": [
        "有限极限要求3+b+c=0。此时分子=(x−1)(3x+b+3)，约分得(3x+b+3)/(x+1)→(6+b)/2=2，解得b=−2、c=−1。"
      ],
      "conclusion": "b=−2，c=−1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-f383892acb0ec7ad": {
    "analysis": "右极限用2x−1，代2得3。\n\nR19 独立推导 · x→2⁺时使用右支2x−1，极限3。左支3x与所求右极限无关。",
    "mathLesson": {
      "steps": [
        "x→2⁺时使用右支2x−1，极限3。左支3x与所求右极限无关。"
      ],
      "conclusion": "C（3）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a2e4e4100dadfaef": {
    "analysis": "通分并分解18−x²−3x=(3−x)(x+6)，约去3−x后代入3。\n\nR19 独立推导 · 27−x³=(3−x)(x²+3x+9)。通分得 (18−3x−x²)/[(3−x)(x²+3x+9)]=(x+6)/(x²+3x+9)（x≠3）。令x→3，得9/27=1/3。",
    "mathLesson": {
      "steps": [
        "27−x³=(3−x)(x²+3x+9)。通分得 (18−3x−x²)/[(3−x)(x²+3x+9)]=(x+6)/(x²+3x+9)（x≠3）。令x→3，得9/27=1/3。"
      ],
      "conclusion": "1/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-24387ec5055448dd": {
    "analysis": "分子分母均三次，最高次项系数比1。\n\nR19 独立推导 · 分子分母同除以 x³，得 [(1+2/x)^3−1/x³]/(1+1/x)^2→1。",
    "mathLesson": {
      "steps": [
        "分子分母同除以 x³，得 [(1+2/x)^3−1/x³]/(1+1/x)^2→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-09e47e9a4cd023a5": {
    "analysis": "括号内有 n 项，外面还有因子 n。原式介于 n²/(n²+nπ) 与 n²/(n²+π) 之间，用夹逼定理得 1。\n\nR19 独立推导 · 令 S_n=nΣ_{k=1}^n 1/(n²+kπ)。因1≤k≤n，n²/(n²+nπ)≤S_n≤n²/(n²+π)。上下界均趋于1，夹逼得1。",
    "mathLesson": {
      "steps": [
        "令 S_n=nΣ_{k=1}^n 1/(n²+kπ)。因1≤k≤n，n²/(n²+nπ)≤S_n≤n²/(n²+π)。上下界均趋于1，夹逼得1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e9a08b0211ec2ead": {
    "analysis": "取对数−(1/(2x)+1)ln(1+x)→−1/2。\n\nR19 独立推导 · x→0时1+x>0。取对数 −(1/(2x)+1)ln(1+x)=−(1/2+x)·[ln(1+x)/x]→−1/2，指数连续，故极限=e^(−1/2)。",
    "mathLesson": {
      "steps": [
        "x→0时1+x>0。取对数 −(1/(2x)+1)ln(1+x)=−(1/2+x)·[ln(1+x)/x]→−1/2，指数连续，故极限=e^(−1/2)。"
      ],
      "conclusion": "e^(-1/2)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-fb80ffddf0d3a991": {
    "analysis": "前面有理式为O(1/x)，乘有界sin x仍趋于0。\n\nR19 独立推导 · 将有理式分子分母同除以x³，分子→0，分母→1；再乘绝对值≤1的sin x，极限0。",
    "mathLesson": {
      "steps": [
        "将有理式分子分母同除以x³，分子→0，分母→1；再乘绝对值≤1的sin x，极限0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9620f4f02697859d": {
    "analysis": "取对数得(n/3)ln(1+3a/(n−a))→a，故e^a=8。\n\nR19 独立推导 · 固定实数a，n充分大时底数为正。设 u=3a/(n−a)。a≠0时，取对数 (n/3)ln(1+u)=[an/(n−a)]·[ln(1+u)/u]→a；a=0时原极限为1=e^0，同样成立。故e^a=8，a=ln8=3ln2。",
    "mathLesson": {
      "steps": [
        "固定实数a，n充分大时底数为正。设 u=3a/(n−a)。a≠0时，取对数 (n/3)ln(1+u)=[an/(n−a)]·[ln(1+u)/u]→a；a=0时原极限为1=e^0，同样成立。故e^a=8，a=ln8=3ln2。"
      ],
      "conclusion": "a=ln8=3ln2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-974db542d2f7fdf9": {
    "analysis": "前三二阶，最后~(ln2)x³三阶。\n\nR19 独立推导 · 前三项的主项分别x²、x²/2、−x²/2；2^(x³)−1∼(ln2)x³，因此D比前三项高阶。",
    "mathLesson": {
      "steps": [
        "前三项的主项分别x²、x²/2、−x²/2；2^(x³)−1∼(ln2)x³，因此D比前三项高阶。"
      ],
      "conclusion": "D",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0094dd3dde046b41": {
    "analysis": "四者分别~x^(2/3)、x、2x、x²，仅B比值趋1。\n\nR19 独立推导 · 分别与x作比：A的比值为(sin x/x)/∛x，绝对值发散；B为ln(1+x)/x→1；C有理化得比值4/[√(1+x)+√(1−x)]→2；D为x(x+1)→0，故B。",
    "mathLesson": {
      "steps": [
        "分别与x作比：A的比值为(sin x/x)/∛x，绝对值发散；B为ln(1+x)/x→1；C有理化得比值4/[√(1+x)+√(1−x)]→2；D为x(x+1)→0，故B。"
      ],
      "conclusion": "B",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-2a7b87aae12ccdc8": {
    "analysis": "x→1⁻时为0，x→1⁺时为+∞，无双侧极限。\n\nR19 独立推导 · x≠1时约分为(x+1)e^(1/(x−1))。x→1⁻时趋0，x→1⁺时趋+∞，双侧极限不存在，且绝对值不趋∞。",
    "mathLesson": {
      "steps": [
        "x≠1时约分为(x+1)e^(1/(x−1))。x→1⁻时趋0，x→1⁺时趋+∞，双侧极限不存在，且绝对值不趋∞。"
      ],
      "conclusion": "D（不存在但也不为∞）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-28e6cc51997af9a9": {
    "analysis": "分子在2为0；导数4+a=5，得a=1,b=−6。\n\nR19 独立推导 · 有限极限要求4+2a+b=0；分子分解为(x−2)(x+a+2)，约分后x→2得4+a=5，所以a=1,b=−6。",
    "mathLesson": {
      "steps": [
        "有限极限要求4+2a+b=0；分子分解为(x−2)(x+a+2)，约分后x→2得4+a=5，所以a=1,b=−6。"
      ],
      "conclusion": "B（a=1,b=−6）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-516e0731f714c56b": {
    "analysis": "ln[(1+2x)/(1+3x)]/x→2−3=−1。\n\nR19 独立推导 · x→0时分子分母均为正。取对数 [ln(1+2x)−ln(1+3x)]/x→2−3=−1，故原极限=e^(−1)。",
    "mathLesson": {
      "steps": [
        "x→0时分子分母均为正。取对数 [ln(1+2x)−ln(1+3x)]/x→2−3=−1，故原极限=e^(−1)。"
      ],
      "conclusion": "e^(-1)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-17c7f778bbb5b5c1": {
    "analysis": "有理化为4x/(√(x²+3)+√(x²−1))→2。\n\nR19 独立推导 · 有理化得 4x/[√(x²+3)+√(x²−1)]。x→+∞时x>0，分子分母同除以x，得4/[√(1+3/x)+√(1−1/x)]→2。",
    "mathLesson": {
      "steps": [
        "有理化得 4x/[√(x²+3)+√(x²−1)]。x→+∞时x>0，分子分母同除以x，得4/[√(1+3/x)+√(1−1/x)]→2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-60985b20e44c32ba": {
    "analysis": "分子分母同除以5^n。\n\nR19 独立推导 · 分子分母同除以5^n，得[1−(3/5)^n]/[1+(2/5)^n]→1。",
    "mathLesson": {
      "steps": [
        "分子分母同除以5^n，得[1−(3/5)^n]/[1+(2/5)^n]→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-81b7511073375a04": {
    "analysis": "原图圈21；本人已确认圈题算错。参考答案与原图保留，原答未展示不再等同于无法记录对错。\n\nR19 独立推导 · 1+2+…+n=n(n+1)/2，除以n²得(1+1/n)/2→1/2。",
    "mathLesson": {
      "steps": [
        "1+2+…+n=n(n+1)/2，除以n²得(1+1/n)/2→1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-70aa8ea364878ee3": {
    "analysis": "有理化得2n/(√(n²+2n)+n)→1。\n\nR19 独立推导 · 有理化得2n/[√(n²+2n)+n]=2/[√(1+2/n)+1]→1。",
    "mathLesson": {
      "steps": [
        "有理化得2n/[√(n²+2n)+n]=2/[√(1+2/n)+1]→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0a857277cc87f426": {
    "analysis": "sin u~u，得n²/(2n²+1)→1/2。\n\nR19 独立推导 · 令 u=n/(2n²+1)→0。n sin u = [n²/(2n²+1)]·(sin u/u)→1/2。",
    "mathLesson": {
      "steps": [
        "令 u=n/(2n²+1)→0。n sin u = [n²/(2n²+1)]·(sin u/u)→1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-fa097a1534db77bc": {
    "analysis": "令 t=π−x，利用 sin x=sin t，化为 t→0 时的 sin t/t。\n\nR19 独立推导 · 令 t=π−x，则t→0，sin x=sin(π−t)=sin t，原式=sin t/t→1。",
    "mathLesson": {
      "steps": [
        "令 t=π−x，则t→0，sin x=sin(π−t)=sin t，原式=sin t/t→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-dee076012dcba5a9": {
    "analysis": "取对数，(2x−1)ln(1−2/(3x))→−4/3。\n\nR19 独立推导 · 令u=−2/(3x)，x充分大时底数为正。取对数：(2x−1)ln(1+u)=(2x−1)u·ln(1+u)/u→−4/3，指数连续得e^(−4/3)。",
    "mathLesson": {
      "steps": [
        "令u=−2/(3x)，x充分大时底数为正。取对数：(2x−1)ln(1+u)=(2x−1)u·ln(1+u)/u→−4/3，指数连续得e^(−4/3)。"
      ],
      "conclusion": "e^(-4/3)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-1ed424ba936b4318": {
    "analysis": "分母比分子高一次。\n\nR19 独立推导 · 分子分母同除以x⁴，得(1/x+2/x²−1/x⁴)/(5+1/x³)→0。",
    "mathLesson": {
      "steps": [
        "分子分母同除以x⁴，得(1/x+2/x²−1/x⁴)/(5+1/x³)→0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a53fad93ccd4d2e0": {
    "analysis": "当 x→+∞ 时 arctan(2x)→π/2，分子趋向有限常数，分母趋向正无穷。\n\nR19 独立推导 · x→+∞时arctan(2x)→π/2，分子→e^(π/2)−1为有限数，分母→+∞，极限0。",
    "mathLesson": {
      "steps": [
        "x→+∞时arctan(2x)→π/2，分子→e^(π/2)−1为有限数，分母→+∞，极限0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-7db79b5489aeb092": {
    "analysis": "(x+cos x)/x=1+cos x/x→1。\n\nR19 独立推导 · 原式=1+cos x/x。因|cos x/x|≤1/x（x>0），第二项趋0，故极限1。",
    "mathLesson": {
      "steps": [
        "原式=1+cos x/x。因|cos x/x|≤1/x（x>0），第二项趋0，故极限1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-3d9a5c4d368995f2": {
    "analysis": "分子有理化后约等于 x²/2，分母 x·ln(1+2x) 约等于 2x²。\n\nR19 独立推导 · 分子有理化，原式=[sin x/x]·[x/ln(1+2x)]·1/[√(1+x sin x)+1]。三因子依次趋1、1/2、1/2，得1/4。",
    "mathLesson": {
      "steps": [
        "分子有理化，原式=[sin x/x]·[x/ln(1+2x)]·1/[√(1+x sin x)+1]。三因子依次趋1、1/2、1/2，得1/4。"
      ],
      "conclusion": "1/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9c60d6e4432ef3ae": {
    "analysis": "分子√(1+x+x²)−1~x/2，分母e^x−1~x。\n\nR19 独立推导 · 分子有理化后原式=[x/(e^x−1)]·[(1+x)/(√(1+x+x²)+1)]→1×1/2。",
    "mathLesson": {
      "steps": [
        "分子有理化后原式=[x/(e^x−1)]·[(1+x)/(√(1+x+x²)+1)]→1×1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-00fe55a9310e5ee7": {
    "analysis": "直接代入x=0得2/2。\n\nR19 独立推导 · 分母在x=0时为2≠0，连续代入得2/2=1。",
    "mathLesson": {
      "steps": [
        "分母在x=0时为2≠0，连续代入得2/2=1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-6347ec9eed2b6ff0": {
    "analysis": "因式分解(x²+2x−8)=(x−2)(x+4)，约分后代入2。\n\nR19 独立推导 · x²+2x−8=(x−2)(x+4)，在去心邻域约去x−2，极限为2+4=6。",
    "mathLesson": {
      "steps": [
        "x²+2x−8=(x−2)(x+4)，在去心邻域约去x−2，极限为2+4=6。"
      ],
      "conclusion": "6",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-7c6a841aeb35898d": {
    "analysis": "2n ln(1+1/n)→2。\n\nR19 独立推导 · 底数=1+1/n，由第二重要极限，(1+1/n)^(2n)=[(1+1/n)^n]²→e²。",
    "mathLesson": {
      "steps": [
        "底数=1+1/n，由第二重要极限，(1+1/n)^(2n)=[(1+1/n)^n]²→e²。"
      ],
      "conclusion": "e^2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a8a518fb9b7a40ad": {
    "analysis": "ln(1−sin2x)/x~−sin2x/x→−2。\n\nR19 独立推导 · 设u=−sin 2x，零点附近底数为正。取对数ln(1+u)/x=[ln(1+u)/u]·[−sin 2x/x]→−2，故原极限e^(−2)。",
    "mathLesson": {
      "steps": [
        "设u=−sin 2x，零点附近底数为正。取对数ln(1+u)/x=[ln(1+u)/u]·[−sin 2x/x]→−2，故原极限e^(−2)。"
      ],
      "conclusion": "e^(-2)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a60eb5aadac153d4": {
    "analysis": "分别代入对应的x−1与x²两支。\n\nR19 独立推导 · x→0⁻时x−1→−1；x→0⁺时x²→0，分别填−1、0。",
    "mathLesson": {
      "steps": [
        "x→0⁻时x−1→−1；x→0⁺时x²→0，分别填−1、0。"
      ],
      "conclusion": "左−1；右0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0d6873e543b62882": {
    "analysis": "分子在−1值a=0；导数3x²+2ax+1在−1为4。\n\nR19 独立推导 · 有限极限要求分子在−1处为0，即a=0。此时x³+x+2=(x+1)(x²−x+2)，约分后x→−1得4。",
    "mathLesson": {
      "steps": [
        "有限极限要求分子在−1处为0，即a=0。此时x³+x+2=(x+1)(x²−x+2)，约分后x→−1得4。"
      ],
      "conclusion": "a=0，b=4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-97d4e0e1890725d8": {
    "analysis": "取对数极限−4k=−4，k=1。\n\nR19 独立推导 · 取对数：−kx ln(1+4/x)=−4k·[ln(1+4/x)/(4/x)]→−4k。由题意e^(−4k)=e^(−4)，指数函数单调，k=1。",
    "mathLesson": {
      "steps": [
        "取对数：−kx ln(1+4/x)=−4k·[ln(1+4/x)/(4/x)]→−4k。由题意e^(−4k)=e^(−4)，指数函数单调，k=1。"
      ],
      "conclusion": "k=1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-014287b0062b381b": {
    "analysis": "左支(e^(2x)−1)/x→2，右支x+2a→2a。\n\nR19 独立推导 · 左极限lim (e^(2x)−1)/x=2，右极限lim(x+2a)=2a；极限存在要求2=2a，故a=1。",
    "mathLesson": {
      "steps": [
        "左极限lim (e^(2x)−1)/x=2，右极限lim(x+2a)=2a；极限存在要求2=2a，故a=1。"
      ],
      "conclusion": "a=1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-149e391c07ed2b61": {
    "analysis": "令L=lim[x→π/2]f(x)，得L=π+4L，故L=−π/3，再代回。\n\nR19 独立推导 · 设L=lim(x→π/2)f(x)。对f(x)=2x+4sin x·L取极限得L=π+4L，所以L=−π/3。代回得f(x)=2x−(4π/3)sin x。",
    "mathLesson": {
      "steps": [
        "设L=lim(x→π/2)f(x)。对f(x)=2x+4sin x·L取极限得L=π+4L，所以L=−π/3。代回得f(x)=2x−(4π/3)sin x。"
      ],
      "conclusion": "f(x)=2x−(4π/3)sin x",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9fcff3ed62b7c0ab": {
    "analysis": "因式分解有理化，等于(x+2)(√x+√2)，代2得8√2。\n\nR19 独立推导 · 分子=(x−2)(x+2)；x−2=(√x−√2)(√x+√2)。约分后原式=(x+2)(√x+√2)→4·2√2=8√2。",
    "mathLesson": {
      "steps": [
        "分子=(x−2)(x+2)；x−2=(√x−√2)(√x+√2)。约分后原式=(x+2)(√x+√2)→4·2√2=8√2。"
      ],
      "conclusion": "8√2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-f7163a665ec885b3": {
    "analysis": "有理化得2x/(√(x²+2x)+x)→1。\n\nR19 独立推导 · 有理化：√(x²+2x)−x=2x/[√(x²+2x)+x]。x→+∞时同除以x，得2/[√(1+2/x)+1]→1。",
    "mathLesson": {
      "steps": [
        "有理化：√(x²+2x)−x=2x/[√(x²+2x)+x]。x→+∞时同除以x，得2/[√(1+2/x)+1]→1。"
      ],
      "conclusion": "B（1）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-710f3905604ffd40": {
    "analysis": "sin u~u，得2x²/(x²+1)→2。\n\nR19 独立推导 · 令u=2x/(x²+1)→0，x sin u=(sin u/u)·2x²/(x²+1)→1×2=2，选D。",
    "mathLesson": {
      "steps": [
        "令u=2x/(x²+1)→0，x sin u=(sin u/u)·2x²/(x²+1)→1×2=2，选D。"
      ],
      "conclusion": "D（2）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-3c0f9a8fb0749f77": {
    "analysis": "sin2x/(ax)→2/a=3。\n\nR19 独立推导 · 题式要求a≠0。sin2x/(ax)=(2/a)·sin2x/(2x)→2/a，令2/a=3得a=2/3。",
    "mathLesson": {
      "steps": [
        "题式要求a≠0。sin2x/(ax)=(2/a)·sin2x/(2x)→2/a，令2/a=3得a=2/3。"
      ],
      "conclusion": "A（2/3）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-8ee33abe3d7bd494": {
    "analysis": "g=f/(f/g)，极限3/1。\n\nR19 独立推导 · 在充分大的x处，f/g趋1因而不为0；g=f/(f/g)→3/1=3。",
    "mathLesson": {
      "steps": [
        "在充分大的x处，f/g趋1因而不为0；g=f/(f/g)→3/1=3。"
      ],
      "conclusion": "3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-69dae2f2cabdcaff": {
    "analysis": "1/(x+2)+4/(x²−4)合并为1/(x−2)，x→−2得−1/4。\n\nR19 独立推导 · 通分：[x−2+4]/[(x+2)(x−2)]=(x+2)/[(x+2)(x−2)]=1/(x−2)，x→−2得−1/4。",
    "mathLesson": {
      "steps": [
        "通分：[x−2+4]/[(x+2)(x−2)]=(x+2)/[(x+2)(x−2)]=1/(x−2)，x→−2得−1/4。"
      ],
      "conclusion": "−1/4",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-28f218c8d1dca3d7": {
    "analysis": "取对数，(x+1)ln(1+2/x)→2。\n\nR19 独立推导 · 取对数(x+1)ln(1+2/x)=[2(x+1)/x]·[ln(1+2/x)/(2/x)]→2，故原式→e²。",
    "mathLesson": {
      "steps": [
        "取对数(x+1)ln(1+2/x)=[2(x+1)/x]·[ln(1+2/x)/(2/x)]→2，故原式→e²。"
      ],
      "conclusion": "e^2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-ebbcf3cfdbc67a58": {
    "analysis": "arctan(1/x)有界，乘x²趋于0。\n\nR19 独立推导 · |x² arctan(1/x)|≤πx²/2→0，夹逼得0。保留原题x→0⁺。",
    "mathLesson": {
      "steps": [
        "|x² arctan(1/x)|≤πx²/2→0，夹逼得0。保留原题x→0⁺。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-38fd0e71891e88a2": {
    "analysis": "1−cos x有界，sin(1/x)→0。\n\nR19 独立推导 · |1−cos x|≤2，而sin(1/x)→0，所以乘积极限0。",
    "mathLesson": {
      "steps": [
        "|1−cos x|≤2，而sin(1/x)→0，所以乘积极限0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-4422f27b960df68f": {
    "analysis": "第一项x sin(1/x)→0，第二项sin x/x→1。\n\nR19 独立推导 · |x sin(1/x)|≤|x|→0，sin x/x→1；两项相加得1。",
    "mathLesson": {
      "steps": [
        "|x sin(1/x)|≤|x|→0，sin x/x→1；两项相加得1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-cac1b631317310de": {
    "analysis": "n→∞时x是固定参数，sin(x/5^n)~x/5^n。\n\nR19 独立推导 · 固定实数x。若x=0，原式恒0；若x≠0，令u=x/5^n→0，5^n sin u=x·sin u/u→x。",
    "mathLesson": {
      "steps": [
        "固定实数x。若x=0，原式恒0；若x≠0，令u=x/5^n→0，5^n sin u=x·sin u/u→x。"
      ],
      "conclusion": "x",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-9e566041da76e6b3": {
    "analysis": "arcsin6x~6x，f(x)~3x，系数比2。\n\nR19 独立推导 · f(x)∼3x，arcsin(6x)∼6x；两者比值趋6/3=2。",
    "mathLesson": {
      "steps": [
        "f(x)∼3x，arcsin(6x)∼6x；两者比值趋6/3=2。"
      ],
      "conclusion": "2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-8955eb73c24d378d": {
    "analysis": "最高次项系数比2/5。\n\nR19 独立推导 · 分子分母同除x²，(2−3/x+2/x²)/(5+4/x+1/x²)→2/5。",
    "mathLesson": {
      "steps": [
        "分子分母同除x²，(2−3/x+2/x²)/(5+4/x+1/x²)→2/5。"
      ],
      "conclusion": "2/5",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-8fbcc3f6ab9ea91e": {
    "analysis": "x→0且cos x→1。\n\nR19 独立推导 · cos x→1≠0，x→0，商极限=0/1=0，选D。",
    "mathLesson": {
      "steps": [
        "cos x→1≠0，x→0，商极限=0/1=0，选D。"
      ],
      "conclusion": "D（0）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-646719ac47d59979": {
    "analysis": "原图黑笔原答A与核定答案一致；红色覆盖不反推本人原答错误。参考答案与原图保留，原答未展示不再等同于无法记录对错。\n\nR19 独立推导 · x→0时lg|x|→−∞，绝对值趋∞；cos(1/x)有界，e^x→1，√(1+x)−1→0。因此A为无穷大量。",
    "mathLesson": {
      "steps": [
        "x→0时lg|x|→−∞，绝对值趋∞；cos(1/x)有界，e^x→1，√(1+x)−1→0。因此A为无穷大量。"
      ],
      "conclusion": "A（lg|x|）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-61c8580d355d7d27": {
    "analysis": "(1+3x²)^(1/3)−1~x²，相对x为高阶。\n\nR19 独立推导 · (1+3x²)^(1/3)−1∼(1/3)·3x²=x²，与x之比趋0，故高阶。",
    "mathLesson": {
      "steps": [
        "(1+3x²)^(1/3)−1∼(1/3)·3x²=x²，与x之比趋0，故高阶。"
      ],
      "conclusion": "A（高阶无穷小）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-36c766ea17ecbd07": {
    "analysis": "sin3x~3x。\n\nR19 独立推导 · 原式=(3/4)·sin(3x)/(3x)→3/4，选C。",
    "mathLesson": {
      "steps": [
        "原式=(3/4)·sin(3x)/(3x)→3/4，选C。"
      ],
      "conclusion": "C（3/4）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-c110460c7e62270f": {
    "analysis": "sin2x有界，除以趋于无穷的x。\n\nR19 独立推导 · |sin2x/x|≤1/|x|→0，夹逼得0。",
    "mathLesson": {
      "steps": [
        "|sin2x/x|≤1/|x|→0，夹逼得0。"
      ],
      "conclusion": "D（0）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a53823424ff9862b": {
    "analysis": "取对数3x ln(1−3x)→0。\n\nR19 独立推导 · x充分接近0时1−3x>0。取对数3x ln(1−3x)∼−9x²→0，所以原极限e⁰=1。",
    "mathLesson": {
      "steps": [
        "x充分接近0时1−3x>0。取对数3x ln(1−3x)∼−9x²→0，所以原极限e⁰=1。"
      ],
      "conclusion": "B（1）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-ae423302ce7f0239": {
    "analysis": "分成(1+x)^(1/x)与(1+x)^3，两因子分别趋于e与1。\n\nR19 独立推导 · 零点附近1+x>0，(1+x)^(1/x+3)=(1+x)^(1/x)·(1+x)^3→e·1=e，选D。",
    "mathLesson": {
      "steps": [
        "零点附近1+x>0，(1+x)^(1/x+3)=(1+x)^(1/x)·(1+x)^3→e·1=e，选D。"
      ],
      "conclusion": "D（e）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-6c9a7924e3bb8784": {
    "analysis": "左右支在1处都趋于5，f(1)=0不影响极限。\n\nR19 独立推导 · x→1⁻时2x+3→5，x→1⁺时x²+4→5；两侧相等，极限5。f(1)=0不影响极限。",
    "mathLesson": {
      "steps": [
        "x→1⁻时2x+3→5，x→1⁺时x²+4→5；两侧相等，极限5。f(1)=0不影响极限。"
      ],
      "conclusion": "C（5）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-c26bbc4d60f7b7a0": {
    "analysis": "左极限a，右极限sin x/x→1，相等即可。\n\nR19 独立推导 · 左极限为a，右极限lim sin x/x=1，二者相等得a=1，选C。",
    "mathLesson": {
      "steps": [
        "左极限为a，右极限lim sin x/x=1，二者相等得a=1，选C。"
      ],
      "conclusion": "C（1）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-12fb959421949940": {
    "analysis": "等于(x/sin x)·x sin(1/x)，有界振荡乘无穷小。\n\nR19 独立推导 · 原式=(x/sin x)·x sin(1/x)，前因子→1，后因子绝对值≤|x|→0，乘积趋0。",
    "mathLesson": {
      "steps": [
        "原式=(x/sin x)·x sin(1/x)，前因子→1，后因子绝对值≤|x|→0，乘积趋0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-89caf3b5b9e86168": {
    "analysis": "1−cos x~x²/2，x ln(1+x)~x²。\n\nR19 独立推导 · 原式=[(1−cos x)/x²]·[x/ln(1+x)]→(1/2)×1=1/2。",
    "mathLesson": {
      "steps": [
        "原式=[(1−cos x)/x²]·[x/ln(1+x)]→(1/2)×1=1/2。"
      ],
      "conclusion": "1/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-f3257ca11f4b0291": {
    "analysis": "arctan x有界，x→无穷时有界量/x→0。\n\nR19 独立推导 · arctan x有界，|arctan x/x|≤π/(2|x|)→0，故极限0。",
    "mathLesson": {
      "steps": [
        "arctan x有界，|arctan x/x|≤π/(2|x|)→0，故极限0。"
      ],
      "conclusion": "0",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-28936e9934fc01d1": {
    "analysis": "底数=1+2x+O(x²)，取对数趋2，故e²。\n\nR19 独立推导 · 令u=x+e^x−1→0；底数=1+u在零点附近为正。取对数ln(1+u)/x=[ln(1+u)/u]·[1+(e^x−1)/x]→1×2=2，故极限e²。",
    "mathLesson": {
      "steps": [
        "令u=x+e^x−1→0；底数=1+u在零点附近为正。取对数ln(1+u)/x=[ln(1+u)/u]·[1+(e^x−1)/x]→1×2=2，故极限e²。"
      ],
      "conclusion": "e^2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-eb3e6724eabcd1fa": {
    "analysis": "左趋−π/2，右趋π/2，不相等。\n\nR19 独立推导 · x→2−时1/(x−2)→−∞，反正切趋−π/2；右侧趋π/2，左右不等。",
    "mathLesson": {
      "steps": [
        "x→2−时1/(x−2)→−∞，反正切趋−π/2；右侧趋π/2，左右不等。"
      ],
      "conclusion": "双侧极限不存在",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-84a72cfc706ad60e": {
    "analysis": "分子~−ax²/3，分母~x²，等价要求−a/3=1，a=−3。\n\nR19 独立推导 · 分子=−ax²/3+o(x²)，分母=x²+o(x²)；比值→−a/3=1，a=−3。",
    "mathLesson": {
      "steps": [
        "分子=−ax²/3+o(x²)，分母=x²+o(x²)；比值→−a/3=1，a=−3。"
      ],
      "conclusion": "a=−3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-a9006cbb0eafdeec": {
    "analysis": "根式/x=√(1+sin(x³)/x²)→1，总系数5/(2+1)=5/3。\n\nR19 独立推导 · x>0时同除x，得(5+1/x)/(2+√(1+sin(x³)/x²))→5/3；有界性保证根号内趋1。",
    "mathLesson": {
      "steps": [
        "x>0时同除x，得(5+1/x)/(2+√(1+sin(x³)/x²))→5/3；有界性保证根号内趋1。"
      ],
      "conclusion": "5/3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-02350d5cef8d6906": {
    "analysis": "令h=π/2−x，原式h cot h→1。\n\nR19 独立推导 · 令t=π/2−x→0，tan x=cot t，原式=t cos t/sin t→1。",
    "mathLesson": {
      "steps": [
        "令t=π/2−x→0，tan x=cot t，原式=t cos t/sin t→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e747c367ad45bf79": {
    "analysis": "合并为x²ln(1+1/x²)→1。\n\nR19 独立推导 · 在x>0的定义域内合并对数，得x²ln(1+1/x²)→1。",
    "mathLesson": {
      "steps": [
        "在x>0的定义域内合并对数，得x²ln(1+1/x²)→1。"
      ],
      "conclusion": "1",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-0505d7d6c729fde4": {
    "analysis": "对数极限3(a+1)/2=6，a=3。\n\nR19 独立推导 · 取对数，3x ln(1+(a+1)/(2x−1))→3(a+1)/2（a=−1时恒0）；令其为6，得a=3。",
    "mathLesson": {
      "steps": [
        "取对数，3x ln(1+(a+1)/(2x−1))→3(a+1)/2（a=−1时恒0）；令其为6，得a=3。"
      ],
      "conclusion": "a=3",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e2f22bf487725d98": {
    "analysis": "ln底数~x，乘指数趋1/2026。\n\nR19 独立推导 · 令u=x/(x+1)，底数近0时正，取对数(1/(2026x)+1)ln(1+u)=[(1/2026+x)/(1+x)]·[ln(1+u)/u]→1/2026，故e^(1/2026)。",
    "mathLesson": {
      "steps": [
        "令u=x/(x+1)，底数近0时正，取对数(1/(2026x)+1)ln(1+u)=[(1/2026+x)/(1+x)]·[ln(1+u)/u]→1/2026，故e^(1/2026)。"
      ],
      "conclusion": "e^(1/2026)",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-831f6378aa4980b6": {
    "analysis": "有限要求7+2a=0，a=−7/2；导数4+a=1/2验证。\n\nR19 独立推导 · 有限极限要求4+2a+3=0，故a=−7/2。分子=(x−2)(x−3/2)，约分后极限2−3/2=1/2，满足原条件。",
    "mathLesson": {
      "steps": [
        "有限极限要求4+2a+3=0，故a=−7/2。分子=(x−2)(x−3/2)，约分后极限2−3/2=1/2，满足原条件。"
      ],
      "conclusion": "a=−7/2",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-db5cacf665523f9b": {
    "analysis": "去心邻域的极限与点值存在互不推出，故无关条件D。\n\nR19 独立推导 · 两者互不推出。取x₀=0，f(x)=sin x/x仅在x≠0定义，极限1但该点无定义；另取f(x)=0(x≤0)，f(x)=1(x>0)，该点有定义但左右极限0与1不等，极限不存在。故既非充分也非必要，选D。",
    "mathLesson": {
      "steps": [
        "两者互不推出。取x₀=0，f(x)=sin x/x仅在x≠0定义，极限1但该点无定义；另取f(x)=0(x≤0)，f(x)=1(x>0)，该点有定义但左右极限0与1不等，极限不存在。故既非充分也非必要，选D。"
      ],
      "conclusion": "D（无关条件）",
      "caveat": "R19 独立核查推导；来源答案与原始记录另存。"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-e7215a015bd33910": {
    "stem": "计算极限 \\(\\lim_{x\\to+\\infty}\\left(\\frac{\\sin x}{x}-x\\sin\\frac1x\\right)\\)。",
    "verifiedAnswer": "−1",
    "analysis": "由 \\(|\\sin x|\\le 1\\)，得 \\(\\sin x/x\\to0\\)。令 \\(t=1/x\\)，则 \\(x\\sin(1/x)=\\sin t/t\\to1\\)。所以原极限为 \\(-1\\)。",
    "mathLesson": {
      "steps": [
        "由 \\(|\\sin x|\\le 1\\)，得 \\(\\sin x/x\\to0\\)。令 \\(t=1/x\\)，则 \\(x\\sin(1/x)=\\sin t/t\\to1\\)。所以原极限为 \\(-1\\)。"
      ],
      "conclusion": "−1"
    },
    "mathR19": {}
  },
  "CQZSB-AUDIT-5ece0d61db716ebe": {
    "analysis": "B在x→∞时arctan(1+x)→π/2；D在x→0时x cos(x²/3)→0。原题若限单选则不唯一，D不能判错。\n\nR19 题源核查 · 原图第31页选择11：B为 lim(x→∞) arctan(1+x)=π/2；D为 lim(x→0) x cos(x²/3)=0。两者均为有限极限，均满足“极限存在”。 标记多正确B、D；关闭自动单选判分或改为多选/题源疑问；不擅自删选项。",
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-20261027-d6eea3fb0346ea": {
    "analysis": "所给式化为 \\(\\frac{2x^2-2x}{x^2+x+2}\\)，极限为 2。原资料 B、C 两项均为 2，均符合题意。\n\nR19 题源核查 · 原图第297张截图中，原题化简极限为2，B、C两个选项都标为2。 标记B、C均正确；保留原题，自动判分需容纳双答案或停判。",
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-20261027-13668dd73dde87": {
    "analysis": "原书答案为e。原题底数e^(x²)−1−x在充分小的正x处为负，通常实数幂在该邻域没有定义，原题疑有印刷错误。保留原式和配套答案，不将e标为已核实答案。\n\nR19 题源核查 · 原图第330张截图题为 lim(x→0+) (e^(x²)−1−x)^(1/ln x)。底数在充分小的正x处约为x²−x<0，变为负数；一般实数变指数在该邻域无实数定义，不能按原书答案e认定实数极限。 保留原题和原书答案作为来源记录；标注题源疑误，不纳入自动判分，等待原书勘误或命题方确认。",
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-AUDIT-bc7ec69f9f887dae": {
    "type": "证明题",
    "stem": "证明 \\(\\lim_{n\\to\\infty}\\left(1+\\frac12+\\cdots+\\frac1n\\right)^{1/n}=1\\)。",
    "analysis": "令 \\(H_n=1+\\frac12+\\cdots+\\frac1n\\)。因为 \\(1\\le H_n\\le n\\)，所以 \\(1\\le H_n^{1/n}\\le n^{1/n}\\)。由 \\(n^{1/n}=e^{(\\ln n)/n}\\to1\\)，夹逼得证。",
    "mathLesson": {
      "steps": [
        "令 \\(H_n=1+\\frac12+\\cdots+\\frac1n\\)。因为 \\(1\\le H_n\\le n\\)，所以 \\(1\\le H_n^{1/n}\\le n^{1/n}\\)。由 \\(n^{1/n}=e^{(\\ln n)/n}\\to1\\)，夹逼得证。"
      ],
      "conclusion": "1"
    },
    "mathR19": {}
  },
  "WORD-20261203-SNAPSHOT-242": {
    "analysis": "R19 题源核查 · 原图第242张Word截图：f′(tan²x)=sec²x，f(0)=1。令u=tan²x，只能得到u≥0时f′(u)=1+u，因此只能确定f(u)=1+u+u²/2（u≥0）；u<0部分没有条件。 标记条件不足；若题目限定求x≥0范围内表达式则可给该式，否则不能声称唯一确定整个R上的f。",
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "BF-20260810-MATH-DERIV-SEL-19": {
    "analysis": "原资料 A、B 两项相同，且四项都不正确。对原式求 211 阶导数，低于 211 次的项均为零，\\(x^{211}\\) 项给出 \\(211!\\)，\\(3x^{219}\\) 项在 \\(x=2\\) 给出 \\(3\\cdot2^8\\frac{219!}{8!}\\)。\n\nR19 题源核查 · 原图显示f(x)=x^211+3x^219−2x^198−5x^199+x^10−1，求f^(211)(2)。正确值为211!+3·(219!/8!)·2^8。原图A、B均为2^211，C为211!，D为2·212!，均不等于正确值。 标记无正确选项；另标记A、B重复；不把C的211!当作完整结果。",
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "JBC-MATH-DERIVATIVE-选择题-4": {
    "analysis": "原题仅说明在0处可导，不能保证在\\(x_0\\)处可导。原书答案D，条件待核对。\n\nR19 题源核查 · 原图题干写“f(x)在x=0处可导”，但极限为[f(x₀−Δx)−f(x₀)]/(2Δx)。若x₀=0，结果为−f′(0)/2；若x₀任意，则仅知0处可导不足以推出f′(x₀)。 补充条件“f在x₀处可导”或明确x₀=0；未补前保留原答案D但标记待核，不自动判分。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "JBC-MATH-DERIVATIVE-选择题-5": {
    "analysis": "原题仅说明在0处可导，不能保证在\\(x_0\\)处可导。原书答案A，条件待核对。\n\nR19 题源核查 · 原图题干写“f(x)在x=0处可导”，极限为[f(x₀+2Δx)−f(x₀)]/(3Δx)。若x₀=0，结果为2f′(0)/3；若x₀任意，现有条件不足。 补充条件“f在x₀处可导”或明确x₀=0；未补前保留原答案A但标记待核，不自动判分。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "JBC-MATH-DERIVATIVE-填空题-4": {
    "analysis": "原题未限定x的范围，等式对所有实数x无法定义单值函数；原书答案仅在适当限制x的范围时成立，待核对。\n\nR19 题源核查 · 原图为f(sin x)=cos2x+2x+2。若对全体实数x成立，则sin x周期性与右侧含2x矛盾，不能定义单值f。若限制x∈(−π/2,π/2)，可得f(u)=3−2u²+2arcsin u，f′(u)=−4u+2/√(1−u²)，仅对|u|<1成立。 补充x∈(−π/2,π/2)或等价主值区间；否则答案不得视为无条件正确。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-20261027-3aab6aa0a9dcdf": {
    "verifiedAnswer": "0",
    "analysis": "分子 \\((x-\\sin x)(\\tan x-x)\\sim x^6/18\\)，分母 \\(x^2(e^x+1)\\ln(1-x^2)\\sim-2x^4\\)。原式等价于 \\(-x^2/36\\)，故极限为 0。原解析误把 \\(\\ln(1-x^2)\\) 的主项当作 \\(-x^4\\)。",
    "mathLesson": {
      "steps": [
        "分子 \\((x-\\sin x)(\\tan x-x)\\sim x^6/18\\)，分母 \\(x^2(e^x+1)\\ln(1-x^2)\\sim-2x^4\\)。原式等价于 \\(-x^2/36\\)，故极限为 0。原解析误把 \\(\\ln(1-x^2)\\) 的主项当作 \\(-x^4\\)。"
      ],
      "conclusion": "0"
    },
    "mathR19": {}
  },
  "MATH-C1-20261104-19": {
    "analysis": "逐图核对本人标记；绿色做对、空输入按本人约定做对、明确“错”与错选记录保留。\n\nR19 题源核查 · 原图截图中第一分支ln(1−2x)/sin x标为x≤0。代入x=0为0/0，函数值未定义，因此按字面函数不可能在x=0连续。若原意是第一支x<0、第二支x≥0，则左极限为−2，右支在0处值为a，故a=−2。 保留原题；标记条件/分段符号疑误。只有在更正分段端点后，a=−2才成立。",
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "MATH-C1-20261104-78": {
    "analysis": "逐图核对本人标记；绿色做对、空输入按本人约定做对、明确“错”与错选记录保留。 原截图称[-2,2]连续，但对数表达式实数定义域仅(-1,1)；保留原题并注明区间疑误，不擅改。\n\nR19 题源核查 · 原图声明函数在[−2,2]上连续，但ln(1+x)与ln(1−x)在实数范围要求−1<x<1；给出的表达式在[−2,2]上并非处处有定义。局部x→0时商极限为2，故若只问补点值k，则k=2；但“在[−2,2]连续”这一前提错误。 保留局部结果k=2，同时标记定义区间错误；需命题方更正区间，不能把原命题作为严谨成立题。",
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "MATH-C1-20261104-125-例10": {
    "verifiedAnswer": "B",
    "analysis": "左极限为 \\(1\\)，右极限为 \\(-1\\)，二者均有限且不相等，因此 \\(x=0\\) 为跳跃间断点，属于第一类间断点，选 B。原图 C 为“第二类间断点”。",
    "mathR19": {
      "choice": [
        "B"
      ],
      "preserveSavedGrade": true
    },
    "options": {
      "A": "无穷间断点",
      "B": "跳跃间断点",
      "C": "第二类间断点",
      "D": "连续点"
    },
    "mathLesson": {
      "steps": [
        "左极限为 \\(1\\)，右极限为 \\(-1\\)，二者均有限且不相等，因此 \\(x=0\\) 为跳跃间断点，属于第一类间断点，选 B。原图 C 为“第二类间断点”。"
      ],
      "conclusion": "B"
    }
  },
  "CQZSB-20261027-6eb8471fb85dc6": {
    "analysis": "原书答案为−2，但已知关系只约束自变量绝对值不小于2的区域，不能唯一确定0附近的函数。原解析额外沿用了f(t)=t²−2的表达式；保留原题与解析，暂不自动判分。\n\nR19 题源核查 · 由f(x+1/x)=x²+1/x²，令t=x+1/x，实数x≠0时t∈(−∞,−2]∪[2,∞)，只能确定这些t上的f(t)=t²−2。t趋近0的函数值完全未被约束。 保留原题与来源答案−2作为来源记录，但标记无法由题设推出；不自动判分，不将f(0)推定为−2。",
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-AUDIT-3a790d9fab494528": {
    "analysis": "极限为 2f(3)=−2，原选项 B（2f(3)）和 D（−2）等价。\n\nR19 题源核查 · 原图给f连续且f(3)=−1，极限为2f(3)=−2。选项B“2f(3)”与D“−2”完全等价，均正确。 标记B、D双正确；不自动按单一字母判分，保留原选项与ID。",
    "autoGradeDisabled": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-B2-V190-199": {
    "analysis": "R19 题源核查 · 原题y=4sin(3x−1)未限制x区间，正弦函数在R上非单射，不能直接求全局反函数。现有答案y=[arcsin(x/4)+1]/3实际选用了主值分支；需限制3x−1∈[−π/2,π/2]，即原自变量x∈[(1−π/2)/3,(1+π/2)/3]。 保留现有公式作为主值分支答案，但补明原函数定义域/单调区间；未补前标记条件不足。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-PAPER-167-31": {
    "analysis": "R19 题源核查 · 令t=1/x−1，则x≠0且t≠−1。由题设得f(t)=t²+t，但仅对t≠−1成立；f(−1)未被给定。原答案f(x)=x²+x遗漏了x=−1处的不确定性。 将答案限定为f(x)=x²+x（x≠−1）；标注f(−1)任意/未确定，不把全域函数视为唯一。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-20261013-001-069": {
    "analysis": "R19 题源核查 · 原图课堂例5：f(e^x−1)定义域[0,1]。映射e^x−1在[0,1]上的值域为[0,e−1]，因此只能确定D_f∩(−1,+∞)=[0,e−1]；D_f在(−∞,−1]上的部分未知。 保留教材常规约定下的区间答案作为交集结果，但注明完整定义域无法由题设唯一确定；不自动扩展为全定义域。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  },
  "CQZSB-PAPER-169-38": {
    "analysis": "R19 题源核查 · 原图第169页例3：f(2^x)定义域(4,8)，所以2^x∈(4,8)，输入f的自变量落在(16,256)。但2^x的值域仅为(0,+∞)，f在非正数上的定义情况未知。 将(16,256)表述为D_f∩(0,+∞)；若要作为完整定义域，须补充D_f⊂(0,+∞)等前提。",
    "autoGradeDisabled": true,
    "issue": true,
    "mathR19": {
      "choice": null,
      "preserveSavedGrade": true
    }
  }
};
const bank=window.QuestionBankSourceFixes.patches;
for(const [id,patch] of Object.entries(patches))bank[id]={...bank[id],...patch};
})();
