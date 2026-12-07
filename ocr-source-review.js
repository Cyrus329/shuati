(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const updates = {"KUKE-COMP-P05-1-001": {"stem": "下列不属于冯·诺依曼体系结构的是", "options": {"A": "程序和数据以二进制形式表示", "B": "计算机由运算器、控制器、存储器、输入设备和输出设备五个部分组成", "C": "程序和数据以同等地位存储在存储器中，按地址寻访", "D": "控制器以并行的方式处理数据"}}, "KUKE-COMP-P05-1-002": {"stem": "以下（ ）是系统软件。", "options": {"A": "Photoshop", "B": "UNIX", "C": "Chrome", "D": "3DS MAX"}}, "KUKE-COMP-P05-1-003": {"stem": "内存储器是 CPU 能直接访问的存储器，下列不属于内存的是", "options": {"A": "随机存取存储器", "B": "只读存储器", "C": "高速缓冲存储器", "D": "U 盘存储器"}}, "KUKE-COMP-P21-2-001": {"stem": "启动 Windows 后，出现的整个屏幕区域称为", "options": {"A": "桌面", "B": "窗口", "C": "资源管理器", "D": "工作区"}}, "KUKE-COMP-P21-2-002": {"stem": "在标准键盘上，（ ）是大写字母锁定键。", "options": {"A": "Shift", "B": "Alt", "C": "Ctrl", "D": "Caps Lock"}}, "KUKE-COMP-P21-2-003": {"stem": "一般情况下，Windows 对话框允许用户", "options": {"A": "最大化", "B": "最小化", "C": "移动", "D": "改变大小"}}, "KUKE-COMP-P21-2-005": {"stem": "在 Windows 环境下，在各种输入法之间进行切换的组合键是", "options": {"A": "Ctrl+F1", "B": "Ctrl+Alt", "C": "Ctrl+Shift", "D": "Shift+Alt"}}, "KUKE-COMP-P21-2-007": {"stem": "当前窗口处于最大化状态，双击该窗口标题栏，则相当于单击", "options": {"A": "“最小化”按钮", "B": "“关闭”按钮", "C": "“向下还原”按钮", "D": "“系统控制”按钮"}}, "KUKE-COMP-P22-1-010": {"stem": "Windows 窗口提供了联机帮助的功能，按下（ ）键，可以查看与该窗口操作有关的帮助信息。", "options": {"A": "F1", "B": "F2", "C": "F3", "D": "F4"}}, "KUKE-COMP-P22-1-011": {"stem": "误操作后想还原，可以按（ ）组合键撤销（同“撤消”）误操作。", "options": {"A": "Ctrl+X", "B": "Ctrl+V", "C": "Ctrl+Z", "D": "Ctrl+C"}}, "KUKE-COMP-P22-1-013": {"stem": "鼠标的操作主要有单击、双击、（ ）、右击等。", "options": {"A": "拖动", "B": "复制", "C": "剪切", "D": "快速访问"}}, "KUKE-COMP-P22-1-019": {"stem": "在 Windows 中，桌面“任务栏”的程序按钮区中显示的是", "options": {"A": "用户打开的正在运行的所有程序", "B": "系统中保存的所有程序", "C": "系统前台运行的程序", "D": "系统后台运行的所有程序"}}, "KUKE-COMP-P22-1-020": {"stem": "在 Windows 7 的“资源管理器”中，打开“文件”菜单后，鼠标指针放在某菜单项会出现与之对应的级联菜单的标识是", "options": {"A": "√", "B": "×", "C": "▶", "D": "●"}}, "KUKE-COMP-P22-1-023": {"stem": "在 Windows 中，可采用组合键（ ）以 3D 效果切换窗口。", "options": {"A": "Win+Tab", "B": "Alt+Tab", "C": "Alt+Esc", "D": "Alt+Shift"}}, "KUKE-COMP-P23-1-024": {"stem": "Ctrl+X 组合键的作用是", "options": {"A": "撤销", "B": "粘贴", "C": "复制", "D": "剪切"}}, "KUKE-COMP-P23-1-029": {"stem": "在 Windows 中，利用鼠标拖动不能完成的操作是", "options": {"A": "当窗口最大化时，将窗口缩小成图标", "B": "当窗口不是最大化时，移动窗口的位置", "C": "当窗口有滚动条时，实现窗口的滚动", "D": "将一个文件移动或复制到另一个文件夹内"}}, "KUKE-COMP-P23-1-034": {"stem": "Windows 中，下列有关滚动条的说法正确的是", "options": {"A": "用户可以通过控制面板设置，禁止滚动条出现", "B": "滚动条是否出现，同窗口中的显示内容无关", "C": "滚动条在任何时候都会出现", "D": "分为垂直滚动条和水平滚动条，只在需要的时候出现"}}, "KUKE-COMP-P24-1-045": {"stem": "下列（ ）操作不涉及剪贴板。", "options": {"A": "剪切 Ctrl+X", "B": "复制 Ctrl+C", "C": "粘贴 Ctrl+V", "D": "删除 Delete"}}, "KUKE-COMP-P24-1-046": {"stem": "剪贴板是", "options": {"A": "磁盘上的一个文件", "B": "一个文件夹", "C": "内存中的一块区域", "D": "磁盘上的一个特殊区域"}}, "KUKE-COMP-P25-1-051": {"stem": "在 Windows 中，关于快捷方式，叙述错误的是", "options": {"A": "快捷方式是指向一个程序或文档的指针", "B": "一个程序可以创建多个快捷方式", "C": "快捷方式可以删除、移动和复制", "D": "快捷方式包含了对象本身"}}, "KUKE-COMP-P25-1-052": {"stem": "快捷方式是一个扩展名为（ ）的文件。", "options": {"A": "link", "B": "lnk", "C": "com", "D": "dll"}}, "KUKE-COMP-P25-1-056": {"stem": "从（ ）或网络驱动器中删除的项目将被永久删除，而且不能放入“回收站”。", "options": {"A": "D 盘", "B": "U 盘", "C": "桌面文件夹", "D": "C 盘"}}, "KUKE-COMP-P25-1-057": {"stem": "在 Windows 中，可以用回收站“恢复”的文件是被删除的", "options": {"A": "软盘文件", "B": "硬盘文件", "C": "光盘文件", "D": "可移动磁盘文件"}}, "KUKE-COMP-P25-1-060": {"stem": "关于 Windows 文件名叙述错误的是", "options": {"A": "文件名允许使用汉字", "B": "文件名中允许使用多个圆点分隔符", "C": "文件名中允许使用空格", "D": "文件名中允许使用问号（?）"}}, "KUKE-COMP-P26-1-065": {"stem": "在 Windows 中，为保护文件内容不被修改，可将它的属性设置为", "options": {"A": "存档", "B": "隐藏", "C": "压缩", "D": "只读"}}, "KUKE-COMP-P26-1-067": {"stem": "在 Windows 文件夹窗口中共有 65 个文件，其中有 30 个被选定，此时在某个文件上单击，被选定文件个数是", "options": {"A": "0", "B": "30", "C": "65", "D": "1"}}, "KUKE-COMP-P26-1-069": {"stem": "在 Windows 中，文件夹内容的显示方式有平铺、图标、列表、详细信息和", "options": {"A": "内容", "B": "目录视图", "C": "树形图", "D": "重叠"}}, "KUKE-COMP-P26-1-073": {"stem": "在 Windows 资源管理器左侧导航窗口中，若文件夹前有（ ）符号意味着这个文件夹含有下级文件夹，但还没有展开。", "options": {"A": "▷", "B": "▶", "C": "…", "D": "√"}}, "KUKE-COMP-P26-1-076": {"stem": "在 Windows 的资源管理器窗口中，如果想同时选定多个分散的文件或文件夹，正确的操作是", "options": {"A": "按住 Ctrl 键，用鼠标右键逐个选取", "B": "按住 Ctrl 键，用鼠标左键逐个选取", "C": "按住 Shift 键，用鼠标右键逐个选取", "D": "按住 Shift 键，用鼠标左键逐个选取"}}, "KUKE-COMP-P27-1-081": {"stem": "在 Windows 操作系统中，如要搜索文件名中包含“bf”的所有纯文本文件，在搜索框中输入正确的是", "options": {"A": "*bf*.txt", "B": "*bf.doc", "C": "*bf*.*", "D": "?bf.doc"}}, "KUKE-COMP-P27-1-085": {"stem": "Windows 7 有两个系统资源管理工具，是“计算机”和", "options": {"A": "“回收站”", "B": "“剪贴板”", "C": "“资源管理器”", "D": "“我的文档”"}}, "KUKE-COMP-P27-1-088": {"stem": "关于 Windows 中文件名的描述正确的是", "options": {"A": "文件名只能为 8 个字符", "B": "最多有 255 个字符", "C": "文件名中不能有空格出现", "D": "最多有 256 个字符"}}, "KUKE-COMP-P27-1-089": {"stem": "在 Windows 中，当一个文件更名（主文件名）后，则文件的内容", "options": {"A": "完全消失", "B": "完全不变", "C": "部分改变", "D": "全部改变"}}, "KUKE-COMP-P28-1-100": {"stem": "在 Windows 中，下列关于“Windows 任务管理器”的叙述错误的是", "options": {"A": "在任务管理器中可以查看 CPU 的利用率", "B": "在任务管理器中可以查看内存的使用情况", "C": "在任务管理器中可以结束某个应用程序的运行", "D": "在任务管理器中可以卸载程序"}}, "KUKE-COMP-P28-1-101": {"stem": "下列关于“Windows 任务管理器”的叙述，不正确的是", "options": {"A": "计算机死机后，通过任务管理器关闭程序，有可能恢复计算机的正常运行", "B": "按 Ctrl+Shift+Esc 组合键可以打开“Windows 任务管理器”窗口", "C": "在“Windows 任务管理器”窗口中不能查看 CPU 的使用情况", "D": "右键单击任务栏空白处，通过弹出的快捷菜单可以启动“任务管理器”"}}, "CQZSB-AUDIT-e9a08b0211ec2ead": {"stemImage": "", "imageBacked": false}, "QFW-V139-COMP-NET-192": {"stem": "使用无线路由器构建图示无线局域网。计算机 1 的 IPv4 地址为 192.168.123.16，子网掩码为 255.255.255.0，默认网关为 192.168.123.254，DNS 服务器为 61.128.128.68。根据计算机 1 的信息，手动配置路由器、计算机 2 和计算机 3，将所需信息填入表中①～⑤。", "questionImage": "images/qb203-network-192-table-diagram.webp", "sourceImageRefs": ["images/qb203-network-192-table-diagram.webp"], "autoGradeDisabled": true, "analysis": "①④⑤是路由器 LAN 口地址 192.168.123.254。②③可以填写同一子网内两个不同且未占用的主机地址，例如 192.168.123.1 和 192.168.123.2。"}};
  for (const [id, fields] of Object.entries(updates)) patches[id] = { ...patches[id], ...fields };
})();

