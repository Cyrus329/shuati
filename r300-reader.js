'use strict';
(() => {
  const key = 'personal-study-r300-v1';
  const pdf = 'computer-2027/R300.pdf';
  const total = 2286;
  const pageUrl = page => pdf + '#page=' + page;
  let state = {page: 6, flags: []};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && Number.isInteger(saved.page) && saved.page >= 1 && saved.page <= total && Array.isArray(saved.flags)) state = saved;
  } catch {}
  function openStore() {
    return new Promise((resolve,reject) => {
      const request = indexedDB.open(key,1);
      request.onupgradeneeded = () => request.result.createObjectStore('progress');
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }
  let storeReady;
  function store() { return storeReady ||= openStore(); }
  let mounting = false;
  async function open() {
    if (mounting || document.getElementById('r300View').firstChild) return;
    mounting = true;
    try {
      const db = await store();
      const saved = await new Promise((resolve,reject) => {
        const request = db.transaction('progress').objectStore('progress').get('state');
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
      });
      if (saved?.updatedAt > (state.updatedAt || 0)) state = saved;
    } catch {}
    try { mount(); } finally { mounting = false; }
  }
  function mount() {
    const host = document.getElementById('r300View');
    if (host.firstChild) return;
    host.innerHTML = `<header class="computer-heading"><p class="eyebrow">COMPUTER STUDY</p><h2>2027的新版</h2><p>点击编号看答案 · 标记“不太会”，方便集中复习</p></header>
      <div class="computer-chapters" id="r300Chapters"></div>
      <div class="computer-mode"><button type="button" class="btn neutral" id="r300Whole">查看整章知识点</button><span id="r300ModeLabel">单节精练</span></div>
      <div class="computer-layout">
        <aside id="r300ChapterContents" class="computer-index" aria-label="本章目录"></aside>
        <article class="computer-paper">
          <div class="computer-section-title"><span id="r300SectionNumber"></span><h3 id="r300SectionTitle"></h3></div>
          <button type="button" class="study-stamp computer-reviewed" id="r300Reviewed"><i aria-hidden="true">▣</i><span><strong id="r300ReviewLabel"></strong><small>复习完本节后点一下</small></span></button>
          <div id="r300Speech"></div>
          <div class="computer-cloze-toolbar"><div><button type="button" class="btn neutral" id="r300Recall">显示本节答案</button><button type="button" class="mini-link" id="r300Flag">标记不太会</button></div></div>
          <div id="r300TextPage" class="computer-text"></div>
          <label class="input-row"><span>本页笔记 · 自动保存</span><textarea id="r300Notes" rows="3"></textarea></label>
          <div class="computer-bottom"><button type="button" class="btn neutral" id="r300Prev">← 上一页</button><button type="button" class="btn neutral" id="r300Next">下一页 →</button></div>
          <details id="r300Controls"><summary>全书索引与原 PDF</summary>
            <div id="r300Sections"></div>
            <label>PDF 页码 <input aria-label="PDF 页码" id="r300Page" type="number" min="1" max="2286" required></label>
            <button type="button" class="btn neutral" id="r300Jump">跳转</button>
            <a id="r300PdfLink" target="_blank" rel="noopener">打开原 PDF ↗</a>
            <p id="r300Status" role="status"></p>
          </details>
        </article>
      </div>`;
    const el = id => document.getElementById(id);
    const field = el('r300Page');
    const viewer = el('r300TextPage');
    const points = Object.values(window.R300Index)[0];
    const specials = Object.values(window.R300Index)[1];
    const chapters = [...points.filter(row => row[0] === 1), ...specials.filter(row => /^专题/.test(row[1]))];
    const chapterEnd = index => index === 13 ? 278 : index === 20 ? 672 : chapters[index+1][2];
    let currentChapter = -1, whole = false, recall = true;
    let blankNo = 0;
    state.reviewed ||= [];
    state.notes ||= {};
    const chapterButtons = chapters.map(([,title,page]) => {
      const control = button(title,page);
      control.className = 'btn neutral';
      const group = element('div','','computer-chapter-group');
      group.append(control);
      el('r300Chapters').append(group);
      return control;
    });
    function element(tag, text, className) {
      const item = document.createElement(tag);
      if (text) item.textContent = text;
      if (className) item.className = className;
      return item;
    }
    function paintPage(page, target, startTitle = '') {
      const [rawBlocks, links] = window.R300Text[page-1];
      const normalized = value => value.replace(/[\s·・]/g,'');
      const sectionStart = startTitle ? rawBlocks.findIndex(block => {
        const line = block[0].map(([text])=>text).join('');
        return normalized(line).startsWith(normalized(startTitle));
      }) : -1;
      const blocks = sectionStart > 0 ? rawBlocks.slice(sectionStart) : rawBlocks;
      if (whole) target.append(element('h4', '第 ' + page + ' 页'));
      if (!blocks.length) target.append(element('p','此页为图版或扫描资料，可打开正式 PDF 查阅。'));
      for (const block of blocks) {
        const paragraph = element('p', '', 'r300-paragraph');
        for (const line of block) {
          const lineEl = element('span');
          for (const [text,style] of line) {
            const span = element(style === 2 ? 'strong' : 'span',text,style === 1 ? 'r300-red' : '');
            if (recall && style === 1 && text.trim().length >= 2) {
              const reveal = element('button','〔' + (++blankNo) + '〕','mini-link r300-blank');
              reveal.type = 'button';
              reveal.setAttribute('aria-label','显示红字');
              reveal.onclick = () => { reveal.replaceWith(span); mountSpeech(state.page); };
              lineEl.append(reveal);
            } else lineEl.append(span);
          }
          paragraph.append(lineEl);
        }
        target.append(paragraph);
      }
      if (!links.length) return;
      const menu = element('details','','r300-page-links');
      menu.append(element('summary','本页索引与出处'));
      if (page === 9 || page === 2268) menu.open = true;
      for (const [title,dest] of links) {
        if (Number.isInteger(dest)) {
          const label = page === 9 && dest === 2268 ? '灵晟（LineShine）红字订正 · T01' : page === 2268 && dest === 9 ? '返回 03 著名计算机' : title;
          menu.append(button((label || '跳转') + ' · 第 ' + dest + ' 页', dest));
        } else {
          const link = element('a',title || '打开出处');
          link.href = dest;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          menu.append(link);
        }
      }
      target.append(menu);
    }
    function paintReading() {
      const page = state.page;
      currentChapter = chapters.findIndex((row,i) => page >= row[2] && page < chapterEnd(i));
      chapterButtons.forEach((control,i) => {
        control.classList.toggle('primary',i === currentChapter);
        control.classList.toggle('neutral',i !== currentChapter);
        control.setAttribute('aria-pressed',String(i === currentChapter));
      });
      const chapter = chapters[currentChapter];
      const toc = el('r300ChapterContents');
      toc.replaceChildren(element('p','本章目录'));
      let heading = null;
      if (chapter) {
        const peers = currentChapter < 14 ? points.filter(row => row[0] === 2 && row[2] >= chapter[2] && row[2] < chapterEnd(currentChapter)) : specials.filter(row => /^专题/.test(row[1]));
        const entries = currentChapter < 14 ? [[1,'章节导读',chapter[2]],...peers] : peers;
        for (const [level,title,dest] of entries) {
          const [,number,name] = title.match(/^(\d{2})\s+(.+)$/) || ['',level===1?'导读':'',title];
          const control = button('',dest);
          control.className = 'computer-section' + (dest === page ? ' selected' : '');
          control.append(element('span',number),element('strong',name),element('small',state.reviewed.includes(dest)?'✓ 已复习完':''));
          toc.append(control);
          if (dest === page && !heading) heading = [number,name];
        }
      }
      const layoutButton = el('r300Whole');
      layoutButton.disabled = !chapter;
      layoutButton.textContent = whole && chapter ? '切换单节精练' : '查看整章知识点';
      el('r300ModeLabel').textContent = whole ? '整章阅读' : '单节精练';
      const indexed = Object.values(window.R300Index).flat().find(row => row[2] === page);
      el('r300SectionTitle').textContent = whole && chapter ? chapter[1] : heading?.[1] || indexed?.[1] || '资料阅读';
      el('r300SectionNumber').textContent = chapter ? chapter[1].split(' ')[0] + ' / ' + (heading?.[0] || page) : '第 ' + page + ' 页';
      blankNo = 0;
      viewer.replaceChildren();
      if (whole && chapter) {
        for (let i=chapter[2];i<chapterEnd(currentChapter);i++) {
          const part = element('section','','computer-chapter-unit');
          paintPage(i,part);
          viewer.append(part);
        }
      } else {
        paintPage(page,viewer,heading?.[0] && heading[0]!=='导读' ? heading.join(' ') : '');
      }
      const reviewed = state.reviewed.includes(page);
      el('r300ReviewLabel').textContent = reviewed ? '✓ 已复习完' : '标记已复习完';
      el('r300Reviewed').setAttribute('aria-pressed',String(reviewed));
      el('r300Notes').value = state.notes[page] || '';
      mountSpeech(page);
    }
    function mountSpeech(page) {
      if (!window.ComputerSpeech) return;
      const text = [...viewer.querySelectorAll('.r300-paragraph')].map(p => p.textContent.replace(/〔\d+〕/g,'空')).join('\n');
      window.ComputerSpeech.attachText('r300-' + page,'第 ' + page + ' 页',text,el('r300Speech'));
    }
    function save() {
      state.updatedAt = Date.now();
      const snapshot = JSON.stringify(state);
      try { localStorage.setItem(key,snapshot); return; } catch {}
      store().then(db => new Promise((resolve,reject) => {
        const tx = db.transaction('progress','readwrite');
        tx.oncomplete = resolve;
        tx.onerror = tx.onabort = () => reject(tx.error);
        tx.objectStore('progress').put(JSON.parse(snapshot),'state');
      })).catch(() => { el('r300Status').textContent = '浏览器未能保存阅读进度。'; });
    }
    function paintFlag() {
      const active = state.flags.includes(state.page);
      el('r300Flag').textContent = active ? '取消不太会标记' : '标记不太会';
      el('r300Flag').setAttribute('aria-pressed', String(active));
      const marked = el('r300Marked');
      marked.replaceChildren(...state.flags.map(page => button('第 ' + page + ' 页', page)));
    }
    function go(page, persist = true) {
      if (!Number.isInteger(page) || page < 1 || page > total) { field.reportValidity(); return; }
      state.page = page;
      field.value = page;
      whole = false;
      paintReading();
      el('r300PdfLink').href = pageUrl(page);
      el('r300Prev').disabled = page === 1;
      el('r300Next').disabled = page === total;
      el('r300Status').textContent = '当前定位：第 ' + page + ' 页';
      paintFlag();
      if (persist) save();
    }
    function button(title, page) {
      const item = document.createElement('button');
      item.type = 'button';
      item.className = 'mini-link';
      item.textContent = title;
      item.onclick = () => {
        go(page);
        el('r300SectionTitle').scrollIntoView({block:'nearest'});
      };
      return item;
    }
    for (const [title, entries] of Object.entries({...window.R300Index, '不太会': []})) {
      const detail = document.createElement('details');
      detail.className = 'computer-heading';
      const summary = document.createElement('summary');
      summary.textContent = title;
      const list = document.createElement('div');
      if (title === '不太会') list.id = 'r300Marked';
      detail.append(summary, list);
      detail.ontoggle = () => {
        if (detail.open && !list.firstChild) {
          for (const [, label, page] of entries) {
            const row = document.createElement('div');
            row.append(button(label + ' · 第 ' + page + ' 页', page));
            list.append(row);
          }
        }
      };
      el('r300Sections').append(detail);
    }
    el('r300Prev').onclick = () => go(state.page - 1);
    el('r300Next').onclick = () => go(state.page + 1);
    el('r300Jump').onclick = () => go(field.valueAsNumber);
    field.onkeydown = event => { if (event.key === 'Enter') go(field.valueAsNumber); };
    el('r300Flag').onclick = () => {
      state.flags = state.flags.includes(state.page) ? state.flags.filter(page => page !== state.page) : [...state.flags, state.page];
      paintFlag();
      save();
    };
    el('r300Recall').onclick = () => {
      recall = !recall;
      window.ComputerSpeech?.cancel();
      el('r300Recall').textContent = recall ? '显示本节答案' : '全部遮住';
      paintReading();
    };
    el('r300Whole').onclick = () => { whole = !whole; paintReading(); };
    el('r300Reviewed').onclick = () => {
      state.reviewed = state.reviewed.includes(state.page) ? state.reviewed.filter(p => p !== state.page) : [...state.reviewed,state.page];
      save();
      paintReading();
    };
    el('r300Notes').oninput = event => { state.notes[state.page] = event.target.value; save(); };
    go(state.page, false);
  }
  window.R300Reader = {open};
})();
