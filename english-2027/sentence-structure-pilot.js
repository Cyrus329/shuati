'use strict';
(() => {
  // The first subchapter of 基础语法. EN136 point and blank IDs remain stable.
  const id = 'section-01-01';
  const pointPrefix = 'EN-01-01-';
  const groups = [
    {
      id:'sentence-components',
      title:'句子成分',
      introduction:'读句子先找谓语，再找它所说明的主语。看清主语和谓语之后，再问动作涉及谁、说明了谁的状态，以及哪些成分只是补充说明。这样可以先抓住主干，再理解其余信息。',
      points:['001','002','003','004','005'],
    },
    {
      id:'sentence-parts',
      title:'五大基本句型',
      introduction:'句型取决于动词在当前句子里的用法。比如 look 在 He looks tired. 中是系动词，tired 说明主语的状态。look 在 He looked at me. 中表示“看”，at me 是介词短语。',
      points:['008'],
    },
    {
      id:'sentence-kinds',
      title:'句子用途与分句关系',
      introduction:'“基本句型”看单个分句的主干，“并列句、复合句”看整个句子由哪些分句构成，“陈述、疑问、祈使、感叹”则看说话的用途。三种判断可以同时使用。',
      points:['006','007','009'],
    }
  ];

  const examples = {
    '001':'在 It is important to read the question carefully. 中，It 占据主语位置，to read the question carefully 才是句子实际谈论的内容。读长句时，可以先把后面的不定式还原出来理解。',
    '002':'完整谓语举例：They have finished the work. 中 have finished 是完整谓语，the work 是宾语。试比较 The soup tastes good.（good 说明主语）和 She tasted the soup.（the soup 是动作的对象）。',
    '003':'对照：a red bag 中 red 修饰 bag；the bag on the desk 中 on the desk 也修饰 bag。两处的修饰语位置不同，作用相同。',
    '004':'对照：The books on the desk are mine. 中 on the desk 限定 books。I left the books on the desk. 中 on the desk 说明“放”的位置。判断时先看这个短语在回答“哪一些书”还是“放在哪里”。',
    '005':'比较 I found the room empty. 和 My brother, a teacher, lives here. 前句的 empty 说明 the room 的状态，后句的 a teacher 与 My brother 指同一个人。',
    '006':'试比较 Who called you?（who 是主语）和 Who did you call?（who 是宾语，你是主语）。前者直接用 called，后者借助 did，call 用原形。',
    '007':'对照：What a quiet room it is! 的重心是名词短语 a quiet room。How quiet the room is! 的重心是形容词 quiet。两句都用陈述语序。',
    '009':'比较 She opened the window and looked out. 与 She opened the window, and I looked out. 前句的两个动作共用一个主语，后句有两个各自完整的分句。遇到 and 时，先找它究竟连接什么。',
  };
  const patterns = [
    ['主语＋谓语','Birds fly.','fly 作谓语，句子已有完整主干。'],
    ['主语＋谓语＋宾语','I enjoy music.','music 是 enjoy 的宾语。'],
    ['主语＋系动词＋表语','The sky grew dark.','dark 说明天空的状态。'],
    ['主语＋谓语＋间接宾语＋直接宾语','She gave me a book.','me 是接受者，a book 是所给的事物。'],
    ['主语＋谓语＋宾语＋宾语补足语','They painted the door blue.','blue 补充说明 door，the door was blue。']
  ];

  const foundationNotes = {
    '001':'天气、时间等表达通常也需要主语。教材和课堂笔记用 It is very hot today. 说明这一点。It 在这里占主语位置，没有具体所指。对比 Directing a movie takes time.，主语是整个动名词短语 Directing a movie。',
    '002':'课堂笔记把谓语按构成对照。I swim every day. 中 swim 单独作谓语，I can swim well. 中 can swim 一起作谓语，The book was written by Lu Xun. 中 was written 一起作谓语。先圈出完整谓语，再判断宾语和表语。',
    '003':'教材列出的宾语形式可以放在同一组例句中辨认。I love music. 的宾语是名词 music，They want to go shopping. 的宾语是不定式短语，We enjoy watching movies. 的宾语是动名词短语，I know what he likes. 的宾语是从句。',
    '005':'教材用 We elected him president. 和 The news made her sad. 说明宾补可以由名词或形容词充当。把宾语和宾补连起来检验，him 与 president 指同一人，her 是处于 sad 这种状态的人。',
    '008':'课堂笔记用 My mom made me a dress. 对照 My mom made a dress for me.，两句都说明为谁做了什么。再看 The noise made me mad.，mad 描述 me 的状态，所以这里是宾补。判断及物与不及物也要回到句子本身，如 The train arrived. 可以独立成句，说到达地点时用 arrived in Chongqing。',
    '009':'课堂笔记用 I didn’t finish the composition because I didn’t have enough time. 展示原因从句。先找两组主谓 I didn’t finish 和 I didn’t have，再看 because 引出的分句依附于主句，整个句子是复合句。',
  };

  const cues = {
    '001':[1,'形式主语'],
    '002':[1,'系动词后'],
    '003':[0,'名词、代词'],
    '004':[0,'整个句子'],
    '005':[2,'逻辑主谓关系'],
    '006':[4,'原形'],
    '007':[1,'动词原形'],
    '008':[2,'接受者与事物'],
    '009':[0,'独立分句']
  };

  function cueFor(point, lines) {
    const [index,answer]=cues[point.id.slice(-3)];
    const start=lines[index].indexOf(answer);
    if(start<0)throw new Error('句子结构样板找不到指定的挖空位置：'+point.id);
    return {id:point.id+'/pilot-'+index,index,start,answer};
  }

  function render(read, h, filter) {
    return groups.map(group => {
      const prose = group.points.map(n => read(pointPrefix+n, examples[n] || '')).join('');
      if (!prose) return '';
      const table = group.id==='sentence-parts' && !filter ?
        `<div class="sentence-pilot-table"><table><thead><tr><th scope="col">基本结构</th><th scope="col">英文例句</th><th scope="col">判别要点</th></tr></thead><tbody>${patterns.map(([pattern,example,note])=>`<tr><th scope="row">${h(pattern)}</th><td><span lang="en">${h(example)}</span></td><td>${h(note)}</td></tr>`).join('')}</tbody></table></div>` : '';
      return `<section class="sentence-pilot-unit" id="${group.id}"><h4>${h(group.title)}</h4>${filter?'':`<p>${h(group.introduction)}</p>`}${table}${prose}</section>`;
    }).join('');
  }

  window.EN136SentenceStructurePilot = {id,groups,render,cueFor,foundationNotes,patterns};
})();