(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const page12 = {
  "CQZSB-AUDIT-70cef264720e0fd8": {
    "image": "images/kuke-math-p12-q02.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q02.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-974db542d2f7fdf9": {
    "image": "images/kuke-math-p12-q03.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q03.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-f81906f49104a950": {
    "image": "images/kuke-math-p12-q04.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q04.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false,
    "stem": "当 \\(x\\to0^{+}\\) 时，下列无穷小按从低阶到高阶的正确排列是（ ）。"
  },
  "CQZSB-AUDIT-99ebfe5161377481": {
    "image": "images/kuke-math-p12-q05.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q05.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-0094dd3dde046b41": {
    "image": "images/kuke-math-p12-q06.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q06.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false,
    "stem": "当 \\(x\\to0\\) 时，与 \\(x\\) 等价的无穷小量是（ ）。"
  },
  "CQZSB-AUDIT-2a7b87aae12ccdc8": {
    "image": "images/kuke-math-p12-q07.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q07.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-a15399e2dbc1ca7a": {
    "image": "images/kuke-math-p12-q08.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q08.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-28e6cc51997af9a9": {
    "image": "images/kuke-math-p12-q09.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q09.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-858b68ac5662561b": {
    "image": "images/kuke-math-p12-q10.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q10.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-516e0731f714c56b": {
    "image": "images/kuke-math-p12-q11.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q11.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-17c7f778bbb5b5c1": {
    "image": "images/kuke-math-p12-q12.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q12.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-6051f63c3a79a419": {
    "image": "images/kuke-math-p12-q13.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q13.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-bfcc435645a2dd02": {
    "image": "images/kuke-math-p12-q14.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q14.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-0ad6f2f794916960": {
    "image": "images/kuke-math-p12-q15.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q15.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-b957ea08f1d37e68": {
    "image": "images/kuke-math-p12-q16.webp",
    "sourceImageRefs": [
      "images/kuke-math-p12-q16.webp"
    ],
    "stemImage": "",
    "questionImage": "",
    "imageBacked": false
  }
};
  for (const [id, fields] of Object.entries(page12)) patches[id] = { ...patches[id], ...fields };
})();

(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const originals = {
  "CQZSB-AUDIT-70cef264720e0fd8": {
    "stem": "设对任意的 \\(x\\)，总有 \\(h(x)\\le f(x)\\le g(x)\\)，且 \\(\\lim\\limits_{x\\to\\infty}[g(x)-h(x)]=0\\)，则 \\(\\lim\\limits_{x\\to\\infty}f(x)\\)（ ）。"
  },
  "CQZSB-AUDIT-974db542d2f7fdf9": {
    "stem": "当 \\(x\\to0\\) 时，下列四个无穷小中，比其他三个更高阶的无穷小是（ ）。",
    "options": {
      "A": "\\(x^2\\)",
      "B": "\\(1-\\cos x\\)",
      "C": "\\(\\sqrt{1-x^2}-1\\)",
      "D": "\\(2^{x^3}-1\\)"
    }
  },
  "CQZSB-AUDIT-99ebfe5161377481": {
    "stem": "设当 \\(x\\to0\\) 时，\\((1-\\cos x)\\ln(1+x^2)\\) 是比 \\(x\\sin x^n\\) 高阶的无穷小，而 \\(x\\sin x^n\\) 是比 \\(e^{x^2}-1\\) 高阶的无穷小，则正整数 \\(n=\\)（ ）。"
  },
  "CQZSB-AUDIT-28e6cc51997af9a9": {
    "stem": "若 \\(\\lim\\limits_{x\\to2}\\frac{x^2+ax+b}{x-2}=5\\)，则（ ）。"
  },
  "CQZSB-AUDIT-0094dd3dde046b41": {
    "stem": "当 \\(x\\to0\\) 时，与 \\(x\\) 等价的无穷小量是（ ）。",
    "options": {
      "A": "\\(\\frac{\\sin x}{\\sqrt[3]{x}}\\)",
      "B": "\\(\\ln(1+x)\\)",
      "C": "\\(2(\\sqrt{1+x}-\\sqrt{1-x})\\)",
      "D": "\\(x^2(x+1)\\)"
    }
  },
  "CQZSB-AUDIT-17c7f778bbb5b5c1": {
    "stem": "\\(\\lim\\limits_{x\\to+\\infty}x(\\sqrt{x^2+3}-\\sqrt{x^2-1})=\\)____。"
  },
  "CQZSB-AUDIT-bfcc435645a2dd02": {
    "stem": "\\(\\lim\\limits_{x\\to1}x^{\\frac{1}{1-x}}=\\)____。"
  },
  "CQZSB-AUDIT-b957ea08f1d37e68": {
    "stem": "求极限 \\(\\lim\\limits_{n\\to\\infty}\\left(1-\\frac{1}{2^2}\\right)\\left(1-\\frac{1}{3^2}\\right)\\cdots\\left(1-\\frac{1}{n^2}\\right)\\)。"
  },
  "CQZSB-AUDIT-ec37557036c2b3d6": {
    "stem": "设 \\(f(x)=\\begin{cases}3x+4,&x\\le0,\\\\2x^2+1,&0<x\\le1,\\\\\\frac3x,&x>1,\\end{cases}\\) 求 \\(\\lim\\limits_{x\\to0}f(x)\\)，\\(\\lim\\limits_{x\\to1}f(x)\\)。",
    "image": "images/kuke-math-p11-q18.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q18.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-30d075d36944d12b": {
    "stem": "已知 \\(f(x)=\\frac{x^2-3x}{|x|(x^2-9)}\\)，求 \\(\\lim\\limits_{x\\to0}f(x)\\)，\\(\\lim\\limits_{x\\to3}f(x)\\)，\\(\\lim\\limits_{x\\to-3}f(x)\\)。",
    "image": "images/kuke-math-p11-q19.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q19.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-60985b20e44c32ba": {
    "stem": "求极限 \\(\\lim\\limits_{n\\to\\infty}\\frac{5^n-3^n}{5^n+2^n}\\)。",
    "image": "images/kuke-math-p11-q20.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q20.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-81b7511073375a04": {
    "stem": "求极限 \\(\\lim\\limits_{n\\to\\infty}\\frac{1+2+\\cdots+n}{n^2}\\)。",
    "image": "images/kuke-math-p11-q21.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q21.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-f6772ba3a97ef71c": {
    "stem": "求极限 \\(\\lim\\limits_{n\\to\\infty}\\left(1+\\frac12+\\frac{1}{2^2}+\\cdots+\\frac{1}{2^n}\\right)\\)。",
    "image": "images/kuke-math-p11-q22.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q22.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-70aa8ea364878ee3": {
    "stem": "求极限 \\(\\lim\\limits_{n\\to\\infty}(\\sqrt{n^2+2n}-n)\\)。",
    "image": "images/kuke-math-p11-q23.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q23.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-0a857277cc87f426": {
    "stem": "求极限 \\(\\lim\\limits_{n\\to\\infty}n\\sin\\frac{n}{2n^2+1}\\)。",
    "image": "images/kuke-math-p11-q24.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q24.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-04ae20e0ecb4f1c5": {
    "stem": "若 \\(\\lim\\limits_{x\\to1}\\frac{x^2+ax+b}{\\tan(x^2-1)}=3\\)，求常数 \\(a\\) 和 \\(b\\) 的值。",
    "image": "images/kuke-math-p11-q25.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q25.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  },
  "CQZSB-AUDIT-99cb63eec4ac9967": {
    "stem": "设 \\(\\lim\\limits_{x\\to\\infty}\\left(\\frac{x^2}{x+1}-ax-b\\right)=0\\)，则 \\(a,b\\) 为（ ）。"
  },
  "CQZSB-AUDIT-e48f9a35c7f0b9ed": {
    "stem": "当 \\(x\\to0\\) 时，\\(\\tan x-\\sin x\\sim ax^n\\)，则可确定 \\(a\\) 和 \\(n\\) 的值分别是（ ）。",
    "image": "images/kuke-math-p11-q01.webp",
    "sourceImageRefs": [
      "images/kuke-math-p11-q01.webp"
    ],
    "questionImage": "",
    "stemImage": "",
    "imageBacked": false
  }
};
  for (const [id, fields] of Object.entries(originals)) patches[id] = { ...patches[id], ...fields };
})();

(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const reviewed = {
  "CQZSB-AUDIT-d8a9e2b3a8928195": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to0}\\frac{e^x-\\sqrt{x+1}}{x}\\)。"
  },
  "CQZSB-AUDIT-0d6873e543b62882": {
    "stem": "设 \\(\\lim\\limits_{x\\to-1}\\frac{x^3+ax^2+x+2}{x+1}=b\\)（\\(b\\) 为实数），则 \\(a=\\)____，\\(b=\\)____。"
  },
  "CQZSB-AUDIT-97d4e0e1890725d8": {
    "stem": "若 \\(\\lim\\limits_{x\\to\\infty}\\left(1+\\frac4x\\right)^{-kx}=e^{-4}\\)，则 \\(k=\\)____。"
  },
  "CQZSB-AUDIT-0da3d51266b7fae9": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to\\sqrt2}\\sqrt{1+\\arcsin^2\\frac{x}{2}}\\)。"
  },
  "CQZSB-AUDIT-9fcff3ed62b7c0ab": {
    "stem": "计算 \\(\\lim\\limits_{x\\to2}\\frac{x^2-4}{\\sqrt x-\\sqrt2}\\)。"
  },
  "CQZSB-AUDIT-e6bd3a96e62e9d61": {
    "stem": "设 \\(f(x)=\\begin{cases}\\frac{x^2+2x+b}{x-1},&x\\ne1,\\\\a,&x=1,\\end{cases}\\) \\(\\lim\\limits_{x\\to1}f(x)=A\\) 存在，则以下结论正确的是（ ）。",
    "options": {
      "A": "\\(a=4,b=-3,A=4\\)",
      "B": "\\(a=4,A=4\\)，\\(b\\) 可取任意实数",
      "C": "\\(b=-3,A=4\\)，\\(a\\) 可取任意实数",
      "D": "\\(a,b,A\\) 都可取任意实数"
    }
  },
  "CQZSB-AUDIT-e4b6568947d5ace0": {
    "stem": "\\(f(x)\\) 在点 \\(x_0\\) 的某一去心邻域内有界是 \\(\\lim\\limits_{x\\to x_0}f(x)\\) 存在的（ ）。"
  },
  "CQZSB-AUDIT-28936e9934fc01d1": {
    "stem": "计算极限 \\(\\lim\\limits_{x\\to0}(x+e^x)^{\\frac1x}\\)。"
  },
  "CQZSB-AUDIT-98fc9460640a04a2": {
    "stem": "下列极限存在的是（ ）。",
    "options": {
      "A": "\\(\\lim\\limits_{x\\to0}\\frac1{2^x-1}\\)",
      "B": "\\(\\lim\\limits_{x\\to\\infty}\\frac{\\sin x}x\\)",
      "C": "\\(\\lim\\limits_{x\\to0}e^{\\frac1x}\\)",
      "D": "\\(\\lim\\limits_{x\\to0}\\frac{|x|}x\\)"
    }
  },
  "CQZSB-AUDIT-eb3e6724eabcd1fa": {
    "stem": "计算极限 \\(\\lim\\limits_{x\\to2}\\arctan\\frac1{x-2}\\)。"
  },
  "CQZSB-AUDIT-13833e3f7c684300": {
    "stem": "计算极限 \\(\\lim\\limits_{x\\to0}\\frac{\\arctan x-x}{x^3e^{(2x+1)}}\\)。"
  },
  "CQZSB-AUDIT-96c909f2380d969c": {
    "stem": "计算极限 \\(\\lim\\limits_{x\\to0}\\frac{\\sqrt{1-x^3}-1}{x-\\sin x}\\)。"
  },
  "CQZSB-AUDIT-a9006cbb0eafdeec": {
    "stem": "计算极限 \\(\\lim\\limits_{x\\to+\\infty}\\frac{5x+1}{2x+\\sqrt{x^2+\\sin x^3}}\\)。"
  },
  "CQZSB-AUDIT-9be3b39ecdb0793f": {
    "stem": "已知 \\(f(x)=\\frac{1-2e^{\\frac1x}}{1+e^{\\frac1x}}\\arctan\\frac1x\\)，求 \\(\\lim\\limits_{x\\to0}f(x)\\)。"
  },
  "CQZSB-AUDIT-8cc950588dcb5b0b": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to0}\\frac{\\sqrt{1+\\tan x}-\\sqrt{1+\\sin x}}{x\\ln(1+x)-x^2}\\)。"
  },
  "CQZSB-AUDIT-5b8aff56bb6dd7da": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to1}\\frac{\\int_1^x\\sin(t^2-1)\\,\\mathrm{d}t}{x\\tan(x-1)^2}\\)。"
  },
  "CQZSB-AUDIT-5c536263b700121a": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to\\frac{\\pi}{4}}(\\tan x)^{\\tan 2x}\\)。"
  },
  "CQZSB-AUDIT-1a725a2eb987efb8": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to+\\infty}x^2[\\arctan(1+x)-\\arctan x]\\)。"
  },
  "CQZSB-AUDIT-32afe4f2f2012666": {
    "stem": "求极限 \\(\\lim\\limits_{\\substack{x\\to0\\\\y\\to1}}\\frac{\\sin xy+xy\\cos x-x^2y^2}{x}\\)。"
  },
  "CQZSB-AUDIT-248dc04f2691c3ad": {
    "stem": "求极限 \\(\\lim\\limits_{\\substack{x\\to0\\\\y\\to0}}\\frac{\\sqrt{xy+4}-2}{xy}\\)。"
  },
  "CQZSB-AUDIT-8ff3603b729cd710": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to1}\\frac1{\\tan(x-1)}\\int_1^x\\frac{\\sin(t^2-1)}{t-1}\\,\\mathrm{d}t\\)。"
  },
  "CQZSB-AUDIT-e6bc0998fa35cd05": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to0}\\frac{\\int_0^{\\sin x}\\frac{t^2}{\\sqrt{4+2t^2}}\\,\\mathrm{d}t}{x-\\sin x}\\)。"
  },
  "CQZSB-AUDIT-259a9d818161f1a1": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to0}\\frac{e^x-\\sin x-1}{1-\\sqrt{1-x^2}}\\)。"
  },
  "CQZSB-AUDIT-02350d5cef8d6906": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to\\frac{\\pi}{2}}\\left[\\left(\\frac{\\pi}{2}-x\\right)\\tan x\\right]\\)。"
  },
  "CQZSB-AUDIT-e747c367ad45bf79": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to\\infty}x^2[\\ln(x^2+1)-2\\ln x]\\)。"
  },
  "CQZSB-AUDIT-0505d7d6c729fde4": {
    "stem": "若极限 \\(\\lim\\limits_{x\\to\\infty}\\left(\\frac{2x+a}{2x-1}\\right)^{3x}=e^6\\)，则 \\(a=\\)____。"
  },
  "CQZSB-AUDIT-e2f22bf487725d98": {
    "stem": "求极限 \\(\\lim\\limits_{x\\to0}\\left(1+\\frac{x}{x+1}\\right)^{\\frac1{2026x}+1}\\)。"
  },
  "CQZSB-AUDIT-831f6378aa4980b6": {
    "stem": "若极限 \\(\\lim\\limits_{x\\to2}\\frac{x^2+ax+3}{x-2}=\\frac12\\)，则 \\(a=\\)____。"
  },
  "CQZSB-PAPER-20261108-18-真题-3": {
    "stem": "设 \\(f(x)\\) 在 \\(x=x_0\\) 处可导，则 \\(\\lim\\limits_{h\\to0}\\frac{f(x_0+2h)-f(x_0)}h=\\)（ ）。"
  },
  "CQZSB-PAPER-20261108-19-计算-7": {
    "stem": "设函数 \\(f(x)=\\lim\\limits_{t\\to0}x(1+3t)^{\\frac xt}\\)，求 \\(f^{\\prime}(x)\\)。"
  },
  "CQZSB-PAPER-20261108-19-单选-1": {
    "stem": "设 \\(f(x)\\) 在点 \\(x=x_0\\) 处可导，则 \\(\\lim\\limits_{h\\to0}\\frac{f(x_0-3h)-f(x_0)}h=\\)（ ）。"
  },
  "CQZSB-PAPER-20261108-19-单选-2": {
    "stem": "设函数 \\(f(x)\\) 满足 \\(f(0)=0\\)，且 \\(\\lim\\limits_{x\\to0}\\frac{f(x)}x\\) 存在，则 \\(\\lim\\limits_{x\\to0}\\frac{f(5x)}{\\arcsin x}=\\)（ ）。"
  },
  "CQZSB-PAPER-20261108-19-单选-3": {
    "stem": "设 \\(f(x)\\) 在点 \\(x=2\\) 处可导，且 \\(\\lim\\limits_{x\\to0}\\frac{f(2+x)-f(2-x)}x=4\\)，则 \\(f^{\\prime}(2)=\\)（ ）。"
  },
  "CQZSB-PAPER-20261108-19-单选-5": {
    "stem": "设 \\(f(x)\\) 在 \\(x=x_0\\) 处有定义，但 \\(\\lim\\limits_{x\\to x_0}f(x)\\) 不存在，则（ ）。",
    "options": {
      "A": "\\(f^{\\prime}(x_0)\\) 必存在",
      "B": "\\(f^{\\prime}(x_0)\\) 必不存在",
      "C": "\\(f(x)\\) 必连续",
      "D": "\\(\\lim\\limits_{x\\to x_0}f(x)=\\infty\\)"
    }
  },
  "CQZSB-PAPER-20261108-20-单选-6": {
    "stem": "设 \\(y=f(x)\\) 在点 \\(x=6\\) 处可导，且 \\(\\lim\\limits_{x\\to6}f(x)=4\\)，则 \\(f(6)=\\)（ ）。"
  },
  "JIEGE-CH01-PART1-136": {
    "stem": "（2024.宁夏）设极限 \\(\\lim\\limits_{x\\to0}f(x)=A\\)，\\(\\lim\\limits_{x\\to0}g(x)=0\\)，则 \\(\\lim\\limits_{x\\to0}[f(x)\\cdot g(x)]=\\)____。"
  },
  "CQZSB-20261027-d6eea3fb0346ea": {
    "autoGradeDisabled": true,
    "verifiedAnswer": "\\(2\\)（原资料 B、C 相同）",
    "analysis": "所给式化为 \\(\\frac{2x^2-2x}{x^2+x+2}\\)，极限为 2。原资料 B、C 两项均为 2，均符合题意。",
    "choiceReview": true
  },
  "CQZSB-20261027-7fac3de6b71677": {
    "analysis": "原资料 C、D 两项相同。由 \\(\\frac{1-\\cos x}{\\ln(1+x^3)}\\sim\\frac1{2x}\\) 可知极限有限须 \\(a=1\\)。此时 \\(1-e^x\\sim-x\\)，故 \\(b=-\\frac12\\)，选 A。",
    "choiceReview": true
  },
  "BF-20260810-MATH-DERIV-SEL-19": {
    "autoGradeDisabled": true,
    "verifiedAnswer": "无正确选项，\\(211!+3\\cdot2^8\\frac{219!}{8!}\\)",
    "analysis": "原资料 A、B 两项相同，且四项都不正确。对原式求 211 阶导数，低于 211 次的项均为零，\\(x^{211}\\) 项给出 \\(211!\\)，\\(3x^{219}\\) 项在 \\(x=2\\) 给出 \\(3\\cdot2^8\\frac{219!}{8!}\\)。",
    "choiceReview": true
  },
  "CQZSB-MOBILE-20261108-175": {
    "stem": "函数 \\(f(x)=\\begin{cases}e^{ax},&x<0,\\\\b+\\sin 2x,&x\\ge0,\\end{cases}\\) 在点 \\(x=0\\) 处可导，则 \\(a\\)、\\(b\\) 的值应为（ ）。",
    "analysis": "原资料 C、D 两项相同。由连续性得 \\(b=1\\)，由左右导数相等得 \\(a=2\\)，选 B。",
    "choiceReview": true
  },
  "JIEGE-CH02-PART1-003": {
    "analysis": "原书 A、D 两项均为 \\(8dx\\)。题设极限为 \\(2f'(3)=4\\)，故 \\(dy|_{x=3}=2dx\\)，选 C。",
    "choiceReview": true
  },
  "JIEGE-CH04-073": {
    "analysis": "原书 C、D 两项相同，四项都不符合。特征多项式 \\((r-2)(r+1)\\) 中 \\(-1\\) 是单根，所以特解形式应为 \\(x(Ax+B)e^{-x}\\)。",
    "choiceReview": true
  },
  "JIEGE-CH07-066": {
    "analysis": "原书 B、C 两项相同。积分区域满足 \\(0\\le y\\le9\\)，\\(y/3\\le x\\le\\sqrt y\\)，故交换积分次序后选 D。",
    "choiceReview": true
  },
  "KUKE-COMP-P19-2-001": {
    "stem": "下列关于 Windows 7 的说法，错误的是（ ）。",
    "options": {
      "A": "Windows 7 是单任务操作系统，没有并发性",
      "B": "Windows 7 是多任务操作系统，各任务之间可共享硬件",
      "C": "Windows 7 可运行大于主存的程序，体现了虚拟性",
      "D": "Windows 7 可响应用户随机点击鼠标，体现异步性"
    }
  },
  "KUKE-COMP-P28-1-093": {
    "stem": "在 Windows 操作系统中，要卸载某应用软件，操作正确的是（ ）。",
    "options": {
      "A": "删除该应用软件“.exe”类型的文件",
      "B": "删除该应用软件的快捷方式",
      "C": "将桌面上的快捷方式图标拖动到回收站中",
      "D": "利用控制面板中的“程序”卸载"
    }
  },
  "KUKE-COMP-P28-1-096": {
    "stem": "在 Windows 中，以下关于用户账户的描述，不正确的是（ ）。",
    "options": {
      "A": "要使用运行 Windows 操作系统的计算机，用户必须有自己的账户",
      "B": "可以用任何成员的身份登录到计算机，创建新的用户账户",
      "C": "使用控制面板中的“用户账户”可以创建新的用户",
      "D": "任何账户都只能进行自己权限范围内的操作"
    }
  },
  "KUKE-COMP-P32-1-009": {
    "stem": "在 Windows 7 中，快速获得计算机的有关信息可通过（ ）。",
    "options": {
      "A": "右击桌面空白区，选择“属性”命令",
      "B": "右击“开始”菜单，选择“属性”命令",
      "C": "右击“计算机”图标，选择“属性”命令",
      "D": "右击任务栏空白区，选择“属性”命令"
    }
  },
  "KUKE-COMP-P32-1-011": {
    "stem": "在 Windows 中，在桌面上同时显示多个应用程序窗口的正确方法是（ ）。",
    "options": {
      "A": "在桌面空白处单击鼠标右键，在弹出的快捷菜单中选择“并排显示窗口”命令",
      "B": "在任务栏空白处单击鼠标右键，在弹出的快捷菜单中选择“并排显示窗口”命令",
      "C": "按 Ctrl+Tab 组合键进行排列",
      "D": "在“资源管理器”中进行排列"
    }
  },
  "KUKE-COMP-P33-1-017": {
    "stem": "在 Windows 中，下列关于“关闭窗口”的叙述，错误的是（ ）。",
    "options": {
      "A": "用控制菜单中的“关闭”命令可关闭窗口",
      "B": "关闭应用程序窗口，会导致其对应的应用程序运行结束",
      "C": "关闭应用程序窗口，则任务栏上其对应的程序按钮将高亮显示",
      "D": "按 Alt+F4 组合键，可关闭应用程序窗口"
    }
  },
  "KUKE-COMP-P29-2-020": {
    "verifiedAnswer": "A",
    "autoGradeDisabled": false,
    "analysis": "快捷方式只是指向原程序或文档的链接。删除链接不会删除原程序或文档。",
    "choiceReview": true
  },
  "WORD-SPLIT-mobile-ppt-06": {
    "stem": "在 PowerPoint 中，进入“幻灯片母版”视图将标题占位符的字号改为 40 磅，并在母版上插入公司 LOGO 后退出版式视图。下列说法正确的是（ ）。",
    "options": {
      "A": "只影响当前正在编辑的那一张幻灯片",
      "B": "影响所有基于该母版的幻灯片，但已单独设置过格式的对象保持原样",
      "C": "影响所有幻灯片，并会覆盖幻灯片上已单独设置的格式",
      "D": "只影响之后新建的幻灯片，已存在的幻灯片不变"
    }
  },
  "CQZSB-AUDIT-2b01ffd7408eb5af": {
    "analysis": "本题按原书采用的 GB 2312 双字节汉字机内码口径判为正确。该口径下，两个字节的最高位均为 1，用于和最高位为 0 的 ASCII 字节区分。Unicode 的不同编码形式各有规则，不能把这个结论推广到所有汉字编码。",
    "choiceReview": true
  },
  "CQZSB-ENG-20261016-059": {
    "options": {
      "A": "parent",
      "B": "parent's",
      "C": "parent'",
      "D": "parents'"
    }
  },
  "CQZSB-ENG-20261028-41952a025293c6": {
    "autoGradeDisabled": true,
    "analysis": "原图标 B，但 B、C 均为 The; an，两个选项完全相同，因此按原题保留并暂停自动判分。",
    "choiceReview": true
  },
  "CQZSB-ENG-20261028-f75a06a08a2a6e": {
    "autoGradeDisabled": true,
    "analysis": "原图标 B（an easy job），对应第二空。原题有两个空，但每项只给出第二空的内容。完整句可写为 Writing a composition in English is not an easy job.",
    "choiceReview": true
  },
  "CQZSB-ENG-20261028-cbb5a4cb1c25d6": {
    "autoGradeDisabled": true,
    "analysis": "原图标 A（three-fifths），但后接 students in our class 时需补 of。按原题保留，可对照正确写法 About three-fifths of the students in our class can describe that place in English.",
    "choiceReview": true
  }
};
  for (const [id, fields] of Object.entries(reviewed)) patches[id] = { ...patches[id], ...fields };
})();

(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const page7 = {
  "KUKE-COMP-P07-1-017": {
    "stem": "在计算机中，负责指挥和协调控制计算机各部分自动、协调运行的部件是（ ）。"
  },
  "KUKE-COMP-P07-1-018": {
    "stem": "在组成计算机的主要部件中，负责对数据和信息进行加工的部件是（ ）。"
  },
  "KUKE-COMP-P07-1-020": {
    "stem": "（ ）是计算机系统唯一能识别的、不需要翻译直接供机器使用的程序设计语言。"
  },
  "KUKE-COMP-P07-1-021": {
    "stem": "（ ）对源程序一边翻译一边执行，并不产生目标程序。"
  },
  "KUKE-COMP-P07-1-022": {
    "stem": "关于高级语言的说法中，（ ）是错误的。",
    "options": {
      "A": "高级语言是最接近人们日常生活的语言，因而使用最方便",
      "B": "高级语言编写生成的应用程序其运行速度是最快的",
      "C": "高级语言必须经过翻译后才能在计算机上运行",
      "D": "高级语言包括 BASIC、C、Java、Python 等"
    }
  },
  "KUKE-COMP-P07-2-002": {
    "stem": "ROM、RAM、Cache（高速缓存）、硬盘都是存储器，其中 CPU 不能直接访问的存储器是 ROM。"
  },
  "KUKE-COMP-P07-2-005": {
    "stem": "键盘和显示器都是计算机的 I/O 设备，键盘是输入设备，显示器是输出设备。"
  },
  "KUKE-COMP-P07-2-006": {
    "stem": "输入和输出设备是用来存储程序及数据的装置。"
  },
  "KUKE-COMP-P07-2-009": {
    "stem": "将计算机外部信息传入计算机的设备是输入设备。"
  },
  "KUKE-COMP-P07-2-015": {
    "stem": "用机器语言编写的程序执行速度较慢，用高级语言编写的程序执行速度快。"
  },
  "KUKE-COMP-P07-3-001": {
    "stem": "计算机硬件由运算器、控制器、存储器、输入设备和输出设备五个部分组成，其中运算器和控制器统称为________。"
  }
};
  for (const [id, fields] of Object.entries(page7)) patches[id] = { ...patches[id], ...fields };
})();

