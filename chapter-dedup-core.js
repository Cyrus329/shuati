'use strict';
(() => {
  // Preserve punctuation, signs and spaces inside code and formulae.
  const exact = value => String(value ?? '').normalize('NFC').replace(/\r\n?/g,'\n').trim();
  const imageCue = /如图|下图|上图|下表|如下所示|所示图|图中|图示|看图|见图|如表|根据材料|根据上文|<img\b|!\[/i;

  function signature(q, choiceKey) {
    if (!['计算机','高等数学'].includes(q.subject) || q.autoGradeDisabled || q.sourceGradingDispute ||
        q.unusableSource || q.issue || q.questionImage || q.stemImage ||
        (q.optionImages && Object.keys(q.optionImages).length)) return null;
    const stem = exact(q.stem);
    if (stem.length < 10 || imageCue.test(stem)) return null;
    const options = Object.entries(q.options || {}).map(([letter,value]) => [letter,exact(value)]);
    const values = options.map(([,value]) => value);
    if (values.some(value => !value) || new Set(values).size !== values.length) return null;
    const answer = options.length
      ? [...choiceKey(q)].map(letter => options.find(([key]) => key === letter)?.[1]).sort()
      : [exact(q.verifiedAnswer || q.sourceAnswer)];
    if (!answer.length || answer.some(value => !value)) return null;
    return {key:JSON.stringify([q.subject,q.type,stem,values.sort(),answer]), options};
  }

  function mergeCustom(groups, customIds, choiceKey) {
    const remaps = new Map();
    if (!customIds.size) return remaps;
    const candidates = [];
    const candidateStems = new Set();
    const index = new Map();
    for (const [id, members] of groups) {
      const onlyCustom = members.length===1 && customIds.has(members[0].id);
      if (onlyCustom) {
        const match = signature(members[0], choiceKey);
        if (match){
          candidateStems.add(exact(members[0].stem));
          candidates.push([id,members,match]);
        }
      }
    }
    if (!candidates.length) return remaps;
    for (const members of groups.values()) {
      const onlyCustom = members.length===1 && customIds.has(members[0].id);
      if (onlyCustom || !candidateStems.has(exact(members[0].stem))) continue;
      const match = signature(members[0], choiceKey);
      if (match && !index.has(match.key)) index.set(match.key,{members,options:match.options});
    }
    for (const [id, members, match] of candidates) {
      const question = members[0];
      const target = index.get(match.key);
      if (!target) {
        index.set(match.key,{members,options:match.options});
        continue;
      }
      const rep = target.members[0].id;
      const letters = new Map(target.options.map(([letter,value]) => [value,letter]));
      const order = Object.fromEntries(match.options.map(([letter,value]) => [letter,letters.get(value)]));
      if (Object.entries(order).some(([from,to]) => from!==to)) {
        if (!remaps.has(rep)) remaps.set(rep,{});
        remaps.get(rep)[question.id]=order;
      }
      target.members.push(question);
      groups.delete(id);
    }
    return remaps;
  }
  const api={mergeCustom};
  if (typeof module!=='undefined') module.exports=api;
  if (typeof window!=='undefined') window.ChapterDedupCore=api;
})();
