'use strict';

(() => {
  const speech = window.speechSynthesis;
  const core = window.ComputerSpeechCore;
  const lecture = document.body.classList.contains('lecture-minimal');
  const targets = lecture
    ? [['computerSpecialView', '.computer-paper .wu-source-text, .computer-paper .cloze-paragraph']]
    : [
      ['gong8BookText', 'section h2, section h3, section h4, section p, section .literal:not(.page-number)'],
      ['mathM115View', '.computer-paper .cloze-paragraph, .computer-paper .math-point-title'],
      ['readingView', '#readBody .read-english, #readBody .sentence-study .sentence-original, #readBody [data-sentence]']
    ];
  const excluded = 'summary, button:not(.read-click-word):not(.computer-blank):not(.wu-answer-btn):not(.gong8-core-blank), input, select, sup, [hidden], .hidden, [aria-hidden="true"], .MathJax';
  const symbols = {'＝':'等于','=':'等于','≠':'不等于','≤':'小于等于','≥':'大于等于','∞':'无穷','∫':'积分','√':'根号','×':'乘','÷':'除以','→':'趋于','∈':'属于'};
  let active;

  function spokenText(node, reading) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('.computer-blank:not(.is-revealed), .wu-answer-btn[aria-expanded="false"], .gong8-core-blank[aria-expanded="false"], .wu-answer-btn[aria-pressed="false"]').forEach(blank => {
      blank.replaceWith(document.createTextNode('，填空，'));
    });
    copy.querySelectorAll(excluded).forEach(control => control.remove());
    const content = copy.textContent.replace(/\s+/g, ' ').trim();
    if (node.classList.contains('literal') && /^\d+$/.test(content)) return '';
    return reading ? content : core.pronounce(content).replace(/[＝=≠≤≥∞∫√×÷→∈]/g, s => ' ' + symbols[s] + ' ');
  }

  function stop(message = '已停止') {
    if (!active) return;
    const {play, pause, status, halt, readingNode} = active;
    readingNode?.classList.remove('study-speech-current');
    active = null;
    speech.cancel();
    play.disabled = false;
    pause.disabled = halt.disabled = true;
    pause.textContent = '暂停';
    status.textContent = message;
  }

  function mount(host, selector) {
    const book = host.id === 'gong8BookText';
    const header = book ? document.querySelector('header') : null;
    if (!host.firstElementChild || (header || host).querySelector('[data-study-speech]')) return;
    const toolbar = document.createElement('div');
    toolbar.dataset.studySpeech = '';
    toolbar.className = 'computer-cloze-toolbar';
    toolbar.style.cssText = 'display:flex;flex-wrap:wrap;align-items:center;gap:.6rem;padding:.65rem;margin-bottom:.6rem';
    toolbar.innerHTML = '<strong>语音模式</strong><button class="btn neutral" type="button">朗读</button><button class="btn neutral" type="button" disabled>暂停</button><button class="btn neutral" type="button" disabled>停止</button><label>语速 <select><option value="0.75">0.75×</option><option value="1" selected>1×</option><option value="1.25">1.25×</option></select></label><span role="status"></span>';
    const [play, pause, halt] = toolbar.querySelectorAll('button');
    const speed = toolbar.querySelector('select');
    const status = toolbar.querySelector('[role="status"]');
    const reading = host.id === 'readingView';
    if (book) {
      play.textContent = '从这里朗读';
      speed.add(new Option('1.5×', '1.5'));
      speed.add(new Option('1.75×', '1.75'));
      speed.add(new Option('2.0×', '2'));
    }

    play.onclick = () => {
      if (!speech || !core) {
        status.textContent = '当前浏览器无法朗读';
        return;
      }
      stop();
      const nodes = [...host.querySelectorAll(selector)].filter(node => node.getClientRects().length);
      const blocks = nodes.filter(node => !nodes.some(other => other !== node && other.contains(node)));
      const selection = book ? window.getSelection() : null;
      const selected = selection && !selection.isCollapsed && selection.rangeCount
        ? selection.getRangeAt(0).startContainer : null;
      const selectedIndex = selected ? blocks.findIndex(node => node.contains(selected)) : -1;
      const line = Math.max(0, header?.getBoundingClientRect().bottom || 0) + 8;
      const visibleIndex = book ? blocks.findIndex(node => node.getBoundingClientRect().bottom > line) : 0;
      const start = selectedIndex >= 0 ? selectedIndex : Math.max(0, visibleIndex);
      const queue = blocks.slice(start).flatMap(node =>
        core.chunks(spokenText(node, reading)).map(text => ({text, node})));
      if (!queue.length) {
        status.textContent = '当前页面没有可朗读的正文';
        return;
      }
      const session = {host, toolbar, play, pause, status, halt};
      active = session;
      play.disabled = true;
      pause.disabled = halt.disabled = false;
      let index = 0;
      function next() {
        if (active !== session) return;
        if (!toolbar.isConnected || host.classList.contains('hidden')) return stop();
        if (index >= queue.length) return stop('朗读完成');
        const {text, node} = queue[index++];
        if (book && session.readingNode !== node) {
          session.readingNode?.classList.remove('study-speech-current');
          node.classList.add('study-speech-current');
          session.readingNode = node;
        }
        const item = new SpeechSynthesisUtterance(text);
        const chinese = !reading && /\p{Script=Han}/u.test(text);
        item.lang = chinese ? 'zh-CN' : 'en-US';
        const voices = speech.getVoices();
        const voice = chinese ? core.chooseVoice(voices) : voices.find(v => /^en[-_]us$/i.test(v.lang));
        if (voice) item.voice = voice;
        item.rate = Number(speed.value);
        item.onend = next;
        item.onerror = () => {
          if (active === session) stop('朗读中断，请检查浏览器语音设置');
        };
        session.utterance = item;
        status.textContent = '朗读中 · ' + index + ' / ' + queue.length;
        speech.speak(item);
      }
      next();
    };
    pause.onclick = () => {
      if (speech.paused) {
        speech.resume();
        pause.textContent = '暂停';
      } else {
        speech.pause();
        pause.textContent = '继续';
      }
    };
    halt.onclick = () => stop();
    if (header) {
      toolbar.style.cssText = 'display:inline-flex;flex-wrap:wrap;align-items:center;gap:.35rem';
      header.append(toolbar);
      const style = document.createElement('style');
      style.textContent = '#gong8BookText .study-speech-current { background-color: #dcebd7; }';
      document.head.append(style);
    } else {
      (host.querySelector(reading ? '.read-mode-buttons' : '.computer-paper') || host).prepend(toolbar);
    }
  }

  for (const [id, selector] of targets) {
    const host = document.getElementById(id);
    if (!host) continue;
    mount(host, selector);
    new MutationObserver(() => {
      if (active?.host === host && !active.toolbar.isConnected) stop();
      mount(host, selector);
    }).observe(host, {childList: true, subtree: true});
  }
  window.addEventListener('journal-view-change', event => {
    stop();
    for (const frame of document.querySelectorAll('#englishEN136View iframe')) {
      if (event.detail.view !== 'englishEN136') frame.contentWindow?.postMessage('stop-study-speech', '*');
    }
  });
  window.addEventListener('message', event => {
    if (lecture && event.source === window.parent && event.data === 'stop-study-speech') stop();
  });
  document.addEventListener('change', event => {
    if (event.target.id === 'readGroup') stop();
  });
  window.addEventListener('pagehide', () => stop());
})();