(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const page8 = {
  "KUKE-COMP-P08-1-002": {
    "stem": "____是直接运行在裸机上的最基本的系统软件，且任何软件必须在它的支持下才能运行。"
  },
  "KUKE-COMP-P08-1-003": {
    "stem": "____是指计算机运行所需的程序、数据和有关文件的集合。"
  },
  "KUKE-COMP-P08-1-004": {
    "stem": "Cache 的中文译名是____。"
  },
  "KUKE-COMP-P08-1-005": {
    "stem": "____由一串二进制代码组成，包括操作码和地址码两部分。"
  },
  "KUKE-COMP-P08-1-006": {
    "stem": "运算器主要由____、累加器和寄存器等组成。"
  },
  "KUKE-COMP-P08-1-007": {
    "stem": "组成计算机的五大部分是输入设备、控制器、运算器、____和输出设备。"
  },
  "KUKE-COMP-P08-2-001": {
    "stem": "下列叙述中，不正确的是（ ）。",
    "options": {
      "A": "计算机中使用的汉字编码和 ASCII 码不一样",
      "B": "计算机的存储单元中存储的信息可以是指令也可以是数据",
      "C": "外存中的信息不能直接被 CPU 处理或访问",
      "D": "计算机中信息存储的最小单位是字节"
    }
  },
  "KUKE-COMP-P08-2-002": {
    "stem": "下列有关存储器的说法中，错误的是（ ）。",
    "options": {
      "A": "存储器的存储单位是存储单元，每个单元都有一个唯一的地址",
      "B": "存储器的主要功能是存放程序和数据",
      "C": "内存是 CPU 可以直接访问的存储器",
      "D": "当前运行的程序和数据必须都放在 ROM 中，否则无法调用"
    }
  },
  "KUKE-COMP-P08-2-003": {
    "stem": "下列 4 种存储器中，属于易失性存储器的是（ ）。",
    "options": {
      "A": "DRAM",
      "B": "ROM",
      "C": "PROM",
      "D": "CD-ROM"
    }
  },
  "KUKE-COMP-P08-2-004": {
    "stem": "以下说法错误的是（ ）。",
    "options": {
      "A": "计算机的主机包括 CPU 和内存，其中 CPU 包括运算器和控制器",
      "B": "内存和外存一样，在断电情况下都可以长期保存数据",
      "C": "ROM 被称为只读存储器，用于保存一些固定的数据和程序",
      "D": "计算机系统由硬件系统和软件系统组成"
    }
  },
  "KUKE-COMP-P08-2-005": {
    "stem": "下列关于计算机 CPU 的叙述，错误的是（ ）。",
    "options": {
      "A": "CPU 由运算器和控制器组成",
      "B": "CPU 可以用来存放临时数据",
      "C": "所有 PC 机的 CPU 都具有相同的机器指令",
      "D": "CPU 可直接访问内存"
    }
  },
  "KUKE-COMP-P08-2-006": {
    "stem": "下列选项中存取速度最快的设备是（ ）。",
    "options": {
      "A": "光盘",
      "B": "RAM",
      "C": "硬盘",
      "D": "Cache"
    }
  },
  "KUKE-COMP-P09-1-001": {
    "stem": "固化在计算机上的基本输入输出系统简称是（ ）。",
    "options": {
      "A": "HDMI",
      "B": "BIOS",
      "C": "SATA",
      "D": "BUS"
    }
  },
  "KUKE-COMP-P09-1-002": {
    "stem": "下列选项中，不属于智能处理器特征的是（ ）。",
    "options": {
      "A": "采用睿频加速技术，按负载提升主频，高效节能",
      "B": "采用超线程技术，提升 CPU 的并行处理能力",
      "C": "集成高清显卡，大幅提升 3D 性能",
      "D": "集成声卡，大幅提升声音音质"
    }
  },
  "KUKE-COMP-P09-1-003": {
    "stem": "计算机地址总线的位数决定了计算机的寻址范围，若地址总线的位数为 32 位，则寻址空间为____ GB。"
  },
  "KUKE-COMP-P09-1-004": {
    "stem": "按传输方式分类，计算机的总线分为串行总线和并行总线。其中，USB 属于____总线。"
  },
  "KUKE-COMP-P09-1-005": {
    "stem": "总线按传输信号不同，可分为地址总线、数据总线和____总线。"
  },
  "KUKE-COMP-P06-1-015": {
    "stem": "下列说法中不正确的是（ ）。",
    "options": {
      "A": "计算机的硬件和软件共同决定了计算机的性能",
      "B": "系统软件的功能是对计算机的硬件及软件进行监控、管理和维护",
      "C": "系统软件就是操作系统",
      "D": "应用软件直接面向用户，为用户服务"
    }
  },
  "KUKE-COMP-P09-2-001": {
    "stem": "微机硬件系统中最核心的部件是（ ）。",
    "options": {
      "A": "内存储器",
      "B": "输入输出设备",
      "C": "CPU",
      "D": "硬盘"
    }
  },
  "KUKE-COMP-P11-2-004": {
    "stem": "下列几种存储器中，存取周期最短的是（ ）。",
    "options": {
      "A": "内存储器",
      "B": "光盘存储器",
      "C": "硬盘存储器",
      "D": "软盘存储器"
    }
  },
  "KUKE-COMP-P11-2-005": {
    "stem": "主机、主板、主存、主频，这四项术语在计算机系统中指的是（ ）。",
    "options": {
      "A": "均为计算机硬件",
      "B": "均为计算机软件",
      "C": "前三项为计算机硬件，第四项为计算机软件",
      "D": "前三项为计算机硬件，第四项为计算机的主要性能指标"
    }
  },
  "KUKE-COMP-P18-1-003": {
    "stem": "计算机能及时响应外部事件的请求，在规定的时间内完成对该事件的处理，并控制所有实时设备、实时任务协调一致工作的操作系统是（ ）。",
    "options": {
      "A": "分时操作系统",
      "B": "实时操作系统",
      "C": "批处理操作系统",
      "D": "分布式操作系统"
    }
  },
  "KUKE-COMP-P18-1-005": {
    "stem": "下面关于操作系统的描述中，错误的是（ ）。",
    "options": {
      "A": "DOS 是多任务操作系统",
      "B": "Windows XP 是单用户操作系统",
      "C": "Windows 7 是多任务操作系统",
      "D": "UNIX 是多用户多任务操作系统"
    }
  },
  "KUKE-COMP-P19-2-002": {
    "stem": "操作系统是现代计算机必不可少的系统软件之一。下列关于操作系统的叙述，错误的是（ ）。",
    "options": {
      "A": "Windows 是命令行界面操作系统",
      "B": "UNIX 操作系统是一种多用户分时操作系统",
      "C": "目前 Windows 操作系统有多个不同版本",
      "D": "Windows Server 操作系统属于网络操作系统"
    }
  },
  "KUKE-COMP-P19-2-003": {
    "stem": "下列关于操作系统的主要特性的说法，错误的是（ ）。",
    "options": {
      "A": "并发性是指两个或两个以上的程序在同一时间间隔内同时执行",
      "B": "共享性是指计算机系统中的资源可被多个并发执行的进程所使用",
      "C": "异步性，也称不确定性",
      "D": "采用了并发技术的操作系统称为单任务操作系统"
    }
  },
  "KUKE-COMP-P20-1-001": {
    "stem": "文件保存在硬盘上的最小单位是（ ）。",
    "options": {
      "A": "簇",
      "B": "扇区",
      "C": "磁道",
      "D": "字节"
    }
  },
  "KUKE-COMP-P25-1-058": {
    "stem": "以下关于 Windows 7 资源管理器窗口中菜单的叙述，错误的是（ ）。",
    "options": {
      "A": "按 Esc 键可以取消已打开的菜单",
      "B": "右击菜单栏中的某一菜单，即可弹出下拉菜单",
      "C": "单击带省略号的菜单项可以打开一个对话框",
      "D": "右击某一位置或选中的对象，一般均可得到快捷菜单"
    }
  },
  "KUKE-COMP-P27-1-086": {
    "stem": "在 Windows 7 资源管理器中，下列关于新建文件夹的正确做法是：在右窗格的空白区域（ ）。",
    "options": {
      "A": "单击鼠标左键，选择“新建”→“文件夹”命令",
      "B": "单击鼠标右键，选择“新建”→“文件夹”命令",
      "C": "双击鼠标左键，选择“新建”→“文件夹”命令",
      "D": "三击鼠标左键，选择“新建”→“文件夹”命令"
    }
  },
  "KUKE-COMP-P29-1-102": {
    "stem": "运行 Windows 自带的磁盘碎片整理程序的正确路径是（ ）。",
    "options": {
      "A": "单击“开始”按钮，选择“所有程序”，在程序菜单中选择“附件”→“系统工具”→“磁盘碎片整理程序”选项",
      "B": "双击“计算机”，打开“控制面板”，选择“磁盘碎片整理程序”选项",
      "C": "双击“计算机”，打开“控制面板”，选择“辅助”→“磁盘碎片整理程序”选项",
      "D": "打开“资源管理器”，选择“磁盘碎片整理程序”选项"
    }
  },
  "KUKE-COMP-P29-1-103": {
    "stem": "Windows 的“磁盘碎片整理程序”可以（ ）。",
    "options": {
      "A": "清空回收站",
      "B": "使桌面变整齐",
      "C": "删除指定的文件",
      "D": "使不连续的磁盘空间变为连续"
    }
  },
  "KUKE-COMP-P29-1-104": {
    "stem": "下列选项中，（ ）不是导致磁盘碎片产生的主要原因。",
    "options": {
      "A": "硬盘运行速度过慢",
      "B": "文件分散保存",
      "C": "虚拟内存管理程序对硬盘进行频繁读写",
      "D": "临时文件的大量产生"
    }
  },
  "KUKE-COMP-P31-2-003": {
    "stem": "下列关于 Windows 7 剪贴板的叙述，错误的是（ ）。",
    "options": {
      "A": "剪贴板中的信息可以被多次使用",
      "B": "剪贴板是 Windows 在内存中开辟的一块临时存储区",
      "C": "剪贴板中的信息超过一定数量时，会自动清空，以便节省内存空间",
      "D": "剪贴板的主要功能是在 Windows 文件之间传递信息"
    }
  },
  "KUKE-COMP-P32-1-010": {
    "stem": "使用鼠标切换活动窗口的操作是（ ）。",
    "options": {
      "A": "只能单击任务栏中应用程序的按钮",
      "B": "只能单击应用程序窗口的标题栏",
      "C": "单击应用程序窗口的任何位置",
      "D": "只能单击应用程序窗口控制按钮"
    }
  },
  "KUKE-COMP-P33-1-015": {
    "stem": "在 Windows 中，下列关于“开始”菜单的说法不正确的是（ ）。",
    "options": {
      "A": "“开始”菜单中的内容可以在“任务栏和「开始」菜单属性”对话框中设置",
      "B": "“开始”菜单中的内容是固定的，用户不能进行调整",
      "C": "“开始”菜单中的内容可以删除",
      "D": "可以按 Win 键打开“开始”菜单"
    }
  },
  "KUKE-COMP-P33-1-016": {
    "stem": "删除 Windows 桌面上某个应用程序的图标，意味着（ ）。",
    "options": {
      "A": "该应用程序连同其图标一起被删除",
      "B": "只删除了该应用程序，对应的图标被隐藏",
      "C": "只删除了图标，对应的应用程序被保留",
      "D": "该应用程序连同其图标一起被隐藏"
    }
  },
  "KUKE-COMP-P33-1-018": {
    "stem": "有关 Windows 菜单，下列叙述错误的是（ ）。",
    "options": {
      "A": "选项后面有“▶”，表示在它下面有下级菜单",
      "B": "选项后面有“…” ，表示该选项当前不可用",
      "C": "选项前面有“√”，表示该选项为复选，且已被选中",
      "D": "选项前面有“●”，表示该选项为单选，且已被选中"
    }
  },
  "KUKE-COMP-P33-1-020": {
    "stem": "下列关于 Windows “回收站”的叙述，正确的是（ ）。",
    "options": {
      "A": "“回收站”的内容不占用硬盘空间",
      "B": "在“回收站”尚未清空之前，可以从回收站中恢复从硬盘上删除的文件或文件夹",
      "C": "软盘上被删除的文件或文件夹可以用“回收站”将其恢复",
      "D": "执行“清空回收站”命令，可将“回收站”中的全部内容恢复到系统中"
    }
  },
  "KUKE-COMP-P34-1-024": {
    "stem": "下列（ ）方式不能打开资源管理器。",
    "options": {
      "A": "右击“开始”菜单按钮，在出现的快捷菜单中选择“打开 Windows 资源管理器”",
      "B": "按组合键 Win+E",
      "C": "单击“开始”→“所有程序”→“附件”中的“Windows 资源管理器”",
      "D": "右击桌面空白区域，在出现的快捷菜单中选择“资源管理器”"
    }
  },
  "KUKE-COMP-P34-1-025": {
    "stem": "Windows 中，关于文件和文件夹操作的说法，错误的是（ ）。",
    "options": {
      "A": "对文件和文件夹重命名不会改变文件或文件夹的内容",
      "B": "被放入回收站的文件或文件夹可以恢复至原来位置",
      "C": "移动文件或文件夹相当于对文件或文件夹进行“复制”“粘贴”操作",
      "D": "要创建一个新的文件夹，在资源管理器文件夹窗口空白处右击鼠标，选择弹出菜单中的“新建”－“文件夹”即可"
    }
  },
  "KUKE-COMP-P34-1-026": {
    "stem": "Windows 中，下列操作不能完成文件的移动的是（ ）。",
    "options": {
      "A": "在“资源管理器”右窗口选定要移动的文件，按住鼠标右键拖动到左窗口相同逻辑盘上的目标文件夹上，选择快捷菜单中的“移动到当前位置”命令",
      "B": "使用“剪切”和“粘贴”命令",
      "C": "在“资源管理器”右窗口选定要移动的文件，按住鼠标左键拖动到左窗口不同逻辑盘上的目标文件夹上",
      "D": "在“资源管理器”右窗口选定要移动的文件，按下 Shift 键不放，然后用鼠标将选定的文件从右窗口拖动到左窗口不同逻辑盘的目标文件夹上"
    }
  },
  "KUKE-COMP-P17-1-001": {
    "stem": "进程的三个基本状态是：就绪、____和阻塞。"
  },
  "KUKE-COMP-P17-1-002": {
    "stem": "Android 是一种基于 Linux 的自由及开放源代码的操作系统，主要用于____，如智能手机和平板电脑。"
  },
  "KUKE-COMP-P17-1-003": {
    "stem": "（案例）张老师一个人出去旅游，为出行方便，需要购买一款手机并安装相应的软件，请推荐国产的手机、导航系统和软件：\n（1）国产手机，可以是____手机；\n（2）国产的操作系统，可以是____系统；\n（3）卫星导航系统可选择____，导航软件可选择____地图；\n（4）可以下载____软件，在旅途中实现非现金支付。"
  },
  "KUKE-COMP-P30-2-001": {
    "stem": "Windows 中，菜单命令中的“√”代表____。"
  },
  "KUKE-COMP-P30-2-002": {
    "stem": "Windows 中，要切换窗口，可以使用____组合键。"
  },
  "KUKE-COMP-P30-2-003": {
    "stem": "Windows 中，要将文件彻底删除，可以使用____组合键。"
  },
  "KUKE-COMP-P30-2-004": {
    "stem": "Windows 中，复制操作的组合键是____。"
  },
  "KUKE-COMP-P30-2-005": {
    "stem": "在 Windows 中，移动窗口的正确操作是用鼠标拖动窗口的____。"
  },
  "KUKE-COMP-P30-2-006": {
    "stem": "在 Windows 中，“剪贴板”是____中的一块区域。"
  },
  "KUKE-COMP-P30-2-007": {
    "stem": "在 Windows 中，可直接按____组合键进行中英文输入法的切换。"
  },
  "KUKE-COMP-P30-2-008": {
    "stem": "Windows 启动完成后的整个屏幕称为____。"
  },
  "KUKE-COMP-P30-2-009": {
    "stem": "在 Windows 中，一旦选择了带省略号（…）的菜单项，就会弹出____。"
  },
  "KUKE-COMP-P30-2-010": {
    "stem": "在 Windows 中，____用来存放硬盘上被删除的文件或文件夹。"
  },
  "KUKE-COMP-P30-2-011": {
    "stem": "所有的 Windows 窗口都可以用组合键____关闭。"
  },
  "KUKE-COMP-P30-2-012": {
    "stem": "Windows 操作系统及其应用程序采用图形化界面，只要运行某个应用程序或打开某个文档，就会对应出现一个矩形区域，这个矩形区域称为____。"
  },
  "KUKE-COMP-P30-2-013": {
    "stem": "在 Windows 操作系统中，Ctrl+V 是____命令的快捷键。"
  },
  "KUKE-COMP-P30-2-014": {
    "stem": "在 Windows 中，要将整个桌面以图片的方式存入剪贴板，应按____键。"
  },
  "KUKE-COMP-P31-1-015": {
    "stem": "在 Windows 中，单击____上的按钮就可以快速地在已运行的程序之间切换。"
  },
  "KUKE-COMP-P31-1-016": {
    "stem": "在 Windows 中，用户可以同时打开多个窗口，但只有一个窗口处于活动状态，该窗口叫作____。"
  },
  "KUKE-COMP-P31-1-017": {
    "stem": "____是 Windows 操作系统为了传递信息而在内存中开辟的临时存储区域，通过它可以实现 Windows 环境下运行的应用程序之间或应用程序内的数据传递和共享。"
  },
  "KUKE-COMP-P31-1-018": {
    "stem": "快捷方式的扩展名是____。"
  },
  "KUKE-COMP-P31-1-019": {
    "stem": "____一般情况下是位于桌面底部的条状区域，它包含“开始”按钮及所有已打开程序的图标。"
  },
  "KUKE-COMP-P31-1-020": {
    "stem": "在 Windows 中，要选中所有文件或文件夹，可以使用____组合键。"
  },
  "KUKE-COMP-P31-1-021": {
    "stem": "在 Windows 中，管理文件和文件夹可以通过“计算机”或者____。"
  },
  "KUKE-COMP-P31-1-022": {
    "stem": "Windows 7 资源管理器中，间隔选择多个文件时，按住____键不放，单击每个要选择的文件。"
  },
  "KUKE-COMP-P31-1-023": {
    "stem": "在文件名描述中可替代任意多个字符的通配符是____。"
  },
  "KUKE-COMP-P31-1-024": {
    "stem": "在 Windows 操作系统中，文件的类型可以根据____来识别。"
  },
  "KUKE-COMP-P31-1-025": {
    "stem": "____是指存放在外存储器上的一组相关信息的集合。"
  },
  "KUKE-COMP-P31-1-026": {
    "stem": "文件名由主文件名和扩展名两部分组成，主文件名和扩展名之间用____分隔。"
  },
  "KUKE-COMP-P31-1-027": {
    "stem": "在 Windows 中，如果要卸载某个应用程序，可以打开____窗口，打开“程序和功能”选项，然后双击其中要卸载的“程序”图标。"
  },
  "KUKE-COMP-P31-1-028": {
    "stem": "Windows 7 中有三种不同类型的账户，即管理员账户、____和标准账户。"
  },
  "KUKE-COMP-P31-1-029": {
    "stem": "在 Windows 中，运行____程序，可以释放硬盘上系统运行时产生的临时文件、Internet 缓存文件等占用的空间。"
  },
  "KUKE-COMP-P31-1-030": {
    "stem": "在____对话框中的“进程”选项卡中，显示了所有当前正在运行的进程，包括应用程序、后台服务等，那些隐藏在系统底层深处的病毒程序和木马程序都可以在这里找到。"
  },
  "KUKE-COMP-P36-1-003": {
    "stem": "Windows 中，双击程序窗口“控制菜单”按钮的作用是____。"
  },
  "KUKE-COMP-P36-1-004": {
    "stem": "要更改桌面背景，需要在鼠标右击桌面弹出的快捷菜单里，点击____选项。"
  },
  "KUKE-COMP-P36-1-005": {
    "stem": "Windows 中，双击标题栏可以完成窗口的____的切换。"
  },
  "KUKE-COMP-P36-1-006": {
    "stem": "文件路径分为两种，其中____路径是从根目录开始，依次到该文件之前的路径名称。"
  },
  "KUKE-COMP-P36-1-007": {
    "stem": "右击文件夹，通过快捷菜单中的____命令可以对文件夹进行加密、解密操作。"
  },
  "KUKE-COMP-P36-1-008": {
    "stem": "在资源管理器中，可以通过____菜单的“删除”命令来删除选中文件。"
  },
  "KUKE-COMP-P36-1-009": {
    "stem": "在 Windows 7 的“资源管理器”或“计算机”窗口中，若想改变文件或文件夹的显示方式（即大图标、小图标、列表和详细信息等），应通过窗口中的____菜单选项。"
  },
  "KUKE-COMP-P36-1-010": {
    "stem": "在 Windows 7 中，若要将一个文件设置为“只读”，则可以选中该文件后右击，然后在弹出菜单中选择____菜单项。"
  },
  "KUKE-COMP-P36-1-011": {
    "stem": "默认情况下，Windows 7 已经设置了视频、图片、文档和____四个库。"
  },
  "KUKE-COMP-P36-1-012": {
    "stem": "在资源管理器中，用户可以根据需要使用____菜单的“重命名”命令来更改文件或文件夹的名称。"
  }
};
  for (const [id, fields] of Object.entries(page8)) patches[id] = { ...patches[id], ...fields };
})();

(() => {
  const patches = window.QuestionBankSourceFixes.patches;
  const checked = {
  "KUKE-COMP-P05-1-001": {
    "stem": "下列不属于冯·诺依曼体系结构的是（ ）。",
    "options": {
      "A": "程序和数据以二进制形式表示",
      "B": "计算机由运算器、控制器、存储器、输入设备和输出设备五个部分组成",
      "C": "程序和数据以同等地位存储到存储器中，按地址寻访",
      "D": "控制器以并行的方式处理数据"
    }
  },
  "KUKE-COMP-P05-1-003": {
    "stem": "内存储器是 CPU 能直接访问的存储器，下列不属于内存的是（ ）。"
  },
  "KUKE-COMP-P05-1-004": {
    "stem": "为了解决用户要求存储容量大、速度快、成本低的矛盾，目前计算机采用高速缓冲存储器、内存储器和外存储器的体系结构，该体系结构是（ ）。",
    "options": {
      "A": "多级存储器结构",
      "B": "固态硬盘阵列结构",
      "C": "机械硬盘阵列结构",
      "D": "多级流水线阵列结构"
    }
  },
  "KUKE-COMP-P05-1-005": {
    "stem": "CPU 可以____（直接/间接）访问内存储器。"
  },
  "KUKE-COMP-P05-2-001": {
    "stem": "某航空公司的机票预订系统属于（ ）。"
  },
  "KUKE-COMP-P05-2-002": {
    "stem": "下列设备中不能用作输出设备的是（ ）。",
    "options": {
      "A": "显示器",
      "B": "键盘",
      "C": "触摸屏",
      "D": "打印机"
    }
  },
  "KUKE-COMP-P05-2-003": {
    "stem": "计算机向用户传送计算、处理结果的设备是（ ）。"
  },
  "KUKE-COMP-P05-2-004": {
    "stem": "条形码阅读器、扫描仪是（ ）。"
  },
  "KUKE-COMP-P06-1-005": {
    "stem": "DRAM 存储器的中文含义是（ ）。",
    "options": {
      "A": "静态随机存储器",
      "B": "动态只读存储器",
      "C": "静态只读存储器",
      "D": "动态随机存储器"
    }
  },
  "KUKE-COMP-P06-1-006": {
    "stem": "计算机中正在运行的程序和数据都是保存在计算机的（ ）中。"
  },
  "KUKE-COMP-P06-1-007": {
    "stem": "构成 CPU 的主要部件是（ ）。"
  },
  "KUKE-COMP-P06-1-008": {
    "stem": "下列各组软件中，全部属于系统软件的一组是（ ）。",
    "options": {
      "A": "语言处理程序、操作系统、数据库管理系统",
      "B": "文字处理软件、UNIX、操作系统",
      "C": "财务处理软件、金融软件、网络操作系统",
      "D": "WPS Office、Linux、Windows"
    }
  },
  "KUKE-COMP-P06-1-009": {
    "stem": "编译程序的作用是（ ）。"
  },
  "KUKE-COMP-P06-1-010": {
    "stem": "计算机硬件系统通常是由（ ）几部分组成的。",
    "options": {
      "A": "运算器、控制器、存储器、输入设备和输出设备",
      "B": "主板、CPU、硬盘、软盘和显示器",
      "C": "运算器、放大器、存储器、输入设备和输出设备",
      "D": "CPU、软盘驱动器、显示器和键盘"
    }
  },
  "KUKE-COMP-P06-1-011": {
    "stem": "微型计算机的运算器、控制器及内存储器统称为（ ）。"
  },
  "KUKE-COMP-P06-1-012": {
    "stem": "下列选项中，都是计算机硬件的是（ ）。",
    "options": {
      "A": "CPU、ROM 和 DOS",
      "B": "存储器、DOS 和 BASIC",
      "C": "软盘、硬盘和 RAM",
      "D": "键盘、打印机和 Word"
    }
  },
  "KUKE-COMP-P06-1-013": {
    "stem": "组成计算机指令的两部分是（ ）。"
  },
  "KUKE-COMP-P06-1-014": {
    "stem": "计算机中的 Cache 是（ ）。"
  },
  "KUKE-COMP-P06-1-016": {
    "stem": "随机存取存储器 RAM 的特点是（ ）。"
  },
  "KUKE-COMP-P07-1-019": {
    "stem": "下列属于应用软件的是（ ）。"
  },
  "KUKE-COMP-P10-1-002": {
    "stem": "衡量计算机运算速度的一个常用单位是 MIPS，其含义是（ ）。"
  },
  "KUKE-COMP-P10-1-003": {
    "stem": "主板上的 CMOS 芯片的主要用途是（ ）。"
  },
  "KUKE-COMP-P10-1-004": {
    "stem": "关于 PC 机主板上的 CMOS 芯片，下面说法中正确的是（ ）。"
  },
  "KUKE-COMP-P10-1-005": {
    "stem": "打印机的种类有针式打印机、喷墨打印机及（ ）。"
  },
  "KUKE-COMP-P10-1-006": {
    "stem": "下列属于计算机内存储器的是（ ）。"
  },
  "KUKE-COMP-P10-1-007": {
    "stem": "存储容量大、可靠性高、价格低、在断电后可以永久地保存信息的是（ ）。"
  },
  "KUKE-COMP-P10-1-008": {
    "stem": "下列不属于系统总线按传递信息的不同进行分类的是（ ）。"
  },
  "KUKE-COMP-P10-1-009": {
    "stem": "计算机的硬盘属于（ ）。"
  },
  "KUKE-COMP-P10-1-010": {
    "stem": "下列选项中，不属于 CPU 性能指标的是（ ）。"
  },
  "KUKE-COMP-P10-1-011": {
    "stem": "下列选项中，不属于总线的技术指标的是（ ）。"
  },
  "KUKE-COMP-P10-2-007": {
    "stem": "目前，CPU 中的 Cache 一般分成三级，其中 L1 Cache 是多个核心共享的。"
  },
  "KUKE-COMP-P10-2-008": {
    "stem": "Intel 中，相较于 Core i3，Core i9 是低端处理器，且它的核心数和缓存较少。"
  },
  "KUKE-COMP-P11-1-001": {
    "stem": "微型计算机系统总线是由数据总线、____和控制总线三部分组成的。"
  },
  "KUKE-COMP-P11-1-002": {
    "stem": "____即时钟频率，是指计算机 CPU 在单位时间内发出的脉冲数，很大程度上决定了计算机的运算速度。"
  },
  "KUKE-COMP-P11-2-001": {
    "stem": "内存条插在主板的（ ）上。"
  },
  "KUKE-COMP-P11-2-002": {
    "stem": "下列不属于外存储器的是（ ）。",
    "options": {
      "A": "固态硬盘",
      "B": "U 盘",
      "C": "机械硬盘",
      "D": "RAM"
    }
  },
  "KUKE-COMP-P11-2-003": {
    "stem": "微型计算机中的外存储器，可以与（ ）直接进行数据传送。"
  },
  "KUKE-COMP-P11-2-006": {
    "stem": "字长为 64 位的计算机是指（ ）。",
    "options": {
      "A": "该计算机的内存容量为 64 MB",
      "B": "该计算机 CPU 一次能处理的二进制位数为 64 位",
      "C": "该计算机能够处理的最大数值不超过 2⁶⁴",
      "D": "该计算机每秒钟所能执行的指令条数为 64"
    }
  },
  "KUKE-COMP-P11-2-007": {
    "stem": "下列选项中，不属于主板上常见的接口的是（ ）。"
  },
  "KUKE-COMP-P11-2-008": {
    "stem": "某计算机系统总线的位宽为 32 位，工作频率为 200 MHz，则该总线的理论带宽是（ ）。",
    "options": {
      "A": "200 MB/s",
      "B": "400 MB/s",
      "C": "800 MB/s",
      "D": "1600 MB/s"
    }
  },
  "KUKE-COMP-P25-1-049": {
    "stem": "Windows 中快捷方式和文件本身的关系是（ ）。",
    "options": {
      "A": "快捷方式和原文件本身没有明显的关系",
      "B": "快捷方式是文件的备份",
      "C": "快捷方式是文件本身",
      "D": "快捷方式与文件本身之间是链接关系"
    }
  },
  "KUKE-COMP-P25-1-050": {
    "stem": "下列关于“快捷方式”的说法中，错误的是（ ）。",
    "options": {
      "A": "可以使用快捷方式作为打开程序的捷径",
      "B": "快捷方式的图标可以更改",
      "C": "可以在桌面上创建打印机的快捷方式",
      "D": "无法给文件夹创建快捷方式"
    }
  },
  "KUKE-COMP-P25-1-051": {
    "stem": "在 Windows 中，关于快捷方式，叙述错误的是（ ）。",
    "options": {
      "A": "快捷方式是指向一个程序或文档的指针",
      "B": "一个程序可以创建多个快捷方式",
      "C": "快捷方式可以删除、移动和复制",
      "D": "快捷方式包含了对象本身"
    }
  },
  "KUKE-COMP-P25-1-052": {
    "stem": "快捷方式是一个扩展名为（ ）的文件。",
    "options": {
      "A": "link",
      "B": "lnk",
      "C": "com",
      "D": "dll"
    }
  },
  "KUKE-COMP-P25-1-053": {
    "stem": "“回收站”是存放（ ）文件的容器。",
    "options": {
      "A": "活动",
      "B": "打开",
      "C": "已删除",
      "D": "关闭"
    }
  },
  "KUKE-COMP-P25-1-054": {
    "stem": "在 Windows 系统中删除 U 盘中的文件，下列说法正确的是（ ）。",
    "options": {
      "A": "可通过回收站还原",
      "B": "可通过撤销操作还原",
      "C": "可通过剪贴板还原",
      "D": "文件被彻底删除，无法还原"
    }
  },
  "KUKE-COMP-P25-1-055": {
    "stem": "在 Windows 7 中，“回收站”中的文件或文件夹仍然占用（ ）。",
    "options": {
      "A": "内存",
      "B": "硬盘",
      "C": "光盘",
      "D": "软盘"
    }
  },
  "KUKE-COMP-P25-1-056": {
    "stem": "从（ ）或网络驱动器中删除的项目将被永久删除，而且不能放入“回收站”。",
    "options": {
      "A": "D 盘",
      "B": "U 盘",
      "C": "桌面文件夹",
      "D": "C 盘"
    }
  },
  "KUKE-COMP-P25-1-057": {
    "stem": "在 Windows 中，可以用回收站“恢复”的文件是被删除的（ ）。",
    "options": {
      "A": "软盘文件",
      "B": "硬盘文件",
      "C": "光盘文件",
      "D": "可移动磁盘文件"
    }
  },
  "KUKE-COMP-P25-1-058": {
    "stem": "以下关于 Windows 7 资源管理器窗口中菜单的叙述，错误的是（ ）。",
    "options": {
      "A": "按 Esc 键可以取消已打开的菜单",
      "B": "右击菜单栏中的某一菜单，即可弹出下拉菜单",
      "C": "单击带省略号的菜单项可以打开一个对话框",
      "D": "右击某一位置或选中的对象，一般均可得到快捷菜单"
    }
  },
  "KUKE-COMP-P25-1-059": {
    "stem": "在下面的文件名中，正确的是（ ）。",
    "options": {
      "A": "File2|.txt",
      "B": "<TT>.Doc",
      "C": "*ABC.rtf",
      "D": "TEST.DOC"
    }
  },
  "KUKE-COMP-P25-1-060": {
    "stem": "关于 Windows 文件名叙述错误的是（ ）。",
    "options": {
      "A": "文件名允许使用汉字",
      "B": "文件名中允许使用多个圆点分隔符",
      "C": "文件名中允许使用空格",
      "D": "文件名中允许使用问号（?）"
    }
  },
  "KUKE-COMP-P25-1-061": {
    "stem": "在 Windows 中要查找某个文件的位置，可使用系统提供的（ ）功能。",
    "options": {
      "A": "浏览",
      "B": "搜索",
      "C": "运行",
      "D": "帮助"
    }
  },
  "KUKE-COMP-P25-1-062": {
    "stem": "在 Windows 中，不同磁盘之间的文件移动，应使用的操作为（ ）。",
    "options": {
      "A": "使用鼠标直接拖动",
      "B": "使用 Ctrl+鼠标拖动",
      "C": "使用 Shift+鼠标拖动",
      "D": "选定要移动的文件按 Ctrl+C 组合键，然后打开目标文件夹按 Ctrl+V 组合键"
    }
  },
  "KUKE-COMP-P26-1-063": {
    "stem": "将一个文件或文件夹拖动到位于与原盘不同盘的目标盘或目标文件夹中时，实现了文件或文件夹的（ ）。",
    "options": {
      "A": "移动操作",
      "B": "复制操作",
      "C": "剪切操作",
      "D": "删除操作"
    }
  },
  "KUKE-COMP-P26-1-064": {
    "stem": "在 Windows 中，双击磁盘驱动器图标的作用是（ ）。",
    "options": {
      "A": "查看磁盘所存的文件",
      "B": "备份文件",
      "C": "格式化磁盘",
      "D": "检查磁盘驱动器"
    }
  },
  "KUKE-COMP-P26-1-065": {
    "stem": "在 Windows 中，为保护文件内容不被修改，可将它的属性设置为（ ）。",
    "options": {
      "A": "存档",
      "B": "隐藏",
      "C": "压缩",
      "D": "只读"
    }
  },
  "KUKE-COMP-P26-1-066": {
    "stem": "在 Windows 中，欲选定当前文件夹中的全部文件和文件夹对象，可使用的组合键是（ ）。",
    "options": {
      "A": "Ctrl+V",
      "B": "Ctrl+A",
      "C": "Ctrl+X",
      "D": "Win+E"
    }
  },
  "KUKE-COMP-P26-1-067": {
    "stem": "在 Windows 文件夹窗口中共有 65 个文件，其中有 30 个被选定，此时，在某个文件上单击，被选定文件个数是（ ）。",
    "options": {
      "A": "0",
      "B": "30",
      "C": "65",
      "D": "1"
    }
  },
  "KUKE-COMP-P26-1-068": {
    "stem": "文件系统采用多级目录结构后，对于不同文件夹中的文件，其文件名（ ）。",
    "options": {
      "A": "必须相同",
      "B": "必须不同",
      "C": "可以相同，也可以不同",
      "D": "可包含 *"
    }
  },
  "KUKE-COMP-P26-1-069": {
    "stem": "在 Windows 中，文件夹内容的显示方式有平铺、图标、列表、详细信息和（ ）。",
    "options": {
      "A": "内容",
      "B": "目录视图",
      "C": "树形图",
      "D": "重叠"
    }
  },
  "KUKE-COMP-P26-1-070": {
    "stem": "在 Windows 资源管理器中，选择多个连续文件的方法是，首先单击第一个文件，然后按住（ ）。",
    "options": {
      "A": "Shift 键的同时单击最后一个文件",
      "B": "Alt 键的同时单击最后一个文件",
      "C": "Ctrl 键的同时单击最后一个文件",
      "D": "Caps Lock 键的同时单击最后一个文件"
    }
  },
  "KUKE-COMP-P26-1-071": {
    "stem": "在 Windows 7 中，文件夹名错误的是（ ）。",
    "options": {
      "A": "12%+3%",
      "B": "12$-3$",
      "C": "12*3!",
      "D": "1&2=0"
    }
  },
  "KUKE-COMP-P26-1-072": {
    "stem": "Windows 中，关于文件和文件夹的属性，不正确的描述是（ ）。",
    "options": {
      "A": "文件可以设置的属性有隐藏、只读和存档等",
      "B": "文件被设置成隐藏属性后，通过设置仍然可见",
      "C": "文件被设置成只读属性后将不能被删除",
      "D": "文件夹可以设置的属性包括隐藏、只读和共享等"
    }
  },
  "KUKE-COMP-P26-1-073": {
    "stem": "在 Windows 资源管理器左侧导航窗口中，若文件夹前有（ ）符号意味着这个文件夹含有下级文件夹，但还没有展开。",
    "options": {
      "A": "▷",
      "B": "▶",
      "C": "…",
      "D": "√"
    }
  },
  "KUKE-COMP-P26-1-074": {
    "stem": "在 Windows 中，利用通配符要查找第 3 个字母为 C、扩展名为 exe 的文件，正确的表示是（ ）。",
    "options": {
      "A": "*C*.exe",
      "B": "??C*.exe",
      "C": "**C?.exe",
      "D": "?C?.exe"
    }
  },
  "KUKE-COMP-P26-1-075": {
    "stem": "一个文件的扩展名通常表示（ ）。",
    "options": {
      "A": "文件大小",
      "B": "常见文件的日期",
      "C": "文件类型",
      "D": "文件版本"
    }
  },
  "KUKE-COMP-P26-1-076": {
    "stem": "在 Windows 的资源管理器窗口中，如果想同时选定多个分散的文件或文件夹，正确的操作是（ ）。",
    "options": {
      "A": "按住 Ctrl 键，用鼠标右键逐个选取",
      "B": "按住 Ctrl 键，用鼠标左键逐个选取",
      "C": "按住 Shift 键，用鼠标右键逐个选取",
      "D": "按住 Shift 键，用鼠标左键逐个选取"
    }
  },
  "KUKE-COMP-P27-1-077": {
    "stem": "Windows 中，下列关于文件和文件夹的说法中，错误的是（ ）。",
    "options": {
      "A": "在一个文件夹下，可包含一个与之同名的文件夹",
      "B": "在一个文件夹下，不能存在两个同名的文件夹",
      "C": "文件夹下不能包含文件夹，只能包含文件",
      "D": "文件夹下可包含文件和文件夹"
    }
  },
  "KUKE-COMP-P27-1-078": {
    "stem": "右键拖动文件夹到桌面不能执行（ ）命令。",
    "options": {
      "A": "移动",
      "B": "复制",
      "C": "创建快捷方式",
      "D": "删除"
    }
  },
  "KUKE-COMP-P27-1-079": {
    "stem": "在 Windows 资源管理器窗口中，左窗格中显示的内容是（ ）。",
    "options": {
      "A": "所有未打开的文件夹",
      "B": "系统的树形文件夹结构",
      "C": "打开的文件夹下的子文件夹及文件",
      "D": "所有已打开的文件夹"
    }
  },
  "KUKE-COMP-P27-1-080": {
    "stem": "在 Windows 系统中，为了查看文件的大小、类型等情况，应该在“查看”菜单中选择（ ）。",
    "options": {
      "A": "大图标",
      "B": "小图标",
      "C": "列表",
      "D": "详细信息"
    }
  },
  "KUKE-COMP-P27-1-081": {
    "stem": "在 Windows 操作系统中，如要搜索文件名中包含“bf”的所有纯文本文件，在搜索框中输入正确的是（ ）。",
    "options": {
      "A": "*bf*.txt",
      "B": "*bf.doc",
      "C": "*bf*.*",
      "D": "?bf.doc"
    }
  },
  "KUKE-COMP-P27-1-082": {
    "stem": "在 Windows 资源管理器中选定某文件后，若要将其复制到同一驱动器的文件夹中，正确的操作是（ ）。",
    "options": {
      "A": "按住 Alt 键拖动鼠标",
      "B": "按住 Shift 键拖动鼠标",
      "C": "直接拖动鼠标",
      "D": "按住 Ctrl 键拖动鼠标"
    }
  },
  "KUKE-COMP-P27-1-083": {
    "stem": "在 Windows 文件夹中不可以存放的是（ ）。",
    "options": {
      "A": "字符",
      "B": "单个文件",
      "C": "文件夹",
      "D": "多个文件"
    }
  },
  "KUKE-COMP-P27-1-084": {
    "stem": "在 Windows 的资源管理器中不能对文件进行（ ）操作。",
    "options": {
      "A": "编辑内容",
      "B": "重命名",
      "C": "移动",
      "D": "删除"
    }
  },
  "KUKE-COMP-P27-1-085": {
    "stem": "Windows 7 有两个系统资源管理工具，是“计算机”和（ ）。",
    "options": {
      "A": "“回收站”",
      "B": "“剪贴板”",
      "C": "“资源管理器”",
      "D": "“我的文档”"
    }
  },
  "KUKE-COMP-P27-1-086": {
    "stem": "在 Windows 7 资源管理器中，下列关于新建文件夹的正确做法是：在右窗格的空白区域（ ）。",
    "options": {
      "A": "单击鼠标左键，选择“新建”→“文件夹”命令",
      "B": "单击鼠标右键，选择“新建”→“文件夹”命令",
      "C": "双击鼠标左键，选择“新建”→“文件夹”命令",
      "D": "三击鼠标左键，选择“新建”→“文件夹”命令"
    }
  },
  "KUKE-COMP-P27-1-087": {
    "stem": "在 Windows 中，对文件的确切定义应该是（ ）。",
    "options": {
      "A": "记录在磁盘上的一组相关信息的集合",
      "B": "记录在磁盘上的一组相关程序的集合",
      "C": "记录在磁盘上的一组相关数据的集合",
      "D": "记录在磁盘上的一组相关命令的集合"
    }
  },
  "KUKE-COMP-P27-1-088": {
    "stem": "关于 Windows 中文件名的描述正确的是（ ）。",
    "options": {
      "A": "文件名只能为 8 个字符",
      "B": "最多有 255 个字符",
      "C": "文件名中不能有空格出现",
      "D": "最多有 256 个字符"
    }
  },
  "KUKE-COMP-P27-1-089": {
    "stem": "在 Windows 中，当一个文件更名（主文件名）后，则文件的内容（ ）。",
    "options": {
      "A": "完全消失",
      "B": "完全不变",
      "C": "部分改变",
      "D": "全部改变"
    }
  },
  "KUKE-COMP-P28-1-090": {
    "stem": "在 Windows 中，（ ）两个文件不能放在同一个文件夹中。",
    "options": {
      "A": "ABC.com 与 abc.com",
      "B": "abc.com 与 abc.exe",
      "C": "abc.com 与 abc",
      "D": "abc.com 与 aaa.com"
    }
  },
  "KUKE-COMP-P28-1-091": {
    "stem": "下列不属于控制面板查看方式的是（ ）。",
    "options": {
      "A": "小图标",
      "B": "中等图标",
      "C": "大图标",
      "D": "类别"
    }
  },
  "KUKE-COMP-P28-1-092": {
    "stem": "Windows 中，通过（ ）可对 Windows 桌面的颜色、图案、分辨率等显示属性进行设置。",
    "options": {
      "A": "“开始”菜单",
      "B": "资源管理器",
      "C": "控制面板",
      "D": "任务栏"
    }
  },
  "KUKE-COMP-P28-1-093": {
    "stem": "在 Windows 操作系统中，要卸载某应用软件，操作正确的是（ ）。",
    "options": {
      "A": "删除该应用软件“.exe”类型的文件",
      "B": "删除该应用软件的快捷方式",
      "C": "将桌面上的快捷方式图标拖动到回收站中",
      "D": "利用控制面板中的“程序”卸载"
    }
  },
  "KUKE-COMP-P28-1-094": {
    "stem": "在 Windows 7 系统默认用户中，（ ）是管理员账户（同“帐户”），具有对计算机的完全控制权。",
    "options": {
      "A": "Root",
      "B": "User",
      "C": "Administrator",
      "D": "Guest"
    }
  },
  "KUKE-COMP-P28-1-095": {
    "stem": "利用“控制面板”的“程序”，可以（ ）。",
    "options": {
      "A": "打开 Windows 功能",
      "B": "隐藏程序",
      "C": "删除 Word 2010 文档模板",
      "D": "删除程序的快捷方式"
    }
  },
  "KUKE-COMP-P28-1-096": {
    "stem": "在 Windows 中，以下关于用户账户的描述，不正确的是（ ）。",
    "options": {
      "A": "要使用运行 Windows 操作系统的计算机，用户必须有自己的账户",
      "B": "可以用任何成员的身份登录到计算机，创建新的用户账户",
      "C": "使用控制面板中的“用户账户”可以创建新的用户",
      "D": "任何账户都只能进行自己权限范围内的操作"
    }
  },
  "KUKE-COMP-P28-1-097": {
    "stem": "如果计算机安装了多台打印机，在具体执行打印任务时（ ）。",
    "options": {
      "A": "可以选择打印机",
      "B": "只能使用默认打印机",
      "C": "可以设置多个默认打印机",
      "D": "可以不用打印机驱动程序"
    }
  },
  "KUKE-COMP-P28-1-098": {
    "stem": "下列关于 Windows 7 用户账户的说法错误的是（ ）。",
    "options": {
      "A": "用户账户有管理员账户、标准账户和来宾账户，不同账户类型有不同的操作权限",
      "B": "计算机管理员账户可更改所有计算机设置",
      "C": "标准账户只允许用户使用计算机的部分功能",
      "D": "不同的用户账户登录计算机，“我的文档”中的文件夹内容是一样的"
    }
  },
  "KUKE-COMP-P28-1-099": {
    "stem": "在 Windows 系统中启动任务管理器，可以使用（ ）组合键。",
    "options": {
      "A": "Ctrl+Shift+Alt",
      "B": "Ctrl+Shift+Delete",
      "C": "Ctrl+Shift+Esc",
      "D": "Ctrl+Delete"
    }
  },
  "KUKE-COMP-P28-1-100": {
    "stem": "在 Windows 中，下列关于“Windows 任务管理器”的叙述错误的是（ ）。",
    "options": {
      "A": "在任务管理器中可以查看 CPU 的利用率",
      "B": "在任务管理器中可以查看内存的使用情况",
      "C": "在任务管理器中可以结束某个应用程序的运行",
      "D": "在任务管理器中可以卸载程序"
    }
  },
  "KUKE-COMP-P28-1-101": {
    "stem": "下列关于“Windows 任务管理器”的叙述，不正确的是（ ）。",
    "options": {
      "A": "计算机死机后，通过任务管理器关闭程序，有可能恢复计算机的正常运行",
      "B": "按 Ctrl+Shift+Esc 组合键可以打开“Windows 任务管理器”窗口",
      "C": "在“Windows 任务管理器”窗口中不能查看 CPU 的使用情况",
      "D": "右键单击任务栏空白处，通过弹出的快捷菜单可以启动“任务管理器”"
    }
  },
  "KUKE-COMP-P19-1-001": {
    "stem": "操作系统的主要功能包括处理器管理、存储管理、作业管理、____和设备管理。"
  },
  "KUKE-COMP-P19-1-002": {
    "stem": "存储管理的主要功能包括：____、存储共享、存储保护和存储扩充。"
  },
  "KUKE-COMP-P19-1-003": {
    "stem": "进程具有三种基本状态：就绪、执行和____。"
  },
  "KUKE-COMP-P19-2-004": {
    "stem": "下列关于操作系统的叙述，错误的是（ ）。",
    "options": {
      "A": "能为用户提供友善的人机界面",
      "B": "能为用户提供一个容量比实际内存大得多的虚拟内存",
      "C": "其设备管理功能主要负责计算机系统中所有外围设备的管理",
      "D": "其存储管理功能主要负责存储器空间的分配与回收、文件的创建与删除"
    }
  },
  "KUKE-COMP-P19-2-005": {
    "stem": "下面关于操作系统的叙述中，错误的是（ ）。",
    "options": {
      "A": "操作系统是最基本的系统软件",
      "B": "操作系统直接作用于硬件，并为其他应用软件提供支持",
      "C": "操作系统可分为单用户、多用户等类型",
      "D": "操作系统可直接翻译高级语言源程序并执行"
    }
  },
  "KUKE-COMP-P35-1-030": {
    "stem": "在 Windows 资源管理器窗口中，若已选定了文件或文件夹，可以打开属性对话框设置其属性的操作是（ ）。",
    "options": {
      "A": "用鼠标右键单击“文件”菜单中的“属性”命令",
      "B": "用鼠标右键单击该文件或文件夹，然后从弹出的快捷菜单中选“属性”命令",
      "C": "用鼠标右键单击“任务栏”中的空白处，然后从弹出的快捷菜单中选“属性”命令",
      "D": "用鼠标右键单击“查看”菜单中“工具栏”下的“属性”图标"
    }
  },
  "KUKE-COMP-P35-1-031": {
    "stem": "“控制面板”无法（ ）。",
    "options": {
      "A": "改变屏幕颜色",
      "B": "设置防火墙",
      "C": "改变 CMOS 的设置",
      "D": "调整鼠标速度"
    }
  },
  "KUKE-COMP-P35-1-032": {
    "stem": "下列关于打印机设置的说法不正确的是（ ）。",
    "options": {
      "A": "要使打印机正常工作，必须安装打印机驱动程序",
      "B": "安装打印机驱动程序时，打印机必须连接在计算机上",
      "C": "在一台计算机上可以安装多台打印机驱动程序",
      "D": "如果安装多台打印机，可以将其中一台设为默认打印机"
    }
  },
  "KUKE-COMP-P35-2-001": {
    "stem": "在第一次和第二次单击鼠标期间，不能移动鼠标，否则双击无效，只能执行单击命令。"
  },
  "KUKE-COMP-P35-2-002": {
    "stem": "“开始”菜单不能自定义。"
  },
  "KUKE-COMP-P35-2-003": {
    "stem": "在 Windows 7 中，为了终止一个应用程序的运行，可以先单击该应用程序窗口中的控制菜单按钮，然后在控制菜单中单击“关闭”按钮。"
  },
  "KUKE-COMP-P35-2-004": {
    "stem": "利用资源管理器为 D 盘的某个文件夹在桌面（C 盘）上创建快捷方式，可以用鼠标左键直接拖动该文件夹到桌面创建。"
  },
  "KUKE-COMP-P35-2-005": {
    "stem": "当用户为应用程序创建快捷方式时，就是将应用程序再增加一个备份。"
  },
  "KUKE-COMP-P35-2-006": {
    "stem": "对话框可以分为模式对话框和非模式对话框两种类型。"
  },
  "KUKE-COMP-P35-2-007": {
    "stem": "Windows 与 CPU 和应用程序的位数关系是：CPU 位数 < Windows 位数 < 应用程序位数。"
  },
  "KUKE-COMP-P35-2-008": {
    "stem": "在 Windows 的资源管理器中，使用“工具”菜单中的“文件夹选项”命令，可以使磁盘文件都显示出扩展名。"
  },
  "KUKE-COMP-P35-2-009": {
    "stem": "Windows 可以设置磁盘及文件夹共享。"
  },
  "KUKE-COMP-P35-2-010": {
    "stem": "“资源管理器”是 Windows 7 最常用的文件和文件夹管理工具，它可以将文本文件的部分内容复制到另一文件中。"
  },
  "KUKE-COMP-P35-2-011": {
    "stem": "Windows 默认的是不显示已知文件类型的扩展名，以避免用户随意修改扩展名。"
  },
  "KUKE-COMP-P35-2-012": {
    "stem": "在 Windows 7 的资源管理器中不能查看磁盘的剩余空间。"
  },
  "KUKE-COMP-P35-2-013": {
    "stem": "一个盘有且只能有一个根目录，且根目录不能被删除。"
  },
  "KUKE-COMP-P35-3-001": {
    "stem": "在资源管理器中，当一个文件或一个文件夹被删除后，如果用户还没有进行其他操作，则可以用____组合键将刚刚删除的文件恢复。"
  },
  "KUKE-COMP-P35-3-002": {
    "stem": "可以选择按名称、大小、项目类型和____四种排列方式来排列桌面上的图标。"
  },
  "KUKE-COMP-P21-2-001": {
    "stem": "启动 Windows 后，出现的整个屏幕区域称为（ ）。",
    "options": {
      "A": "桌面",
      "B": "窗口",
      "C": "资源管理器",
      "D": "工作区"
    }
  },
  "KUKE-COMP-P21-2-002": {
    "stem": "在标准键盘上，（ ）是大写字母锁定键。",
    "options": {
      "A": "Shift",
      "B": "Alt",
      "C": "Ctrl",
      "D": "Caps Lock"
    }
  },
  "KUKE-COMP-P21-2-003": {
    "stem": "一般情况下，Windows 对话框允许用户（ ）。",
    "options": {
      "A": "最大化",
      "B": "最小化",
      "C": "移动",
      "D": "改变大小"
    }
  },
  "KUKE-COMP-P21-2-004": {
    "stem": "关闭当前窗口可以使用的组合键是（ ）。",
    "options": {
      "A": "Ctrl+F1",
      "B": "Shift+Esc",
      "C": "Alt+F4",
      "D": "Tab+Ctrl"
    }
  },
  "KUKE-COMP-P21-2-005": {
    "stem": "在 Windows 环境下，在各种输入法之间进行切换的组合键是（ ）。",
    "options": {
      "A": "Ctrl+F1",
      "B": "Ctrl+Alt",
      "C": "Ctrl+Shift",
      "D": "Shift+Alt"
    }
  },
  "KUKE-COMP-P21-2-006": {
    "stem": "在 Windows 7“开始”菜单的“关机”选项按钮组中有多个选项，其中不包括（ ）。",
    "options": {
      "A": "切换用户",
      "B": "省电",
      "C": "注销",
      "D": "锁定"
    }
  },
  "KUKE-COMP-P21-2-007": {
    "stem": "当前窗口处于最大化状态，双击该窗口标题栏，则相当于单击（ ）。",
    "options": {
      "A": "“最小化”按钮",
      "B": "“关闭”按钮",
      "C": "“向下还原”按钮",
      "D": "“系统控制”按钮"
    }
  },
  "KUKE-COMP-P21-2-008": {
    "stem": "在 Windows 中，要将当前窗口画面复制到剪贴板中，应该使用（ ）。",
    "options": {
      "A": "PrintScreen 键",
      "B": "Alt+PrintScreen 组合键",
      "C": "Ctrl+PrintScreen 组合键",
      "D": "Tab+PrintScreen 组合键"
    }
  },
  "KUKE-COMP-P21-1-005": {
    "stem": "（案例分析）小伟同学即将毕业，应聘到一家创意设计公司做视频处理工作。为了在家里就能工作，需配置一台高性能电脑，教计算机课程的张老师给出了如下建议：所购电脑的内核最好是____（1）核，内存为____（2），操作系统和应用程序最好安装在____（3）盘里，视频处理软件建议采用____（4），为了连接高清显示设备最好配置____（5）接口。\n（1）A. 单　B. 2　C. 4　D. 8\n（2）A. 8 GB　B. 16 GB　C. 8 GHz　D. 16 GHz\n（3）A. HDD　B. CD　C. DVD　D. SSD\n（4）A. GoldWave　B. Photoshop　C. Premiere　D. Authorware\n（5）A. VGA　B. DVI　C. HDMI　D. FW1394"
  },
  "KUKE-COMP-P22-1-009": {
    "stem": "当鼠标指针位于窗口边界且形状为水平双向箭头时，可以实现的操作是（ ）。",
    "options": {
      "A": "改变窗口的横向尺寸",
      "B": "移动窗口",
      "C": "改变窗口的纵向尺寸",
      "D": "在窗口中插入文本"
    }
  },
  "KUKE-COMP-P22-1-010": {
    "stem": "Windows 窗口提供了联机帮助的功能，按下（ ）键，可以查看与该窗口操作有关的帮助信息。",
    "options": {
      "A": "F1",
      "B": "F2",
      "C": "F3",
      "D": "F4"
    }
  },
  "KUKE-COMP-P22-1-011": {
    "stem": "误操作后想还原，可以按（ ）组合键撤销（同“撤消”）误操作。",
    "options": {
      "A": "Ctrl+X",
      "B": "Ctrl+V",
      "C": "Ctrl+Z",
      "D": "Ctrl+C"
    }
  },
  "KUKE-COMP-P22-1-012": {
    "stem": "在 Windows 中打开一个窗口后，通常其顶部是窗口的（ ）。",
    "options": {
      "A": "标题栏",
      "B": "任务栏",
      "C": "状态栏",
      "D": "工具栏"
    }
  },
  "KUKE-COMP-P22-1-013": {
    "stem": "鼠标的操作主要有单击、双击、（ ）、右击等。",
    "options": {
      "A": "拖动",
      "B": "复制",
      "C": "剪切",
      "D": "快速访问"
    }
  },
  "KUKE-COMP-P22-1-014": {
    "stem": "在 Windows 中，操作具有（ ）的特点。",
    "options": {
      "A": "先选择操作命令，再选择操作对象",
      "B": "先选择操作对象，再选择操作命令",
      "C": "需同时选择操作命令和操作对象",
      "D": "允许用户任意选择"
    }
  },
  "KUKE-COMP-P22-1-015": {
    "stem": "Windows“任务栏”上呈高亮显示的按钮所对应的程序是（ ）。",
    "options": {
      "A": "系统正在运行的所有程序",
      "B": "系统中保存的所有程序",
      "C": "系统后台运行的程序",
      "D": "系统前台运行的程序"
    }
  },
  "KUKE-COMP-P22-1-016": {
    "stem": "应用程序之间信息的交换与共享可以通过（ ）来完成。",
    "options": {
      "A": "资源管理器",
      "B": "剪贴板",
      "C": "控制面板",
      "D": "“开始”菜单"
    }
  },
  "KUKE-COMP-P22-1-017": {
    "stem": "控制键 Esc 的功能为（ ）。",
    "options": {
      "A": "终止当前操作",
      "B": "退出系统",
      "C": "打印机输出",
      "D": "结束命令行"
    }
  },
  "KUKE-COMP-P22-1-018": {
    "stem": "将整个屏幕内容复制到剪贴板上，应按（ ）功能键。",
    "options": {
      "A": "PrintScreen",
      "B": "Alt+PrintScreen",
      "C": "Ctrl+PrintScreen",
      "D": "Ctrl+C"
    }
  },
  "KUKE-COMP-P22-1-019": {
    "stem": "在 Windows 中，桌面“任务栏”的程序按钮区中显示的是（ ）。",
    "options": {
      "A": "用户打开的正在运行的所有程序",
      "B": "系统中保存的所有程序",
      "C": "系统前台运行的程序",
      "D": "系统后台运行的所有程序"
    }
  },
  "KUKE-COMP-P22-1-020": {
    "stem": "在 Windows 7 的“资源管理器”中，打开“文件”菜单后，鼠标指针放在某菜单项会出现与之对应的级联菜单的标识是（ ）。",
    "options": {
      "A": "√",
      "B": "×",
      "C": "▶",
      "D": "●"
    }
  },
  "KUKE-COMP-P22-1-021": {
    "stem": "安装 Windows 7 操作系统时，系统磁盘分区必须为（ ）格式才能安装。",
    "options": {
      "A": "FAT",
      "B": "FAT16",
      "C": "FAT32",
      "D": "NTFS"
    }
  },
  "KUKE-COMP-P22-1-022": {
    "stem": "在 Windows 中，要移动已打开的窗口，可用鼠标指针指向该窗口的（ ），然后按下鼠标左键，将窗口拖动到新位置后释放鼠标左键。",
    "options": {
      "A": "标题栏",
      "B": "菜单栏",
      "C": "工具栏",
      "D": "滚动条"
    }
  },
  "KUKE-COMP-P22-1-023": {
    "stem": "在 Windows 中，可采用组合键（ ）以 3D 效果切换窗口。",
    "options": {
      "A": "Win+Tab",
      "B": "Alt+Tab",
      "C": "Alt+Esc",
      "D": "Alt+Shift"
    }
  },
  "KUKE-COMP-P23-1-024": {
    "stem": "Ctrl+X 组合键的作用是（ ）。",
    "options": {
      "A": "撤销",
      "B": "粘贴",
      "C": "复制",
      "D": "剪切"
    }
  },
  "KUKE-COMP-P23-1-025": {
    "stem": "在 Windows 操作系统中，显示桌面的组合键是（ ）。",
    "options": {
      "A": "Win+D",
      "B": "Win+P",
      "C": "Win+Tab",
      "D": "Alt+Tab"
    }
  },
  "KUKE-COMP-P23-1-026": {
    "stem": "Windows 中，在退出时，选择（ ）命令可以在不关闭程序的情况下迅速地使用另一个用户登录到系统。",
    "options": {
      "A": "注销",
      "B": "重新启动",
      "C": "切换用户",
      "D": "待机"
    }
  },
  "KUKE-COMP-P23-1-027": {
    "stem": "在 Windows 的默认设置下，弹出相关对象快捷菜单的操作是（ ）。",
    "options": {
      "A": "单击鼠标右键",
      "B": "单击鼠标左键",
      "C": "按下 F1 键",
      "D": "按下 Esc 键"
    }
  },
  "KUKE-COMP-P23-1-028": {
    "stem": "Windows 中，打开 Windows 系统的“开始”菜单，可使用组合键（ ）。",
    "options": {
      "A": "Alt+Tab",
      "B": "Ctrl+Tab",
      "C": "Ctrl+Esc",
      "D": "Ctrl+Shift"
    }
  },
  "KUKE-COMP-P23-1-029": {
    "stem": "在 Windows 中，利用鼠标拖动不能完成的操作是（ ）。",
    "options": {
      "A": "当窗口最大化时，将窗口缩小成图标",
      "B": "当窗口不是最大化时，移动窗口的位置",
      "C": "当窗口有滚动条时，实现窗口的滚动",
      "D": "将一个文件移动或复制到另一个文件夹内"
    }
  },
  "KUKE-COMP-P23-1-030": {
    "stem": "图 4 中，关于选择框的描述，正确的是（ ）。",
    "options": {
      "A": "为单选框，同时只能选中其中一个",
      "B": "为复选框，但同时只能选中其中一个",
      "C": "为复选框，可同时选中其中一个或任意多个",
      "D": "为混合选框，可同时选中多个，但不能只选中一个"
    }
  },
  "KUKE-COMP-P23-1-031": {
    "stem": "在桌面上按 F5 功能键的作用是（ ）。",
    "options": {
      "A": "为选中文件重命名",
      "B": "打开帮助窗口",
      "C": "打开搜索窗口",
      "D": "刷新当前屏幕"
    }
  },
  "KUKE-COMP-P23-1-032": {
    "stem": "可以按（ ）组合键打开“运行”对话框。",
    "options": {
      "A": "Ctrl+F",
      "B": "Win+R",
      "C": "Ctrl+P",
      "D": "Win+P"
    }
  },
  "KUKE-COMP-P23-1-033": {
    "stem": "Windows 中，当一个在前台运行的应用程序窗口被最小化后，该应用程序将（ ）。",
    "options": {
      "A": "终止运行",
      "B": "暂停运行",
      "C": "继续在前台运行",
      "D": "转入后台运行"
    }
  },
  "KUKE-COMP-P23-1-034": {
    "stem": "Windows 中，下列有关滚动条的说法正确的是（ ）。",
    "options": {
      "A": "用户可以通过控制面板设置，禁止滚动条出现",
      "B": "滚动条是否出现，同窗口中的显示内容无关",
      "C": "滚动条在任何时候都会出现",
      "D": "分为垂直滚动条和水平滚动条，只在需要的时候出现"
    }
  },
  "KUKE-COMP-P24-1-035": {
    "stem": "在 Windows 中，下列关于活动窗口的说法中，正确的是（ ）。",
    "options": {
      "A": "单击任务栏上的非活动窗口图标，该窗口即成为活动窗口",
      "B": "重叠的窗口都可以同时成为活动窗口",
      "C": "活动窗口是位于层叠窗口最上层的窗口",
      "D": "活动窗口就是最大化的窗口"
    }
  },
  "KUKE-COMP-P24-1-036": {
    "stem": "Windows 中，（ ）上包含音量控制器、系统时间、输入法指示器等。",
    "options": {
      "A": "资源管理器",
      "B": "状态栏",
      "C": "开始菜单",
      "D": "任务栏"
    }
  },
  "KUKE-COMP-P24-1-037": {
    "stem": "在 Windows 窗口的右上角可以同时显示的按钮是（ ）。",
    "options": {
      "A": "最小化、向下还原和最大化",
      "B": "向下还原、最大化和关闭",
      "C": "最小化、向下还原和关闭",
      "D": "向下还原和最大化"
    }
  },
  "KUKE-COMP-P24-1-038": {
    "stem": "在 Windows 任务栏中，一般不包括（ ）。",
    "options": {
      "A": "“撤销”按钮",
      "B": "显示时间图标",
      "C": "快速启动区",
      "D": "程序按钮区"
    }
  },
  "KUKE-COMP-P24-1-039": {
    "stem": "Windows 中，运行一个 Windows 应用程序时就打开该程序的窗口，关闭该程序的窗口就是（ ）。",
    "options": {
      "A": "使该程序的运行转入后台继续工作",
      "B": "暂时中断该程序的运行，用户随时可以恢复",
      "C": "结束该程序的运行",
      "D": "该程序的运行不受任何影响，仍然继续工作"
    }
  },
  "KUKE-COMP-P24-1-040": {
    "stem": "Windows 中，双击窗口的标题栏时，会产生的效果是使（ ）。",
    "options": {
      "A": "窗口最大化",
      "B": "窗口关闭",
      "C": "窗口还原",
      "D": "窗口最大化或窗口还原"
    }
  },
  "KUKE-COMP-P24-1-041": {
    "stem": "Windows 中，单击应用程序窗口左上角图标，可以（ ）。",
    "options": {
      "A": "关闭该窗口",
      "B": "最小化该窗口",
      "C": "最大化该窗口",
      "D": "打开该窗口的控制菜单"
    }
  },
  "KUKE-COMP-P24-1-042": {
    "stem": "在 Windows 中，当需要在已打开的多个应用程序间切换时，可以使用的组合键为（ ）。",
    "options": {
      "A": "Shift+Tab",
      "B": "Ctrl+Esc",
      "C": "Alt+Tab",
      "D": "Ctrl+Alt"
    }
  },
  "KUKE-COMP-P24-1-043": {
    "stem": "Windows 中，下面关于对话框的叙述中，正确的是（ ）。",
    "options": {
      "A": "可以使用 Delete 键关闭对话框",
      "B": "可以移动",
      "C": "对话框与窗口一样可以最大化",
      "D": "对话框可以缩小成图标"
    }
  },
  "KUKE-COMP-P24-1-044": {
    "stem": "在 Windows 的对话框中，对于单选框所列的一组选项，用户（ ）。",
    "options": {
      "A": "可以全部选中",
      "B": "可以选中若干个",
      "C": "可以全部不选中",
      "D": "在某一时刻只能选中其中一个"
    }
  },
  "KUKE-COMP-P24-1-045": {
    "stem": "下列（ ）操作不涉及剪贴板。",
    "options": {
      "A": "剪切 Ctrl+X",
      "B": "复制 Ctrl+C",
      "C": "粘贴 Ctrl+V",
      "D": "删除 Delete"
    }
  },
  "KUKE-COMP-P24-1-046": {
    "stem": "剪贴板是（ ）。",
    "options": {
      "A": "磁盘上的一个文件",
      "B": "一个文件夹",
      "C": "内存中的一块区域",
      "D": "磁盘上的一个特殊区域"
    }
  },
  "KUKE-COMP-P24-1-047": {
    "stem": "Windows 任务栏中最右侧的按钮是（ ）。",
    "options": {
      "A": "“打开”按钮",
      "B": "“还原”按钮",
      "C": "“开始”按钮",
      "D": "“显示桌面”按钮"
    }
  },
  "KUKE-COMP-P24-1-048": {
    "stem": "Windows 中，文件夹中的图标不能用来表示（ ）。",
    "options": {
      "A": "快捷方式",
      "B": "文件",
      "C": "文件夹",
      "D": "最小化的窗口"
    }
  },
  "KUKE-COMP-P20-1-002": {
    "stem": "CPU 字节长度和操作系统及应用软件的关系为：CPU 字长____操作系统长度____应用软件字长。"
  },
  "KUKE-COMP-P20-1-004": {
    "stem": "（应用）已知启动任务管理器后的界面如图 3 所示，请回答下列问题。\n（1）CPU 型号是____。\n（2）CPU 的内核数是____。\n（3）物理磁盘的个数是____，逻辑磁盘的个数是____。\n（4）CPU 当前的利用率和速度是____。\n（5）一级缓存、二级缓存、三级缓存的容量分别是____。"
  },
  "KUKE-COMP-P36-2-001": {
    "stem": "王铭和李兰在学习了操作系统基础知识后，使用自己的计算机进行了实践操作。王铭进行了磁盘管理的操作练习，他通过____（1）功能将 C 盘中产生的垃圾文件删除，释放了磁盘空间；由于 D 盘中的文件不再使用，他便执行了____（2）操作，删除了该盘上的所有文件和文件夹。为了将计算机中的不常用软件删除，王铭了解到，对于____（3）软件，卸载程序时，只要将组成软件的所有文件删除即可；对于____（4）软件，卸载时，必须运行卸载程序才能将软件彻底删除。除此之外，他还可以通过____（5）提供的“卸载程序”功能将其卸载。\n（1）A. 磁盘分区　B. 格式化　C. 磁盘碎片整理　D. 磁盘清理\n（2）A. 磁盘分区　B. 格式化　C. 磁盘碎片整理　D. 删除磁盘\n（3）A. 绿色　B. 非绿色　C. 正版　D. 盗版\n（4）A. 绿色　B. 非绿色　C. 正版　D. 盗版\n（5）A. 资源管理器　B. 设备管理器　C. 任务管理器　D. 控制面板"
  },
  "KUKE-COMP-P36-2-002": {
    "stem": "根据所学知识，回答下列问题。\n（1）若想将文件夹直接从计算机中彻底删除，可以先选中文件夹，按____键执行删除操作。\n（2）若不想让其他用户看到某个文件夹，可以将文件夹的属性设置为____。\n（3）若要将文件名更改为“李兰的文件夹”，她可以选中文件夹，按____键进行重命名。\nA. F5　B. F4　C. F1　D. F2\n（4）简述在 E 盘中新建文件夹的操作步骤。"
  },
  "KUKE-COMP-P30-1-021": {
    "stem": "Windows 操作系统的“回收站”就是一个特殊的文件夹。"
  },
  "KUKE-COMP-P30-1-022": {
    "stem": "“回收站”与“剪贴板”一样，是内存中的一块区域。"
  },
  "KUKE-COMP-P30-1-023": {
    "stem": "在 Windows 中，被用户删除的所有文件都可以在回收站中找到。"
  },
  "KUKE-COMP-P30-1-024": {
    "stem": "回收站中的内容删除后是可以恢复的。"
  },
  "KUKE-COMP-P30-1-025": {
    "stem": "如果路径中的第一个符号为“\\”，则表示从根目录开始，即该路径为相对路径。"
  },
  "KUKE-COMP-P30-1-026": {
    "stem": "文件夹改为只读，无法在此文件夹内新建文件夹。"
  },
  "KUKE-COMP-P30-1-027": {
    "stem": "通配符“?”只能代替一个字符。"
  },
  "KUKE-COMP-P30-1-028": {
    "stem": "文件和文件夹对象的快捷菜单中都有剪切、复制、删除和重命名选项，可以对它们进行相应操作。"
  },
  "KUKE-COMP-P30-1-029": {
    "stem": "Windows 采用树形管理文件夹方式管理和组织文件。"
  },
  "KUKE-COMP-P30-1-030": {
    "stem": "在 Windows 中，可以对文件进行复制、移动、重命名和删除等操作，对文件进行这些操作时所使用的操作方法不适用于文件夹。"
  },
  "KUKE-COMP-P30-1-031": {
    "stem": "在 Windows 中，用户不能修改文件的属性。"
  },
  "KUKE-COMP-P30-1-032": {
    "stem": "只要将文件属性设置为“隐藏”，便无法显示该文件。"
  },
  "KUKE-COMP-P30-1-033": {
    "stem": "Windows 系统中对文件重命名时如果没有显示其扩展名，则只能修改主文件名。"
  },
  "KUKE-COMP-P30-1-034": {
    "stem": "如果要共享文件，可以将文件的属性设置为“共享”。"
  },
  "KUKE-COMP-P30-1-035": {
    "stem": "在 Windows 中，某一个文件夹不能被多台计算机共享访问。"
  },
  "KUKE-COMP-P30-1-036": {
    "stem": "同一磁盘中不允许出现同名文件。"
  },
  "KUKE-COMP-P30-1-037": {
    "stem": "“控制面板”是用来对 Windows 本身或系统本身的设置进行控制的一个工具集。"
  },
  "KUKE-COMP-P30-1-038": {
    "stem": "在 Windows 中，控制面板不能完成创建文件的工作。"
  },
  "KUKE-COMP-P30-1-039": {
    "stem": "Windows 不支持打印机共享。"
  },
  "KUKE-COMP-P30-1-040": {
    "stem": "Windows 中，启动任务管理器的组合键是 Ctrl+Alt+Shift。"
  },
  "KUKE-COMP-P30-1-041": {
    "stem": "通过磁盘错误检查工具，可以清除磁盘中的所有数据，还对磁盘进行扫描检查，将发现的坏道、坏扇区进行标注。"
  },
  "KUKE-COMP-P18-1-001": {
    "stem": "计算机操作系统协调和管理计算机软、硬件资源，同时还是（ ）之间的接口。",
    "options": {
      "A": "主机和外设",
      "B": "用户和计算机",
      "C": "系统软件和应用软件",
      "D": "高级语言和计算机语言"
    }
  },
  "KUKE-COMP-P18-1-002": {
    "stem": "Windows 7 是一个多任务操作系统指的是（ ）。",
    "options": {
      "A": "Windows 7 可运行多种类型的应用程序",
      "B": "Windows 7 可同时运行多个应用程序",
      "C": "Windows 7 可供多个用户同时使用",
      "D": "Windows 7 可一次运行一个程序"
    }
  },
  "KUKE-COMP-P18-1-003": {
    "stem": "计算机能及时响应外部事件的请求，在规定的时间内完成对该事件的处理，并控制所有实时设备、实时任务协调一致工作的操作系统是（ ）。",
    "options": {
      "A": "分时操作系统",
      "B": "实时操作系统",
      "C": "批处理操作系统",
      "D": "分布式操作系统"
    }
  },
  "KUKE-COMP-P18-1-004": {
    "stem": "操作系统将 CPU 的时间资源划分成极短的时间片，轮流分配给各终端用户，使终端用户独享 CPU 的时间片，这种操作系统称为（ ）。",
    "options": {
      "A": "实时操作系统",
      "B": "批处理操作系统",
      "C": "分时操作系统",
      "D": "分布式操作系统"
    }
  },
  "KUKE-COMP-P18-1-005": {
    "stem": "下面关于操作系统的描述中，错误的是（ ）。",
    "options": {
      "A": "DOS 是多任务操作系统",
      "B": "Windows XP 是单用户操作系统",
      "C": "Windows 7 是多任务操作系统",
      "D": "UNIX 是多用户多任务操作系统"
    }
  },
  "KUKE-COMP-P18-1-006": {
    "stem": "使用家用电脑能一边听音乐，一边玩游戏，这主要体现了（ ）。",
    "options": {
      "A": "人工智能技术",
      "B": "自动控制技术",
      "C": "文字处理技术",
      "D": "多任务技术"
    }
  },
  "KUKE-COMP-P29-1-105": {
    "stem": "Windows 中，关于格式化说法错误的是（ ）。",
    "options": {
      "A": "格式化分为快速格式化和完全格式化",
      "B": "完全格式化只能清除磁盘中的所有数据",
      "C": "完全格式化可以将发现的坏道、坏区进行标注",
      "D": "一般来说，快速格式化比完全格式化速度快"
    }
  },
  "KUKE-COMP-P29-2-001": {
    "stem": "桌面上的图标可根据需要移动。"
  },
  "KUKE-COMP-P29-2-002": {
    "stem": "用鼠标移动窗口：只需用鼠标左键按住窗口边框不放，拖动鼠标使窗口移动到目标位置后释放鼠标。"
  },
  "KUKE-COMP-P29-2-003": {
    "stem": "快捷方式的图标与一般图标的区别在于它有一个箭头。"
  },
  "KUKE-COMP-P29-2-004": {
    "stem": "在 Windows 中可以同时打开多个窗口，但只有一个是活动窗口。"
  },
  "KUKE-COMP-P29-2-005": {
    "stem": "标题栏中的“向下还原”命令可以还原最大化的窗口。"
  },
  "KUKE-COMP-P29-2-006": {
    "stem": "窗口的最小化是指关闭该应用程序。"
  },
  "KUKE-COMP-P29-2-007": {
    "stem": "关闭一个窗口就是将该窗口正在运行的程序转入后台运行。"
  },
  "KUKE-COMP-P29-2-008": {
    "stem": "Windows 中的“任务栏”是不可以移动位置的。"
  },
  "KUKE-COMP-P29-2-009": {
    "stem": "所谓“桌面”，是 Windows 启动后，用户所看到的整个屏幕。"
  },
  "KUKE-COMP-P29-2-010": {
    "stem": "将当前活动窗口内容复制到剪贴板上，应按 Alt+PrintScreen 组合键。"
  },
  "KUKE-COMP-P29-2-011": {
    "stem": "Windows 的剪贴板只能复制文本，不能复制图形。"
  },
  "KUKE-COMP-P29-2-012": {
    "stem": "如果需要经常运行一个程序，则可在桌面上创建一个该程序的快捷方式，方便随时访问。"
  },
  "KUKE-COMP-P29-2-013": {
    "stem": "回收站可以保存从硬盘上删除的文件，因此存入回收站中的文件不占用硬盘空间。"
  },
  "KUKE-COMP-P29-2-014": {
    "stem": "在 Windows 中，按键盘上的 F1 功能键可以获取帮助信息。"
  },
  "KUKE-COMP-P29-2-015": {
    "stem": "桌面上的图标完全可以按用户的意愿重新排列。"
  },
  "KUKE-COMP-P29-2-016": {
    "stem": "计算机关机后，剪贴板中的信息不丢失。"
  },
  "KUKE-COMP-P29-2-017": {
    "stem": "“撤销”命令与组合键 Ctrl+Z 具有同样的功能，当不小心执行错误操作时，可采用“撤销”命令予以补救。"
  },
  "KUKE-COMP-P29-2-018": {
    "stem": "在 Windows 系统中，可以用 Ctrl+Shift 组合键来进行不同输入法的切换。"
  },
  "KUKE-COMP-P29-2-019": {
    "stem": "在 Windows 中，可以为文件或程序创建快捷方式，但不能为快捷方式创建快捷方式。"
  },
  "KUKE-COMP-P29-2-020": {
    "stem": "在 Windows 中，删除快捷方式不会对原程序或文档产生影响。"
  },
  "KUKE-COMP-P31-2-001": {
    "stem": "Windows 操作中，若鼠标指针变成“I”形状，则表示（ ）。",
    "options": {
      "A": "当前系统正在访问磁盘",
      "B": "可以改变窗口大小",
      "C": "可以改变窗口位置",
      "D": "鼠标指针出现处可以接收键盘的输入"
    }
  },
  "KUKE-COMP-P31-2-002": {
    "stem": "下列关于“任务栏”的描述中，错误的是（ ）。",
    "options": {
      "A": "“任务栏”的位置可以改变",
      "B": "“任务栏”不可隐藏",
      "C": "“任务栏”内显示正在运行的程序的图标",
      "D": "“任务栏”的大小可改变"
    }
  },
  "KUKE-COMP-P32-1-004": {
    "stem": "通过 Windows 7 操作系统“开始”菜单中的关机按钮和扩展菜单，无法实现的功能是（ ）。",
    "options": {
      "A": "关机",
      "B": "重新启动",
      "C": "睡眠",
      "D": "更改当前用户密码"
    }
  },
  "KUKE-COMP-P32-1-005": {
    "stem": "如图 5 所示，以下计算机的基本信息中关于操作系统的信息，描述正确的是（ ）。",
    "options": {
      "A": "采用 64 位 Windows 7 旗舰版",
      "B": "采用 Windows 7 家庭高级版",
      "C": "采用 32 位 Windows 7 旗舰版",
      "D": "采用 64 位 Windows 7 专业版"
    }
  },
  "KUKE-COMP-P32-1-006": {
    "stem": "关于 Windows 桌面“图标”的叙述中不正确的是（ ）。",
    "options": {
      "A": "图标由图形和说明文字组成",
      "B": "用户可以通过双击某个图标来打开应用程序或打开某个文档",
      "C": "Windows 中的图标是系统设定的，用户不能更改",
      "D": "快捷方式也有自己的图标"
    }
  },
  "KUKE-COMP-P32-1-007": {
    "stem": "在 Windows 中，下列关于应用程序窗口与应用程序关系的叙述，错误的是（ ）。",
    "options": {
      "A": "一个应用程序窗口可含多个文档窗口（如 Word 可打开多个 docx 文档）",
      "B": "一个应用程序窗口与多个应用程序相对应",
      "C": "应用程序窗口最小化后，其对应的程序仍占用系统资源",
      "D": "应用程序窗口关闭后，其对应的程序结束运行"
    }
  },
  "KUKE-COMP-P32-1-008": {
    "stem": "在 Windows 中，如果一个窗口被最小化，此时前台运行其他程序，则（ ）。",
    "options": {
      "A": "被最小化的窗口及与之相对应的程序退出内存",
      "B": "被最小化的窗口及与之相对应的程序继续占用内存",
      "C": "被最小化的窗口及与之相对应的程序被终止执行",
      "D": "被最小化的窗口及与之相对应的程序在内存不够时会自动关闭"
    }
  },
  "KUKE-COMP-P33-1-012": {
    "stem": "以下有关 Windows 操作系统的说法，错误的是（ ）。",
    "options": {
      "A": "自带防火墙软件，从而增强了安全性",
      "B": "增强了对硬件的支持力度，支持所有硬件",
      "C": "即插即用设备连接到计算机后，系统会自动检测到设备，并自动安装设备的驱动程序",
      "D": "具有对用户账户的管理功能"
    }
  },
  "KUKE-COMP-P33-1-013": {
    "stem": "下列关于 Windows“关闭”选项的说法中，错误的是（ ）。",
    "options": {
      "A": "选择“锁定”选项，若已设置用户账户密码，则再次使用计算机时必须输入密码",
      "B": "计算机进入“睡眠”状态时将关闭正在运行的应用程序",
      "C": "若需要退出当前用户而转入另一个用户环境，可通过“注销”选项来实现",
      "D": "通过“切换用户”选项能快速地退出当前用户，并回到“用户登录界面”"
    }
  },
  "KUKE-COMP-P33-1-014": {
    "stem": "下列关于一些鼠标操作功能的叙述中，错误的是（ ）。",
    "options": {
      "A": "在文件夹图标上右击，可选择“重命名”操作",
      "B": "双击标题栏上的控制菜单图标可以关闭窗口",
      "C": "在“开始”按钮上右击，可选择打开 Windows 资源管理器",
      "D": "在桌面空白处右击，可选择对已打开窗口的排列操作"
    }
  },
  "KUKE-COMP-P33-1-019": {
    "stem": "下列操作中，（ ）直接删除文件而不把被删除文件送入回收站。",
    "options": {
      "A": "选定文件后，按 Delete 键",
      "B": "选定文件后，按 Ctrl+Delete 组合键",
      "C": "选定文件后，按 Tab+Delete 组合键",
      "D": "选定文件后，按 Shift+Delete 组合键"
    }
  },
  "KUKE-COMP-P34-1-021": {
    "stem": "采用拖动方式将一个文件从当前位置复制到另一个逻辑硬盘的文件夹中（ ）。",
    "options": {
      "A": "必须按住 Ctrl+Shift 组合键用鼠标左键拖放",
      "B": "必须按住 Shift 键用鼠标左键拖放",
      "C": "必须按住 Alt 键用鼠标右键拖放",
      "D": "可以直接拖放"
    }
  },
  "KUKE-COMP-P34-1-022": {
    "stem": "下列关于对文件（文件夹）的复制操作不正确的是（ ）。",
    "options": {
      "A": "可以使用右键拖动对象至目标位置，然后在弹出的快捷菜单中选择“复制到当前位置”命令",
      "B": "异盘用左键拖动",
      "C": "可以执行“发送到 U 盘”命令，将文件复制至 U 盘",
      "D": "按住 Shift 键拖动至目标位置，可进行复制"
    }
  },
  "KUKE-COMP-P34-1-023": {
    "stem": "常见的压缩文件扩展名是（ ）。",
    "options": {
      "A": "RAR",
      "B": "BAK",
      "C": "EXE",
      "D": "COM"
    }
  },
  "KUKE-COMP-P34-1-027": {
    "stem": "在 Windows 资源管理器的工作区中，已选定了若干个文件，若想取消其中几个选定文件，需要执行的操作是（ ）。",
    "options": {
      "A": "按住 Ctrl 键，然后依次单击要取消的文件",
      "B": "按住 Shift 键，然后依次单击要取消的文件",
      "C": "按住 Ctrl 键，然后用鼠标右键依次单击要取消的文件",
      "D": "按住 Shift 键，然后用鼠标右键依次单击要取消的文件"
    }
  },
  "KUKE-COMP-P34-1-028": {
    "stem": "在 Windows 中，若某文件夹内已有文件夹“123”和“456”，若将“456”重新命名为“123”，则（ ）。",
    "options": {
      "A": "弹出无法操作对话框",
      "B": "无法命名",
      "C": "弹出是否替换对话框",
      "D": "自动命名 123（2）"
    }
  },
  "KUKE-COMP-P34-1-029": {
    "stem": "Windows 中，关于文件夹的“共享”，正确的描述是（ ）。",
    "options": {
      "A": "部分文件夹可以设置为共享",
      "B": "含只读属性的文件夹不能设置为共享",
      "C": "含隐藏属性的文件夹不能设置为共享",
      "D": "所有文件夹都不能设置为共享，只有文件可以设置为共享"
    }
  },
  "KUKE-COMP-P96-1-001": {
    "stem": "网络体系结构 TCP/IP 的传输层中提供了两个重要协议，即____协议和 UDP 协议。"
  },
  "KUKE-COMP-P96-1-002": {
    "stem": "Internet 使用的通信协议是____。"
  },
  "KUKE-COMP-P96-1-003": {
    "stem": "接入因特网（Internet）必须安装的网络协议是 TCP/IP 协议，其中 TCP 的中文含义是____。"
  },
  "KUKE-COMP-P96-1-004": {
    "stem": "在计算机网络中，____是网络能够允许传送数据的最高速度。"
  },
  "KUKE-COMP-P96-1-005": {
    "stem": "OSI 参考模型中，____负责路由选择。"
  },
  "KUKE-COMP-P96-1-006": {
    "stem": "OSI 参考模型中的物理层和数据链路层对应 TCP/IP 协议中的____。"
  },
  "KUKE-COMP-P96-1-007": {
    "stem": "按覆盖范围来分类，可将计算机网络分为广域网、城域网和____。"
  },
  "KUKE-COMP-P96-2-003": {
    "stem": "图 2 为某小型单位网络拓扑图，图中 A 和 B 对应的网络设备分别是（ ）。",
    "options": {
      "A": "路由器、交换机",
      "B": "交换机、路由器",
      "C": "路由器、网桥",
      "D": "交换机、网桥"
    }
  },
  "KUKE-COMP-P98-1-001": {
    "stem": "OSI 参考模型的物理层传输数据的单位是____。"
  },
  "KUKE-COMP-P98-1-002": {
    "stem": "在互联网中，为不同网络的节点根据信道的情况自动选择和设定路由，以最佳路径传送数据的网络连接设备是____。"
  },
  "KUKE-COMP-P98-1-003": {
    "stem": "____用来连接相互独立的网段从而扩大网络的最大传输距离，是在数据链路层实现网络互连的存储—转发设备，被广泛用于局域网的互连。"
  },
  "KUKE-COMP-P98-1-004": {
    "stem": "网卡的物理地址称为____地址。"
  },
  "KUKE-COMP-P98-2-002": {
    "stem": "在下列 IPv6 地址中，正确的是（ ）。",
    "options": {
      "A": "::601:4CA2:9C5:B2C7::05D7",
      "B": "31DB:0:0:3:0:2A:F:FE80:0",
      "C": "FF60::2A90:F9:0:4CA2:9C5A:0",
      "D": "21AE:D30:−:B3F2:1::/64"
    }
  },
  "KUKE-COMP-P98-3-006": {
    "stem": "DNS 是将____转换为 IP 地址的技术。"
  },
  "KUKE-COMP-P98-3-007": {
    "stem": "在 TCP/IP 协议中，实现可靠连接的是____协议。"
  },
  "KUKE-COMP-P98-3-008": {
    "stem": "在 IPv6 地址中，FFA5:0:0:0:0:0:0:A3 的最简洁零压缩法形式为____。"
  },
  "KUKE-COMP-P98-3-009": {
    "stem": "把一个不便于记忆的字符串映射成一个 IP 地址的服务是____。"
  },
  "KUKE-COMP-P99-1-010": {
    "stem": "（应用）小明家的家庭网络如图 4(a) 所示，笔记本电脑的网络配置如图 4(b) 所示，按要求回答以下问题。\n（1）该网络的拓扑结构是____；\n（2）执行____命令，可得到如图 4(b) 的结果；\n（3）笔记本电脑使用____（填一种网络设备）接入无线路由器；\n（4）该 IP 地址属于____（A/B/C/D）类网络；\n（5）IP 地址的网络部分和主机部分用____进行划分。"
  },
  "KUKE-COMP-P99-1-011": {
    "stem": "（案例）有一栋五层的学生宿舍，每层长度为 120 米，需要布置 320 个接入点的有线网络：\n（1）全部网线统一接入到一个弱电箱，其最佳存放位置是____；\n（2）为组建局域网并接入 Internet，除了路由器外，还需要____；\n（3）使用 DHCP 可自动配置____、子网掩码、默认网关和 DNS 等；\n（4）使用 C 类保留地址 192.168.100.XXX，其最大主机号为____；\n（5）可使用____命令测试网络的连通性。"
  },
  "KUKE-COMP-P100-1-013": {
    "stem": "（应用）现有 A@163.com 向 B@qq.com 发送邮件，请你根据图 6 完成相应的填空。\n发送方的邮件服务器域名为（1）____，发送方 A 到邮件服务器 A 之间①处所使用的协议为（2）____，邮件服务器 A 到邮件服务器 B 之间②处所使用的协议为（3）____，邮件服务器 B 到接收方用户 B 之间③处的协议为（4）____，接收方的邮件服务器域名为（5）____。\n（1）A. 163.com　B. qq.com　C. POP3.com　D. SMTP.com\n（2）A. SMTP　B. POP3　C. FTP　D. HTTP\n（3）A. SMTP　B. POP3　C. FTP　D. HTTP\n（4）A. SMTP　B. POP3　C. FTP　D. HTTP\n（5）A. 163.com　B. qq.com　C. POP3.com　D. SMTP.com"
  },
  "KUKE-COMP-P100-2-014": {
    "stem": "（简答）已知某主机的网络配置信息如下所示。\nIP 地址：192.168.123.16　子网掩码：255.255.255.0\n默认网关：192.168.123.1　DNS 服务器地址：61.128.128.68\n请完成以下问题。\n（1）DNS 的中文名是____。\n（2）MAC 地址是____位二进制数。\n（3）无线路由器的地址是____。\n（4）该主机的网段是____。\n（5）IPv6 地址采用____位二进制数。"
  },
  "KUKE-COMP-P100-3-001": {
    "stem": "Internet 最早的雏形是（ ）。",
    "options": {
      "A": "LAN",
      "B": "Ethernet",
      "C": "MILNET",
      "D": "ARPANet"
    }
  },
  "KUKE-COMP-P104-1-046": {
    "stem": "fdz@163.com 是一个电子邮件地址，其中 163.com 是（ ）。",
    "options": {
      "A": "电子邮件服务器名",
      "B": "用户名",
      "C": "IP 地址",
      "D": "计算机名"
    }
  },
  "KUKE-COMP-P104-2-002": {
    "stem": "域名不区分大小写，子域名与子域名之间加“:”号分隔。"
  },
  "KUKE-COMP-P104-2-003": {
    "stem": "Internet 的中文译名为因特网，它是指通过网络互联设备把不同的多个网络互联起来形成的世界范围内的计算机网络。"
  },
  "KUKE-COMP-P104-2-004": {
    "stem": "根据 TCP/IP 协议的规定，IPv4 地址由 32 位二进制数字构成。"
  },
  "KUKE-COMP-P104-2-009": {
    "stem": "Internet 中的常用 IP 地址分为 A、B、C 三类，主要是为了适应不同网络规模的要求。"
  },
  "KUKE-COMP-P104-2-010": {
    "stem": "IPv4 地址以数字表示，域名用字符表示。"
  },
  "KUKE-COMP-P104-2-012": {
    "stem": "FTP 服务器支持匿名登录。"
  },
  "KUKE-COMP-P104-2-013": {
    "stem": "一台计算机的 IP 地址为 202.196.32.10，它属于 C 类地址。"
  },
  "KUKE-COMP-P104-2-014": {
    "stem": "远程登录为某个 Internet 主机中的用户提供与其他 Internet 主机建立远程连接的功能。"
  },
  "KUKE-COMP-P104-2-015": {
    "stem": "DNS 是 Internet 上的一台服务器，其作用是管理网络上的资源。"
  },
  "KUKE-COMP-P104-3-001": {
    "stem": "英文简称 URL 的中文意思是____。"
  },
  "KUKE-COMP-P104-3-002": {
    "stem": "域名系统中，____表示军事部门。"
  },
  "KUKE-COMP-P104-3-003": {
    "stem": "最常用的邮件协议是 POP3 协议和____协议。"
  },
  "KUKE-COMP-P97-1-004": {
    "stem": "在图 3 中，Modem 指的是（ ）。",
    "options": {
      "A": "路由器",
      "B": "交换机",
      "C": "集线器",
      "D": "调制解调器"
    }
  },
  "KUKE-COMP-P97-1-006": {
    "stem": "在端到端之间提供可靠数据传输的是计算机网络体系结构中的（ ）。",
    "options": {
      "A": "网络层",
      "B": "数据链路层",
      "C": "传输层",
      "D": "会话层"
    }
  },
  "KUKE-COMP-P97-1-007": {
    "stem": "下列有关环形拓扑结构的说法，不正确的是（ ）。",
    "options": {
      "A": "环形拓扑结构是一个包括若干节点和链路的单一闭环，每个节点只与相邻的两个节点相连",
      "B": "传输控制机制简单，传输最大延迟时间固定",
      "C": "信息沿着环路按任意方向从一个节点传送到另一个节点",
      "D": "任意节点发生故障都会影响整个网络的正常工作"
    }
  },
  "KUKE-COMP-P97-1-008": {
    "stem": "在 OSI 参考模型中，网络层的主要功能是（ ）。",
    "options": {
      "A": "路由选择、拥塞控制与网络互联",
      "B": "提供可靠的端—端服务，透明地传送报文",
      "C": "在通信实体之间传送以帧为单位的数据",
      "D": "数据格式变换、数据加密与解密、数据压缩与恢复"
    }
  },
  "KUKE-COMP-P101-1-004": {
    "stem": "IP 地址 168.64.22.10 属于（ ）地址。"
  },
  "KUKE-COMP-P101-1-005": {
    "stem": "电子邮件地址的一般格式为（ ）。",
    "options": {
      "A": "邮箱名@邮箱所在的主机域名",
      "B": "域名@用户名",
      "C": "IP 地址名@域名",
      "D": "域名@IP 地址名"
    }
  },
  "KUKE-COMP-P101-1-006": {
    "stem": "URL 的一般格式是（ ）。",
    "options": {
      "A": "<资源类型>://<主机名:端口号>/<文件路径/文件名>",
      "B": "资源类型://路径",
      "C": "资源类型://主机名/端口号",
      "D": "资源类型://主机名"
    }
  },
  "KUKE-COMP-P101-1-008": {
    "stem": "用户要将自己的计算机接入 Internet，首先要选择一个合适的（ ）来申请一个账号。"
  },
  "KUKE-COMP-P101-1-010": {
    "stem": "IPv6 是一种（ ）。"
  },
  "KUKE-COMP-P101-1-012": {
    "stem": "浏览器的工具栏中“刷新”按钮的作用是（ ）。"
  },
  "KUKE-COMP-P101-1-013": {
    "stem": "IP 地址由两部分组成，一部分是（ ）地址，另一部分是主机地址。"
  },
  "KUKE-COMP-P101-1-014": {
    "stem": "下列关于域名系统的叙述，错误的是（ ）。",
    "options": {
      "A": "域名系统采用层次结构",
      "B": "域名系统可将用户输入的域名转换成相应的 IP 地址",
      "C": "域名不区分大小写字母",
      "D": "域名中的“.”和点分十进制 IP 地址中的“.”意义对应"
    }
  },
  "KUKE-COMP-P101-1-015": {
    "stem": "用户在浏览器的地址栏输入 ftp://lib.abc.com，浏览器将采用（ ）。"
  },
  "KUKE-COMP-P102-1-016": {
    "stem": "目前在 Internet 上应用最为广泛的服务是（ ）。",
    "options": {
      "A": "FTP 服务",
      "B": "WWW 服务",
      "C": "Telnet 服务",
      "D": "电子邮件服务"
    }
  },
  "KUKE-COMP-P102-1-017": {
    "stem": "已知用户登录邮箱名为 zxy，邮箱所在的主机域名为 163.com，则正确的电子邮件地址是（ ）。",
    "options": {
      "A": "@zxy.163.com",
      "B": "163.com@zxy",
      "C": "@163.com.zxy",
      "D": "zxy@163.com"
    }
  },
  "KUKE-COMP-P102-1-018": {
    "stem": "下列四项中表示域名的是（ ）。",
    "options": {
      "A": "www.cctv.com",
      "B": "hk@zj.school.com",
      "C": "zjwww@china.com",
      "D": "202.96.68.123"
    }
  },
  "KUKE-COMP-P102-1-020": {
    "stem": "下列四项中，合法的 IP 地址是（ ）。",
    "options": {
      "A": "0.0.53.255.12",
      "B": "206.6.0.8",
      "C": "160.258.11.78",
      "D": "200,198,90,2"
    }
  },
  "KUKE-COMP-P102-1-023": {
    "stem": "IPv6 协议的二进制地址长度是（ ）。",
    "options": {
      "A": "8 位",
      "B": "16 位",
      "C": "32 位",
      "D": "128 位"
    }
  },
  "KUKE-COMP-P102-1-025": {
    "stem": "下列属于静态网页文件的是（ ）。",
    "options": {
      "A": "*.bmp",
      "B": "*.asp",
      "C": "*.jsp",
      "D": "*.html"
    }
  },
  "KUKE-COMP-P102-1-026": {
    "stem": "Web 使用（ ）协议进行信息传送。"
  },
  "KUKE-COMP-P102-1-029": {
    "stem": "下列 IP 地址中属于 B 类地址的是（ ）。",
    "options": {
      "A": "61.177.7.1",
      "B": "129.248.1.253",
      "C": "193.1.109.1",
      "D": "229.1.189.1"
    }
  },
  "KUKE-COMP-P102-1-030": {
    "stem": "下列可设置为主机 IP 地址的是（ ）。",
    "options": {
      "A": "210.29.140.0",
      "B": "210.29.140.1",
      "C": "210.29.140.255",
      "D": "210.29.140.256"
    }
  },
  "KUKE-COMP-P103-1-034": {
    "stem": "ISP 的中文名称为（ ）。",
    "options": {
      "A": "Internet 软件提供商",
      "B": "Internet 应用提供商",
      "C": "Internet 服务提供商",
      "D": "Internet 访问提供商"
    }
  },
  "KUKE-COMP-P103-1-035": {
    "stem": "因特网上的每一台主机都有唯一的地址标识，它是（ ）。",
    "options": {
      "A": "统一资源定位符",
      "B": "用户名",
      "C": "IP 地址",
      "D": "计算机名"
    }
  },
  "KUKE-COMP-P103-1-038": {
    "stem": "IP 地址具有固定的格式，分成四段，其中每（ ）位二进制数构成一段。"
  },
  "KUKE-COMP-P103-1-039": {
    "stem": "为了方便用户，Internet 在 IP 地址的基础上提供了一种面向用户的字符型主机命名机制，叫作（ ）。"
  },
  "KUKE-COMP-P103-1-040": {
    "stem": "在 Internet 中采用域名地址而一般不采用 IP 地址的原因是（ ）。",
    "options": {
      "A": "IP 地址不便于记忆",
      "B": "一台主机必须有域名",
      "C": "一台主机必须由域名和 IP 地址共同标识",
      "D": "IP 地址不能唯一标识一台主机"
    }
  },
  "KUKE-COMP-P103-1-042": {
    "stem": "若某主机的 IP 地址为 192.168.1.2，子网掩码为 255.255.255.0，则该主机所属网络的可分配 IP 地址数（包括该主机地址）是（ ）。"
  },
  "KUKE-COMP-P103-1-043": {
    "stem": "主机的 IP 地址是 165.95.116.39，对应的子网掩码为 255.255.0.0，那么主机地址是（ ）。",
    "options": {
      "A": "165.95",
      "B": "39",
      "C": "165.95.116",
      "D": "116.39"
    }
  },
  "KUKE-COMP-P103-1-044": {
    "stem": "Internet 中 URL 的含义是（ ）。",
    "options": {
      "A": "统一资源定位符",
      "B": "Internet 协议",
      "C": "简单邮件传输协议",
      "D": "传输控制协议"
    }
  },
  "KUKE-COMP-P103-1-045": {
    "stem": "下列不属于接入 Internet 的方式的是（ ）。"
  },
  "KUKE-COMP-P93-1-003": {
    "stem": "下列选项中，可作为 Web 服务器软件的是（ ）。"
  },
  "KUKE-COMP-P93-1-004": {
    "stem": "在 Internet 中通过浏览器访问网络资源所采用的工作模式是（ ）。"
  },
  "KUKE-COMP-P94-1-001": {
    "stem": "计算机网络按（ ）的不同可以分成公用网和专用网。",
    "options": {
      "A": "拓扑结构",
      "B": "使用性质",
      "C": "覆盖范围",
      "D": "传输介质"
    }
  },
  "KUKE-COMP-P94-1-002": {
    "stem": "局域网常用的拓扑结构包括星形、环形、树形和（ ）。",
    "options": {
      "A": "总线型",
      "B": "不规则形",
      "C": "分支型",
      "D": "花形"
    }
  },
  "KUKE-COMP-P94-1-006": {
    "stem": "TCP/IP 协议是 Internet 中计算机之间通信所必须共同遵循的一种（ ）。"
  },
  "KUKE-COMP-P94-1-007": {
    "stem": "OSI 参考模型中从低到高排列的第五层是（ ）。",
    "options": {
      "A": "会话层",
      "B": "数据链路层",
      "C": "网络层",
      "D": "表示层"
    }
  },
  "KUKE-COMP-P94-1-008": {
    "stem": "下列不是无线传输介质的是（ ）。"
  },
  "KUKE-COMP-P94-1-011": {
    "stem": "连入网络的任何一台计算机都必须安装（ ）。"
  },
  "KUKE-COMP-P94-1-015": {
    "stem": "100 米以下的局域网传输介质一般采用（ ）。"
  },
  "KUKE-COMP-P95-1-018": {
    "stem": "对于单个节点的故障不会影响到网络的其他部分，但中央节点的故障会导致整个网络瘫痪的网络拓扑结构是（ ）。"
  },
  "KUKE-COMP-P95-1-020": {
    "stem": "某个处于环境恶劣高山之巅的气象台准备在短期内接入 Internet，现在要选择连接山上山下节点的有线传输介质，恰当的选择是（ ）。"
  },
  "KUKE-COMP-P95-1-022": {
    "stem": "小鑫想在家中搭建一个无线局域网，使手机、平板电脑等移动设备能够无线上网，需要购买（ ）设备作为无线信号发射源。",
    "options": {
      "A": "中继器",
      "B": "无线 AP",
      "C": "交换机",
      "D": "调制解调器"
    }
  },
  "KUKE-COMP-P95-2-003": {
    "stem": "Internet 是当前全球最大的、开放的、由众多网络相互连接而成的特定计算机网络，它采用 TCP/IP 协议簇作为通信的规则。"
  },
  "KUKE-COMP-P96-2-001": {
    "stem": "下列有关计算机网络的叙述，错误的是（ ）。",
    "options": {
      "A": "利用 Internet 可以使用远程的计算机资源",
      "B": "计算机网络是在通信协议控制下实现的计算机互联",
      "C": "建立计算机网络的目的之一是实现资源共享",
      "D": "以接入的计算机多少可以将网络划分为广域网、城域网和局域网"
    }
  },
  "KUKE-COMP-P97-2-002": {
    "stem": "从逻辑功能的角度看，计算机网络主要由资源子网和通信子网两部分组成。其中通信子网由网络节点和通信链路组成。"
  },
  "KUKE-COMP-P97-2-003": {
    "stem": "由于计算机内部是以二进制形式来处理数据的，因而网络通信线路上传输的也一定是二进制数字信号。"
  },
  "KUKE-COMP-P98-2-004": {
    "stem": "TCP/IP 中，TCP 协议工作在（ ）。",
    "options": {
      "A": "网络层",
      "B": "传输层",
      "C": "应用层",
      "D": "数据链路层"
    }
  },
  "KUKE-COMP-P104-1-048": {
    "stem": "电子邮件通常使用的协议有（ ）。",
    "options": {
      "A": "TELNET 和 POP3",
      "B": "SMTP 和 HTTP",
      "C": "TCP 和 IP",
      "D": "SMTP 和 POP3"
    }
  },
  "KUKE-COMP-P105-1-004": {
    "stem": "正常情况下，B 类 IP 地址的子网掩码是____。"
  },
  "KUKE-COMP-P105-1-005": {
    "stem": "使用标准 C 类 IP 地址的网络可支持的主机数为____台。"
  },
  "KUKE-COMP-P105-1-006": {
    "stem": "IP 地址采用分层结构，由____和主机地址组成。"
  },
  "KUKE-COMP-P105-1-007": {
    "stem": "220.3.18.1 是一个____类 IP 地址。"
  },
  "KUKE-COMP-P105-1-008": {
    "stem": "IP 地址每个字节的数据范围（十进制）是 0 到____。"
  },
  "KUKE-COMP-P105-1-009": {
    "stem": "计算机的网络地址有两种，分别是____和域名地址。"
  },
  "KUKE-COMP-P105-1-010": {
    "stem": "给每一个连接在 Internet 上的主机分配的唯一的 32 位地址称为____。"
  },
  "KUKE-COMP-P105-1-011": {
    "stem": "通常顶级域名由三个字母组成，gov 表示____机构。"
  },
  "KUKE-COMP-P105-1-012": {
    "stem": "根据已发布的《中国互联网络域名注册暂行管理办法》，中国互联网络的域名体系顶层域名为____。"
  },
  "KUKE-COMP-P105-1-013": {
    "stem": "____是 WWW 服务器上相互链接的一系列网页和相关文件的集合，是一个存放在服务器上的完整信息的集合体。"
  },
  "KUKE-COMP-P105-1-014": {
    "stem": "____是指输入一个 WWW 地址后在浏览器中出现的第一页。"
  },
  "KUKE-COMP-P105-1-015": {
    "stem": "B 类 IP 地址的范围是____。"
  },
  "KUKE-COMP-P105-1-016": {
    "stem": "IPv6 的地址长度为____位。"
  },
  "KUKE-COMP-P105-1-017": {
    "stem": "FTP 的中文全称是____。"
  },
  "KUKE-COMP-P105-1-018": {
    "stem": "DHCP 采用____工作模式。"
  },
  "KUKE-COMP-P105-1-019": {
    "stem": "因特网（Internet）实现域名和 IP 地址转换功能的系统称为____。"
  },
  "KUKE-COMP-P105-1-020": {
    "stem": "____是电话拨号上网的必要硬件设备。"
  },
  "KUKE-COMP-P105-1-021": {
    "stem": "____协议可以使用户通过一台计算机登录到另一台计算机上，运行其中的程序并访问其中的服务。"
  },
  "KUKE-COMP-P105-1-022": {
    "stem": "网络内主机数量最多的 IP 地址为____类 IP 地址。"
  },
  "KUKE-COMP-P105-2-001": {
    "stem": "某计算机网络拓扑结构及 IP 配置如图 7 所示，已知路由器接口 A 和 B 的 IP 地址中主机号相同。\n（1）路由器右侧网络属于____类网络，其默认子网掩码是____，接口 B 的主机号是____；\n（2）图中★标记处路由器接口 A 的 IP 地址是____。\n（3）图中主机 A 和主机 B____（可以/不可以）直接通信。"
  },
  "KUKE-COMP-P106-1-002": {
    "stem": "有一个 IP 地址为 168.199.1.155 的计算机，该地址属于（1）____类地址，用点分十进制表示，默认子网掩码是（2）____。为了能够便于记忆和理解 IP 地址，人们采用英文符号来表示，就产生了域名，域名长度不超过（3）____个字符。中国国家顶级域名是（4）____。动态主机配置协议（DHCP）是目前应用最为广泛的动态 IP 地址分配法，DHCP 协议采用（5）____工作模式，主机地址的动态分配任务由网络主机驱动。"
  },
  "KUKE-COMP-P106-2-001": {
    "stem": "用浏览器浏览网页，在地址栏中输入网址时，通常可以省略的是（ ）。",
    "options": {
      "A": "http://",
      "B": "ftp:/",
      "C": "mailto:/",
      "D": "news:/"
    }
  },
  "KUKE-COMP-P106-2-003": {
    "stem": "Internet 实现各种应用主要采用（ ）工作模式。"
  },
  "KUKE-COMP-P106-2-005": {
    "stem": "Web 每一个页面都有一个独立的地址，这些地址被称为（ ）。"
  },
  "KUKE-COMP-P107-1-008": {
    "stem": "下列关于域名系统的叙述，正确的是（ ）。",
    "options": {
      "A": "若一台主机只有一个 IP 地址，则它只能有一个域名",
      "B": "域名系统按照“最高域名.机构名.网络名.计算机名”的格式命名",
      "C": "域名使用的字符只能是字母和数字",
      "D": "若网络中没有域名服务器，则该网络无法通过域名进行访问"
    }
  },
  "KUKE-COMP-P107-1-009": {
    "stem": "若某计算机网络连接到路由器的某个端口，则该网络中各计算机的 IP 地址与路由器该端口的 IP 地址一定相同的是（ ）。"
  },
  "KUKE-COMP-P107-1-011": {
    "stem": "下列关于互联网接入方式的叙述，错误的是（ ）。",
    "options": {
      "A": "ADSL 接入为用户提供相同的下载和上传速率",
      "B": "电话拨号方式接入互联网，因速率较低，无法在线看电影",
      "C": "有线电视网接入尽管可以提供较高的带宽，但当段内同时上网的用户数目较多时，各用户得到的有效带宽会下降",
      "D": "家庭（宿舍）中的多台计算机可以通过路由器共享 ADSL（或光纤以太网）连接到互联网"
    }
  },
  "KUKE-COMP-P107-1-012": {
    "stem": "下列关于电子邮件的叙述，错误的是（ ）。",
    "options": {
      "A": "一封邮件可同时发给多人",
      "B": "电子邮件系统按照 C/S 模式工作",
      "C": "POP3 协议用来发送邮件，SMTP 协议用来接收邮件",
      "D": "邮件附件中可以包含图片、声音和超链接"
    }
  },
  "KUKE-COMP-P107-1-013": {
    "stem": "某主机 IP 地址为 172.16.163.40，子网掩码为 255.255.0.0，则与该主机处于同一网段的 IP 为（ ）。",
    "options": {
      "A": "172.16.1.1",
      "B": "190.168.10.1",
      "C": "190.168.1.1",
      "D": "172.1.1.1"
    }
  },
  "KUKE-COMP-P108-1-014": {
    "stem": "在浏览器中输入 IP 地址 202.196.200.23，可以浏览到某网站，但是当输入该网站的域名地址 WWW.CZIND.COM 时却发现无法访问，可能的原因是（ ）。"
  },
  "KUKE-COMP-P108-2-001": {
    "stem": "图 9 为一个简单的局域网，该网络的拓扑结构属于（1）____，其中 A 设备为（2）____（服务器/客户机），可以提供共享资源，是整个网络系统的核心。若主机 2 的连接发生故障，（3）____（会/不会）对该网络造成影响。该网络常用（4）____媒体访问控制方法，具有“先听后发、边听边发、冲突停止、延迟重发”的特点。若想查看主机 3 的具体配置信息，可以使用（5）____命令。",
    "verifiedAnswer": "（1）环形拓扑；（2）服务器；（3）会（按图示无旁路的单环）；（4）CSMA/CD；（5）在主机3运行 ipconfig /all。",
    "autoGradeDisabled": true,
    "analysis": "环形拓扑按图判断。第（4）问按“先听后发、边听边发、冲突停止、延迟重发”判断为 CSMA/CD。查看基本 IP 配置也可以运行 ipconfig。"
  },
  "KUKE-COMP-P108-2-002": {
    "stem": "某主机的 IP 配置信息如下，请结合所学知识回答下列问题。\nWindows IP Configuration\nHost Name：主机 1\nNode Type：Unknown\nEthernet adapter 本地连接\nPhysical Address：0A-10-00-00-00-82\nIPv4 Address：192.167.9.63\nIPv6 Address：AA71:2004:0:0:0:0:84AB:4182\nSubnet Mask：255.255.255.0\nDefault Gateway：192.167.9.1\nDHCP Server：192.167.9.254\n（1）主机 1 的 IP 地址属于____类 IP 地址。\n（2）该主机的主机号为____。\n（3）该主机的默认网关为____。\n（4）网卡的物理地址是____。\n（5）IPv6 地址为____（采用零压缩法）。",
    "questionImage": ""
  },
  "KUKE-COMP-P109-1-006": {
    "stem": "添加一个图像的 HTML 代码是（ ）。",
    "options": {
      "A": "<hr>",
      "B": "<a>图片文件名</a>",
      "C": "<img align=URL>",
      "D": "<img src=URL>"
    }
  },
  "KUKE-COMP-P109-1-007": {
    "stem": "下列标记中，用于定义 HTML 文档主体所要显示内容的是（ ）。",
    "options": {
      "A": "<head>…</head>",
      "B": "<body>…</body>",
      "C": "<html>…</html>",
      "D": "<title>…</title>"
    }
  },
  "KUKE-COMP-P109-1-009": {
    "stem": "下列选项中，可以将 HTML 页面的标题设置为“某高校管理系统”的是（ ）。",
    "options": {
      "A": "<head>某高校管理系统</head>",
      "B": "<title>某高校管理系统</title>",
      "C": "<h>某高校管理系统</h>",
      "D": "<t>某高校管理系统</t>"
    }
  },
  "KUKE-COMP-P109-1-010": {
    "stem": "关于 HTML，下列说法错误的是（ ）。",
    "options": {
      "A": "HTML 是一种纯文本文件",
      "B": "HTML 的扩展名是 htm 或 html",
      "C": "可以在 Windows 7 中的“记事本”应用程序中编辑",
      "D": "HTML 是纯文本文件，所以必须以 .txt 为扩展名"
    }
  },
  "KUKE-COMP-P110-1-013": {
    "stem": "观察图 10 的 HTML 代码，当使用浏览器打开时，浏览器的正文将显示（ ）。",
    "options": {
      "A": "Hi",
      "B": "Hi, good luck!",
      "C": "page1",
      "D": "page1Hi, good luck!"
    }
  },
  "KUKE-COMP-P110-2-001": {
    "stem": "超文本标记语言的英文缩写是____。"
  },
  "KUKE-COMP-P110-2-002": {
    "stem": "在 HTML 中，<title>…</title> 标签用来定义____。"
  },
  "KUKE-COMP-P110-2-003": {
    "stem": "网页是一种用____语言编写的，可以在 WWW 上传输的，能被浏览器认识和翻译成页面并显示出来的文件。"
  },
  "KUKE-COMP-P110-2-004": {
    "stem": "在 HTML 中，在网页中插入一条水平线的标记是____。"
  },
  "KUKE-COMP-P110-2-005": {
    "stem": "在 HTML 中，定义表格区域的标记是____。"
  },
  "KUKE-COMP-P110-2-006": {
    "stem": "在 HTML 语言中，____标记可以强制文本换行。"
  },
  "KUKE-COMP-P111-2-003": {
    "stem": "蠕虫病毒通过____传播。"
  },
  "KUKE-COMP-P111-3-004": {
    "stem": "（案例）在信息时代，大学生群体面对很多信息安全问题，请根据提示回答下面的问题：\n（1）防止通过____中的定位功能泄露自身的物理位置；\n（2）为了防止密码破解，需要提高密码的____，还要定期对密码进行____；\n（3）尽量减少下载未通过安全验证的____；\n（4）定期对已经发现的安全漏洞____。"
  },
  "KUKE-COMP-P111-4-002": {
    "stem": "计算机病毒是指编制或者在计算机程序中插入的破坏计算机功能或者破坏数据、影响计算机使用并且能够自我复制的一组计算机指令或者（ ）。"
  },
  "KUKE-COMP-P111-4-006": {
    "stem": "下列有关信息安全的说法中，不正确的是（ ）。",
    "options": {
      "A": "自然威胁往往带有不可抗拒性",
      "B": "在发作条件满足前，病毒可能在系统中没有表现症状",
      "C": "数据加密技术是防止网络传输泄密的最有效方式",
      "D": "计算机系统面临的威胁中，系统管理员安全配置不当属于非人为因素"
    }
  },
  "KUKE-COMP-P112-1-007": {
    "stem": "一般而言，Internet 环境中的防火墙建立在（ ）。"
  },
  "KUKE-COMP-P112-1-008": {
    "stem": "下列属于计算机病毒特点的是（ ）。"
  },
  "KUKE-COMP-P113-1-018": {
    "stem": "使用计算机上网时，不应该做的是（ ）。"
  },
  "KUKE-COMP-P113-2-004": {
    "stem": "我们通常说的“黑客”（Hacker）是指对网络危害极大的一些不健康的网站。"
  },
  "KUKE-COMP-P113-2-007": {
    "stem": "入侵检测是一种增强系统安全的有效方法，能检测出系统中违背系统安全性规则或者威胁到系统安全的活动。"
  },
  "KUKE-COMP-P113-2-012": {
    "stem": "木马病毒一般是通过电子邮件、在线聊天工具和恶意网页等方式进行传播，多数都是利用了操作系统中存在的漏洞。"
  },
  "KUKE-COMP-P113-3-001": {
    "stem": "____是指编制或者在计算机程序中插入的破坏计算机功能或者毁坏数据，影响计算机使用，并能自我复制的一组计算机指令或程序代码。"
  },
  "KUKE-COMP-P113-3-002": {
    "stem": "____病毒是一种通过网络进行传播的恶性病毒，能够通过网络连接不断传播自身的复制体到其他计算机，这样不仅消耗了大量的本机资源，而且占用了大量的网络带宽，导致网络堵塞而使网络服务拒绝，最终造成整个网络系统的瘫痪。"
  },
  "KUKE-COMP-P113-3-003": {
    "stem": "____是个人或单位在网络上的身份证，是由认证机构 CA 发行的一种权威性的电子文档。"
  },
  "KUKE-COMP-P113-3-004": {
    "stem": "发送方要发送的消息称为明文，明文被变换成看似无意义的随机消息，该消息称为____。"
  },
  "KUKE-COMP-P113-3-005": {
    "stem": "信息安全所面临的威胁来自很多方面，大致可分为自然威胁和____。"
  },
  "KUKE-COMP-P113-3-006": {
    "stem": "加密算法和解密算法是在一组仅有合法用户知道的密码信息的控制下进行的，该密码信息称为____。"
  },
  "KUKE-COMP-P113-3-007": {
    "stem": "____是一种保护计算机网络安全的访问控制技术。它是一个用以阻止网络中的黑客访问某个机构网络的屏障，在网络边界上，通过建立起网络通信监控系统来隔离内部和外部网络，以阻挡外部网络的入侵。"
  },
  "KUKE-COMP-P113-3-008": {
    "stem": "____隐患一般指网络拓扑结构的隐患和网络硬件的安全缺陷。"
  },
  "KUKE-COMP-P113-3-009": {
    "stem": "若加密密钥和解密密钥不同，从一个难以推出另一个，则称为____技术。"
  },
  "KUKE-COMP-P113-3-010": {
    "stem": "信息可被合法用户访问并按要求的特性使用表现了信息安全的____性。"
  },
  "KUKE-COMP-P113-3-011": {
    "stem": "在计算机网络安全领域，从明文产生出密文的过程称为____。"
  },
  "KUKE-COMP-P114-1-001": {
    "stem": "电脑作为一种日常工具进入寻常百姓家，给我们的生活带来了便利，但同时电脑病毒、黑客等问题也给我们带来了困扰。以下关于计算机病毒的叙述，正确的是（ ）。\n①我们平常所说的“黑客”与“计算机病毒”其实是一回事\n②用杀毒软件杀毒后，感染病毒的文件可完全恢复到原来的状态\n③计算机病毒可以通过网络、U 盘、光盘等各种媒介传播，有的病毒还会自我复制\n④为了预防计算机病毒侵入，不要随意从不正规的网站上下载软件\n⑤计算机病毒是一个程序或一段可执行代码，具有独特的复制能力\n⑥计算机病毒的防范可以从硬件防护、软件防护、日常操作维护三个方面来考虑"
  },
  "KUKE-COMP-P114-1-004": {
    "stem": "下列一组技术中，（ ）是阻止在因特网上“黑客”攻击的一种有效手段。"
  },
  "KUKE-COMP-P115-2-002": {
    "stem": "以下 Internet 应用中违反《中华人民共和国计算机信息系统安全保护条例》的是（ ）。"
  },
  "KUKE-COMP-P115-3-001": {
    "stem": "加强网络道德建设可以制约和规范人们的信息行为，有利于加快信息安全立法的进程、发挥信息安全技术的作用。"
  },
  "KUKE-COMP-P115-3-002": {
    "stem": "《中华人民共和国计算机信息系统安全保护条例》是我国第一个计算机安全法规，也是我国计算机安全工作的总纲。"
  },
  "KUKE-COMP-P111-4-003": {
    "options": {
      "A": "用于预防计算机被火灾烧毁",
      "B": "是对计算机机房采取的防火设施",
      "C": "是Internet与内部网络之间所采取的一种安全措施",
      "D": "用于解决计算机使用者的安全问题"
    }
  },
  "KUKE-COMP-P112-1-012": {
    "options": {
      "A": "防火墙能过滤不安全的服务",
      "B": "防火墙能防止从LAN内部攻击",
      "C": "防火墙能限制用户访问某些特殊站点",
      "D": "防火墙能有效记录Internet上的活动"
    }
  },
  "KUKE-COMP-P112-1-015": {
    "options": {
      "A": "对数据定期进行备份",
      "B": "及时安装计算机系统的补丁程序",
      "C": "打开陌生网友留言中的链接",
      "D": "安装正规杀毒软件并定期升级"
    }
  },
  "KUKE-COMP-P114-1-002": {
    "options": {
      "A": "偶然事故没有明显的恶意企图和目的",
      "B": "网络硬件的安全隐患属于网络结构隐患",
      "C": "使用指纹识别技术可以保证个人信息的绝对安全",
      "D": "Internet病毒可通过E-mail进行传播"
    }
  },
  "BLUE-FOREST-NUMBER-20261124-QA-01": {
    "verifiedAnswer": "D",
    "sourceAnswer": "D",
    "choiceReview": true,
    "autoGradeDisabled": false,
    "sourceGradingDispute": false,
    "analysis": "旧制一斤等于十六两，满十六两进一斤，所以选 D（十六进制）。半斤恰好等于八两。"
  }
};
  for (const [id, fields] of Object.entries(checked)) patches[id] = { ...patches[id], ...fields };
})();
