// v70 B187 2026-09-22：永久关闭旧 B168 强制防回退；保留正常自动保存、主快照与上一份快照。
// v70 B178 2026-09-19：新增四级固定搭配专项48条；复用已有ID/进度，仅缺失搭配新增独立专项记录。
// v70 B177 2026-09-18：导入 Unit 10 Lesson 3/4 截图词汇与四级翻译政治/经济词组；仅合并内置元数据，绝不重置用户进度。
// v70 B176 2026-09-18：修复 B175 仍会被“陈旧 guard meta”误报回退。硬保护只信任 IndexedDB 中实际安全快照 summary + 黄金基线；localStorage guard meta 不再作为拦截依据，并自动纠正陈旧元数据。
// v70 B175 2026-09-18：修复进度防回退误报；8229已学习/153小时等核心进度正常时，不再因辅助历史天数暂少而阻止保存。
// v70 B173 2026-09-16：修复撤回上一条受冷却/统计副作用影响的问题；拼写训练增加手动“已掌握”；保留B172全部功能。
// v70 B170 2026-09-16：拼写训练中文释义显示修复；B169 大容量/快速存档保护逻辑保持不变。
// v70 B169 2026-09-16：修复“快速存档空间不足”。localStorage 仅保存黄金基线后的增量快照，完整进度继续写入 IndexedDB；快速存档失败不再干扰真实大容量存档。
// v70 B168 2026-09-16：加入黄金基线自动恢复 + 滚动安全快照 + 灾难性回退拦截；代码升级不得覆盖真实学习进度。
// v70 B142 2026-09-08：导入蓝色森林65并续补四级核心Unit 9 Lesson 2；升级内置包键，不重置旧学习进度。
// v70 B132 2026-08-31：按用户要求移除四级听力分类与听力专属词；保留其他词库ID和真实学习进度，并兼容旧听力别名迁移。
// v70 B126 2026-08-30：安全结构去重 + 30词快速复盘；旧ID通过别名合并，绝不重置主学习进度、全词独立练习或Peppa进度。
// v70 B121 2026-08-29：小猪佩奇第一集全量台词与裸听进度升级；主词库与训练逻辑不变。
// v70 B120 2026-08-28：小猪佩奇专区发音训练升级；主词库与训练逻辑不变。
// v70 B119 2026-08-28：新增小猪佩奇英语专区备份接入；不修改原词库与训练进度。
// v70 B118 2026-08-28：新增四级听力3；保持B117全局去重、B108快速切词与B107连续发音逻辑。
// v70 B117 2026-08-28：全词库安全去重归并；同词/同短语统一为一个学习记录，尾部 sb./sth. 占位变体与 spend 近同模板统一；旧ID通过别名迁移到主ID；四次听写仍独立。
// v70 B116 2026-08-28：新增四级翻译 3「冬至」；仅刷新内置词库包版本，不改训练逻辑。
// v70 B113 2026-08-27：新增四级听力2；仅补充听力分组顺序映射，确保跨听力组复用同一ID时各组仍按原资料顺序。
// v70 B112 2026-08-27：补齐英文词/短语缺失音标；已有人工音标不覆盖；卡片不再用“点击音频”冒充音标。
// v70 B109 2026-08-27：仅更新内置词库包版本键以接收本次导词；学习/评分/独立练习逻辑不变。
// v70 B108 2026-08-26：修复“记完/会了”切词迟滞；评分热路径只做一次必要队列计算，直接使用评分前锁定的下一词；发音预热不再扫描全词库；打卡/复习动作/记忆统计改为卡片切换后的批量静默落盘；不改词库与任何学习进度规则。
// v70 B107 2026-08-26：修复词典发音断断续续；真实音频不再低音量牺牲起播，改为充分缓冲后配合本地静音 WAV 唤醒输出，缓冲不足自动走系统自然音兜底；不改词库与学习进度。
// v70 B106 2026-08-26：新增四级听力分区，并把四级/四级核心/四级听力在资料与进度入口归为“四级”大类；不改独立练习进度。
// v70 B101 2026-08-25：修复四级核心同族卡渲染中的 family 未定义异常；该异常会在评分后切到四级核心词时中断页面刷新，表现为“按钮执行失败/仍停在上一词”。不改词库、评分前进逻辑与全词独立练习进度。
const STORAGE_KEY = "word-memory-phrases220-b225-shell:v1";
const MOBILE_DB_NAME = "word-memory-phrases220-b225-shell-mobile:v1";
const MOBILE_DB_VERSION = 1;
const MOBILE_DB_STORE = "snapshots";
const MOBILE_DB_PRIMARY_KEY = "words-primary";
const MOBILE_DB_PREVIOUS_KEY = "words-previous";
const B168_GUARD_DB_KEY = "b168-progress-guard";
const B168_GUARD_META_KEY = "word-memory-phrases220-b225-shell:progress-guard:v168";
const B169_QUICK_STORAGE_KEY = STORAGE_KEY + ":quick:v169";
const B169_OLD_PACKED_STORAGE_KEY = STORAGE_KEY + ":packed:v163";
const B169_QUICK_MAX_CHARS = 1400000; // 约 1.4M 字符，远低于常见 localStorage 配额；超出时仍以 IndexedDB 完整存档为准。
// B182: personal progress must never ship as an application baseline.
// Every browser/device owns an independent local save unless the user explicitly imports a backup.
const B168_GOLDEN_BASELINE = null;
const B168_GOLDEN_LABEL = "已停用个人黄金基线";
let b168GoldenMergedCount = 0;
let b168GuardBlocked = false;
// B176：只有与 IndexedDB 安全快照绑定的 summary 才能作为新版进度“硬下限”。
// localStorage 的 guard meta 可能来自旧版本/旧 file:// 路径，不能再单独锁死保存。
let b176ValidatedGuardMeta = null;
let mobileDbPromise = null;
let mobileDbHandle = null;
let mobileDbWriteChain = Promise.resolve();
let studyTimeWritePromise = Promise.resolve(false);
let mobileDbHydrated = false;
let wordHydrationFailed = false;
let lastLocalStorageSaveSucceeded = true;
const SETTINGS_KEY = "word-memory-phrases220-b225-shell:settings:v1";
const STUDY_TIME_KEY = "word-memory-phrases220-b225-shell:study-time:v1";
const DAILY_COMPLETED_KEY = "word-memory-phrases220-b225-shell:daily-completed:v1";
const CHECK_IN_KEY = "word-memory-phrases220-b225-shell:check-in:v1";
const REVIEW_ACTIONS_KEY = "word-memory-phrases220-b225-shell:review-actions:v1";
// B068：用户提供的 2026-08-21 存档中可验证的学习基线。
// 仅保存真实打卡日期、动作下限和累计时长；不把词条创建/导入日期当成学习。
// B065：本地 file:// 每换一个版本文件夹，Edge/Chrome 可能把它当成新的本地站点。
// 复习动作因此不能只依赖当前文件路径的 localStorage。
const REVIEW_ACTIONS_BRIDGE_URL = "./review-ledger-bridge.html";
const REVIEW_ACTIONS_BRIDGE_MESSAGE = "word-memory-review-ledger:v1";

const CONTEXT_STUDY_KEY = "word-memory-phrases220-b225-shell:context-study:v1";
const MEMORY_LAB_KEY = "word-memory-phrases220-b225-shell:memory-lab:v1";
// B186: only an explicitly marked profile backup may replace this browser's profile.
const B186_PROFILE_REPLACE_KEYS = [
  STORAGE_KEY, B169_QUICK_STORAGE_KEY, B169_OLD_PACKED_STORAGE_KEY, B168_GUARD_META_KEY,
  STUDY_TIME_KEY, STUDY_TIME_KEY + ":last-good", DAILY_COMPLETED_KEY, CHECK_IN_KEY, REVIEW_ACTIONS_KEY,
  CONTEXT_STUDY_KEY, MEMORY_LAB_KEY, "wordPhrases220B225SpellingLabV2",
  "wordPhrases220B225SpellingLabPendingV2", "wordPhrases220B225SpeedReviewV1",
  "word-memory-phrases220-b225-shell:peppa-zone:v1",
];

// B117：旧重复词条 ID 只作为迁移别名存在，不再作为第二条学习记录显示。
function canonicalBuiltinAliasId(id = "") {
  const key = normalizeText(id);
  if (!key) return key;
  const aliases = window.WORD_MEMORY_ID_ALIASES && typeof window.WORD_MEMORY_ID_ALIASES === "object" ? window.WORD_MEMORY_ID_ALIASES : {};
  const alias = normalizeText(aliases[key] || "");
  if (alias) return alias;
  // B132：四级听力已整体下线。未映射到其他现存词条的旧听力 ID 直接退休，
  // 防止旧 JSON / IndexedDB / 全词独立练习会话把已删除听力词重新带回来。
  if (/^cet4-listening-/.test(key)) return "";
  return key;
}

// B117：只做“安全同词”归并：大小写/尾部标点、末尾 sb./sth. 占位写法，以及用户明确指出的 spend 模板。
// 不把普通同义词、不同语法结构或四次听写合并。
function builtinDedupeTermKey(term = "") {
  let raw = normalizeText(window.GrammarLabels.canonical(term)).normalize("NFKC").toLowerCase().replace(/[’‘`]/g, "'");
  raw = raw.replace(/\b(sb|sth)\s*\./g, "$1").replace(/[。．.]+$/g, "").replace(/\s+/g, " ").trim();
  if (/^what(?:'s| is) wrong with(?:\s*(?:\.{1,}|…|\?|？))*$/.test(raw)) return "what's wrong with";
  raw = raw.replace(/\s*(?:[.!?。！？…])+$/u, "").trim();
  const multiword = raw.split(/\s+/).filter(Boolean).length > 1;
  if (multiword) {
    raw = raw.replace(/\b(?:someone|somebody)\b/g, "sb").replace(/\bsomething\b/g, "sth");
  }
  const spendOn = new Set(["spend on", "spend time/money on sth"]);
  const spendDoing = new Set([
    "spend...in doing",
    "spend time/money doing sth",
    "sb spends time/money (in) doing",
    "sb spends time/money (in) doing sth",
  ]);
  if (spendOn.has(raw)) return "spend time/money on sth";
  if (spendDoing.has(raw)) return "spend time/money (in) doing sth";
  const tail = raw.match(/^(.*\S)\s+(?:sth|sb)$/);
  if (tail && tail[1].trim().split(/\s+/).length >= 2) return tail[1].trim();
  return raw;
}

let dailyCompletedStore = loadDailyCompletedStore();
let checkInStore = loadCheckInStore();
let reviewActionStore = loadReviewActionStore();
let reviewActionBridgeFrame = null;
let reviewActionBridgeReady = false;
let reviewActionBridgeSaveTimer = null;
let contextStudyStore = loadContextStudyStore();
let memoryLabStore = loadMemoryLabStore();
try {
  if (localStorage.getItem("word-memory-phrases220-b225-shell:b182-mini-recap-default-off") !== "1") {
    memoryLabStore.flow.autoMiniRecap = false;
    memoryLabStore.flow.completedSinceRecap = 0;
    memoryLabStore.flow.recentIds = [];
    memoryLabStore.flow.recentMiniRecapIds = [];
    memoryLabStore.updatedAt = new Date().toISOString();
    localStorage.setItem(MEMORY_LAB_KEY, JSON.stringify(memoryLabStore));
    localStorage.setItem("word-memory-phrases220-b225-shell:b182-mini-recap-default-off", "1");
  }
} catch {}
let checkInMonthOffset = 0;

function normalizeAbilityStat(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  return {
    correct: Math.max(0, Number(source.correct) || 0),
    wrong: Math.max(0, Number(source.wrong) || 0),
    slow: Math.max(0, Number(source.slow) || 0),
    totalMs: Math.max(0, Number(source.totalMs) || 0),
    lastMs: Math.max(0, Number(source.lastMs) || 0),
    score: Math.max(0, Math.min(100, Number(source.score) || 0)),
    updatedAt: normalizeText(source.updatedAt || ""),
  };
}

function normalizeMemoryLabStore(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  const metrics = {};
  Object.entries(source.metrics && typeof source.metrics === "object" ? source.metrics : {}).forEach(([id, item]) => {
    const canonicalId = canonicalBuiltinAliasId(id);
    if (!canonicalId || !item || typeof item !== "object") return;
    const confusedWith = {};
    Object.entries(item.confusedWith && typeof item.confusedWith === "object" ? item.confusedWith : {}).forEach(([otherId, count]) => {
      const safeCount = Math.max(0, Number(count) || 0);
      const canonicalOtherId = canonicalBuiltinAliasId(otherId);
      if (canonicalOtherId && safeCount) confusedWith[canonicalOtherId] = Math.max(Number(confusedWith[canonicalOtherId]) || 0, safeCount);
    });
    const incoming = {
      recognition: normalizeAbilityStat(item.recognition),
      spelling: normalizeAbilityStat(item.spelling),
      confusedWith,
      resetAt: normalizeText(item.resetAt || ""),
      updatedAt: normalizeText(item.updatedAt || ""),
    };
    const current = metrics[canonicalId];
    if (!current) {
      metrics[canonicalId] = incoming;
      return;
    }
    const mergeAbility = (a, b) => {
      const newer = (b.updatedAt || "") >= (a.updatedAt || "") ? b : a;
      return {
        correct: Math.max(a.correct, b.correct), wrong: Math.max(a.wrong, b.wrong), slow: Math.max(a.slow, b.slow),
        totalMs: Math.max(a.totalMs, b.totalMs), lastMs: newer.lastMs, score: newer.score,
        updatedAt: [a.updatedAt, b.updatedAt].filter(Boolean).sort().pop() || "",
      };
    };
    const mergedConfused = { ...(current.confusedWith || {}) };
    Object.entries(incoming.confusedWith || {}).forEach(([otherId, count]) => { mergedConfused[otherId] = Math.max(Number(mergedConfused[otherId]) || 0, Number(count) || 0); });
    metrics[canonicalId] = {
      recognition: mergeAbility(current.recognition, incoming.recognition),
      spelling: mergeAbility(current.spelling, incoming.spelling),
      confusedWith: mergedConfused,
      resetAt: [current.resetAt, incoming.resetAt].filter(Boolean).sort().pop() || "",
      updatedAt: [current.updatedAt, incoming.updatedAt].filter(Boolean).sort().pop() || "",
    };
  });
  const flowSource = source.flow && typeof source.flow === "object" ? source.flow : {};
  const reports = (Array.isArray(source.reports) ? source.reports : []).slice(-30).map((item) => ({
    id: normalizeText(item?.id || ""),
    type: normalizeText(item?.type || ""),
    label: normalizeText(item?.label || ""),
    startedAt: normalizeText(item?.startedAt || ""),
    endedAt: normalizeText(item?.endedAt || ""),
    completed: Math.max(0, Number(item?.completed) || 0),
    correct: Math.max(0, Number(item?.correct) || 0),
    wrong: Math.max(0, Number(item?.wrong) || 0),
    durationSeconds: Math.max(0, Number(item?.durationSeconds) || 0),
    weakIds: (Array.isArray(item?.weakIds) ? item.weakIds : []).map(canonicalBuiltinAliasId).filter(Boolean).slice(0, 20),
  })).filter((item) => item.id || item.endedAt);
  return {
    version: 1,
    metrics,
    flow: {
      completedSinceRecap: Math.max(0, Number(flowSource.completedSinceRecap) || 0),
      recentIds: (Array.isArray(flowSource.recentIds) ? flowSource.recentIds : []).map(canonicalBuiltinAliasId).filter(Boolean).slice(-10),
      recentMiniRecapIds: (Array.isArray(flowSource.recentMiniRecapIds) ? flowSource.recentMiniRecapIds : []).map(canonicalBuiltinAliasId).filter(Boolean).slice(-30),
      autoMiniRecap: flowSource.autoMiniRecap === true,
    },
    reports,
    updatedAt: normalizeText(source.updatedAt || ""),
  };
}

function loadMemoryLabStore() {
  try {
    return normalizeMemoryLabStore(JSON.parse(localStorage.getItem(MEMORY_LAB_KEY) || "{}"));
  } catch {
    return normalizeMemoryLabStore({});
  }
}

function scheduleDeferredLearningStoreSave(stores = {}) {
  if (stores.checkIn) deferredLearningStoreDirty.checkIn = true;
  if (stores.reviewActions) deferredLearningStoreDirty.reviewActions = true;
  if (stores.memoryLab) deferredLearningStoreDirty.memoryLab = true;
  if (deferredLearningStoreTimer) window.clearTimeout(deferredLearningStoreTimer);
  deferredLearningStoreTimer = window.setTimeout(() => flushDeferredLearningStoreSave(), 120);
}

function flushDeferredLearningStoreSave() {
  if (deferredLearningStoreTimer) {
    window.clearTimeout(deferredLearningStoreTimer);
    deferredLearningStoreTimer = null;
  }
  const dirty = { ...deferredLearningStoreDirty };
  deferredLearningStoreDirty = { checkIn: false, reviewActions: false, memoryLab: false };
  if (dirty.checkIn) saveCheckInStore();
  if (dirty.reviewActions) saveReviewActionStore();
  if (dirty.memoryLab) saveMemoryLabStore();
}

function saveMemoryLabStore(options = {}) {
  memoryLabStore.updatedAt = new Date().toISOString();
  if (options.defer) {
    scheduleDeferredLearningStoreSave({ memoryLab: true });
    return;
  }
  try {
    localStorage.setItem(MEMORY_LAB_KEY, JSON.stringify(normalizeMemoryLabStore(memoryLabStore)));
  } catch {
    // The compact mobile/cloud snapshot also carries this data.
  }
}

function mergeMemoryLabStores(localValue = {}, incomingValue = {}) {
  const localStore = normalizeMemoryLabStore(localValue);
  const incomingStore = normalizeMemoryLabStore(incomingValue);
  const merged = normalizeMemoryLabStore(localStore);
  Object.entries(incomingStore.metrics).forEach(([id, item]) => {
    const current = merged.metrics[id] || { recognition: normalizeAbilityStat(), spelling: normalizeAbilityStat(), confusedWith: {}, resetAt: "", updatedAt: "" };
    const resetAt = [current.resetAt || "", item.resetAt || ""].filter(Boolean).sort().pop() || "";
    const resetTime = Date.parse(resetAt || "") || 0;
    const afterResetStat = (stat) => {
      const safe = normalizeAbilityStat(stat);
      const statTime = Date.parse(safe.updatedAt || "") || 0;
      return resetTime && statTime <= resetTime ? normalizeAbilityStat() : safe;
    };
    const mergeStat = (left, right) => {
      const a = afterResetStat(left);
      const b = afterResetStat(right);
      const newer = (b.updatedAt || "") >= (a.updatedAt || "") ? b : a;
      return {
        correct: Math.max(a.correct, b.correct),
        wrong: Math.max(a.wrong, b.wrong),
        slow: Math.max(a.slow, b.slow),
        totalMs: Math.max(a.totalMs, b.totalMs),
        lastMs: newer.lastMs,
        score: newer.score,
        updatedAt: [a.updatedAt, b.updatedAt].filter(Boolean).sort().pop() || "",
      };
    };
    const currentConfusionValid = !resetTime || (Date.parse(current.updatedAt || "") || 0) > resetTime;
    const incomingConfusionValid = !resetTime || (Date.parse(item.updatedAt || "") || 0) > resetTime;
    const confusedWith = currentConfusionValid ? { ...current.confusedWith } : {};
    if (incomingConfusionValid) {
      Object.entries(item.confusedWith || {}).forEach(([otherId, count]) => {
        confusedWith[otherId] = Math.max(Number(confusedWith[otherId]) || 0, Number(count) || 0);
      });
    }
    merged.metrics[id] = {
      recognition: mergeStat(current.recognition, item.recognition),
      spelling: mergeStat(current.spelling, item.spelling),
      confusedWith,
      resetAt,
      updatedAt: [current.updatedAt, item.updatedAt, resetAt].filter(Boolean).sort().pop() || "",
    };
  });
  const reportsById = new Map();
  [...localStore.reports, ...incomingStore.reports].forEach((report) => {
    const key = report.id || `${report.type}|${report.endedAt}`;
    if (!reportsById.has(key) || (report.endedAt || "") > (reportsById.get(key).endedAt || "")) reportsById.set(key, report);
  });
  merged.reports = [...reportsById.values()].sort((a, b) => (a.endedAt || "").localeCompare(b.endedAt || "")).slice(-30);
  const newerFlow = (incomingStore.updatedAt || "") >= (localStore.updatedAt || "") ? incomingStore.flow : localStore.flow;
  merged.flow = {
    completedSinceRecap: Math.max(localStore.flow.completedSinceRecap, incomingStore.flow.completedSinceRecap),
    recentIds: [...new Set([...(newerFlow.recentIds || []), ...(localStore.flow.recentIds || []), ...(incomingStore.flow.recentIds || [])])].slice(-10),
    recentMiniRecapIds: [...new Set([...(newerFlow.recentMiniRecapIds || []), ...(localStore.flow.recentMiniRecapIds || []), ...(incomingStore.flow.recentMiniRecapIds || [])])].slice(-30),
    autoMiniRecap: newerFlow.autoMiniRecap === true,
  };
  merged.updatedAt = [localStore.updatedAt, incomingStore.updatedAt].filter(Boolean).sort().pop() || "";
  return normalizeMemoryLabStore(merged);
}

function normalizeContextStudyStore(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  return Object.entries(source).reduce((out, [key, item]) => {
    if (!key || !item || typeof item !== "object") return out;
    const reviewCount = Math.max(0, Number(item.reviewCount) || 0);
    const marked = Boolean(item.marked);
    if (!marked && reviewCount <= 0) return out;
    out[key] = {
      term: normalizeText(item.term || ""),
      sentence: normalizeText(item.sentence || ""),
      translation: normalizeText(item.translation || ""),
      contextId: normalizeText(item.contextId || ""),
      marked,
      reviewCount,
      lastReviewedAt: normalizeText(item.lastReviewedAt || ""),
      markedAt: normalizeText(item.markedAt || ""),
    };
    return out;
  }, {});
}

function loadContextStudyStore() {
  try {
    return normalizeContextStudyStore(JSON.parse(localStorage.getItem(CONTEXT_STUDY_KEY) || "{}"));
  } catch {
    return {};
  }
}

function saveContextStudyStore() {
  try {
    localStorage.setItem(CONTEXT_STUDY_KEY, JSON.stringify(normalizeContextStudyStore(contextStudyStore)));
  } catch {
    // The same data is also included in the compact mobile/cloud snapshot.
  }
}

function mergeContextStudyStores(localValue = {}, incomingValue = {}) {
  const localStore = normalizeContextStudyStore(localValue);
  const incomingStore = normalizeContextStudyStore(incomingValue);
  const merged = { ...localStore };
  Object.entries(incomingStore).forEach(([key, item]) => {
    const current = merged[key] || {};
    merged[key] = {
      term: item.term || current.term || "",
      sentence: item.sentence || current.sentence || "",
      translation: item.translation || current.translation || "",
      contextId: item.contextId || current.contextId || "",
      marked: Boolean(current.marked || item.marked),
      reviewCount: Math.max(Number(current.reviewCount) || 0, Number(item.reviewCount) || 0),
      lastReviewedAt: [current.lastReviewedAt, item.lastReviewedAt].filter(Boolean).sort().pop() || "",
      markedAt: [current.markedAt, item.markedAt].filter(Boolean).sort().pop() || "",
    };
  });
  return normalizeContextStudyStore(merged);
}

function contextSentenceKey(term, sentence) {
  const helper = window.WordContextStudyEngine;
  if (helper?.legacyContextSentenceKey) {
    return helper.legacyContextSentenceKey(term, sentence);
  }
  const source = `${normalizeText(term).toLowerCase()}|${normalizeText(sentence).toLowerCase()}`;
  let hash = 2166136261;
  for (let index = 0; index < source.length; index += 1) {
    hash ^= source.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return `ctx-${(hash >>> 0).toString(36)}`;
}

function contextStudyEntry(word, view) {
  if (!word || !view?.sentenceText) return null;
  const helper = window.WordContextStudyEngine;
  if (helper?.resolveContextStudyEntry) {
    const entry = helper.resolveContextStudyEntry(contextStudyStore, word, view);
    if (entry.migrated) saveContextStudyStore();
    return { key: entry.key, value: entry.value };
  }
  const key = contextSentenceKey(word.term, view.sentenceText);
  return { key, value: contextStudyStore[key] || null };
}

function recordContextReview(word, view) {
  const entry = contextStudyEntry(word, view);
  if (!entry) return;
  const current = entry.value || {};
  contextStudyStore[entry.key] = {
    term: normalizeText(word.term),
    sentence: normalizeText(view.sentenceText),
    translation: normalizeText(view.translationText || ""),
    contextId: normalizeText(view.contextId || ""),
    marked: Boolean(current.marked),
    reviewCount: (Number(current.reviewCount) || 0) + 1,
    lastReviewedAt: new Date().toISOString(),
    markedAt: normalizeText(current.markedAt || ""),
  };
  saveContextStudyStore();
}

function toggleContextSentenceMark(word, view) {
  const entry = contextStudyEntry(word, view);
  if (!entry) return false;
  const current = entry.value || {};
  const marked = !Boolean(current.marked);
  contextStudyStore[entry.key] = {
    term: normalizeText(word.term),
    sentence: normalizeText(view.sentenceText),
    translation: normalizeText(view.translationText || ""),
    contextId: normalizeText(view.contextId || ""),
    marked,
    reviewCount: Math.max(1, Number(current.reviewCount) || 0),
    lastReviewedAt: normalizeText(current.lastReviewedAt || new Date().toISOString()),
    markedAt: marked ? new Date().toISOString() : "",
  };
  saveContextStudyStore();
  saveWords();
  return marked;
}

const REVIEW_STEPS = [
  { label: "20分钟", ms: 20 * 60 * 1000 },
  { label: "1小时", ms: 60 * 60 * 1000 },
  { label: "9小时", ms: 9 * 60 * 60 * 1000 },
  { label: "1天", ms: 24 * 60 * 60 * 1000 },
  { label: "2天", ms: 2 * 24 * 60 * 60 * 1000 },
  { label: "6天", ms: 6 * 24 * 60 * 60 * 1000 },
  { label: "31天", ms: 31 * 24 * 60 * 60 * 1000 },
];
// B087：用户在 2026-08-23 23:33（+08:00）确认，当前到期的这批 6 天阶段词
// 基本都属于长期复习积压，直接按“31天已完成”处理。仅迁移当时已经到期的旧积压；
// 之后新产生的 6 天阶段仍按正常流程走，不固定、不重置任何全词独立练习进度。
const B087_DIRECT_GRADUATION_CUTOFF = Date.parse("2026-08-23T23:33:00+08:00");
function isB087DirectGraduationBacklog(progress = {}) {
  const stage = Number.isInteger(progress.stage) ? progress.stage : -1;
  if (stage !== REVIEW_STEPS.length - 2) return false;
  const dueAt = Date.parse(progress.nextReviewAt || "") || 0;
  return Boolean(dueAt && dueAt <= B087_DIRECT_GRADUATION_CUTOFF);
}
const PROGRESS_MODES = [
  "card", "threeStep", "enToZh", "zhToEn", "choiceZhToEn", "phrase", "spell", "dictation", "forms",
  "plainList", "multiMeaning", "rareMeaning", "fixedPhrase", "spellingWeak", "dictationWeak",
  "posClassify", "nounCountability", "verbTransitivity", "wordFamily", "posContext"
];
const PROGRESS_MODE_LABELS = {
  card: "卡片",
  threeStep: "三步背诵",
  enToZh: "英译中",
  zhToEn: "中译英",
  choiceZhToEn: "中文选英文",
  phrase: "搭配填空",
  spell: "拼写",
  dictation: "听写",
  forms: "变形",
  plainList: "纯文字速刷",
  multiMeaning: "一词多义",
  rareMeaning: "熟词僻义",
  fixedPhrase: "固定搭配",
  spellingWeak: "拼写易错",
  dictationWeak: "听写错词",
  posClassify: "五大词性",
  nounCountability: "名词可数性",
  verbTransitivity: "动词及物性",
  wordFamily: "易混词形",
  posContext: "语境词性",
};
const GRAMMAR_PRACTICE_MODES = new Set(["posClassify", "nounCountability", "verbTransitivity", "wordFamily", "posContext"]);
const MODE_PROGRESS_HINT = "五类语法训练独立记录进度；答题后自动进入下一题";
const WORD_SOURCES = ["全方位", "Word List", "四级", "四级核心", "四级翻译", "蓝色森林", "短语练习", "听写内容"];
const LIST_MASK_MODES = ["show", "hideEnglish", "hideChinese"];
const CLOUD_CONFIG_KEY = "word-memory-phrases220-b225-shell:cloud-config:v1";
const SHARE_BASE_URL_KEY = "word-memory-phrases220-b225-shell:share-base-url:v1";
const SUPABASE_SETTINGS_KEY = "word-memory-phrases220-b225-shell:supabase-settings:v1";
const CLOUD_REQUEST_TIMEOUT_MS = 12000;
const DEFAULT_SUPABASE_URL = "https://fsizdxkwrxzopkoouipr.supabase.co";
const DEFAULT_SUPABASE_PUBLISHABLE_KEY = "sb_publishable_BfWyJfb6c4GrV0JYLXejUg_QnkuhPvw";
const DEFAULT_SHARE_BASE_URL = "https://your-name.github.io/word-memory/";
const CLOUD_URL_PARAMS = typeof URLSearchParams !== "undefined"
  ? new URLSearchParams(window.location?.search || "")
  : { get: () => "" };
const PUBLIC_VIEWER_SLUG = normalizeCloudSlug(CLOUD_URL_PARAMS.get("public") || "");
const EDITOR_VIEW_SLUG = normalizeCloudSlug(CLOUD_URL_PARAMS.get("edit") || "");
let suppressCloudSync = false;
let cloudSyncTimer = null;
let wordSaveTimer = null;
let pendingWordSave = false;
let pendingWordSaveSkipCloud = true;
let backgroundRenderHandle = null;
// B108：评分按钮的视觉切词优先。打卡/复习动作/记忆统计先更新内存，
// 再在短暂空闲后批量写 localStorage，避免每次“会了”前连续 stringify 大对象阻塞主线程。
let deferredLearningStoreTimer = null;
let deferredLearningStoreDirty = { checkIn: false, reviewActions: false, memoryLab: false };
let lastSpeechKey = "";
let lastSpeechAt = 0;
let activeAudioElement = null;
let activeSpeechUtterance = null;
let pronunciationPrimerAudio = null;
let pronunciationOutputLastStartedAt = 0;
let pronunciationRequestToken = 0;
const PRONUNCIATION_PRIMER_URL = "./assets/pronunciation-primer.wav?v=70b060fullstart20260820";
const PRONUNCIATION_PRIMER_MS = 170;
const PRONUNCIATION_REPRIME_AFTER_MS = 700;
const pronunciationAudioCache = new Map();
const PRONUNCIATION_AUDIO_CACHE_LIMIT = 18;
let dictionaryAudioFailureStreak = 0;
let dictionaryAudioSuspendedUntil = 0;
const CLOUD_STUDY_TIME_META_ID = "__word_memory_study_time_meta__";
const CLOUD_COMPACT_PAYLOAD_ID = "__word_memory_compact_payload__";

const BUILTIN_PACKAGE_KEY = "word-memory-phrases220-b225-shell:builtins:v70-b178-fixed-collocation-20260919"; // B171：补政治法律主学习分组；只合并内置元数据，绝不重置学习进度。
const FORCE_SEPARATE_BUILTIN_ID_PREFIXES = ["dictation-1-", "dictation-2-", "dictation-3-", "dictation-4-", "dictation-15-"]; // 四次听写均保留独立词条与独立学习进度，不受其他词库中同词状态影响。

const BUILTIN_GROUP_ALIASES = {
  "四级 7": new Set(["stale", "fashion", "fashionable", "contemporary", "temple", "temporary", "temporarily", "abundant", "abundance", "ample", "mass", "massive", "massage", "numerous", "number", "multiply", "multiple", "multiplication", "gang", "band", "bandage", "sort", "resort", "flock", "crowd", "crowded", "dozen", "population", "populous", "populate", "popularity", "popular", "prevail", "prevalent", "prevalence", "available", "availability", "crew", "screw", "colleague", "personnel", "staff", "stuff", "stuffy", "stuffing", "infant", "adolescent", "idle", "idly", "youngster"]),
};

function builtinGroupAliasesForTerm(term = "") {
  const key = normalizeText(term).toLowerCase();
  return Object.entries(BUILTIN_GROUP_ALIASES)
    .filter(([, terms]) => terms.has(key))
    .map(([group]) => group);
}
const BUILTIN_WORDS = Array.isArray(window.WORD_MEMORY_WORDS) ? window.WORD_MEMORY_WORDS : [];
const ALL_BUILTIN_WORDS = BUILTIN_WORDS;
const B092_CET4_CORE_U1_GROUP = "四级核心 Unit 1 商业经济"; // 兼容旧变量名
const B098_CET4_CORE_GROUP_RE = /^四级核心 Unit \d+\s/;
const B098_CET4_CORE_WORDS = ALL_BUILTIN_WORDS.filter((word) => (word.groups || []).some((group) => B098_CET4_CORE_GROUP_RE.test(String(group || ""))));
const B092_CET4_CORE_BY_ID = new Map(B098_CET4_CORE_WORDS.map((word) => [String(word.id || ""), word]));
const B092_CET4_CORE_BY_TERM = new Map(B098_CET4_CORE_WORDS.map((word) => [normalizeText(word.term).toLowerCase(), word]));

function enforceB092Cet4CoreOwnership(words = []) {
  (Array.isArray(words) ? words : []).forEach((word) => {
    const id = String(word?.id || "");
    const termKey = normalizeText(word?.term).toLowerCase();
    const isDictation = /^dictation-(?:[1-4]|15)-/.test(id);
    // B099：四级核心接管只认同一个词条 ID。
    // 旧版本按 term 兜底会误碰同名/同形的普通词，尤其在点击“会了/模糊/忘了”保存时可能重写来源。
    const builtin = B092_CET4_CORE_BY_ID.get(id);
    if (!builtin) return;
    // B094：四级核心以当前PDF/纸上补充为唯一词义来源。即使旧本机存档曾有历史释义，也覆盖回当前核心资料。
    if (!word.meaningEditedAt) word.meaning = normalizeText(builtin.meaning) || normalizeText(word.meaning);
    word.coreMeaning = normalizeText(builtin.coreMeaning) || normalizeText(builtin.meaning) || normalizeText(word.meaning);
    word.coreFamily = normalizeText(builtin.coreFamily) || normalizeText(word.coreFamily);
    word.coreFamilyLabel = normalizeText(builtin.coreFamilyLabel) || normalizeText(word.coreFamilyLabel);
    word.coreFamilyOrder = Number(builtin.coreFamilyOrder || word.coreFamilyOrder || 0);
    word.coreRelation = normalizeText(builtin.coreRelation) || normalizeText(word.coreRelation);
    word.coreRelationOrder = Number(builtin.coreRelationOrder || word.coreRelationOrder || 0);
    word.coreItemOrder = Number.isFinite(Number(builtin.coreItemOrder)) ? Number(builtin.coreItemOrder) : Number(word.coreItemOrder || 0);
    word.coreCrossLinks = Array.isArray(builtin.coreCrossLinks) ? builtin.coreCrossLinks : (Array.isArray(word.coreCrossLinks) ? word.coreCrossLinks : []);
    if (!isDictation) {
      const builtinGroups = Array.isArray(builtin.groups) ? builtin.groups : [];
      const coreGroups = builtinGroups.filter((group) => B098_CET4_CORE_GROUP_RE.test(String(group || "")));
      // B146：同一ID允许核心、蓝色森林等多来源；合并分组不改变学习进度。
      word.groups = [...new Set([...(word.groups || []), ...builtinGroups])]
        .filter(group => !isRetiredCet4ListeningGroup(group));
      word.sources = [...new Set(["四级核心", ...(word.sources || []), ...(builtin.sources || [])])]
        .filter(source => source && !isRetiredCet4ListeningGroup(source));
      word.source = "四级核心";
      word.tag = normalizeText(builtin.tag) || `${coreGroups[0] || "四级核心"} / 四级高分通关核心词汇`;
    }
  });
  return words;
}
const BUILTIN_ID_ALIASES = (window.WORD_MEMORY_ID_ALIASES && typeof window.WORD_MEMORY_ID_ALIASES === "object") ? window.WORD_MEMORY_ID_ALIASES : {};
let shouldPersistBuiltinWords = false;
let restoredStudySession = null;
let restoredBrowsePractice = null;

function b168TermKey(value = "") {
  return normalizeText(value).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ");
}

function b168WordHasStudyEvidence(word = {}) {
  const card = word?.progress?.card || {};
  const topStage = Number.isInteger(word?.stage) ? word.stage : -1;
  const cardStage = Number.isInteger(card?.stage) ? card.stage : -1;
  return cardStage >= 0
    || topStage >= 0
    || (card.status && card.status !== "new")
    || (word.status && word.status !== "new")
    || Boolean(card.lastStudiedAt || word.lastStudiedAt)
    || (Array.isArray(card.history) && card.history.length > 0)
    || (Array.isArray(word.history) && word.history.length > 0)
    || (normalizeText(word.mastery || "未学") !== "未学");
}

function b168ApplyGoldenBaselineToWords(words = []) {
  const baselineWords = Array.isArray(B168_GOLDEN_BASELINE?.words) ? B168_GOLDEN_BASELINE.words : [];
  if (!baselineWords.length || !Array.isArray(words)) return words;
  const byId = new Map();
  const byTerm = new Map();
  words.forEach((word) => {
    const id = canonicalBuiltinAliasId(word?.id || "");
    const key = b168TermKey(word?.term || "");
    if (id) byId.set(id, word);
    if (key && !byTerm.has(key)) byTerm.set(key, word);
  });
  let merged = 0;
  baselineWords.forEach((incoming) => {
    const id = canonicalBuiltinAliasId(incoming?.id || "");
    const key = b168TermKey(incoming?.term || "");
    const target = (id && byId.get(id)) || (key && byTerm.get(key));
    if (!target) return; // 已退休/已删除词不重新带回项目。
    const before = JSON.stringify([target.status, target.stage, target.lastStudiedAt, target.progress]);
    mergeImportedProgressOnly(target, incoming);
    const after = JSON.stringify([target.status, target.stage, target.lastStudiedAt, target.progress]);
    if (before !== after) merged += 1;
  });
  b168GoldenMergedCount += merged;
  return words;
}

function b168ApplyGoldenAncillaryStores() {
  if (!B168_GOLDEN_BASELINE) return;
  if (B168_GOLDEN_BASELINE.dailyCompleted) dailyCompletedStore = mergeDailyCompletedStores(dailyCompletedStore, B168_GOLDEN_BASELINE.dailyCompleted);
  if (B168_GOLDEN_BASELINE.checkIn) checkInStore = mergeCheckInStores(checkInStore, B168_GOLDEN_BASELINE.checkIn);
  if (B168_GOLDEN_BASELINE.reviewActions) reviewActionStore = mergeReviewActionStores(reviewActionStore, B168_GOLDEN_BASELINE.reviewActions);
  if (B168_GOLDEN_BASELINE.contextStudy) contextStudyStore = mergeContextStudyStores(contextStudyStore, B168_GOLDEN_BASELINE.contextStudy);
  if (B168_GOLDEN_BASELINE.memoryLab) memoryLabStore = mergeMemoryLabStores(memoryLabStore, B168_GOLDEN_BASELINE.memoryLab);
  if (B168_GOLDEN_BASELINE.browsePractice) restoredBrowsePractice = mergeBrowsePracticeSnapshots(restoredBrowsePractice || {}, B168_GOLDEN_BASELINE.browsePractice);
}

function b168ProtectedStudyTime(value = {}) {
  const golden = B168_GOLDEN_BASELINE?.studyTime || {};
  return mergeStudyTimeForCloud(value || {}, golden);
}

function b168SafetySummaryFromState() {
  const words = Array.isArray(state?.words) ? state.words : [];
  const learned = words.filter(b168WordHasStudyEvidence).length;
  const mature = words.filter((word) => Number(word?.progress?.card?.stage ?? word?.stage ?? -1) >= REVIEW_STEPS.length - 1).length;
  return {
    savedAt: new Date().toISOString(),
    totalWords: words.length,
    learned,
    mature,
    totalStudySeconds: Math.max(0, Number(state?.studyTime?.totalSeconds) || 0),
    checkInDays: Object.keys(checkInStore?.days || {}).length,
    completedDays: Object.keys(dailyCompletedStore?.days || {}).length,
    reviewActionDays: Object.keys(reviewActionStore?.days || {}).length,
  };
}

function b168ReadGuardMeta() {
  try {
    const parsed = JSON.parse(localStorage.getItem(B168_GUARD_META_KEY) || "null");
    return parsed && typeof parsed === "object" ? parsed : null;
  } catch { return null; }
}

function b168GoldenFloorMeta() {
  if (!B168_GOLDEN_BASELINE) return null;
  const baselineWords = Array.isArray(B168_GOLDEN_BASELINE.words) ? B168_GOLDEN_BASELINE.words : [];
  let learned = 0, mature = 0;
  baselineWords.forEach((word) => {
    if (b168WordHasStudyEvidence(word)) learned += 1;
    const stage = Number(word?.progress?.card?.stage ?? word?.stage ?? -1);
    if (stage >= REVIEW_STEPS.length - 1) mature += 1;
  });
  return {
    savedAt: B168_GOLDEN_BASELINE.exportedAt || "",
    totalWords: baselineWords.length,
    learned,
    mature,
    totalStudySeconds: Math.max(0, Number(B168_GOLDEN_BASELINE?.studyTime?.totalSeconds) || 0),
    checkInDays: Object.keys(B168_GOLDEN_BASELINE?.checkIn?.days || {}).length,
    completedDays: Object.keys(B168_GOLDEN_BASELINE?.dailyCompleted?.days || {}).length,
    reviewActionDays: Object.keys(B168_GOLDEN_BASELINE?.reviewActions?.days || {}).length,
  };
}

function b176NormalizeGuardSummary(value) {
  if (!value || typeof value !== "object") return null;
  const totalWords = Math.max(0, Number(value.totalWords) || 0);
  const learned = Math.max(0, Number(value.learned) || 0);
  const mature = Math.max(0, Number(value.mature) || 0);
  const totalStudySeconds = Math.max(0, Number(value.totalStudySeconds) || 0);
  // 明显不可能的 summary 直接拒绝，避免旧错误元数据永久锁死。
  if (learned > totalWords + 5 || mature > learned + 5) return null;
  return {
    savedAt: normalizeText(value.savedAt || ""),
    totalWords, learned, mature, totalStudySeconds,
    checkInDays: Math.max(0, Number(value.checkInDays) || 0),
    completedDays: Math.max(0, Number(value.completedDays) || 0),
    reviewActionDays: Math.max(0, Number(value.reviewActionDays) || 0),
  };
}

function b176MergeGuardFloors(primary, golden) {
  if (!primary) return golden || null;
  if (!golden) return primary;
  return {
    savedAt: [primary.savedAt, golden.savedAt].filter(Boolean).sort().pop() || "",
    totalWords: Math.max(Number(primary.totalWords)||0, Number(golden.totalWords)||0),
    learned: Math.max(Number(primary.learned)||0, Number(golden.learned)||0),
    mature: Math.max(Number(primary.mature)||0, Number(golden.mature)||0),
    totalStudySeconds: Math.max(Number(primary.totalStudySeconds)||0, Number(golden.totalStudySeconds)||0),
    checkInDays: Math.max(Number(primary.checkInDays)||0, Number(golden.checkInDays)||0),
    completedDays: Math.max(Number(primary.completedDays)||0, Number(golden.completedDays)||0),
    reviewActionDays: Math.max(Number(primary.reviewActionDays)||0, Number(golden.reviewActionDays)||0),
  };
}

function b168EffectiveGuardMeta() {
  const golden = b168GoldenFloorMeta();
  // B176：阻断保存时只信任“实际 IndexedDB 安全快照”与黄金基线。
  // 旧 localStorage guard meta 仅作兼容线索，不再成为硬下限，否则一次陈旧/膨胀元数据会永久误报。
  return b176MergeGuardFloors(b176ValidatedGuardMeta, golden);
}

function b176RepairStaleGuardMeta() {
  const authoritative = b168EffectiveGuardMeta();
  if (!authoritative) return;
  const localMeta = b176NormalizeGuardSummary(b168ReadGuardMeta());
  if (!localMeta
      || localMeta.learned !== authoritative.learned
      || localMeta.totalStudySeconds !== authoritative.totalStudySeconds
      || localMeta.totalWords !== authoritative.totalWords) {
    b168PersistGuardMeta(authoritative);
  }
}

function b168DetectCatastrophicRegression(current, floor) {
  if (!floor) return [];
  const issues = [];
  const learnedTolerance = Math.max(30, Math.ceil((Number(floor.learned) || 0) * 0.02));
  // B175：只有“核心进度证据”真正倒退时才阻止保存。
  // 打卡/每日完成/复习动作这些辅助历史会在不同 file:// 路径、初始化时序、旧快照迁移时
  // 暂时少几天；把它们当硬门槛会出现“8229 已学习、153 小时仍被判回退”的误报，
  // 反而阻止最新真实操作落盘。辅助历史继续由黄金基线/安全快照自动合并修复，但不再锁死保存。
  if ((Number(current.learned) || 0) + learnedTolerance < (Number(floor.learned) || 0)) {
    issues.push(`已学习 ${current.learned} < 安全基线 ${floor.learned}`);
  }
  if ((Number(current.totalStudySeconds) || 0) + 60 < (Number(floor.totalStudySeconds) || 0)) {
    issues.push("累计学习时长回退");
  }
  return issues;
}

function b175AncillaryHistoryWarnings(current, floor) {
  if (!floor) return [];
  const warnings = [];
  const dayTolerance = 2;
  if ((Number(current.checkInDays) || 0) + dayTolerance < (Number(floor.checkInDays) || 0)) warnings.push("打卡历史暂少");
  if ((Number(current.completedDays) || 0) + dayTolerance < (Number(floor.completedDays) || 0)) warnings.push("每日完成历史暂少");
  if ((Number(current.reviewActionDays) || 0) + dayTolerance < (Number(floor.reviewActionDays) || 0)) warnings.push("复习动作历史暂少");
  return warnings;
}

function b168PersistGuardMeta(summary) {
  try { localStorage.setItem(B168_GUARD_META_KEY, JSON.stringify(summary)); } catch {}
}

async function b168ReadGuardPayload() {
  try {
    const record = await readMobileDatabaseRecord(B168_GUARD_DB_KEY);
    const normalized = b176NormalizeGuardSummary(record?.summary);
    if (normalized) b176ValidatedGuardMeta = normalized;
    b176RepairStaleGuardMeta();
    return record?.payload || null;
  } catch {
    b176ValidatedGuardMeta = null;
    return null;
  }
}

async function b168WriteGuardPayload(payload, summary) {
  try {
    const db = await openMobileDatabase();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(MOBILE_DB_STORE, "readwrite");
      tx.objectStore(MOBILE_DB_STORE).put({ key: B168_GUARD_DB_KEY, payload, summary, savedAt: payload?.savedAt || new Date().toISOString() });
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || new Error("guard write failed"));
      tx.onabort = () => reject(tx.error || new Error("guard write aborted"));
    });
    b176ValidatedGuardMeta = b176NormalizeGuardSummary(summary) || b176ValidatedGuardMeta;
    b168PersistGuardMeta(summary);
    return true;
  } catch { return false; }
}

function normalizeStudySessionSnapshot(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  const allowedModes = new Set(["due", "new", "all", "weak"]);
  return {
    mode: allowedModes.has(source.mode) ? source.mode : "due",
    activeGroup: /^四级听力(?:\s|$)/.test(normalizeText(source.activeGroup || "")) ? "all" : (normalizeText(source.activeGroup || "all") || "all"),
    activeId: canonicalBuiltinAliasId(source.activeId || "") || null,
    inspectedIds: source.mode === "all" && Array.isArray(source.inspectedIds)
      ? [...new Set(source.inspectedIds.filter(id => typeof id === "string").map(canonicalBuiltinAliasId).filter(Boolean))]
      : [],
    savedAt: normalizeText(source.savedAt || source.updatedAt || ""),
  };
}

const els = {
  mobileFocusEntry: document.querySelector("#mobileFocusEntry"),
  mobileFocusEntryHint: document.querySelector("#mobileFocusEntryHint"),
  mobileFocusHistory: document.querySelector("#mobileFocusHistory"),
  mobileFocusHistoryClose: document.querySelector("#mobileFocusHistoryClose"),
  mobileFocusHistoryList: document.querySelector("#mobileFocusHistoryList"),
  mobileFocusChopped: document.querySelector("#mobileFocusChopped"),
  mobileFocusChoppedList: document.querySelector("#mobileFocusChoppedList"),
  mobileFocusChoppedInsideButton: document.querySelector("#mobileFocusChoppedInsideButton"),
  mobileFocusChoppedClose: document.querySelector("#mobileFocusChoppedClose"),
  mobileFocusChoppedCount: document.querySelector("#mobileFocusChoppedCount"),
  mobileFocusMaskEnglish: document.querySelector("#mobileFocusMaskEnglish"),
  mobileFocusMaskChinese: document.querySelector("#mobileFocusMaskChinese"),
  mobileFocusTodayInsideButton: document.querySelector("#mobileFocusTodayInsideButton"),
  mobileFocusDueInsideButton: document.querySelector("#mobileFocusDueInsideButton"),
  mobileFocusDueInsideCount: document.querySelector("#mobileFocusDueInsideCount"),
  mobileFocusHistoryInsideButton: document.querySelector("#mobileFocusHistoryInsideButton"),
  mobileFocusArchiveExportButton: document.querySelector("#mobileFocusArchiveExportButton"),
  mobileFocusArchiveImportButton: document.querySelector("#mobileFocusArchiveImportButton"),
  mobileFocusArchiveInput: document.querySelector("#mobileFocusArchiveInput"),
  mobileFocusMode: document.querySelector("#mobileFocusMode"),
  mobileFocusModeSwitch: document.querySelector("#mobileFocusModeSwitch"),
  mobileFocusKicker: document.querySelector("#mobileFocusKicker"),
  mobileFocusTip: document.querySelector("#mobileFocusTip"),
  mobileFocusSpelling: document.querySelector("#mobileFocusSpelling"),
  mobileFocusSpellingInput: document.querySelector("#mobileFocusSpellingInput"),
  mobileFocusSpellingCheck: document.querySelector("#mobileFocusSpellingCheck"),
  mobileFocusSpellingClear: document.querySelector("#mobileFocusSpellingClear"),
  mobileFocusSpellingFeedback: document.querySelector("#mobileFocusSpellingFeedback"),
  totalCount: document.querySelector("#totalCount"),
  browseTotalHint: document.querySelector("#browseTotalHint"),
  totalStudyTime: document.querySelector("#totalStudyTime"),
  todayStudyTime: document.querySelector("#todayStudyTime"),
  dueCount: document.querySelector("#dueCount"),
  todayCount: document.querySelector("#todayCount"),
  todayWordActionCount: document.querySelector("#todayWordActionCount"),
  todayPhraseActionCount: document.querySelector("#todayPhraseActionCount"),
  doneTodayCount: document.querySelector("#doneTodayCount"),
  examDays: document.querySelector("#examDays"),
  examDateInput: document.querySelector("#examDateInput"),
  todayNewTarget: document.querySelector("#todayNewTarget"),
  todayReviewTarget: document.querySelector("#todayReviewTarget"),
  todayNewHint: document.querySelector("#todayNewHint"),
  todayReviewHint: document.querySelector("#todayReviewHint"),
  dashboardCheckInStreak: document.querySelector("#dashboardCheckInStreak"),
  dashboardCheckInTotal: document.querySelector("#dashboardCheckInTotal"),
  clockNow: document.querySelector("#clockNow"),
  sprintStatus: document.querySelector("#sprintStatus"),
  dailyReport: document.querySelector("#dailyReport"),
  checkInPanel: document.querySelector("#checkInPanel"),
  checkInCalendar: document.querySelector("#checkInCalendar"),
  checkInMonthLabel: document.querySelector("#checkInMonthLabel"),
  checkInPrev: document.querySelector("#checkInPrev"),
  checkInNext: document.querySelector("#checkInNext"),
  checkInToday: document.querySelector("#checkInToday"),
  checkInStreak: document.querySelector("#checkInStreak"),
  checkInTotalDays: document.querySelector("#checkInTotalDays"),
  checkInFirstStudy: document.querySelector("#checkInFirstStudy"),
  checkInCreatedAt: document.querySelector("#checkInCreatedAt"),
  checkInTodayStatus: document.querySelector("#checkInTodayStatus"),
  activeCard: document.querySelector("#activeCard"),
  todaySceneMemory: document.querySelector("#todaySceneMemory"),
  todayTimeline: document.querySelector("#todayTimeline"),
  groupProgress: document.querySelector("#groupProgress"),
  wordList: document.querySelector("#wordList"),
  wordForm: document.querySelector("#wordForm"),
  termInput: document.querySelector("#termInput"),
  meaningInput: document.querySelector("#meaningInput"),
  phraseInput: document.querySelector("#phraseInput"),
  tagInput: document.querySelector("#tagInput"),
  sourceInput: document.querySelector("#sourceInput"),
  thirdPersonInput: document.querySelector("#thirdPersonInput"),
  pastTenseInput: document.querySelector("#pastTenseInput"),
  pastParticipleInput: document.querySelector("#pastParticipleInput"),
  noteInput: document.querySelector("#noteInput"),
  clearFormButton: document.querySelector("#clearFormButton"),
  bulkInput: document.querySelector("#bulkInput"),
  bulkAddButton: document.querySelector("#bulkAddButton"),
  clearBulkButton: document.querySelector("#clearBulkButton"),
  searchInput: document.querySelector("#searchInput"),
  statusFilter: document.querySelector("#statusFilter"),
  librarySourceFilter: document.querySelector("#librarySourceFilter"),
  listMaskMode: document.querySelector("#listMaskMode"),
  bulkSourceInput: document.querySelector("#bulkSourceInput"),
  importButton: document.querySelector("#importButton"),
  exportButton: document.querySelector("#exportButton"),
  importInput: document.querySelector("#importInput"),
  startNewButton: document.querySelector("#startNewButton"),
  batchLearnButton: document.querySelector("#batchLearnButton"),
  sprintButton: document.querySelector("#sprintButton"),
  gazeControlButton: document.querySelector("#gazeControlButton"),
  gazePanel: document.querySelector("#gazePanel"),
  gazeStatus: document.querySelector("#gazeStatus"),
  gazeGuide: document.querySelector("#gazeGuide"),
  gazeStopButton: document.querySelector("#gazeStopButton"),
  cloudSyncButton: document.querySelector("#cloudSyncButton"),
  focusDueButton: document.querySelector("#focusDueButton"),
  weakOnlyButton: document.querySelector("#weakOnlyButton"),
  dictationOrderSelect: document.querySelector("#dictationOrderSelect"),
  copyPlanButton: document.querySelector("#copyPlanButton"),
  dueModeButton: document.querySelector("#dueModeButton"),
  newModeButton: document.querySelector("#newModeButton"),
  allModeButton: document.querySelector("#allModeButton"),
  readonlyBanner: document.querySelector("#readonlyBanner"),
  cloudDialog: document.querySelector("#cloudDialog"),
  cloudForm: document.querySelector("#cloudForm"),
  closeCloudButton: document.querySelector("#closeCloudButton"),
  cancelCloudButton: document.querySelector("#cancelCloudButton"),
  loadCloudButton: document.querySelector("#loadCloudButton"),
  tryCloudSaveButton: document.querySelector("#tryCloudSaveButton"),
  localSaveButton: document.querySelector("#localSaveButton"),
  copyPublicLinkButton: document.querySelector("#copyPublicLinkButton"),
  copyEditLinkButton: document.querySelector("#copyEditLinkButton"),
  cloudSlugInput: document.querySelector("#cloudSlugInput"),
  cloudNameInput: document.querySelector("#cloudNameInput"),
  cloudPinInput: document.querySelector("#cloudPinInput"),
  cloudPublicInput: document.querySelector("#cloudPublicInput"),
  supabaseUrlInput: document.querySelector("#supabaseUrlInput"),
  supabaseKeyInput: document.querySelector("#supabaseKeyInput"),
  shareBaseUrlInput: document.querySelector("#shareBaseUrlInput"),
  cloudStatus: document.querySelector("#cloudStatus"),
  toast: document.querySelector("#toast"),
};

function createPracticeSessions(initialMode = "due") {
  return PROGRESS_MODES.reduce((sessions, mode) => {
    sessions[mode] = {
      mode: initialMode,
      activeId: null,
      // B189：手动抽查只在本次打开的抽查轮次内去重；它不是到期复习队列。
      inspectedIds: [],
    };
    return sessions;
  }, {});
}


// B081：全词练习不再作为孤立备份。单词/短语仍分区练习，但进度随主存档、JSON、IndexedDB 与云同步一起保存。
function cloneBrowsePracticeValue(value) {
  try { return JSON.parse(JSON.stringify(value && typeof value === "object" ? value : {})); } catch { return {}; }
}

function browseModeRecord(value = {}) {
  const item = value && typeof value === "object" ? value : {};
  return {
    correct: Math.max(0, Number(item.correct) || 0),
    wrong: Math.max(0, Number(item.wrong) || 0),
    unknown: Math.max(0, Number(item.unknown) || 0),
    lastResult: normalizeText(item.lastResult || ""),
    lastAt: normalizeText(item.lastAt || ""),
  };
}

function mergeBrowseModeRecord(leftValue = {}, rightValue = {}) {
  const left = browseModeRecord(leftValue);
  const right = browseModeRecord(rightValue);
  const newer = (right.lastAt || "") > (left.lastAt || "") ? right : left;
  return {
    correct: Math.max(left.correct, right.correct),
    wrong: Math.max(left.wrong, right.wrong),
    unknown: Math.max(left.unknown, right.unknown),
    lastResult: newer.lastResult || left.lastResult || right.lastResult || "",
    lastAt: [left.lastAt, right.lastAt].filter(Boolean).sort().pop() || "",
  };
}

function mergeBrowseRecord(leftValue = {}, rightValue = {}) {
  const left = leftValue && typeof leftValue === "object" ? leftValue : {};
  const right = rightValue && typeof rightValue === "object" ? rightValue : {};
  const modes = {};
  ["enToZh", "zhToEn", "spelling"].forEach((mode) => {
    modes[mode] = mergeBrowseModeRecord(left?.modes?.[mode], right?.modes?.[mode]);
  });
  const totals = Object.values(modes).reduce((out, item) => {
    out.correct += item.correct; out.wrong += item.wrong; out.unknown += item.unknown; return out;
  }, { correct: 0, wrong: 0, unknown: 0 });
  const leftAt = normalizeText(left.lastAt || "");
  const rightAt = normalizeText(right.lastAt || "");
  const newer = rightAt > leftAt ? right : left;
  return {
    ...totals,
    lastResult: normalizeText(newer.lastResult || left.lastResult || right.lastResult || ""),
    lastAt: [leftAt, rightAt].filter(Boolean).sort().pop() || "",
    lastMode: ["enToZh", "zhToEn", "spelling"].includes(newer.lastMode) ? newer.lastMode : "enToZh",
    modes,
  };
}

function mergeBrowseSession(leftValue = {}, rightValue = {}, preferRight = false) {
  const left = leftValue && typeof leftValue === "object" ? leftValue : {};
  const right = rightValue && typeof rightValue === "object" ? rightValue : {};
  const ids = [...new Set([...(Array.isArray(left.ids) ? left.ids : []), ...(Array.isArray(right.ids) ? right.ids : [])].map(String).filter(Boolean))];
  // B088：会话 cursor 不再取 max。旧备份的虚高 cursor 会把真实进度直接顶到100等错误位置。
  // 会话位置只采用整个 store 中 updatedAt 更新的一侧；其他作答记录仍可安全合并。
  const chosen = preferRight ? right : left;
  return {
    ids,
    cursor: Math.min(Math.max(0, Number(chosen.cursor) || 0), Math.max(0, ids.length - 1)),
    label: normalizeText(chosen.label || left.label || right.label || "全词库"),
    startedAt: normalizeText(chosen.startedAt || left.startedAt || right.startedAt || ""),
    completed: Boolean(chosen.completed),
    mode: chosen.mode === "wrong" ? "wrong" : "all",
  };
}

function mergeBrowseGate(leftValue = {}, rightValue = {}) {
  const left = leftValue && typeof leftValue === "object" ? leftValue : {};
  const right = rightValue && typeof rightValue === "object" ? rightValue : {};
  const leftTime = [normalizeText(left.lastWrongAt || ""), normalizeText(left.completedAt || "")].filter(Boolean).sort().pop() || "";
  const rightTime = [normalizeText(right.lastWrongAt || ""), normalizeText(right.completedAt || "")].filter(Boolean).sort().pop() || "";
  const newer = rightTime > leftTime ? right : left;
  return {
    pending: Boolean(newer.pending),
    zhToEn: Boolean(left.zhToEn || right.zhToEn),
    spelling: Boolean(left.spelling || right.spelling),
    lastWrongAt: [normalizeText(left.lastWrongAt || ""), normalizeText(right.lastWrongAt || "")].filter(Boolean).sort().pop() || "",
    completedAt: [normalizeText(left.completedAt || ""), normalizeText(right.completedAt || "")].filter(Boolean).sort().pop() || "",
  };
}

function mergeBrowseStoreSnapshot(leftValue = {}, rightValue = {}) {
  const left = leftValue && typeof leftValue === "object" ? leftValue : {};
  const right = rightValue && typeof rightValue === "object" ? rightValue : {};
  const leftReset = normalizeText(left.resetAt || "");
  const rightReset = normalizeText(right.resetAt || "");
  const leftUpdated = normalizeText(left.updatedAt || "");
  const rightUpdated = normalizeText(right.updatedAt || "");
  if (leftReset && leftReset >= rightUpdated && leftReset >= rightReset) return cloneBrowsePracticeValue(left);
  if (rightReset && rightReset >= leftUpdated && rightReset >= leftReset) return cloneBrowsePracticeValue(right);

  const records = {};
  new Set([...Object.keys(left.records || {}), ...Object.keys(right.records || {})]).forEach((id) => {
    records[id] = mergeBrowseRecord(left.records?.[id], right.records?.[id]);
  });
  const sessions = {};
  const preferRightSession = rightUpdated > leftUpdated;
  ["enToZh", "zhToEn", "spelling"].forEach((mode) => { sessions[mode] = mergeBrowseSession(left.sessions?.[mode], right.sessions?.[mode], preferRightSession); });
  const unknownByMode = {};
  ["enToZh", "zhToEn", "spelling"].forEach((mode) => {
    unknownByMode[mode] = [...new Set([...(left.unknownByMode?.[mode] || []), ...(right.unknownByMode?.[mode] || [])].map(String).filter(Boolean))];
  });
  const gateByWord = {};
  new Set([...Object.keys(left.gateByWord || {}), ...Object.keys(right.gateByWord || {})]).forEach((id) => {
    gateByWord[id] = mergeBrowseGate(left.gateByWord?.[id], right.gateByWord?.[id]);
  });
  const newer = rightUpdated > leftUpdated ? right : left;
  return {
    version: Math.max(4, Number(left.version) || 0, Number(right.version) || 0),
    updatedAt: [leftUpdated, rightUpdated].filter(Boolean).sort().pop() || "",
    resetAt: [leftReset, rightReset].filter(Boolean).sort().pop() || "",
    currentMode: ["enToZh", "zhToEn", "spelling"].includes(newer.currentMode) ? newer.currentMode : "enToZh",
    sessions,
    records,
    favorites: [...new Set([...(left.favorites || []), ...(right.favorites || [])].map(String).filter(Boolean))],
    familiar: [...new Set([...(left.familiar || []), ...(right.familiar || [])].map(String).filter(Boolean))],
    unknownByMode,
    gateByWord,
    recoveryQueue: [...new Set([...(left.recoveryQueue || []), ...(right.recoveryQueue || [])].map(String).filter(Boolean))].filter((id) => gateByWord[id]?.pending),
    gateSession: cloneBrowsePracticeValue((newer.gateSession && typeof newer.gateSession === "object") ? newer.gateSession : {}),
    legacyWrongClearedAt: [normalizeText(left.legacyWrongClearedAt || ""), normalizeText(right.legacyWrongClearedAt || "")].filter(Boolean).sort().pop() || "",
  };
}


function canonicalizeBrowseStoreAliases(value = {}) {
  const source = value && typeof value === "object" ? cloneBrowsePracticeValue(value) : {};
  const records = {};
  Object.entries(source.records || {}).forEach(([id, record]) => {
    const canonicalId = canonicalBuiltinAliasId(id);
    if (!canonicalId) return;
    records[canonicalId] = mergeBrowseRecord(records[canonicalId], record);
  });
  const sessions = {};
  ["enToZh", "zhToEn", "spelling"].forEach((mode) => {
    const session = source.sessions?.[mode] && typeof source.sessions[mode] === "object" ? source.sessions[mode] : {};
    sessions[mode] = { ...session, ids: [...new Set((Array.isArray(session.ids) ? session.ids : []).map(canonicalBuiltinAliasId).filter(Boolean))] };
  });
  const unknownByMode = {};
  ["enToZh", "zhToEn", "spelling"].forEach((mode) => {
    unknownByMode[mode] = [...new Set((Array.isArray(source.unknownByMode?.[mode]) ? source.unknownByMode[mode] : []).map(canonicalBuiltinAliasId).filter(Boolean))];
  });
  const gateByWord = {};
  Object.entries(source.gateByWord || {}).forEach(([id, gate]) => {
    const canonicalId = canonicalBuiltinAliasId(id);
    if (!canonicalId) return;
    gateByWord[canonicalId] = mergeBrowseGate(gateByWord[canonicalId], gate);
  });
  return {
    ...source,
    records,
    sessions,
    favorites: [...new Set((Array.isArray(source.favorites) ? source.favorites : []).map(canonicalBuiltinAliasId).filter(Boolean))],
    familiar: [...new Set((Array.isArray(source.familiar) ? source.familiar : []).map(canonicalBuiltinAliasId).filter(Boolean))],
    unknownByMode,
    gateByWord,
    recoveryQueue: [...new Set((Array.isArray(source.recoveryQueue) ? source.recoveryQueue : []).map(canonicalBuiltinAliasId).filter(Boolean))],
  };
}

function normalizeBrowsePracticeSnapshot(value = {}) {
  const source = value && typeof value === "object" ? value : {};
  return {
    version: Math.max(1, Number(source.version) || 1),
    updatedAt: normalizeText(source.updatedAt || ""),
    activeKind: source.activeKind === "phrase" ? "phrase" : "word",
    autoBritish: source.autoBritish !== false,
    word: canonicalizeBrowseStoreAliases(source.word || {}),
    phrase: canonicalizeBrowseStoreAliases(source.phrase || {}),
  };
}

function mergeBrowsePracticeSnapshots(leftValue = {}, rightValue = {}) {
  const left = normalizeBrowsePracticeSnapshot(leftValue);
  const right = normalizeBrowsePracticeSnapshot(rightValue);
  const newer = (right.updatedAt || "") >= (left.updatedAt || "") ? right : left;
  return {
    version: Math.max(left.version, right.version, 1),
    updatedAt: [left.updatedAt, right.updatedAt].filter(Boolean).sort().pop() || "",
    activeKind: newer.activeKind === "phrase" ? "phrase" : "word",
    autoBritish: newer.autoBritish !== false,
    word: mergeBrowseStoreSnapshot(left.word, right.word),
    phrase: mergeBrowseStoreSnapshot(left.phrase, right.phrase),
  };
}

function setBrowsePracticeSnapshot(value = {}, options = {}) {
  const incoming = normalizeBrowsePracticeSnapshot(value);
  state.browsePractice = options.merge === false ? incoming : mergeBrowsePracticeSnapshots(state.browsePractice, incoming);
  state.browsePractice.updatedAt = normalizeText(incoming.updatedAt || state.browsePractice.updatedAt || new Date().toISOString());
  if (options.notify !== false) {
    try { window.dispatchEvent(new CustomEvent("word-memory-browse-practice-restored", { detail: cloneBrowsePracticeValue(state.browsePractice) })); } catch {}
  }
  if (options.save !== false) saveWords();
  return cloneBrowsePracticeValue(state.browsePractice);
}

b168ApplyGoldenAncillaryStores();

// 27届高频词汇 P26、P36。词条在合并后按原 ID 更正，避免重建进度。
function applyErrata1215(words){
  const clean=s=>typeof s==='string'?s.replace(/\bdeala(?=\s+of\b)/gi,x=>x.slice(0,-1)).replace(/\bliscense\b/gi,x=>x.replace(/s(?=c)/i,'')):s;
  const used=new Set(words.map(x=>builtinDedupeTermKey(x.term)));
  for(const x of words){
    let term=clean(x.term);
    if(/^deala$/i.test(term)&&/大量|交易|买卖/.test(x.meaning))term=term.slice(0,-1);
    if(term!==x.term&&!used.has(builtinDedupeTermKey(term))){
      used.add(builtinDedupeTermKey(term));x.term=term;
    }
    for(const k of ['meaning','coreMeaning','note'])if(typeof x[k]==='string')x[k]=clean(x[k]);
    for(const c of x.memoryChunks||[])if(c&&typeof c==='object'){
      for(const k of ['text','meaning'])if(typeof c[k]==='string')c[k]=clean(c[k]);
    }
  }
  return words;
}
const initialWords = applyErrata1215(b168ApplyGoldenBaselineToWords(loadWords()));

const initialStudySession = normalizeStudySessionSnapshot(restoredStudySession || {});
const initialPracticeSessions = createPracticeSessions(initialStudySession.mode);
initialPracticeSessions.card = {
  mode: initialStudySession.mode,
  activeId: initialStudySession.activeId,
  inspectedIds: initialStudySession.inspectedIds,
};

const state = {
  words: initialWords,
  browsePractice: normalizeBrowsePracticeSnapshot(restoredBrowsePractice || {}),
  settings: loadSettings(),
  studyTime: b168ProtectedStudyTime(loadStudyTime()),
  mode: initialStudySession.mode,
  practiceMode: "card",
  practiceSessions: initialPracticeSessions,
  dictationOrder: "due",
  activeGroup: initialStudySession.activeGroup,
  sprint: {
    active: false,
    startedAt: "",
    endsAt: "",
    completed: 0,
  },
  activeId: initialStudySession.activeId,
  answerVisible: false,
  spellingDraft: "",
  spellingResult: null,
  formDrafts: {
    third: "",
    past: "",
    participle: "",
  },
  formResult: null,
  revealStep: 0,
  contextIndex: 0,
  contextExpanded: false,
  choiceResult: null,
  pendingRatingMeta: null,
  reviewCooldowns: {},
  quickSession: {
    active: false,
    ending: false,
    id: "",
    type: "",
    label: "",
    queueIds: [],
    questionModes: [],
    startedAt: "",
    endsAt: "",
    completed: 0,
    correct: 0,
    wrong: 0,
    results: [],
    streaks: {},
    original: null,
  },
  posQuizResult: null,
  lastAutoSpokenId: null,
  gazeControl: {
    enabled: false,
    starting: false,
    mode: "",
    lastZone: "center",
    lastTargetKey: "",
    zoneStartedAt: 0,
    cooldownUntil: 0,
    dwellMs: 2400,
    safeDwellMs: 2000,
    confirmDwellMs: 1600,
    pendingTargetKey: "",
    pendingTargetLabel: "",
    pendingUntil: 0,
    fallbackStream: null,
    fallbackVideo: null,
    fallbackCanvas: null,
    fallbackTimer: null,
    fallbackBaseline: null,
    fallbackSamples: [],
  },
  fingerControl: {
    enabled: false,
    pointerId: null,
    startX: 0,
    startY: 0,
    startedAt: 0,
    pendingAction: "",
    pendingLabel: "",
    pendingUntil: 0,
  },
  reviewUndo: null,
  query: "",
  filter: "all",
  librarySourceFilter: "all",
  listMaskMode: "show",
  wordListLimit: 40,
  cloud: {
    config: loadCloudConfig(),
    canEdit: !PUBLIC_VIEWER_SLUG && !EDITOR_VIEW_SLUG,
  },
};

function ensurePracticeSession(mode = state.practiceMode) {
  if (!state.practiceSessions || typeof state.practiceSessions !== "object") {
    state.practiceSessions = createPracticeSessions(state.mode || "due");
  }
  if (!state.practiceSessions[mode]) {
    state.practiceSessions[mode] = {
      mode: state.mode || "due",
      activeId: null,
    };
  }
  return state.practiceSessions[mode];
}

function savePracticeSession() {
  const session = ensurePracticeSession();
  session.mode = state.mode;
  session.activeId = state.activeId;
}

function restorePracticeSession(mode, fallbackMode = state.mode) {
  const session = ensurePracticeSession(mode);
  state.mode = session.mode || fallbackMode || "due";
  state.activeId = session.activeId || null;
}

function setActiveId(id) {
  const nextId = id || null;
  if (nextId !== state.activeId) {
    state.contextExpanded = false;
    state.contextIndex = 0;
  }
  state.activeId = nextId;
  ensurePracticeSession().activeId = state.activeId;
}

function captureStudySessionSnapshot() {
  const cardSession = ensurePracticeSession("card");
  if (state.practiceMode === "card") {
    cardSession.mode = state.mode;
    cardSession.activeId = state.activeId;
  }
  return normalizeStudySessionSnapshot({
    mode: cardSession.mode || state.mode,
    activeGroup: state.activeGroup,
    activeId: cardSession.activeId ?? (state.practiceMode === "card" ? state.activeId : null),
    inspectedIds: cardSession.inspectedIds,
    savedAt: new Date().toISOString(),
  });
}

function applyStudySessionSnapshot(value, options = {}) {
  const snapshot = normalizeStudySessionSnapshot(value || {});
  state.practiceMode = "card";
  state.mode = snapshot.mode;
  state.activeGroup = snapshot.activeGroup;
  state.practiceSessions = state.practiceSessions && typeof state.practiceSessions === "object"
    ? state.practiceSessions
    : createPracticeSessions(snapshot.mode);
  state.practiceSessions.card = {
    mode: snapshot.mode,
    activeId: snapshot.activeId,
    inspectedIds: snapshot.inspectedIds,
  };
  state.activeId = snapshot.activeId;
  state.answerVisible = false;
  state.reviewUndo = null;
  resetTypingState();
  state.lastAutoSpokenId = null;
  if (options.ensureValid !== false) chooseActiveWord(false);
  return snapshot;
}

function setStudyMode(mode) {
  const session = ensurePracticeSession(mode);
  // 再点一次“手动抽查”才明确开始新的一轮；正常到期复习绝不会读取这个集合。
  if (mode === "all") session.inspectedIds = [];
  state.mode = mode;
  session.mode = mode;
  session.activeId = null;
  state.activeId = null;
}

function switchPracticeMode(mode) {
  if (!PROGRESS_MODES.includes(mode) || mode === state.practiceMode) {
    return;
  }
  savePracticeSession();
  state.practiceMode = mode;
  restorePracticeSession(mode, state.mode);
  state.answerVisible = false;
  resetTypingState();
  state.lastAutoSpokenId = null;
  if (GRAMMAR_PRACTICE_MODES.has(mode)) {
    state.mode = "all";
    ensurePracticeSession(mode).mode = "all";
    state.activeId = null;
    ensurePracticeSession(mode).activeId = null;
  }
  render();
}

function createId() {
  if (crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `word-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function nowDate() {
  return new Date();
}

function todayKey(date = nowDate()) {
  return date.toISOString().slice(0, 10);
}

function normalizeDailyCompletedStore(raw = {}) {
  const source = raw && typeof raw === "object" && raw.days && typeof raw.days === "object" ? raw.days : raw;
  const days = {};
  Object.entries(source && typeof source === "object" ? source : {}).forEach(([date, entry]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !entry || typeof entry !== "object") return;
    const words = [...new Set((Array.isArray(entry.words) ? entry.words : []).map(normalizeText).filter(Boolean))];
    const phrases = [...new Set((Array.isArray(entry.phrases) ? entry.phrases : []).map(normalizeText).filter(Boolean))];
    if (!words.length && !phrases.length) return;
    days[date] = {
      words,
      phrases,
      updatedAt: entry.updatedAt || "",
    };
  });
  const dates = Object.keys(days).sort().slice(-120);
  return {
    days: Object.fromEntries(dates.map((date) => [date, days[date]])),
    updatedAt: raw?.updatedAt || "",
  };
}

function loadDailyCompletedStore() {
  try {
    return normalizeDailyCompletedStore(JSON.parse(localStorage.getItem(DAILY_COMPLETED_KEY) || "{}"));
  } catch {
    return normalizeDailyCompletedStore({});
  }
}

function mergeDailyCompletedStores(localValue = {}, incomingValue = {}) {
  const local = normalizeDailyCompletedStore(localValue);
  const incoming = normalizeDailyCompletedStore(incomingValue);
  const merged = { days: {}, updatedAt: new Date().toISOString() };
  const dates = new Set([...Object.keys(local.days), ...Object.keys(incoming.days)]);
  dates.forEach((date) => {
    const left = local.days[date] || {};
    const right = incoming.days[date] || {};
    const words = [...new Set([...(left.words || []), ...(right.words || [])])];
    const phrases = [...new Set([...(left.phrases || []), ...(right.phrases || [])])];
    if (words.length || phrases.length) {
      merged.days[date] = {
        words,
        phrases,
        updatedAt: [left.updatedAt || "", right.updatedAt || ""].sort().at(-1) || "",
      };
    }
  });
  return normalizeDailyCompletedStore(merged);
}

function saveDailyCompletedStore() {
  dailyCompletedStore = normalizeDailyCompletedStore(dailyCompletedStore);
  try {
    localStorage.setItem(DAILY_COMPLETED_KEY, JSON.stringify(dailyCompletedStore));
    return true;
  } catch {
    return false;
  }
}

function dailyCompletedWordId(word) {
  return normalizeText(word?.id) || `term:${normalizeText(word?.term).toLowerCase()}`;
}

function ensureDailyCompletedDay(date = todayKey()) {
  if (!dailyCompletedStore || typeof dailyCompletedStore !== "object") {
    dailyCompletedStore = normalizeDailyCompletedStore({});
  }
  if (!dailyCompletedStore.days[date]) {
    dailyCompletedStore.days[date] = { words: [], phrases: [], updatedAt: "" };
  }
  return dailyCompletedStore.days[date];
}

function markDailyCompleted(word, completedAt = nowDate()) {
  if (!word) return;
  const date = todayKey(completedAt instanceof Date ? completedAt : new Date(completedAt));
  const entry = ensureDailyCompletedDay(date);
  const id = dailyCompletedWordId(word);
  const target = isPhraseWord(word) ? entry.phrases : entry.words;
  const other = isPhraseWord(word) ? entry.words : entry.phrases;
  if (!target.includes(id)) target.push(id);
  const otherIndex = other.indexOf(id);
  if (otherIndex >= 0) other.splice(otherIndex, 1);
  entry.updatedAt = new Date().toISOString();
  dailyCompletedStore.updatedAt = entry.updatedAt;
}

function wordHasCompletedEntryOnDate(word, date = todayKey()) {
  const acceptedResults = new Set(["new", "remember", "fuzzy", "forgot"]);
  const records = [];
  if (Array.isArray(word?.history)) records.push(...word.history);
  Object.values(word?.progress || {}).forEach((progress) => {
    if (Array.isArray(progress?.history)) records.push(...progress.history);
  });
  return records.some((entry) => entry?.time && acceptedResults.has(entry.result) && todayKey(new Date(entry.time)) === date);
}

function reconcileDailyCompletedWord(word, date = todayKey()) {
  if (!word) return;
  const entry = ensureDailyCompletedDay(date);
  const id = dailyCompletedWordId(word);
  entry.words = entry.words.filter((item) => item !== id);
  entry.phrases = entry.phrases.filter((item) => item !== id);
  if (wordHasCompletedEntryOnDate(word, date)) {
    const target = isPhraseWord(word) ? entry.phrases : entry.words;
    target.push(id);
  }
  entry.updatedAt = new Date().toISOString();
  dailyCompletedStore.updatedAt = entry.updatedAt;
}

function syncTodayCompletedFromHistories() {
  const date = todayKey();
  if (syncTodayCompletedFromHistories.words === state.words && syncTodayCompletedFromHistories.date === date) return;
  syncTodayCompletedFromHistories.words = state.words;
  syncTodayCompletedFromHistories.date = date;
  const entry = ensureDailyCompletedDay(date);
  const words = new Set(entry.words);
  const phrases = new Set(entry.phrases);
  let found = false;
  for (const word of state.words) {
    if (!wordHasCompletedEntryOnDate(word, date)) continue;
    const id = dailyCompletedWordId(word);
    if (isPhraseWord(word)) { phrases.add(id); words.delete(id); }
    else { words.add(id); phrases.delete(id); }
    found = true;
  }
  if (found) {
    entry.words = [...words];
    entry.phrases = [...phrases];
    entry.updatedAt = dailyCompletedStore.updatedAt = new Date().toISOString();
  }
}

function dailyCompletedCounts(date = todayKey()) {
  const entry = normalizeDailyCompletedStore(dailyCompletedStore).days[date] || { words: [], phrases: [] };
  return {
    words: entry.words.length,
    phrases: entry.phrases.length,
    total: entry.words.length + entry.phrases.length,
  };
}

// B062：学习打卡只认真实学习动作。createdAt / updatedAt 仅用于显示词库记录日期，
// 不会因为导入词库、更新释义或打开页面而自动点亮打卡。
function localDateKey(value = nowDate()) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return dateInputValue(date);
}

function checkInEventId(value = "") {
  const text = String(value || "");
  let hash = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    hash ^= text.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(36);
}

function normalizeCheckInStore(raw = {}) {
  const source = raw && typeof raw === "object" && raw.days && typeof raw.days === "object" ? raw.days : {};
  const days = {};
  Object.entries(source).forEach(([date, entry]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !entry || typeof entry !== "object") return;
    const eventIds = [...new Set((Array.isArray(entry.eventIds) ? entry.eventIds : []).map(normalizeText).filter(Boolean))].slice(-6000);
    const wordIds = [...new Set((Array.isArray(entry.wordIds) ? entry.wordIds : []).map(normalizeText).filter(Boolean))].slice(-1200);
    const sources = [...new Set((Array.isArray(entry.sources) ? entry.sources : []).map(normalizeText).filter(Boolean))].slice(0, 20);
    const actions = Math.max(eventIds.length, Math.max(0, Number(entry.actions) || 0));
    if (!actions && !wordIds.length) return;
    days[date] = {
      actions: Math.max(1, actions),
      wordIds,
      sources,
      eventIds,
      firstAt: normalizeText(entry.firstAt || ""),
      lastAt: normalizeText(entry.lastAt || ""),
    };
  });
  return {
    version: 1,
    days: Object.fromEntries(Object.keys(days).sort().slice(-1500).map((date) => [date, days[date]])),
    updatedAt: normalizeText(raw?.updatedAt || ""),
  };
}

function loadCheckInStore() {
  try {
    return normalizeCheckInStore(JSON.parse(localStorage.getItem(CHECK_IN_KEY) || "{}"));
  } catch {
    return normalizeCheckInStore({});
  }
}

function mergeCheckInStores(localValue = {}, incomingValue = {}) {
  const local = normalizeCheckInStore(localValue);
  const incoming = normalizeCheckInStore(incomingValue);
  const merged = { version: 1, days: {}, updatedAt: new Date().toISOString() };
  new Set([...Object.keys(local.days), ...Object.keys(incoming.days)]).forEach((date) => {
    const left = local.days[date] || {};
    const right = incoming.days[date] || {};
    const eventIds = [...new Set([...(left.eventIds || []), ...(right.eventIds || [])])].slice(-6000);
    const wordIds = [...new Set([...(left.wordIds || []), ...(right.wordIds || [])])].slice(-1200);
    const sources = [...new Set([...(left.sources || []), ...(right.sources || [])])].slice(0, 20);
    const firstAt = [left.firstAt, right.firstAt].filter(Boolean).sort()[0] || "";
    const lastAt = [left.lastAt, right.lastAt].filter(Boolean).sort().at(-1) || "";
    merged.days[date] = {
      actions: Math.max(eventIds.length, Number(left.actions) || 0, Number(right.actions) || 0, wordIds.length),
      wordIds,
      sources,
      eventIds,
      firstAt,
      lastAt,
    };
  });
  return normalizeCheckInStore(merged);
}

function saveCheckInStore() {
  checkInStore = normalizeCheckInStore(checkInStore);
  try {
    localStorage.setItem(CHECK_IN_KEY, JSON.stringify(checkInStore));
    return true;
  } catch {
    return false;
  }
}

function recordStudyCheckIn(payload = {}, options = {}) {
  const time = payload.time || new Date().toISOString();
  const date = localDateKey(time);
  if (!date) return false;
  const source = normalizeText(payload.source || "main") || "main";
  const wordId = normalizeText(payload.wordId || "");
  const result = normalizeText(payload.result || "study") || "study";
  const eventId = normalizeText(payload.eventId || checkInEventId(`${source}|${wordId}|${time}|${result}`));
  if (!checkInStore || typeof checkInStore !== "object") checkInStore = normalizeCheckInStore({});
  if (!checkInStore.days[date]) {
    checkInStore.days[date] = { actions: 0, wordIds: [], sources: [], eventIds: [], firstAt: "", lastAt: "" };
  }
  const entry = checkInStore.days[date];
  const index = options.index;
  let known = index?.get(entry);
  if (index && !known) {
    known = {events:new Set(entry.eventIds), words:new Set(entry.wordIds)};
    index.set(entry, known);
  }
  if (eventId && (known ? known.events.has(eventId) : entry.eventIds.includes(eventId))) return false;
  if (eventId) { entry.eventIds.push(eventId); known?.events.add(eventId); }
  if (wordId && !(known ? known.words.has(wordId) : entry.wordIds.includes(wordId))) {
    entry.wordIds.push(wordId);
    known?.words.add(wordId);
  }
  if (source && !entry.sources.includes(source)) entry.sources.push(source);
  entry.actions = Math.max((Number(entry.actions) || 0) + 1, entry.eventIds.length, entry.wordIds.length, 1);
  entry.firstAt = [entry.firstAt, time].filter(Boolean).sort()[0] || time;
  entry.lastAt = [entry.lastAt, time].filter(Boolean).sort().at(-1) || time;
  checkInStore.updatedAt = new Date().toISOString();
  if (options.save !== false) saveCheckInStore();
  return true;
}

function backfillCheckInFromExistingRecords() {
  const index = new WeakMap();
  const dayWordEvidence = new Set();
  const add = (payload) => {
    const date = localDateKey(payload.time);
    if (!date) return;
    if (payload.wordId) dayWordEvidence.add(`${date}|${payload.wordId}`);
    recordStudyCheckIn(payload, { save: false, index });
  };

  state.words.forEach((word) => {
    const wordId = dailyCompletedWordId(word);
    const records = [];
    if (Array.isArray(word.history)) records.push(...word.history);
    Object.values(word.progress || {}).forEach((progress) => {
      if (Array.isArray(progress?.history)) records.push(...progress.history);
    });
    let hasTimedHistory = false;
    records.forEach((entry) => {
      if (!entry?.time || !entry?.result) return;
      hasTimedHistory = true;
      add({
        time: entry.time,
        wordId,
        result: entry.result,
        source: `main:${entry.mode || "card"}`,
      });
    });
    if (!hasTimedHistory) {
      const candidates = [word.lastStudiedAt];
      Object.values(word.progress || {}).forEach((progress) => {
        if (progress?.lastStudiedAt && progress.lastStudiedAt !== progress.resetAt) candidates.push(progress.lastStudiedAt);
      });
      [...new Set(candidates.filter(Boolean))].forEach((time) => {
        const isResetOnly = Object.values(word.progress || {}).some((progress) => progress?.resetAt === time && !(progress?.history || []).length);
        if (!isResetOnly) add({ time, wordId, result: "legacy-study", source: "legacy" });
      });
    }
  });

  Object.entries(normalizeDailyCompletedStore(dailyCompletedStore).days).forEach(([date, entry]) => {
    [...(entry.words || []), ...(entry.phrases || [])].forEach((wordId) => {
      if (dayWordEvidence.has(`${date}|${wordId}`)) return;
      add({
        time: `${date}T12:00:00`,
        wordId,
        result: "daily-completed",
        source: "daily-completed",
        eventId: checkInEventId(`daily-completed|${date}|${wordId}`),
      });
    });
  });

  ["wordPhrases220B225BrowseQuizWordsV1", "wordPhrases220B225BrowseQuizPhrasesV1", "wordPhrases220B225BrowseQuizV1"].forEach((key) => {
    try {
      const store = JSON.parse(localStorage.getItem(key) || "null");
      Object.entries(store?.records || {}).forEach(([wordId, record]) => {
        Object.entries(record?.modes || {}).forEach(([mode, stats]) => {
          if (!stats?.lastAt || !(Number(stats.correct) || Number(stats.wrong) || Number(stats.unknown))) return;
          add({ time: stats.lastAt, wordId, result: stats.lastResult || "attempt", source: `browse:${mode}` });
        });
      });
    } catch {
      // 旧版浏览练习存档损坏时不影响主学习打卡。
    }
  });

  Object.entries(contextStudyStore || {}).forEach(([key, entry]) => {
    if (entry?.lastReviewedAt && Number(entry.reviewCount) > 0) {
      add({ time: entry.lastReviewedAt, wordId: key, result: "context-review", source: "context" });
    }
  });
  Object.entries(memoryLabStore?.metrics || {}).forEach(([wordId, metric]) => {
    const attempts = Number(metric?.recognition?.correct) + Number(metric?.recognition?.wrong)
      + Number(metric?.spelling?.correct) + Number(metric?.spelling?.wrong);
    if (metric?.updatedAt && attempts > 0) add({ time: metric.updatedAt, wordId, result: "memory-lab", source: "memory-lab" });
  });
  (memoryLabStore?.reports || []).forEach((report) => {
    if (report?.endedAt && (Number(report.completed) || Number(report.correct) || Number(report.wrong))) {
      add({ time: report.endedAt, wordId: report.id || "session", result: report.type || "session", source: "memory-lab-session" });
    }
  });

  checkInStore.updatedAt = new Date().toISOString();
  saveCheckInStore();
}

// B063：复习动作使用独立、只增不减的日期账本，不再依赖每词仅保留的最近几条历史。
// 这样经过压缩存档、备份导入、云同步或升级后，今日动作数仍能完整恢复。
function normalizeReviewActionStore(raw = {}) {
  const source = raw && typeof raw === "object" && raw.days && typeof raw.days === "object" ? raw.days : {};
  const days = {};
  Object.entries(source).forEach(([date, entry]) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !entry || typeof entry !== "object") return;
    const eventIds = [...new Set((Array.isArray(entry.eventIds) ? entry.eventIds : []).map(normalizeText).filter(Boolean))].slice(-12000);
    const wordIds = [...new Set((Array.isArray(entry.wordIds) ? entry.wordIds : []).map(normalizeText).filter(Boolean))].slice(-6000);
    const actions = Math.max(eventIds.length, Math.max(0, Number(entry.actions) || 0));
    if (!actions) return;
    days[date] = {
      actions,
      eventIds,
      wordIds,
      firstAt: normalizeText(entry.firstAt || ""),
      lastAt: normalizeText(entry.lastAt || ""),
    };
  });
  return {
    version: 1,
    days: Object.fromEntries(Object.keys(days).sort().slice(-1500).map((date) => [date, days[date]])),
    updatedAt: normalizeText(raw?.updatedAt || ""),
  };
}

function applyReviewActionLegacyFloor(store = {}) { return normalizeReviewActionStore(store); }

function loadReviewActionStore() {
  try {
    return applyReviewActionLegacyFloor(JSON.parse(localStorage.getItem(REVIEW_ACTIONS_KEY) || "{}"));
  } catch {
    return applyReviewActionLegacyFloor({});
  }
}

function postReviewActionsToStableBridge() {
  if (!reviewActionBridgeReady || !reviewActionBridgeFrame?.contentWindow) return false;
  try {
    reviewActionBridgeFrame.contentWindow.postMessage({
      type: REVIEW_ACTIONS_BRIDGE_MESSAGE,
      action: "set",
      payload: normalizeReviewActionStore(reviewActionStore),
    }, "*");
    return true;
  } catch {
    return false;
  }
}

function scheduleReviewActionsBridgeSave() {
  if (location.protocol !== "file:") return;
  if (reviewActionBridgeSaveTimer) window.clearTimeout(reviewActionBridgeSaveTimer);
  reviewActionBridgeSaveTimer = window.setTimeout(() => {
    reviewActionBridgeSaveTimer = null;
    postReviewActionsToStableBridge();
  }, 180);
}

function initializeReviewActionStableBridge() {
  if (location.protocol !== "file:" || reviewActionBridgeFrame) return;
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.tabIndex = -1;
  frame.setAttribute("aria-hidden", "true");
  frame.src = `${REVIEW_ACTIONS_BRIDGE_URL}?v=1`;
  reviewActionBridgeFrame = frame;

  const onMessage = (event) => {
    if (event.source !== frame.contentWindow) return;
    const data = event.data || {};
    if (data.type !== REVIEW_ACTIONS_BRIDGE_MESSAGE) return;
    if (data.action === "ready") {
      reviewActionBridgeReady = true;
      try {
        frame.contentWindow.postMessage({ type: REVIEW_ACTIONS_BRIDGE_MESSAGE, action: "get" }, "*");
      } catch { /* bridge unavailable */ }
      return;
    }
    if (data.action === "value") {
      const merged = mergeReviewActionStores(reviewActionStore, data.payload || {});
      const before = reviewActionCount();
      reviewActionStore = applyReviewActionLegacyFloor(merged);
      saveReviewActionStore({ skipBridge: true });
      const after = reviewActionCount();
      postReviewActionsToStableBridge();
      if (after !== before) render();
    }
  };
  window.addEventListener("message", onMessage);
  frame.addEventListener("load", () => {
    // bridge 页面会主动发 ready；这里再探测一次，兼容缓存/慢脚本。
    window.setTimeout(() => {
      try { frame.contentWindow?.postMessage({ type: REVIEW_ACTIONS_BRIDGE_MESSAGE, action: "ping" }, "*"); } catch {}
    }, 120);
  });
  document.body.appendChild(frame);
}

function mergeReviewActionStores(localValue = {}, incomingValue = {}) {
  const local = normalizeReviewActionStore(localValue);
  const incoming = normalizeReviewActionStore(incomingValue);
  const merged = { version: 1, days: {}, updatedAt: new Date().toISOString() };
  new Set([...Object.keys(local.days), ...Object.keys(incoming.days)]).forEach((date) => {
    const left = local.days[date] || {};
    const right = incoming.days[date] || {};
    const eventIds = [...new Set([...(left.eventIds || []), ...(right.eventIds || [])])].slice(-12000);
    const wordIds = [...new Set([...(left.wordIds || []), ...(right.wordIds || [])])].slice(-6000);
    merged.days[date] = {
      actions: Math.max(eventIds.length, Number(left.actions) || 0, Number(right.actions) || 0),
      eventIds,
      wordIds,
      firstAt: [left.firstAt, right.firstAt].filter(Boolean).sort()[0] || "",
      lastAt: [left.lastAt, right.lastAt].filter(Boolean).sort().at(-1) || "",
    };
  });
  return normalizeReviewActionStore(merged);
}

function saveReviewActionStore(options = {}) {
  reviewActionStore = applyReviewActionLegacyFloor(reviewActionStore);
  let saved = false;
  try {
    localStorage.setItem(REVIEW_ACTIONS_KEY, JSON.stringify(reviewActionStore));
    saved = true;
  } catch {
    saved = false;
  }
  if (!options.skipBridge) scheduleReviewActionsBridgeSave();
  return saved;
}

function recordReviewAction(payload = {}, options = {}) {
  const acceptedResults = new Set(["new", "remember", "fuzzy", "forgot"]);
  const result = normalizeText(payload.result || "");
  if (!acceptedResults.has(result)) return false;
  const time = payload.time || new Date().toISOString();
  const date = localDateKey(time);
  if (!date) return false;
  const wordId = normalizeText(payload.wordId || "");
  const mode = normalizeText(payload.mode || "card") || "card";
  const nextReviewAt = normalizeText(payload.nextReviewAt || "");
  const eventId = normalizeText(payload.eventId || checkInEventId(`${wordId}|${time}|${result}|${mode}|${nextReviewAt}`));
  if (!reviewActionStore.days[date]) {
    reviewActionStore.days[date] = { actions: 0, eventIds: [], wordIds: [], firstAt: "", lastAt: "" };
  }
  const entry = reviewActionStore.days[date];
  const index = options.index;
  let known = index?.get(entry);
  if (index && !known) {
    known = {events:new Set(entry.eventIds), words:new Set(entry.wordIds)};
    index.set(entry, known);
  }
  if (eventId && (known ? known.events.has(eventId) : entry.eventIds.includes(eventId))) return false;
  if (eventId) { entry.eventIds.push(eventId); known?.events.add(eventId); }
  if (wordId && !(known ? known.words.has(wordId) : entry.wordIds.includes(wordId))) {
    entry.wordIds.push(wordId);
    known?.words.add(wordId);
  }
  entry.actions = Math.max((Number(entry.actions) || 0) + 1, entry.eventIds.length, 1);
  entry.firstAt = [entry.firstAt, time].filter(Boolean).sort()[0] || time;
  entry.lastAt = [entry.lastAt, time].filter(Boolean).sort().at(-1) || time;
  reviewActionStore.updatedAt = new Date().toISOString();
  if (options.save !== false) saveReviewActionStore();
  return true;
}

function backfillReviewActionsFromExistingRecords() {
  const index = new WeakMap();
  state.words.forEach((word) => {
    const wordId = dailyCompletedWordId(word);
    const records = [];
    if (Array.isArray(word.history)) records.push(...word.history);
    Object.values(word.progress || {}).forEach((progress) => {
      if (Array.isArray(progress?.history)) records.push(...progress.history);
    });
    records.forEach((entry) => {
      if (!entry?.time || !entry?.result) return;
      recordReviewAction({
        time: entry.time,
        wordId,
        result: entry.result,
        mode: entry.mode || "card",
        nextReviewAt: entry.nextReviewAt || "",
      }, { save: false, index });
    });
  });
  reviewActionStore.updatedAt = new Date().toISOString();
  saveReviewActionStore();
}

function reviewActionCount(date = localDateKey()) {
  return Number(normalizeReviewActionStore(reviewActionStore).days[date]?.actions) || 0;
}

function dateInputValue(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function defaultExamDate() {
  const now = nowDate();
  const currentYearExam = new Date(now.getFullYear(), 3, 18);
  const exam = currentYearExam >= now ? currentYearExam : new Date(now.getFullYear() + 1, 3, 18);
  return dateInputValue(exam);
}

function normalizeText(value) {
  return String(value || "").trim();
}

function normalizeWordSource(value) {
  const source = normalizeText(value);
  return WORD_SOURCES.includes(source) ? source : "全方位";
}

function normalizeWordSources(word = {}) {
  const rawSources = [
    ...(Array.isArray(word.sources) ? word.sources : []),
    word.source,
    word.category,
    word.book,
  ].filter(Boolean);
  const sources = [...new Set(rawSources.map(normalizeWordSource))];
  return sources.length ? sources : ["全方位"];
}

function wordSources(word) {
  const sources = normalizeWordSources(word);
  word.sources = sources;
  word.source = sources[0];
  return sources;
}

function mergeWordSources(existing, incoming) {
  return [...new Set([
    ...normalizeWordSources(existing),
    ...normalizeWordSources(incoming),
  ])];
}

function sourceOptionsHTML(selected = "全方位", includeAll = false) {
  const options = includeAll ? [{ value: "all", label: "全部分类" }] : [];
  WORD_SOURCES.forEach((source) => options.push({ value: source, label: source }));
  return options.map((option) => `
    <option value="${escapeHTML(option.value)}"${option.value === selected ? " selected" : ""}>${escapeHTML(option.label)}</option>`).join("");
}

function maskedText(value, type) {
  const text = normalizeText(value);
  if (type === "english" && state.listMaskMode === "hideEnglish") {
    return `<span class="masked-value">英文已遮住</span>`;
  }
  if (type === "chinese" && state.listMaskMode === "hideChinese") {
    return `<span class="masked-value">中文已遮住</span>`;
  }
  return escapeHTML(text);
}

function renderLibrarySourceFilters() {
  if (els.sourceInput && !els.sourceInput.dataset.ready) {
    els.sourceInput.innerHTML = sourceOptionsHTML("全方位");
    els.sourceInput.dataset.ready = "1";
  }
  if (els.bulkSourceInput && !els.bulkSourceInput.dataset.ready) {
    els.bulkSourceInput.innerHTML = sourceOptionsHTML("全方位");
    els.bulkSourceInput.dataset.ready = "1";
  }
  if (els.librarySourceFilter && !els.librarySourceFilter.dataset.ready) {
    els.librarySourceFilter.innerHTML = sourceOptionsHTML(state.librarySourceFilter, true);
    els.librarySourceFilter.dataset.ready = "1";
  }
  if (els.librarySourceFilter && els.librarySourceFilter.value !== state.librarySourceFilter) {
    els.librarySourceFilter.value = state.librarySourceFilter;
  }
  if (els.listMaskMode && els.listMaskMode.value !== state.listMaskMode) {
    els.listMaskMode.value = state.listMaskMode;
  }
}

function mergeStudyText(current, incoming) {
  const currentText = normalizeText(current);
  const incomingText = normalizeText(incoming);
  if (!incomingText) {
    return currentText;
  }
  if (!currentText) {
    return incomingText;
  }
  return incomingText
    .split(/[；;]/)
    .map(normalizeText)
    .filter(Boolean)
    .reduce((merged, item) => (merged.includes(item) ? merged : `${merged}；${item}`), currentText);
}

function normalizeSpelling(value) {
  return normalizeText(value)
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[^a-z0-9'\s-]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isSpellingCorrect(input, word) {
  return window.SpellingAnswers.matches(input, word.term);
}

const IRREGULAR_VERB_FORMS = {
  be: { third: "is", past: "was", participle: "been" },
  have: { third: "has", past: "had", participle: "had" },
  do: { third: "does", past: "did", participle: "done" },
  go: { third: "goes", past: "went", participle: "gone" },
  buy: { past: "bought", participle: "bought" },
  sell: { past: "sold", participle: "sold" },
  take: { past: "took", participle: "taken" },
  know: { past: "knew", participle: "known" },
  see: { past: "saw", participle: "seen" },
  feel: { past: "felt", participle: "felt" },
  hear: { past: "heard", participle: "heard" },
  speak: { past: "spoke", participle: "spoken" },
  tell: { past: "told", participle: "told" },
  read: { past: "read", participle: "read" },
  say: { third: "says", past: "said", participle: "said" },
  give: { past: "gave", participle: "given" },
  make: { past: "made", participle: "made" },
  write: { past: "wrote", participle: "written" },
  come: { past: "came", participle: "come" },
  run: { past: "ran", participle: "run" },
  eat: { past: "ate", participle: "eaten" },
  drink: { past: "drank", participle: "drunk" },
  begin: { past: "began", participle: "begun" },
  swim: { past: "swam", participle: "swum" },
  lend: { past: "lent", participle: "lent" },
  spend: { past: "spent", participle: "spent" },
  cost: { past: "cost", participle: "cost" },
  pay: { third: "pays", past: "paid", participle: "paid" },
  bring: { past: "brought", participle: "brought" },
  think: { past: "thought", participle: "thought" },
  teach: { past: "taught", participle: "taught" },
  catch: { past: "caught", participle: "caught" },
  keep: { past: "kept", participle: "kept" },
  sleep: { past: "slept", participle: "slept" },
  leave: { past: "left", participle: "left" },
  meet: { past: "met", participle: "met" },
  get: { past: "got", participle: "gotten" },
  forget: { past: "forgot", participle: "forgotten" },
  understand: { past: "understood", participle: "understood" },
  stand: { past: "stood", participle: "stood" },
  choose: { past: "chose", participle: "chosen" },
  break: { past: "broke", participle: "broken" },
  drive: { past: "drove", participle: "driven" },
  ride: { past: "rode", participle: "ridden" },
  build: { past: "built", participle: "built" },
  send: { past: "sent", participle: "sent" },
  sit: { past: "sat", participle: "sat" },
  cut: { past: "cut", participle: "cut" },
  put: { past: "put", participle: "put" },
  let: { past: "let", participle: "let" },
};

function emptyVerbForms() {
  return { third: "", past: "", participle: "" };
}

function canInferVerbForms(term) {
  return /^[a-z]+$/i.test(normalizeText(term));
}

function thirdPersonForm(base) {
  if (/(ch|sh|s|x|z|o)$/i.test(base)) {
    return `${base}es`;
  }
  if (/[^aeiou]y$/i.test(base)) {
    return `${base.slice(0, -1)}ies`;
  }
  return `${base}s`;
}

function regularPastForm(base) {
  if (/e$/i.test(base)) {
    return `${base}d`;
  }
  if (/[^aeiou]y$/i.test(base)) {
    return `${base.slice(0, -1)}ied`;
  }
  if (/[^aeiou][aeiou][^aeiouwxy]$/i.test(base) && base.length <= 6) {
    return `${base}${base.slice(-1)}ed`;
  }
  return `${base}ed`;
}

function inferVerbForms(term) {
  const base = normalizeText(term).toLowerCase();
  if (!canInferVerbForms(base)) {
    return emptyVerbForms();
  }
  const irregular = IRREGULAR_VERB_FORMS[base] || {};
  const past = irregular.past || regularPastForm(base);
  return {
    third: irregular.third || thirdPersonForm(base),
    past,
    participle: irregular.participle || past,
  };
}

function verbForms(word) {
  const inferred = inferVerbForms(word.term);
  const saved = word.forms || {};
  return {
    third: normalizeText(saved.third || saved.thirdPerson || word.thirdPerson || inferred.third),
    past: normalizeText(saved.past || saved.pastTense || word.pastTense || inferred.past),
    participle: normalizeText(saved.participle || saved.pastParticiple || word.pastParticiple || inferred.participle),
  };
}

function hasVerbForms(word) {
  const forms = verbForms(word);
  return Boolean(forms.third || forms.past || forms.participle);
}

function isVerbFormsCorrect(drafts, word) {
  const forms = verbForms(word);
  const keys = ["third", "past", "participle"].filter((key) => forms[key]);
  return keys.length > 0 && keys.every((key) => normalizeSpelling(drafts[key]) === normalizeSpelling(forms[key]));
}

function verbFormsAnswerText(word) {
  const forms = verbForms(word);
  return `三单：${forms.third || "-"}  过去式：${forms.past || "-"}  过去分词：${forms.participle || "-"}`;
}

function speechSupported() {
  return Boolean(
    typeof window !== "undefined" &&
    window.speechSynthesis &&
    window.SpeechSynthesisUtterance
  );
}

function cleanPronunciationText(term) {
  const raw = normalizeText(term)
    .replace(/（[^）]*）/g, " ")
    .replace(/\([^)]*\)/g, " ")
    .replace(/[：:：].*$/g, " ")
    .replace(/\b(sth|sb)\.?\b/gi, "")
    .replace(/\+/g, " ")
    .replace(/…|\.\.\./g, " ")
    .replace(/[^a-zA-Z'\-\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return raw || normalizeText(term).replace(/[^a-zA-Z'\-\s]/g, " ").replace(/\s+/g, " ").trim();
}

function isMobilePronunciationContext() {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const platform = navigator.platform || "";
  const touchMac = platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod|Android|Mobile|Mobi/i.test(ua) || touchMac;
}

function primeSpeechVoices() {
  if (!speechSupported()) return;
  try {
    window.speechSynthesis.getVoices?.();
  } catch (err) {
    // 忽略语音列表预热失败
  }
}

function stopCurrentPronunciation() {
  try {
    if (pronunciationPrimerAudio) {
      pronunciationPrimerAudio.pause();
      try { pronunciationPrimerAudio.currentTime = 0; } catch {}
    }
  } catch {
    // 忽略无声预启动音频停止失败
  }
  try {
    if (activeAudioElement) {
      activeAudioElement.onerror = null;
      activeAudioElement.pause();
      try { activeAudioElement.currentTime = 0; } catch {}
      // B058：预加载缓存里的音频不再清空 src，否则下一次仍要重新走网络，造成明显延迟。
      if (!activeAudioElement.__wordPhrases220B225CachedAudio) {
        activeAudioElement.src = "";
        activeAudioElement.load?.();
      }
    }
  } catch {
    // 忽略停止在线音频失败
  }
  activeAudioElement = null;
  try {
    if (speechSupported()) {
      window.speechSynthesis.cancel();
    }
  } catch {
    // 忽略停止系统朗读失败
  }
}

// B145: bound media startup; a pending play() must not block every fallback.
function pronunciationWithTimeout(promise, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => reject(new Error("pronunciation startup timeout")), timeoutMs);
    Promise.resolve(promise).then(
      value => { window.clearTimeout(timer); resolve(value); },
      error => { window.clearTimeout(timer); reject(error); }
    );
  });
}

function setPronunciationStatus(message, retry = false, requestToken = 0, accent = "us") {
  if (requestToken && requestToken !== pronunciationRequestToken) return;
  const status = typeof document !== "undefined" ? document.getElementById("pronunciationStatus") : null;
  if (!status) return;
  const text = status.querySelector("[data-pronunciation-message]");
  const button = status.querySelector("[data-pronunciation-retry]");
  if (text) text.textContent = message;
  if (button) {
    button.hidden = !retry;
    button.dataset.cardAction = accent === "uk" ? "speak-system-uk" : "speak-system-us";
  }
}

function ensurePronunciationPrimerAudio() {
  if (pronunciationPrimerAudio || typeof Audio === "undefined") return pronunciationPrimerAudio;
  try {
    pronunciationPrimerAudio = new Audio();
    pronunciationPrimerAudio.preload = "auto";
    pronunciationPrimerAudio.src = PRONUNCIATION_PRIMER_URL;
    pronunciationPrimerAudio.volume = 1;
    try { pronunciationPrimerAudio.load(); } catch {}
    return pronunciationPrimerAudio;
  } catch {
    pronunciationPrimerAudio = null;
    return null;
  }
}

function primePronunciationOutputAsset() {
  ensurePronunciationPrimerAudio();
}

function pronunciationAudioBufferedEnough(audio) {
  if (!audio) return false;
  // B107：HAVE_ENOUGH_DATA 才允许正式开播；HAVE_FUTURE_DATA 只代表“眼下能播一点”，弱网下很容易播到一半停住。
  if (Number(audio.readyState || 0) >= 4) return true;
  try {
    const duration = Number(audio.duration || 0);
    if (!Number.isFinite(duration) || duration <= 0 || !audio.buffered?.length) return false;
    const bufferedEnd = Number(audio.buffered.end(audio.buffered.length - 1) || 0);
    return bufferedEnd >= Math.max(0, duration - 0.08);
  } catch {
    return false;
  }
}

function waitForPronunciationAudioReady(audio, timeoutMs = 1600) {
  if (!audio) return Promise.reject(new Error("audio missing"));
  if (pronunciationAudioBufferedEnough(audio)) return Promise.resolve(true);
  return new Promise((resolve, reject) => {
    let settled = false;
    const timeoutId = window.setTimeout(() => finish(false), Math.max(500, Number(timeoutMs || 1600)));
    const cleanup = () => {
      audio.removeEventListener?.("canplaythrough", onProgress);
      audio.removeEventListener?.("progress", onProgress);
      audio.removeEventListener?.("loadedmetadata", onProgress);
      audio.removeEventListener?.("durationchange", onProgress);
      audio.removeEventListener?.("error", onError);
      window.clearTimeout(timeoutId);
    };
    const finish = (ok, err) => {
      if (settled) return;
      settled = true;
      cleanup();
      if (ok) resolve(true);
      else reject(err || new Error("audio buffering timeout"));
    };
    const onProgress = () => {
      if (pronunciationAudioBufferedEnough(audio)) finish(true);
    };
    const onError = () => finish(false, new Error("audio failed"));
    audio.addEventListener?.("canplaythrough", onProgress);
    audio.addEventListener?.("progress", onProgress);
    audio.addEventListener?.("loadedmetadata", onProgress);
    audio.addEventListener?.("durationchange", onProgress);
    audio.addEventListener?.("error", onError);
    // 不再在这里反复调用媒体元素的 load 方法：缓存元素已在创建时加载，重复加载会重置缓冲，反而造成断续。
    onProgress();
  });
}

async function wakePronunciationOutput() {
  const now = Date.now();
  if (now - pronunciationOutputLastStartedAt < PRONUNCIATION_REPRIME_AFTER_MS) return true;
  const primer = ensurePronunciationPrimerAudio();
  if (!primer) return false;
  try {
    primer.pause();
    try { primer.currentTime = 0; } catch {}
    const playPromise = primer.play();
    if (playPromise && typeof playPromise.then === "function") await pronunciationWithTimeout(playPromise, 900);
    // B060：真正的读音开始前先让本机/蓝牙/浏览器音频通道工作约 170ms。
    // 这段 WAV 本身完全静音，用来避免冷启动时吞掉 /s/ /p/ /k/ /t/ 等词首短音素。
    await new Promise((resolve) => window.setTimeout(resolve, PRONUNCIATION_PRIMER_MS));
    primer.pause();
    try { primer.currentTime = 0; } catch {}
    pronunciationOutputLastStartedAt = Date.now();
    return true;
  } catch {
    try { primer.pause(); } catch {}
    return false;
  }
}

function cachedPronunciationAudio(url) {
  if (!url || typeof Audio === "undefined") return null;
  let audio = pronunciationAudioCache.get(url) || null;
  if (audio?.error) {
    // An errored cached element must be recreated on the next attempt.
    pronunciationAudioCache.delete(url);
    audio = null;
  }
  if (audio) {
    // Map 重新插入实现简单 LRU，优先保留最近会用到的词。
    pronunciationAudioCache.delete(url);
    pronunciationAudioCache.set(url, audio);
    return audio;
  }
  try {
    audio = new Audio();
    audio.preload = "auto";
    audio.src = url;
    audio.__wordPhrases220B225CachedAudio = true;
    pronunciationAudioCache.set(url, audio);
    try { audio.load(); } catch {}
    while (pronunciationAudioCache.size > PRONUNCIATION_AUDIO_CACHE_LIMIT) {
      const oldestKey = pronunciationAudioCache.keys().next().value;
      const oldestAudio = pronunciationAudioCache.get(oldestKey);
      pronunciationAudioCache.delete(oldestKey);
      if (oldestAudio && oldestAudio !== activeAudioElement) {
        try {
          oldestAudio.pause();
          oldestAudio.removeAttribute("src");
          oldestAudio.load?.();
        } catch {}
      }
    }
    return audio;
  } catch {
    return null;
  }
}

function voiceQualityScore(voice, accent = "us") {
  if (!voice) return -999;
  const lang = String(voice.lang || "").replace(/_/g, "-").toLowerCase();
  const name = String(voice.name || "");
  const wanted = accent === "uk" ? "en-gb" : "en-us";
  let score = 0;
  if (lang === wanted) score += 120;
  else if (lang.startsWith(accent === "uk" ? "en-gb" : "en-us")) score += 105;
  else if (lang.startsWith("en-")) score += 45;
  else return -500;

  // 优先系统里的自然/神经网络/在线增强语音；这些通常比 Desktop/Compact 音色清楚得多。
  if (/Natural|Neural|Online|Premium|Enhanced/i.test(name)) score += 95;
  if (/Microsoft (Ava|Andrew|Emma|Brian|Jenny|Aria|Guy|Ryan|Sonia|Libby)/i.test(name)) score += 75;
  if (/Google (US|UK) English/i.test(name)) score += 70;
  if (/Samantha|Daniel|Serena|Alex|Karen|Moira|Tessa|Rishi|Aaron|Nicky/i.test(name)) score += 55;
  if (/Compact|Desktop|eSpeak|Festival/i.test(name)) score -= 85;
  if (voice.localService === false) score += 8;
  if (voice.default) score += 4;
  return score;
}

function bestSpeechVoice(accent = "us") {
  if (!speechSupported()) return null;
  const voices = window.speechSynthesis.getVoices?.() || [];
  return voices
    .filter((voice) => /^en[-_]/i.test(String(voice?.lang || "")))
    .sort((a, b) => voiceQualityScore(b, accent) - voiceQualityScore(a, accent))[0] || null;
}

function startSpeechVoice(text, accent, voice, requestToken) {
  if (requestToken && requestToken !== pronunciationRequestToken) return Promise.resolve(false);
  return new Promise(resolve => {
    const utterance = new window.SpeechSynthesisUtterance(text);
    activeSpeechUtterance = utterance;
    utterance.lang = accent === "uk" ? "en-GB" : "en-US";
    utterance.rate = text.includes(" ") ? 0.84 : 0.88;
    utterance.pitch = 1;
    utterance.volume = 1;
    if (voice) utterance.voice = voice;
    let settled = false;
    let started = false;
    const isCurrent = () => !requestToken || requestToken === pronunciationRequestToken;
    const finish = ok => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve(ok && isCurrent());
    };
    const release = () => {
      if (activeSpeechUtterance === utterance) activeSpeechUtterance = null;
    };
    const timer = window.setTimeout(() => {
      finish(false);
      if (isCurrent() && activeSpeechUtterance === utterance) {
        try { window.speechSynthesis.cancel(); } catch {}
        release();
      }
    }, 2400);
    utterance.onstart = () => {
      if (settled) return;
      if (!isCurrent()) { finish(false); return; }
      started = true;
      pronunciationOutputLastStartedAt = Date.now();
      finish(true);
    };
    utterance.onend = () => { finish(started); release(); };
    utterance.onerror = event => {
      if (started && isCurrent() && !["canceled", "interrupted"].includes(event?.error)) {
        setPronunciationStatus("朗读中断，可重试系统语音。", true, requestToken, accent);
      }
      finish(false);
      release();
    };
    try {
      window.speechSynthesis.resume?.();
      window.speechSynthesis.speak(utterance);
    } catch { finish(false); release(); }
  });
}

async function useSpeechFallback(text, accent = "us", options = {}, requestToken = 0) {
  if (!speechSupported()) return false;
  const normalized = normalizeText(text);
  if (requestToken && requestToken !== pronunciationRequestToken) return false;
  stopCurrentPronunciation();
  // Explicit system retry starts speech in the click event, without a media await.
  if (!options.preferSystem) await wakePronunciationOutput();
  if (requestToken && requestToken !== pronunciationRequestToken) return false;
  const voices = window.speechSynthesis.getVoices?.() || [];
  const local = voices.filter(voice => voice.localService === true && /^en[-_]/i.test(voice.lang || ""))
    .sort((a, b) => voiceQualityScore(b, accent) - voiceQualityScore(a, accent))[0];
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  const preferred = (options.preferSystem || offline) && local ? local : bestSpeechVoice(accent);
  const candidates = [preferred];
  if (local && local !== preferred) candidates.push(local);
  for (const voice of candidates) {
    if (requestToken && requestToken !== pronunciationRequestToken) return false;
    if (await startSpeechVoice(normalized, accent, voice, requestToken)) return true;
  }
  return false;
}

function pronunciationAudioUrls(text, accent = "us") {
  const q = encodeURIComponent(text.toLowerCase());
  const type = accent === "uk" ? 1 : 2;
  const dashed = text.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-+|-+$/g, "");
  const urls = [];
  if (q) {
    // 在线词典标准音频优先；失败后自动走浏览器英/美音兜底。
    urls.push(`https://dict.youdao.com/dictvoice?type=${type}&audio=${q}`);
  }
  if (dashed && !dashed.includes("-")) {
    urls.push(`https://ssl.gstatic.com/dictionary/static/sounds/oxford/${dashed}--_${accent === "uk" ? "gb" : "us"}_1.mp3`);
  }
  return urls;
}

function warmPronunciation(term, accent = "uk") {
  if (!dictionaryAudioAllowed()) return;
  const text = cleanPronunciationText(term);
  if (!text) return;
  // 只预热首选词典源，避免一次卡片切换产生多余请求。
  const url = pronunciationAudioUrls(text, accent)[0];
  if (url) cachedPronunciationAudio(url);
}

function warmCurrentAndNextPronunciation(word) {
  if (!word) return;
  // B108：新卡片渲染时只预热“已经切到的当前词”。
  // 旧逻辑为了猜再下一个词会完整 getQueue() 一次，等于每次“会了”又扫描/排序全词库。
  // 当前词在 maybeAutoSpeakNextBritish() 调用前就会经过这里，因此自动英音仍然能命中预热缓存。
  warmPronunciation(word.term, "us");
  warmPronunciation(word.term, "uk");
}

async function playAudioUrl(url, options = {}) {
  const requestToken = Number(options.requestToken || 0);
  const audio = cachedPronunciationAudio(url) || new Audio();
  activeAudioElement = audio;
  audio.preload = "auto";
  audio.autoplay = false;
  audio.volume = 1;
  audio.playbackRate = 1;
  if (!audio.src) audio.src = url;
  // 缓存音频再次点击时必须从当前词的开头开始，不能沿用上一次播放位置。
  try { audio.currentTime = 0; } catch {}

  try {
    // B160：在点击调用栈里发起播放，让浏览器自行缓冲，保留用户手势。
    const initialPlay = audio.play();
    if (initialPlay?.then) await pronunciationWithTimeout(initialPlay, 6000);
    if (requestToken && requestToken !== pronunciationRequestToken) throw new Error("stale pronunciation request");

    // Playback has already started; do not pause or rewind the word.
    audio.volume = 1;
    audio.playbackRate = 1;
    pronunciationOutputLastStartedAt = Date.now();
    audio.onended = () => {
      if (activeAudioElement === audio) activeAudioElement = null;
      audio.onended = null;
      audio.onerror = null;
    };
    audio.onerror = () => {
      if (requestToken && requestToken !== pronunciationRequestToken) return;
      if (activeAudioElement !== audio) return;
      audio.onerror = null;
      setPronunciationStatus("音频中断，可重试系统语音。", true, requestToken, options.accent);
    };
    return true;
  } catch (err) {
    if (requestToken && requestToken !== pronunciationRequestToken) {
      if (activeAudioElement !== audio) { try { audio.pause(); } catch {} }
      throw err;
    }
    try {
      audio.pause();
      audio.volume = 1;
      try { audio.currentTime = 0; } catch {}
      if (!audio.__wordPhrases220B225CachedAudio) {
        audio.removeAttribute("src");
        audio.load?.();
      }
    } catch {}
    if (activeAudioElement === audio) activeAudioElement = null;
    throw err || new Error("audio failed");
  }
}

function dictionaryAudioAllowed() {
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  return Date.now() >= dictionaryAudioSuspendedUntil;
}

function noteDictionaryAudioSuccess() {
  dictionaryAudioFailureStreak = 0;
  dictionaryAudioSuspendedUntil = 0;
}

function noteDictionaryAudioFailure() {
  dictionaryAudioFailureStreak += 1;
  // 连续多次连接不上词典音频时，短暂跳过在线请求，避免离线/弱网时每个词都等待。
  if (dictionaryAudioFailureStreak >= 3) {
    dictionaryAudioSuspendedUntil = Date.now() + 60_000;
    dictionaryAudioFailureStreak = 0;
  }
}

async function speakTerm(term, options = {}) {
  const text = cleanPronunciationText(term);
  const accent = options.accent === "uk" ? "uk" : "us";
  if (!text) {
    if (!options.silent) showToast("这个词条没有可朗读的英文");
    return false;
  }

  const speechKey = `${accent}:${options.preferSystem ? "system" : "dictionary"}:${text.toLowerCase()}`;
  const now = Date.now();
  if (speechKey === lastSpeechKey && now - lastSpeechAt < 260) return true;
  lastSpeechKey = speechKey;
  lastSpeechAt = now;
  const requestToken = ++pronunciationRequestToken;
  stopCurrentPronunciation();
  setPronunciationStatus("正在准备发音…", false, requestToken, accent);

  // B107：词典标准音频优先 + 充分缓冲 + 本地静音通道预热；不再牺牲播放真实音频。
  // 缓冲不足/在线源不稳定时直接走系统自然语音兜底，避免正式发音中途卡住。
  // 不把几千个 mp3 塞进 GitHub 包，既保留词典级清晰度，也控制 ZIP 体积。
  if (options.preferSystem !== true && dictionaryAudioAllowed()) {
    const urls = pronunciationAudioUrls(text, accent);
    for (const url of urls) {
      try {
        await playAudioUrl(url, { timeoutMs: isMobilePronunciationContext() ? 2200 : 1700, requestToken, accent });
        if (requestToken !== pronunciationRequestToken) return false;
        noteDictionaryAudioSuccess();
        setPronunciationStatus(`${accent === "uk" ? "英音" : "美音"} · 词典发音`, false, requestToken, accent);
        return true;
      } catch {
        if (requestToken !== pronunciationRequestToken) return false;
        // 同一个词典源失败后继续下一个源，最后自动转系统自然音。
      }
    }
    if (requestToken !== pronunciationRequestToken) return false;
    if (urls.length) noteDictionaryAudioFailure();
  }

  if (requestToken !== pronunciationRequestToken) return false;
  const spoken = await useSpeechFallback(text, accent, options, requestToken);
  if (requestToken !== pronunciationRequestToken) return false;
  const message = spoken
    ? `${accent === "uk" ? "英音" : "美音"} · 系统朗读`
    : "发音未启动；可重试系统语音，或检查网页是否静音。";
  setPronunciationStatus(message, !spoken, requestToken, accent);
  if (!spoken && !options.silent) showToast(message);
  return spoken;
}

if (typeof window !== "undefined") {
  window.speakTerm = speakTerm;
  window.addEventListener("DOMContentLoaded", () => {
    primeSpeechVoices();
    primePronunciationOutputAsset();
  }, { once: true });
}

function escapeHTML(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function loadSettings() {
  try {
    const parsed = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}");
    return {
      examDate: parsed.examDate || defaultExamDate(),
      // B058：默认开启“进入下一个词自动播放英音”；用户可在单词旁按钮随时关闭。
      autoBritishNext: parsed.autoBritishNext !== false,
    };
  } catch {
    return { examDate: defaultExamDate(), autoBritishNext: true };
  }
}

function saveSettings() {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(state.settings));
  } catch {
    showToast("设置保存失败");
  }
}

function normalizeStudyTime(raw = {}) {
  const today = todayKey();
  const totalSeconds = Math.max(0, Math.floor(Number(raw.totalSeconds || 0)));
  const savedToday = raw.today === today ? Math.max(0, Math.floor(Number(raw.todaySeconds || 0))) : 0;
  return {
    totalSeconds,
    todaySeconds: savedToday,
    today,
    updatedAt: raw.updatedAt || "",
  };
}

function loadStudyTime() {
  let restored = normalizeStudyTime({});
  const keys = new Set([STUDY_TIME_KEY, STUDY_TIME_KEY + ':last-good', "word-memory-phrases220-b225:study-time:v1"]);
  try {
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (/^word-memory-phrases220-b225.*study[-:]time/i.test(key || "")) keys.add(key);
    }
  } catch {}
  for (const key of keys) {
    try {
      const raw = JSON.parse(localStorage.getItem(key) || "null");
      if (raw && typeof raw === "object" && Number.isFinite(Number(raw.totalSeconds))) {
        restored = mergeStudyTimeForCloud(restored, raw);
      }
    } catch {}
  }
  // Copy only the timer; never migrate vocabulary or delete old keys.
  if (restored.totalSeconds > 0 || restored.todaySeconds > 0) {
    try { localStorage.setItem(STUDY_TIME_KEY, JSON.stringify(restored)); } catch {}
  }
  return restored;
}

function restoreStudyTimeFromArchive(parsed) {
  const raw = parsed?.studyTime || (parsed?.totalSeconds !== undefined ? parsed : null);
  if (!raw || !Number.isFinite(Number(raw.totalSeconds)) || Number(raw.totalSeconds) < 0) throw new Error("存档没有学习时长记录");
  state.studyTime = mergeStudyTimeForCloud(state.studyTime, raw);
  if (!saveStudyTime()) throw new Error("学习时长保存失败，请先导出备份");
  renderStudyTime();
  saveWords({ immediate: true, skipCloud: true });
  return state.studyTime;
}

function mergeStudyTimeForCloud(localValue, cloudValue) {
  const local = normalizeStudyTime(localValue || {});
  const cloud = normalizeStudyTime(cloudValue || {});
  const today = todayKey();
  return {
    totalSeconds: Math.max(local.totalSeconds || 0, cloud.totalSeconds || 0),
    todaySeconds: Math.max(
      local.today === today ? local.todaySeconds || 0 : 0,
      cloud.today === today ? cloud.todaySeconds || 0 : 0
    ),
    today,
    updatedAt: new Date().toISOString(),
  };
}


function saveStudyTime() {
  try {
    // Another open tab may hold a longer real timer. Never overwrite it with this tab's stale value.
    for (const key of [STUDY_TIME_KEY, STUDY_TIME_KEY + ':last-good']) {
      try { const old = JSON.parse(localStorage.getItem(key) || 'null');
        if (old && Number.isFinite(Number(old.totalSeconds))) state.studyTime = mergeStudyTimeForCloud(state.studyTime, old);
      } catch {}
    }
    const timerSnapshot = normalizeStudyTime(state.studyTime);
    // A small independent database record survives vocabulary writes and missing localStorage keys.
    studyTimeWritePromise = openMobileDatabase().then(db => new Promise((resolve, reject) => {
      const tx = db.transaction(MOBILE_DB_STORE, 'readwrite');
      const store = tx.objectStore(MOBILE_DB_STORE), request = store.get('study-time-primary');
      request.onsuccess = () => store.put({key:'study-time-primary',studyTime:mergeStudyTimeForCloud(timerSnapshot, request.result?.studyTime)});
      tx.oncomplete = () => resolve(true); tx.onerror = tx.onabort = () => reject(tx.error);
    })).catch(() => false);
    try { localStorage.setItem(STUDY_TIME_KEY + ':last-good', JSON.stringify(timerSnapshot)); } catch {}
    localStorage.setItem(STUDY_TIME_KEY, JSON.stringify({
      totalSeconds: Math.floor(state.studyTime.totalSeconds || 0),
      todaySeconds: Math.floor(state.studyTime.todaySeconds || 0),
      today: state.studyTime.today || todayKey(),
      updatedAt: new Date().toISOString(),
    }));
    return true;
  } catch {
    // 学习时长只保存一个很小的对象；如果这里失败，说明浏览器存储确实满了。
    return false;
  }
}

async function saveStudyTimeDurably() {
  const localSaved = saveStudyTime();
  const databaseSaved = await studyTimeWritePromise;
  return Boolean(localSaved || databaseSaved);
}

function syncStudyTimeDay() {
  const today = todayKey();
  if (!state.studyTime || typeof state.studyTime !== "object") {
    state.studyTime = normalizeStudyTime({});
  }
  if (state.studyTime.today !== today) {
    state.studyTime.today = today;
    state.studyTime.todaySeconds = 0;
    saveStudyTime();
  }
}

function formatStudyTime(seconds) {
  const safeSeconds = Math.max(0, Math.floor(Number(seconds || 0)));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  if (hours >= 100) {
    return `${hours}小时`;
  }
  if (hours > 0) {
    return `${hours}小时${minutes}分`;
  }
  return `${minutes}分`;
}

function renderStudyTime() {
  if (!els.totalStudyTime || !els.todayStudyTime) {
    return;
  }
  syncStudyTimeDay();
  els.totalStudyTime.textContent = formatStudyTime(state.studyTime.totalSeconds);
  els.todayStudyTime.textContent = `今日 ${formatStudyTime(state.studyTime.todaySeconds)}`;
}

const studyTimeTracker = {
  lastTickAt: Date.now(),
  lastActivityAt: Date.now(),
  dirtySeconds: 0,
};

function markStudyActivity() {
  studyTimeTracker.lastActivityAt = Date.now();
}

function tickStudyTime(forceSave = false) {
  if (!state.studyTime) {
    state.studyTime = normalizeStudyTime({});
  }
  const now = Date.now();
  const elapsedSeconds = Math.max(0, Math.min(30, Math.floor((now - studyTimeTracker.lastTickAt) / 1000)));
  studyTimeTracker.lastTickAt = now;
  const isVisible = document.visibilityState !== "hidden";
  const recentlyActive = now - studyTimeTracker.lastActivityAt <= 5 * 60 * 1000;
  if (elapsedSeconds && isVisible && recentlyActive) {
    syncStudyTimeDay();
    state.studyTime.totalSeconds += elapsedSeconds;
    state.studyTime.todaySeconds += elapsedSeconds;
    studyTimeTracker.dirtySeconds += elapsedSeconds;
    renderStudyTime();
  }
  if (forceSave || studyTimeTracker.dirtySeconds >= 30) {
    const hadDirtyStudyTime = studyTimeTracker.dirtySeconds > 0;
    saveStudyTime();
    if (hadDirtyStudyTime && state.cloud?.config?.autoSync) {
      autoSaveCloudSoon();
    }
    studyTimeTracker.dirtySeconds = 0;
  }
}

function installStudyTimeTracker() {
  ["click", "keydown", "touchstart", "input"].forEach((eventName) => {
    document.addEventListener(eventName, markStudyActivity, { passive: true });
  });
  document.addEventListener("visibilitychange", () => {
    tickStudyTime(true);
    studyTimeTracker.lastTickAt = Date.now();
    if (document.visibilityState !== "hidden") {
      markStudyActivity();
    }
  });
  window.addEventListener("pagehide", () => tickStudyTime(true));
  window.addEventListener("beforeunload", () => tickStudyTime(true));
}


/* builtin word package */
function cloneBuiltinWord(word) {
  return normalizeWord(JSON.parse(JSON.stringify(word)));
}

function cloneBuiltinWords() {
  return ALL_BUILTIN_WORDS.map(cloneBuiltinWord);
}

function createEmptyProgress(source = {}) {
  const sourceStage = Number.isInteger(source.stage) ? source.stage : -1;
  const history = Array.isArray(source.history) ? [...source.history] : [];
  const directGraduate = isB087DirectGraduationBacklog(source);
  const stage = directGraduate ? REVIEW_STEPS.length - 1 : sourceStage;
  const graduated = stage >= REVIEW_STEPS.length - 1;
  return {
    status: graduated ? "mature" : (source.status || "new"),
    stage,
    // B086：31天为毕业线；B087：对用户确认的当时已到期 6 天旧积压直接视为31天已完成。
    nextReviewAt: graduated ? "" : (source.nextReviewAt || ""),
    lastStudiedAt: source.lastStudiedAt || "",
    resetAt: source.resetAt || "",
    history,
    ...(source.senses ? {senses:window.WordMemorySenses.normalise(source.senses)} : {}),
  };
}

function normalizeModeProgress(word) {
  const existing = word.progress && typeof word.progress === "object" ? word.progress : {};
  const legacyProgress = createEmptyProgress(word);
  return PROGRESS_MODES.reduce((progressByMode, mode) => {
    const source = existing[mode] || (mode === "card" ? legacyProgress : {});
    progressByMode[mode] = createEmptyProgress(source);
    return progressByMode;
  }, {});
}

function modeProgress(word, mode = state.practiceMode) {
  if (!word.progress || typeof word.progress !== "object") {
    word.progress = normalizeModeProgress(word);
  }
  if (!PROGRESS_MODES.includes(mode)) {
    mode = "card";
  }
  if (!word.progress[mode]) {
    word.progress[mode] = createEmptyProgress();
  }
  return word.progress[mode];
}

function activeModeProgress(word) {
  return modeProgress(word, state.practiceMode);
}

function recordModeHistory(word, entry, mode = state.practiceMode, options = {}) {
  const progress = modeProgress(word, mode);
  const historyEntry = { ...entry, mode };
  progress.history.push(historyEntry);
  if (!Array.isArray(word.history)) {
    word.history = [];
  }
  word.history.push(historyEntry);
  if (historyEntry.time && historyEntry.result) {
    const deferStoreWrites = Boolean(options.deferStoreWrites);
    recordStudyCheckIn({
      time: historyEntry.time,
      wordId: dailyCompletedWordId(word),
      result: historyEntry.result,
      source: `main:${mode}`,
    }, { save: !deferStoreWrites });
    recordReviewAction({
      time: historyEntry.time,
      wordId: dailyCompletedWordId(word),
      result: historyEntry.result,
      mode,
      nextReviewAt: historyEntry.nextReviewAt || "",
    }, { save: !deferStoreWrites });
    if (deferStoreWrites) scheduleDeferredLearningStoreSave({ checkIn: true, reviewActions: true });
  }
}


function cleanupLegacyWordListMisimports(words) {
  if (!Array.isArray(words)) return [];
  return words.filter((word) => {
    const tag = normalizeText(word?.tag || "");
    const id = normalizeText(word?.id || "");
    if (tag.includes("第一章第三节") || tag.includes("冠词与数词")) return false;
    if (/^fullway-20260627-v29-0\d\d$/.test(id)) return false;
    if (/^fullway-20260627-v29-1[0-3]\d$/.test(id)) return false;
    if (id === "cet4-20260714-v68-038") return false;
    return true;
  });
}

function progressStatusRank(status = "new") { return ({ new: 0, learning: 1, mature: 2 })[status] ?? 0; }

function progressActionTime(progress = {}) {
  const direct = Date.parse(progress.lastStudiedAt || "") || 0;
  const resetTime = Date.parse(progress.resetAt || "") || 0;
  const historyTime = (Array.isArray(progress.history) ? progress.history : []).reduce((latest, item) => {
    const value = Date.parse(item?.time || "") || 0;
    return Math.max(latest, value);
  }, 0);
  return Math.max(direct, resetTime, historyTime);
}

function mergeProgressRecord(target = {}, incoming = {}) {
  const tStage = Number.isInteger(target.stage) ? target.stage : -1;
  const iStage = Number.isInteger(incoming.stage) ? incoming.stage : -1;
  const tTime = progressActionTime(target);
  const iTime = progressActionTime(incoming);

  // 跨设备同步必须以“最后一次操作”为准，而不是以最高复习阶段为准。
  // 例如：手机刚点“忘了”回到 2 分钟，电脑里的旧记录仍是 31 天；
  // 此时手机的新操作必须覆盖电脑的旧高阶段，不能被 31 天反向顶回来。
  const useIncoming = iTime > tTime
    || (iTime === tTime && iStage > tStage)
    || (iTime === tTime && iStage === tStage && progressStatusRank(incoming.status) > progressStatusRank(target.status));
  const chosen = useIncoming ? incoming : target;
  const resetAt = [target.resetAt || "", incoming.resetAt || ""].filter(Boolean).sort().at(-1) || "";
  const resetTime = Date.parse(resetAt || "") || 0;
  const history = [...(Array.isArray(target.history) ? target.history : []), ...(Array.isArray(incoming.history) ? incoming.history : [])]
    .filter(Boolean)
    .filter((item) => !resetTime || (Date.parse(item?.time || "") || 0) > resetTime)
    .sort((a,b) => String(a.time || "").localeCompare(String(b.time || "")));
  const seen = new Set();
  const compactHistory = history.filter((item) => { const key = [item.time,item.result,item.mode].join("|"); if(seen.has(key)) return false; seen.add(key); return true; }).slice(-20);
  const chosenStage = Number.isInteger(chosen.stage) ? chosen.stage : -1;
  const directGraduate = isB087DirectGraduationBacklog(chosen);
  const mergedStage = directGraduate ? REVIEW_STEPS.length - 1 : chosenStage;
  const graduated = mergedStage >= REVIEW_STEPS.length - 1;
  return {
    status: graduated ? "mature" : (chosen.status || "new"),
    stage: mergedStage,
    nextReviewAt: graduated ? "" : (chosen.nextReviewAt || ""),
    lastStudiedAt: chosen.lastStudiedAt || "",
    resetAt,
    history: compactHistory,
    ...((target.senses || incoming.senses) ? {senses:window.WordMemorySenses.merge(target.senses,incoming.senses,resetAt)} : {}),
  };
}
function mergeEditedMeaning(target, incoming) {
  if (incoming.meaningEditedAt && incoming.meaningEditedAt > (target.meaningEditedAt || "") && normalizeText(incoming.meaning)) {
    target.meaning = incoming.meaning;
    target.meaningEditedAt = incoming.meaningEditedAt;
  }
}

function mergeRuntimeWord(target, incoming) {
  target.mergedIds = [...new Set([...(target.mergedIds || []), incoming.id, ...(incoming.mergedIds || [])].filter(id => id && id !== target.id))];
  const practiceGroups = mergeRuntimeWord.practiceGroups ||= {"consolidated-practice:0":{"term":"have difficulty / trouble / problems (in) doing sth.","note":"做某事有困难。difficulty/trouble 通常用不可数形式，problems 用复数；后接动名词，in 可省略。"},"consolidated-practice:1":{"term":"take part in / join in / participate in","note":"参加活动。participate in 较正式；join in 可指加入正在进行的活动；join + 组织是另一结构。"},"consolidated-practice:2":{"term":"for example / for instance","note":"例如。两种表达都用于举例。"},"consolidated-practice:3":{"term":"come to / draw a conclusion","note":"得出结论。掌握 come to a conclusion 与 draw a conclusion 两种搭配。"}};
  const practiceKey = routinePhraseKey(target.term);
  const practiceGroup = routinePhraseKey(incoming.term) === practiceKey && Object.hasOwn(practiceGroups, practiceKey)
    ? practiceGroups[practiceKey] : null;
  if (practiceGroup) {
    const archive = {...target.mergedPracticeHistory};
    for (const source of [target,incoming]) {
      Object.assign(archive, source.mergedPracticeHistory || {});
      if (!Object.hasOwn(archive,source.id)) {
        archive[source.id] = {term:source.term,history:[...(source.history || [])],progress:source.progress || {}};
      }
    }
    target.mergedPracticeHistory = archive;
    target.term = practiceGroup.term;
    target.note = mergeStudyText(target.note, practiceGroup.note);
  }

  target.phonetic = normalizeText(incoming.phonetic) || normalizeText(target.phonetic) || normalizeText(incoming.ipa) || normalizeText(incoming.pronunciation);
  if (Array.isArray(incoming.memoryChunks) && incoming.memoryChunks.length) {
    target.memoryChunks = incoming.memoryChunks.slice(0, 2).map((item) => ({ ...item }));
  }
  mergeEditedMeaning(target, incoming);
  if (!target.meaningEditedAt) target.meaning = mergeStudyText(target.meaning, incoming.meaning);
  target.coreMeaning = normalizeText(incoming.coreMeaning) || normalizeText(target.coreMeaning);
  target.coreFamily = normalizeText(incoming.coreFamily) || normalizeText(target.coreFamily);
  target.coreFamilyLabel = normalizeText(incoming.coreFamilyLabel) || normalizeText(target.coreFamilyLabel);
  target.coreFamilyOrder = Number(incoming.coreFamilyOrder || target.coreFamilyOrder || 0);
  target.coreRelation = normalizeText(incoming.coreRelation) || normalizeText(target.coreRelation);
  target.coreRelationOrder = Number(incoming.coreRelationOrder || target.coreRelationOrder || 0);
  target.coreItemOrder = Number.isFinite(Number(incoming.coreItemOrder)) ? Number(incoming.coreItemOrder) : Number(target.coreItemOrder || 0);
  target.coreCrossLinks = Array.isArray(incoming.coreCrossLinks) && incoming.coreCrossLinks.length ? incoming.coreCrossLinks.map((item) => ({ ...item })) : (Array.isArray(target.coreCrossLinks) ? target.coreCrossLinks : []);
  target.cet4TranslationOrder = { ...(target.cet4TranslationOrder || {}), ...(incoming.cet4TranslationOrder || {}) };
  target.cet4ListeningOrders = { ...(target.cet4ListeningOrders || {}), ...(incoming.cet4ListeningOrders || {}) };
  if ((!Number.isFinite(Number(target.cet4ListeningOrder)) || Number(target.cet4ListeningOrder) <= 0) && Number.isFinite(Number(incoming.cet4ListeningOrder)) && Number(incoming.cet4ListeningOrder) > 0) target.cet4ListeningOrder = Number(incoming.cet4ListeningOrder);
  target.phrase = mergeStudyText(target.phrase, incoming.phrase);
  target.note = mergeStudyText(target.note, incoming.note);
  target.important = Boolean(target.important || incoming.important);
  target.sources = mergeWordSources(target, incoming); target.source = target.sources[0];
  target.groups = [...new Set([...(target.groups || []), ...(incoming.groups || []), normalizeText(incoming.tag || "").split("/")[0].trim()].map(normalizeText).filter(Boolean))];
  if ((incoming.mastery || "未学") !== "未学") target.mastery = incoming.mastery;
  target.progress = target.progress || {}; incoming.progress = incoming.progress || {};
  PROGRESS_MODES.forEach((mode) => { target.progress[mode] = mergeProgressRecord(target.progress[mode] || {}, incoming.progress[mode] || {}); });
  const card = target.progress.card || {}; target.status = card.status || target.status || "new"; target.stage = Number.isInteger(card.stage) ? card.stage : (Number.isInteger(target.stage) ? target.stage : -1); target.nextReviewAt = card.nextReviewAt || target.nextReviewAt || ""; target.lastStudiedAt = card.lastStudiedAt || target.lastStudiedAt || "";
  const resetAt = PROGRESS_MODES.map((mode) => target.progress?.[mode]?.resetAt || "").filter(Boolean).sort().at(-1) || "";
  const resetTime = Date.parse(resetAt || "") || 0;
  target.history = mergeProgressRecord({history:target.history || []},{history:incoming.history || []}).history
    .filter((item) => !resetTime || (Date.parse(item?.time || "") || 0) > resetTime);
  return target;
}
function runtimeWordDeduper() {
  // B126: alias migration must also collapse rows that now resolve to the same canonical ID.
  // This fixes legacy localStorage where e.g. “full-time job / full-time work / take-do full-time job”
  // could survive as separate rows even after their old IDs were aliased. Dictation 1-4 remain independent.
  const out = [];
  const byTerm = new Map();
  const byId = new Map();
  const add = item => {
    if (typeof isManuallyRemovedWord === "function" && isManuallyRemovedWord(item)) return;
    const word = normalizeWord(item);
    const termKey = routinePhraseKey(word.term);
    if (!termKey) return;
    const idKey = normalizeText(word.id);
    const keepSeparate = /^dictation-(?:[1-4]|15)-/.test(idKey);
    if (keepSeparate) {
      const dictKey = `dict:${idKey}`;
      const existing = byId.get(dictKey);
      if (existing) mergeRuntimeWord(existing, word);
      else { byId.set(dictKey, word); out.push(word); }
      return;
    }
    const existing = byId.get(idKey) || byTerm.get(termKey);
    if (existing) {
      mergeRuntimeWord(existing, word);
      byId.set(idKey, existing);
      byTerm.set(termKey, existing);
      return;
    }
    byId.set(idKey, word);
    byTerm.set(termKey, word);
    out.push(word);
  };
  return {out,add};
}

function dedupeRuntimeWords(words) {
  const {out,add} = runtimeWordDeduper();
  (Array.isArray(words) ? words : []).forEach(add);
  return out;
}

async function dedupeRestoredWords(words) {
  const {out,add} = runtimeWordDeduper();
  let start = performance.now();
  for (const word of words) {
    add(word);
    if (performance.now() - start >= 20) {
      await yieldBetweenStartupTasks();
      start = performance.now();
    }
  }
  return out;
}

function yieldBetweenStartupTasks() {
  return new Promise(resolve => setTimeout(resolve, 0));
}

function isRetiredCet4ListeningGroup(value = "") {
  return /^四级听力(?:\s|$)/.test(normalizeText(value));
}

function sourceFromRemainingGroups(groups = []) {
  for (const raw of Array.isArray(groups) ? groups : []) {
    const name = normalizeText(raw);
    if (/^四级核心(?:\s|$)/.test(name)) return "四级核心";
    if (/^四级翻译(?:\s|$)/.test(name)) return "四级翻译";
    if (/^四级(?:\s|$)/.test(name)) return "四级";
    if (/^蓝色森林(?:\s|$)/.test(name)) return "蓝色森林";
    if (/^Word List(?:\s|$)/i.test(name)) return "Word List";
    if (/^短语练习(?:\s|$)/.test(name)) return "短语练习";
    if (/^全方位(?:\s|$)/.test(name)) return "全方位";
    if (/听写内容/.test(name)) return "听写内容";
  }
  return "";
}

function stripRetiredCet4ListeningText(value = "") {
  const raw = normalizeText(value);
  if (!raw) return raw;
  const retired = /(四级听力|听力真题|单句精听|英语听力截图|历年四级听力|真题听力|听力搭配)/;
  return raw.split(/[；;]/).map((item) => normalizeText(item)).filter((item) => item && !retired.test(item)).join("；");
}

function removeRetiredCet4ListeningWords(words = []) {
  const aliases = window.WORD_MEMORY_ID_ALIASES && typeof window.WORD_MEMORY_ID_ALIASES === "object" ? window.WORD_MEMORY_ID_ALIASES : {};
  const out = [];
  (Array.isArray(words) ? words : []).forEach((raw) => {
    if (!raw || typeof raw !== "object") return;
    const originalId = normalizeText(raw.id);
    const aliasTarget = normalizeText(aliases[originalId] || "");
    // 听力专属旧 ID 无别名时彻底删除；若旧听力 ID 已归并到普通/核心词，则保留以迁移真实进度。
    if (/^cet4-listening-/.test(originalId) && !aliasTarget) return;
    const word = { ...raw };
    word.groups = (Array.isArray(raw.groups) ? raw.groups : []).filter((name) => !isRetiredCet4ListeningGroup(name));
    word.sources = (Array.isArray(raw.sources) ? raw.sources : []).filter((name) => !isRetiredCet4ListeningGroup(name));
    if (isRetiredCet4ListeningGroup(raw.source)) word.source = word.sources[0] || sourceFromRemainingGroups(word.groups) || "";
    if (!word.sources.length && word.source) word.sources = [word.source];
    word.note = stripRetiredCet4ListeningText(raw.note);
    word.tag = String(raw.tag || "").includes("四级听力") ? stripRetiredCet4ListeningText(raw.tag) : raw.tag;
    delete word.cet4ListeningOrder;
    delete word.cet4ListeningOrders;
    out.push(word);
  });
  return out;
}

function applyBuiltinWords(words) {
  words = removeRetiredCet4ListeningWords(words);
  words = dedupeRuntimeWords(cleanupLegacyWordListMisimports(words));
  let packageAlreadyApplied = false;
  try {
    packageAlreadyApplied = localStorage.getItem(BUILTIN_PACKAGE_KEY) === "1";
  } catch {
    packageAlreadyApplied = false;
  }

  const byId = new Map(words.map((word) => [normalizeText(word.id), word]));
  const byTerm = new Map(words.map((word) => [routinePhraseKey(word.term), word]));
  ALL_BUILTIN_WORDS.forEach((sourceWord) => {
    const builtin = cloneBuiltinWord(sourceWord);
    const builtinId = normalizeText(builtin.id);
    const termKey = routinePhraseKey(builtin.term);
    const existingById = byId.get(builtinId);
    const forceSeparate = FORCE_SEPARATE_BUILTIN_ID_PREFIXES.some((prefix) => builtinId.startsWith(prefix));
    if (!existingById && forceSeparate && !packageAlreadyApplied) {
      words.push(builtin);
      byId.set(builtinId, builtin);
      if (!byTerm.has(termKey)) byTerm.set(termKey, builtin);
      shouldPersistBuiltinWords = true;
      return;
    }
    const existing = existingById || byTerm.get(termKey);
    if (existing) {
      const previous = JSON.stringify(existing);
      if (builtin.id !== existing.id && !/^dictation-(?:[1-4]|15)-/.test(builtin.id)) {
        existing.mergedIds = [...new Set([...(existing.mergedIds || []), builtin.id])];
      }
      if (["word", "phrase"].includes(builtin.kind)) existing.kind = builtin.kind;
      const isDictationBuiltin = /^dictation-(?:[1-4]|15)-/.test(builtinId);
      if (isDictationBuiltin) {
        // 修复旧版听写存档：内容字段以当前资料为准，学习进度继续保留。
        existing.term = builtin.term;
        if (!existing.meaningEditedAt) existing.meaning = builtin.meaning;
        existing.phrase = builtin.phrase || "";
        existing.note = builtin.note || "";
        existing.phonetic = builtin.phonetic || existing.phonetic || "";
        existing.memoryChunks = Array.isArray(builtin.memoryChunks) ? builtin.memoryChunks.slice(0, 2).map((item) => ({ ...item })) : (existing.memoryChunks || []);
        existing.tag = builtin.tag;
        existing.groups = [...(builtin.groups || [])];
        existing.sources = [...(builtin.sources || ["听写内容"])];
        existing.source = builtin.source || "听写内容";
      } else {
        existing.phonetic = normalizeText(builtin.phonetic) || normalizeText(existing.phonetic) || normalizeText(builtin.ipa) || normalizeText(builtin.pronunciation);
        if (Array.isArray(builtin.memoryChunks) && builtin.memoryChunks.length) {
          existing.memoryChunks = builtin.memoryChunks.slice(0, 2).map((item) => ({ ...item }));
        }
        if (!existing.meaningEditedAt) existing.meaning = mergeStudyText(existing.meaning, builtin.meaning);
        existing.coreMeaning = normalizeText(builtin.coreMeaning) || normalizeText(existing.coreMeaning);
        existing.coreFamily = normalizeText(builtin.coreFamily) || normalizeText(existing.coreFamily);
        existing.coreFamilyLabel = normalizeText(builtin.coreFamilyLabel) || normalizeText(existing.coreFamilyLabel);
        existing.coreFamilyOrder = Number(builtin.coreFamilyOrder || existing.coreFamilyOrder || 0);
        existing.coreRelation = normalizeText(builtin.coreRelation) || normalizeText(existing.coreRelation);
        existing.coreRelationOrder = Number(builtin.coreRelationOrder || existing.coreRelationOrder || 0);
        existing.coreItemOrder = Number.isFinite(Number(builtin.coreItemOrder)) ? Number(builtin.coreItemOrder) : Number(existing.coreItemOrder || 0);
        existing.coreCrossLinks = Array.isArray(builtin.coreCrossLinks) ? builtin.coreCrossLinks : (Array.isArray(existing.coreCrossLinks) ? existing.coreCrossLinks : []);
        existing.cet4TranslationOrder = { ...(existing.cet4TranslationOrder || {}), ...(builtin.cet4TranslationOrder || {}) };
        existing.cet4ListeningOrders = { ...(existing.cet4ListeningOrders || {}), ...(builtin.cet4ListeningOrders || {}) };
        if ((!Number.isFinite(Number(existing.cet4ListeningOrder)) || Number(existing.cet4ListeningOrder) <= 0) && Number.isFinite(Number(builtin.cet4ListeningOrder)) && Number(builtin.cet4ListeningOrder) > 0) existing.cet4ListeningOrder = Number(builtin.cet4ListeningOrder);
        existing.phrase = mergeStudyText(existing.phrase, builtin.phrase);
        existing.note = mergeStudyText(existing.note, builtin.note);
        // B111：内置词新增专项分组时只补 groups，不改已有学习进度。
        existing.groups = [...new Set([...(existing.groups || []), ...(builtin.groups || [])].map(normalizeText).filter(Boolean))];
      }
      existing.forms = {
        third: normalizeText(existing.forms?.third) || normalizeText(builtin.forms?.third),
        past: normalizeText(existing.forms?.past) || normalizeText(builtin.forms?.past),
        participle: normalizeText(existing.forms?.participle) || normalizeText(builtin.forms?.participle),
      };
      const shouldMoveV29FullwayToWordList = /^(fullway-20260627-v29-|wordlist-20260627-v31-|wordlist-20260627-v35-|wordlist-20260627-v35-)/.test(builtin.id || "");
      if (shouldMoveV29FullwayToWordList) {
        existing.tag = builtin.tag;
        existing.source = builtin.source || "Word List";
        existing.sources = [existing.source];
      } else {
        existing.tag = normalizeText(existing.tag) || builtin.tag;
        existing.sources = mergeWordSources(existing, builtin);
        existing.source = existing.sources[0];
      }
      if (JSON.stringify(existing) !== previous) {
        shouldPersistBuiltinWords = true;
      }
      return;
    }

    if (!packageAlreadyApplied) {
      words.push(builtin);
      byId.set(builtinId, builtin);
      byTerm.set(termKey, builtin);
      shouldPersistBuiltinWords = true;
    }
  });

  if (!packageAlreadyApplied) {
    shouldPersistBuiltinWords = true;
  }
  // B092：无论旧本地存档来自哪个版本，53条“补充词”都只保留在四级核心，
  // 但沿用原词条 ID 与学习进度；仅调整资料归属，不重置学习记录。
  enforceB092Cet4CoreOwnership(words);
  return words;
}


function lastScheduledRating(progress) {
  return progress.history?.findLast(entry =>
    ["new", "remember", "fuzzy", "forgot"].includes(entry.result)
    && entry.time === progress.lastStudiedAt);
}

function compactProgress(progress = {}, options = {}) {
  const out = {};
  const emergency = Boolean(options.emergency);
  PROGRESS_MODES.forEach((mode) => {
    const item = progress && progress[mode] ? progress[mode] : null;
    if (!item) return;
    const latest = emergency ? lastScheduledRating(item) : null;
    const history = emergency ? (latest ? [latest] : []) : (item.history || []).slice(-4);
    const status = item.status || "new";
    const stage = Number.isInteger(item.stage) ? item.stage : -1;
    const resetAt = item.resetAt || "";
    const hasData = status !== "new" || stage >= 0 || Boolean(item.nextReviewAt) || Boolean(item.lastStudiedAt) || Boolean(resetAt) || history.length > 0 || Boolean(item.senses && Object.keys(item.senses).length);
    if (!hasData) return;
    const record = {};
    if (status !== "new") record.status = status;
    // “忘了”会把 stage 设为 -1；“全词浏览答错重置”也会保留 stage=-1，这些都是有效操作。
    if (status !== "new" || item.lastStudiedAt || resetAt || history.length) record.stage = stage;
    if (item.nextReviewAt) record.nextReviewAt = item.nextReviewAt;
    if (item.lastStudiedAt) record.lastStudiedAt = item.lastStudiedAt;
    if (resetAt) record.resetAt = resetAt;
    if (history.length) record.history = history;
    if (item.senses && Object.keys(item.senses).length) record.senses = window.WordMemorySenses.normalise(item.senses);
    out[mode] = record;
  });
  return out;
}

let builtinContentDefaultsCache = null;
function builtinContentDelta(word) {
  if (!builtinContentDefaultsCache) builtinContentDefaultsCache = new Map(ALL_BUILTIN_WORDS.map((item) => [item.id, normalizeWord(item)]));
  const builtin = builtinContentDefaultsCache.get(word.id);
  if (!builtin) return null;
  const content = {};
  ["meaning", "phrase", "note", "groups", "sources", "mergedIds", "mergedPracticeHistory"].forEach((key) => {
    if (JSON.stringify(word[key]) !== JSON.stringify(builtin[key])) content[key] = word[key];
  });
  if (word.meaningEditedAt) {
    content.meaning = word.meaning;
    content.meaningEditedAt = word.meaningEditedAt;
  }
  return Object.keys(content).length ? content : null;
}

function applyCompactProgress(word, compact = {}) {
  if (!word || !compact) return word;
  // Imported additions to builtin entries belong to the save, just like progress.
  const content = compact.content;
  if (content && typeof content === "object") {
    mergeEditedMeaning(word, content);
    if (content.mergedPracticeHistory && typeof content.mergedPracticeHistory === "object") word.mergedPracticeHistory = {...word.mergedPracticeHistory,...content.mergedPracticeHistory};
    if (!word.meaningEditedAt && typeof content.meaning === "string") word.meaning = mergeStudyText(word.meaning, content.meaning);
    ["phrase", "note"].forEach((key) => {
      if (typeof content[key] === "string") word[key] = mergeStudyText(word[key], content[key]);
    });
    ["groups", "sources", "mergedIds"].forEach((key) => {
      if (Array.isArray(content[key])) word[key] = [...new Set([...(word[key] || []), ...content[key]].filter((item) => typeof item === "string"))];
    });
  }
  if (compact.mastery && compact.mastery !== "未学") word.mastery = compact.mastery;
  if (typeof compact.important === "boolean") word.important = Boolean(word.important || compact.important);
  const legacyIncoming = { status: compact.status || "new", stage: Number.isInteger(compact.stage) ? compact.stage : -1, nextReviewAt: compact.nextReviewAt || "", lastStudiedAt: compact.lastStudiedAt || "", history: [] };
  const legacyMerged = mergeProgressRecord({ status: word.status, stage: word.stage, nextReviewAt: word.nextReviewAt, lastStudiedAt: word.lastStudiedAt, history: word.history || [] }, legacyIncoming);
  word.status = legacyMerged.status; word.stage = legacyMerged.stage; word.nextReviewAt = legacyMerged.nextReviewAt; word.lastStudiedAt = legacyMerged.lastStudiedAt;
  if (compact.updatedAt && (!word.updatedAt || compact.updatedAt > word.updatedAt)) word.updatedAt = compact.updatedAt;
  word.progress = normalizeModeProgress(word);
  if (compact.progress && typeof compact.progress === "object") {
    PROGRESS_MODES.forEach((mode) => { if (compact.progress[mode]) word.progress[mode] = mergeProgressRecord(word.progress[mode], compact.progress[mode]); });
  }
  return normalizeWord(word);
}
function compactWordRecord(word, options = {}) {
  const record = { id: word.id };
  const content = builtinContentDelta(word);
  if (content) record.content = content;
  const mastery = word.mastery || "未学";
  const status = word.status || "new";
  const stage = Number.isInteger(word.stage) ? word.stage : -1;
  if (mastery !== "未学") record.mastery = mastery;
  if (word.important) record.important = true;
  if (status !== "new") record.status = status;
  if (status !== "new" || word.lastStudiedAt) record.stage = stage;
  if (word.nextReviewAt) record.nextReviewAt = word.nextReviewAt;
  if (word.lastStudiedAt) record.lastStudiedAt = word.lastStudiedAt;
  if (word.updatedAt && (status !== "new" || stage >= 0 || word.important || mastery !== "未学")) record.updatedAt = word.updatedAt;
  const progress = compactProgress(word.progress, options);
  if (Object.keys(progress).length) record.progress = progress;
  return record;
}

function compactCustomWord(word, options = {}) {
  const emergency = Boolean(options.emergency);
  const custom = {
    id: word.id,
    term: word.term,
    meaning: word.meaning || "",
  };
  if (word.meaningEditedAt) custom.meaningEditedAt = word.meaningEditedAt;
  if (word.phrase) custom.phrase = word.phrase;
  if (word.note) custom.note = word.note;
  if (word.tag) custom.tag = word.tag;
  if (Array.isArray(word.groups) && word.groups.length) custom.groups = [...new Set(word.groups.filter(Boolean))];
  if (word.source) custom.source = word.source;
  if (Array.isArray(word.sources) && word.sources.length) custom.sources = [...new Set(word.sources.filter(Boolean))];
  const forms = word.forms || {};
  if (forms.third || forms.past || forms.participle) {
    custom.forms = {};
    if (forms.third) custom.forms.third = forms.third;
    if (forms.past) custom.forms.past = forms.past;
    if (forms.participle) custom.forms.participle = forms.participle;
  }
  if (word.mastery && word.mastery !== "未学") custom.mastery = word.mastery;
  if (word.important) custom.important = true;
  if (word.status && word.status !== "new") custom.status = word.status;
  if (Number.isInteger(word.stage) && ((word.status || "new") !== "new" || word.lastStudiedAt)) custom.stage = word.stage;
  if (word.nextReviewAt) custom.nextReviewAt = word.nextReviewAt;
  if (word.lastStudiedAt) custom.lastStudiedAt = word.lastStudiedAt;
  if (word.createdAt) custom.createdAt = word.createdAt;
  if (word.updatedAt) custom.updatedAt = word.updatedAt;
  if (!emergency && Array.isArray(word.history) && word.history.length) custom.history = word.history.slice(-4);
  const progress = compactProgress(word.progress, options);
  if (Object.keys(progress).length) custom.progress = progress;
  return custom;
}

function compactPayloadForStorage(words, options = {}) {
  const builtinIds = new Set(ALL_BUILTIN_WORDS.map((word) => word.id));
  const progress = [];
  const customWords = [];
  words.forEach((word) => {
    const normalized = normalizeWord(word);
    // B225: a custom ID needs its full record even when the term matches a builtin.
    const isBuiltin = builtinIds.has(normalized.id);
    if (isBuiltin) {
      const record = compactWordRecord(normalized, options);
      // 只有真正学习过、标记过或改变过的内置词才写入存档。
      // 旧版把 6000 多个词的默认状态全部重复存进 localStorage，容易把浏览器空间撑满。
      if (Object.keys(record).length > 1) progress.push(record);
    } else {
      customWords.push(compactCustomWord(normalized, options));
    }
  });
  const payload = {
    app: "专升本单词记忆",
    version: 31,
    compact: true,
    savedAt: new Date().toISOString(),
    studySession: captureStudySessionSnapshot(),
    studyTime: normalizeStudyTime(state.studyTime || {}),
    browsePractice: normalizeBrowsePracticeSnapshot(state?.browsePractice || restoredBrowsePractice || {}),
    progress,
    customWords,
  };
  // These stores already have their own localStorage keys. Keep them in IndexedDB/cloud
  // recovery snapshots, but omit the duplicate copy from the main localStorage payload.
  if (!options.localLite) {
    payload.dailyCompleted = normalizeDailyCompletedStore(dailyCompletedStore);
    payload.checkIn = normalizeCheckInStore(checkInStore);
    payload.reviewActions = normalizeReviewActionStore(reviewActionStore);
    payload.contextStudy = normalizeContextStudyStore(contextStudyStore);
    payload.memoryLab = normalizeMemoryLabStore(memoryLabStore);
    try {
      payload.peppaZone = window.PeppaZone?.exportState?.() || JSON.parse(localStorage.getItem("word-memory-phrases220-b225-shell:peppa-zone:v1") || "null");
    } catch {
      payload.peppaZone = null;
    }
    try {
      payload.spellingLab = window.SpellingHubApp?.exportState?.() || JSON.parse(localStorage.getItem("wordPhrases220B225SpellingLabV2") || "null");
    } catch {
      payload.spellingLab = null;
    }
  }
  return payload;
}

function loadCompactWords(parsed, options = {}) {
  if (options.captureSession !== false && parsed?.studySession) {
    restoredStudySession = normalizeStudySessionSnapshot(parsed.studySession);
  }
  if (parsed?.browsePractice) {
    restoredBrowsePractice = mergeBrowsePracticeSnapshots(restoredBrowsePractice || {}, parsed.browsePractice);
  }
  if (parsed?.contextStudy) {
    contextStudyStore = mergeContextStudyStores(contextStudyStore, parsed.contextStudy);
    saveContextStudyStore();
  }
  if (parsed?.dailyCompleted) {
    dailyCompletedStore = mergeDailyCompletedStores(dailyCompletedStore, parsed.dailyCompleted);
    saveDailyCompletedStore();
  }
  if (parsed?.checkIn) {
    checkInStore = mergeCheckInStores(checkInStore, parsed.checkIn);
    saveCheckInStore();
  }
  if (parsed?.reviewActions) {
    reviewActionStore = mergeReviewActionStores(reviewActionStore, parsed.reviewActions);
    saveReviewActionStore();
  }
  if (parsed?.memoryLab) {
    memoryLabStore = mergeMemoryLabStores(memoryLabStore, parsed.memoryLab);
    saveMemoryLabStore();
  }
  if (parsed?.peppaZone) {
    try {
      if (window.PeppaZone?.importState) {
        window.PeppaZone.importState(parsed.peppaZone, { merge: true });
        localStorage.removeItem("word-memory-phrases220-b225-shell:peppa-zone:pending:v1");
      } else {
        localStorage.setItem("word-memory-phrases220-b225-shell:peppa-zone:pending:v1", JSON.stringify(parsed.peppaZone));
      }
    } catch { /* Peppa 专区仍可从自己的本地存储恢复。 */ }
  }
  if (parsed?.spellingLab) {
    try {
      if (window.SpellingHubApp?.importState) {
        window.SpellingHubApp.importState(parsed.spellingLab, { merge: true });
        localStorage.removeItem("wordPhrases220B225SpellingLabPendingV2");
      } else {
        localStorage.setItem("wordPhrases220B225SpellingLabPendingV2", JSON.stringify(parsed.spellingLab));
      }
    } catch { /* 拼写训练中心仍可从自己的本地存储恢复。 */ }
  }
  const words = cloneBuiltinWords();
  const byId = new Map(words.map((word) => [word.id, word]));
  const byTerm = new Map(words.map((word) => [builtinDedupeTermKey(word.term), word]));
  Object.entries(BUILTIN_ID_ALIASES).forEach(([oldId, canonicalId]) => { const target = byId.get(canonicalId); if (target) byId.set(oldId, target); });
  (Array.isArray(parsed.progress) ? parsed.progress : []).forEach((item) => {
    const key = builtinDedupeTermKey(item.term);
    const target = byId.get(canonicalBuiltinAliasId(item.id)) || byTerm.get(key);
    if (target) applyCompactProgress(target, item);
  });
  (Array.isArray(parsed.customWords) ? parsed.customWords : []).forEach((item) => {
    const word = normalizeWord(item);
    const key = builtinDedupeTermKey(word.term);
    const existing = byId.get(word.id) || byTerm.get(key);
    if (!existing) {
      words.push(word);
      byId.set(word.id, word);
      byTerm.set(key, word);
    } else {
      // Retain the user's newer learning history when duplicate terms are merged.
      mergeRuntimeWord(existing, word);
    }
  });
  return applyBuiltinWords(words);
}


function b169QuickProgressRecord(progress = {}) {
  const out = {};
  PROGRESS_MODES.forEach((mode) => {
    const item = progress?.[mode];
    if (!item) return;
    const status = item.status || "new";
    const stage = Number.isInteger(item.stage) ? item.stage : -1;
    const lastStudiedAt = item.lastStudiedAt || "";
    const resetAt = item.resetAt || "";
    const nextReviewAt = item.nextReviewAt || "";
    if (status === "new" && stage < 0 && !lastStudiedAt && !resetAt && !nextReviewAt && !(item.senses && Object.keys(item.senses).length)) return;
    const record = {};
    if (status !== "new") record.status = status;
    if (status !== "new" || stage >= 0 || lastStudiedAt || resetAt) record.stage = stage;
    if (nextReviewAt) record.nextReviewAt = nextReviewAt;
    if (lastStudiedAt) record.lastStudiedAt = lastStudiedAt;
    if (resetAt) record.resetAt = resetAt;
    // Quick saves also need the last rating to restore the relearning interval.
    const lastRating = lastScheduledRating(item);
    if (lastRating) record.history = [lastRating];
    if (item.senses && Object.keys(item.senses).length) record.senses = window.WordMemorySenses.normalise(item.senses);
    out[mode] = record;
  });
  return out;
}

function b169QuickWordRecord(word = {}) {
  const record = { id: canonicalBuiltinAliasId(word.id || "") || word.id };
  const content = builtinContentDelta(word);
  if (content) record.content = content;
  const mastery = word.mastery || "未学";
  const status = word.status || "new";
  const stage = Number.isInteger(word.stage) ? word.stage : -1;
  if (mastery !== "未学") record.mastery = mastery;
  if (word.important) record.important = true;
  if (status !== "new") record.status = status;
  if (status !== "new" || stage >= 0 || word.lastStudiedAt) record.stage = stage;
  if (word.nextReviewAt) record.nextReviewAt = word.nextReviewAt;
  if (word.lastStudiedAt) record.lastStudiedAt = word.lastStudiedAt;
  const progress = b169QuickProgressRecord(word.progress || {});
  if (Object.keys(progress).length) record.progress = progress;
  return record;
}

let b169GoldenQuickMapCache = null;
function b169GoldenQuickMap() {
  if (b169GoldenQuickMapCache) return b169GoldenQuickMapCache;
  const map = new Map();
  (Array.isArray(B168_GOLDEN_BASELINE?.words) ? B168_GOLDEN_BASELINE.words : []).forEach((word) => {
    const id = canonicalBuiltinAliasId(word?.id || "");
    if (id) map.set(id, JSON.stringify(b169QuickWordRecord(word)));
  });
  b169GoldenQuickMapCache = map;
  return map;
}

function b169BuildQuickStoragePayload(words = state.words) {
  const builtinIds = new Set(ALL_BUILTIN_WORDS.map((word) => canonicalBuiltinAliasId(word.id || "")).filter(Boolean));
  const golden = b169GoldenQuickMap();
  const progress = [];
  const customWords = [];
  (Array.isArray(words) ? words : []).forEach((raw) => {
    const word = normalizeWord(raw);
    const id = canonicalBuiltinAliasId(word.id || "") || word.id;
    const quick = b169QuickWordRecord(word);
    const hasQuickData = Object.keys(quick).some((key) => key !== "id");
    if (builtinIds.has(id)) {
      if (!hasQuickData) return;
      const current = JSON.stringify(quick);
      const baseline = golden.get(id) || "";
      // 黄金基线已有的8205条不重复写；只记录此后真正变化过的状态。
      if (current !== baseline) progress.push(quick);
    } else {
      customWords.push(compactCustomWord(word, { emergency: true }));
    }
  });
  return {
    app: "专升本单词记忆",
    version: 169,
    compact: true,
    quickV169: true,
    base: B168_GOLDEN_LABEL,
    savedAt: new Date().toISOString(),
    studySession: captureStudySessionSnapshot(),
    studyTime: normalizeStudyTime(state.studyTime || {}),
    progress,
    customWords,
  };
}

function b169WriteQuickStorage(payload = b169BuildQuickStoragePayload()) {
  const encoded = window.WordMemoryStorageCodec.encode(payload);
  const serialized = JSON.stringify(encoded);
  if (serialized.length > B169_QUICK_MAX_CHARS) {
    const error = new Error("B169 quick snapshot exceeds safe localStorage budget");
    error.name = "QuotaExceededError";
    throw error;
  }
  localStorage.setItem(B169_QUICK_STORAGE_KEY, serialized);
  return serialized.length;
}

function b169ReadQuickStorage() {
  try {
    const raw = localStorage.getItem(B169_QUICK_STORAGE_KEY);
    if (!raw) return null;
    const decoded = window.WordMemoryStorageCodec.decode(JSON.parse(raw));
    return decoded && decoded.quickV169 ? decoded : null;
  } catch { return null; }
}

function b169ReleaseRedundantLocalCopies() {
  // 只有 IndexedDB 完整快照已经成功后才调用。删除的是重复副本，不是唯一存档。
  try { localStorage.removeItem(B169_OLD_PACKED_STORAGE_KEY); } catch {}
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
}

function cleanupStorageForWordSave() {
  try {
    Object.keys(localStorage).forEach((key) => {
      if (key.startsWith("word-memory-phrases220-b225-shell:wordlist-") && key !== BUILTIN_PACKAGE_KEY) {
        localStorage.removeItem(key);
      }
    });
  } catch {
    // ignore
  }
}

function shrinkHistoriesForEmergency() {
  state.words.forEach((word) => {
    if (Array.isArray(word.history)) word.history = word.history.slice(-4);
    if (word.progress && typeof word.progress === "object") {
      Object.values(word.progress).forEach((item) => {
        if (item && Array.isArray(item.history)) item.history = item.history.slice(-4);
      });
    }
  });
}

function resetMobileDatabaseConnection() {
  try { mobileDbHandle?.close?.(); } catch { /* ignore */ }
  mobileDbHandle = null;
  mobileDbPromise = null;
}

function openMobileDatabase() {
  if (mobileDbPromise) return mobileDbPromise;
  mobileDbPromise = new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") {
      mobileDbPromise = null;
      reject(new Error("IndexedDB unavailable"));
      return;
    }
    let request;
    try {
      request = indexedDB.open(MOBILE_DB_NAME, MOBILE_DB_VERSION);
    } catch (error) {
      mobileDbPromise = null;
      reject(error);
      return;
    }
    let blocked = false;
    request.onblocked = () => {
      blocked = true;
      reject(new Error("本机存档被另一个蓝色森林页面占用，请关闭旧页面后重新打开。"));
    };
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(MOBILE_DB_STORE)) {
        db.createObjectStore(MOBILE_DB_STORE, { keyPath: "key" });
      }
    };
    request.onsuccess = () => {
      const db = request.result;
      if (blocked) { db.close(); return; }
      mobileDbHandle = db;
      db.onversionchange = () => {
        try { db.close(); } catch { /* ignore */ }
        if (mobileDbHandle === db) mobileDbHandle = null;
        mobileDbPromise = null;
      };
      // iOS Safari may silently close an IndexedDB connection after the page is backgrounded.
      // Clear the cached handle so the next save can reopen it instead of failing forever.
      if ("onclose" in db) {
        db.onclose = () => {
          if (mobileDbHandle === db) mobileDbHandle = null;
          mobileDbPromise = null;
        };
      }
      resolve(db);
    };
    request.onerror = () => {
      mobileDbPromise = null;
      reject(request.error || new Error("IndexedDB open failed"));
    };
    request.onblocked = () => {
      mobileDbPromise = null;
      reject(new Error("IndexedDB blocked"));
    };
  });
  return mobileDbPromise;
}

async function readMobileDatabaseRecord(key) {
  const db = await openMobileDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(MOBILE_DB_STORE, "readonly");
    const request = transaction.objectStore(MOBILE_DB_STORE).get(key);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error("IndexedDB read failed"));
  });
}

async function b186ClearProfilePersistenceForReplacement() {
  try { await mobileDbWriteChain; } catch { /* replacement continues */ }
  try {
    const db = await openMobileDatabase();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(MOBILE_DB_STORE, "readwrite");
      const store = transaction.objectStore(MOBILE_DB_STORE);
      [MOBILE_DB_PRIMARY_KEY, MOBILE_DB_PREVIOUS_KEY, B168_GUARD_DB_KEY, "study-time-primary"].forEach((key) => store.delete(key));
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error || new Error("profile replacement cleanup failed"));
      transaction.onabort = () => reject(transaction.error || new Error("profile replacement cleanup aborted"));
    });
  } catch (error) {
    console.warn("B186 could not clear old IndexedDB snapshots", error);
  }
  B186_PROFILE_REPLACE_KEYS.forEach((key) => {
    try { localStorage.removeItem(key); } catch { /* ignore unavailable storage */ }
  });
  b176ValidatedGuardMeta = null;
  b168GuardBlocked = false;
  lastLocalStorageSaveSucceeded = true;
}

async function b187DisableLegacyRollbackGuard() {
  // Only remove the obsolete forced-rollback snapshot. Keep words-primary and
  // words-previous untouched so the user's own current progress continues.
  try { localStorage.removeItem(B168_GUARD_META_KEY); } catch { /* ignore */ }
  b176ValidatedGuardMeta = null;
  b168GuardBlocked = false;
  try {
    const db = await openMobileDatabase();
    await new Promise((resolve, reject) => {
      const transaction = db.transaction(MOBILE_DB_STORE, "readwrite");
      transaction.objectStore(MOBILE_DB_STORE).delete(B168_GUARD_DB_KEY);
      transaction.oncomplete = () => resolve(true);
      transaction.onerror = () => reject(transaction.error || new Error("legacy guard cleanup failed"));
      transaction.onabort = () => reject(transaction.error || new Error("legacy guard cleanup aborted"));
    });
  } catch (error) {
    console.warn("B187 could not remove obsolete rollback guard", error);
  }
}

function storedPayloadScore(payload) {
  if (!payload || typeof payload !== "object") return 0;
  if (payload.compact) {
    return (Array.isArray(payload.progress) ? payload.progress.length : 0)
      + (Array.isArray(payload.customWords) ? payload.customWords.length : 0)
      + Object.keys(payload.contextStudy || {}).length;
  }
  return Array.isArray(payload)
    ? payload.length
    : (Array.isArray(payload.words) ? payload.words.length : 0);
}

async function readBestMobileDatabasePayload({ strict = false } = {}) {
  try {
    const [primary, previous] = await Promise.all([
      readMobileDatabaseRecord(MOBILE_DB_PRIMARY_KEY),
      readMobileDatabaseRecord(MOBILE_DB_PREVIOUS_KEY),
    ]);
    const primaryPayload = primary?.payload && typeof primary.payload === "object" ? primary.payload : null;
    const previousPayload = previous?.payload && typeof previous.payload === "object" ? previous.payload : null;
    if (!primaryPayload) return previousPayload;
    if (!previousPayload) return primaryPayload;
    if (!payloadHasStudyData(primaryPayload) && payloadHasStudyData(previousPayload)) return previousPayload;
    // Never let an unexpectedly tiny snapshot replace a substantially fuller last-good copy.
    // A smaller newer snapshot can be an intentional reset; count is not recency.
    return payloadSavedAt(primaryPayload) >= payloadSavedAt(previousPayload) ? primaryPayload : previousPayload;
  } catch (error) {
    if (strict) throw error;
    return null;
  }
}

function mobileDatabaseErrorName(error) {
  return normalizeText(error?.name || error?.message || "");
}

function isMobileDatabaseQuotaError(error) {
  return /QuotaExceeded|quota/i.test(mobileDatabaseErrorName(error));
}

async function writeMobileDatabasePayloadOnce(payload, options = {}) {
  const db = await openMobileDatabase();
  const keepPrevious = options.keepPrevious !== false;
  return new Promise((resolve, reject) => {
    let transaction;
    try {
      transaction = db.transaction(MOBILE_DB_STORE, "readwrite", { durability: "relaxed" });
    } catch {
      try {
        transaction = db.transaction(MOBILE_DB_STORE, "readwrite");
      } catch (error) {
        reject(error);
        return;
      }
    }
    const store = transaction.objectStore(MOBILE_DB_STORE);
    if (!keepPrevious) {
      // Low-space fallback: keep the newest complete snapshot rather than failing because
      // two full copies temporarily exceed Safari's per-origin storage allowance.
      try { store.delete(MOBILE_DB_PREVIOUS_KEY); } catch { /* ignore */ }
      store.put({
        key: MOBILE_DB_PRIMARY_KEY,
        payload,
        savedAt: payload?.savedAt || new Date().toISOString(),
      });
    } else {
      const getCurrent = store.get(MOBILE_DB_PRIMARY_KEY);
      getCurrent.onsuccess = () => {
        const current = getCurrent.result;
        if (current?.payload) {
          store.put({
            key: MOBILE_DB_PREVIOUS_KEY,
            payload: current.payload,
            savedAt: current.savedAt || current.payload?.savedAt || "",
          });
        }
        store.put({
          key: MOBILE_DB_PRIMARY_KEY,
          payload,
          savedAt: payload?.savedAt || new Date().toISOString(),
        });
      };
      getCurrent.onerror = () => {
        store.put({
          key: MOBILE_DB_PRIMARY_KEY,
          payload,
          savedAt: payload?.savedAt || new Date().toISOString(),
        });
      };
    }
    transaction.oncomplete = () => resolve(true);
    transaction.onerror = () => reject(transaction.error || new Error("IndexedDB write failed"));
    transaction.onabort = () => reject(transaction.error || new Error("IndexedDB write aborted"));
  });
}

async function writeMobileDatabasePayload(payload) {
  let lastError = null;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await writeMobileDatabasePayloadOnce(payload, { keepPrevious: true });
    } catch (error) {
      lastError = error;
      resetMobileDatabaseConnection();
      // If storage is tight, retry once without the secondary snapshot. The primary
      // snapshot still contains the complete current learning state.
      if (isMobileDatabaseQuotaError(error)) {
        try {
          return await writeMobileDatabasePayloadOnce(payload, { keepPrevious: false });
        } catch (quotaRetryError) {
          lastError = quotaRetryError;
          resetMobileDatabaseConnection();
        }
      }
      await new Promise((resolve) => window.setTimeout(resolve, 80 * (attempt + 1)));
    }
  }
  throw lastError || new Error("IndexedDB write failed after retry");
}

function queueMobileDatabaseWrite(payload, options = {}) {
  let snapshot;
  try {
    snapshot = typeof structuredClone === "function"
      ? structuredClone(payload)
      : JSON.parse(JSON.stringify(payload));
  } catch {
    snapshot = JSON.parse(JSON.stringify(payload));
  }
  const notifyOnFailure = options.notifyOnFailure ?? options.notifyOnSuccess ?? false;
  mobileDbWriteChain = mobileDbWriteChain
    .catch(() => undefined)
    .then(() => writeMobileDatabasePayload(snapshot));
  if (notifyOnFailure) {
    // Successful autosaves stay silent. Only warn when both the normal localStorage
    // path and the repaired IndexedDB fallback cannot persist the snapshot.
    mobileDbWriteChain.catch(() => {
      showToast("手机存档保存失败，请立即导出备份");
    });
  }
  return mobileDbWriteChain;
}

function parseLocalStoragePayload() {
  let quick = null, packed = null, legacy = null;
  try { quick = b169ReadQuickStorage(); } catch {}
  try {
    const raw = localStorage.getItem(B169_OLD_PACKED_STORAGE_KEY);
    if (raw) packed = window.WordMemoryStorageCodec.decode(JSON.parse(raw));
  } catch {}
  try { legacy = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch {}
  return [quick, packed, legacy]
    .filter(Boolean)
    .sort((a, b) => payloadSavedAt(b) - payloadSavedAt(a))[0] || null;
}

function payloadSavedAt(payload) {
  return Date.parse(payload?.savedAt || "") || 0;
}

function payloadHasStudyData(payload) {
  if (!payload || typeof payload !== "object") return false;
  if (payload.compact) {
    return (Array.isArray(payload.progress) && payload.progress.length > 0)
      || (Array.isArray(payload.customWords) && payload.customWords.length > 0)
      || Object.keys(payload.contextStudy || {}).length > 0
      || Object.keys(payload.memoryLab?.metrics || {}).length > 0
      || (Array.isArray(payload.memoryLab?.reports) && payload.memoryLab.reports.length > 0)
      || Object.keys(payload.checkIn?.days || {}).length > 0
      || Object.keys(payload.reviewActions?.days || {}).length > 0
      || Object.keys(payload.browsePractice?.word?.records || {}).length > 0
      || Object.keys(payload.browsePractice?.phrase?.records || {}).length > 0
      || (Array.isArray(payload.peppaZone?.episodes) && payload.peppaZone.episodes.length > 0);
  }
  return Array.isArray(payload) ? payload.length > 0 : Array.isArray(payload.words) && payload.words.length > 0;
}

function wordsFromStoredPayload(payload) {
  if (!payload) return null;
  if (payload.compact) return loadCompactWords(payload);
  const words = Array.isArray(payload)
    ? payload.map(normalizeWord)
    : (Array.isArray(payload.words) ? payload.words.map(normalizeWord) : []);
  return applyBuiltinWords(words);
}

async function hydrateWordsFromMobileDatabase() {
  const yieldToPage = yieldBetweenStartupTasks;
  try {
    navigator.storage?.persist?.().catch(() => false);
    // Preserve the original candidates before any startup merge/save occurs.
    await archivePreB163Storage().catch(() => showToast("旧存档快照暂存失败，请先导出本机存档线索"));
    await b187DisableLegacyRollbackGuard();
    if (typeof loadWordRemovals === "function") {
      await loadWordRemovals().catch(() => showToast("暂时无法读取已移除词条"));
      state.words = state.words.filter(word => !isManuallyRemovedWord(word));
    }
    const dbPayload = typeof indexedDB === "undefined" ? null : await readBestMobileDatabasePayload({ strict: true });
    const timerRecord = await readMobileDatabaseRecord("study-time-primary").catch(() => null);
    if (timerRecord?.studyTime) state.studyTime = mergeStudyTimeForCloud(state.studyTime, timerRecord.studyTime);
    const localPayload = parseLocalStoragePayload();
    const shouldUseDb = payloadHasStudyData(dbPayload)
      && (!payloadHasStudyData(localPayload) || payloadSavedAt(dbPayload) > payloadSavedAt(localPayload));
    for (const candidate of [localPayload, dbPayload]) {
      if (candidate?.studyTime) state.studyTime = mergeStudyTimeForCloud(state.studyTime, candidate.studyTime);
      if (!payloadHasStudyData(candidate)) continue;
      await yieldToPage();
      const restoredWords = wordsFromStoredPayload(candidate);
      await yieldToPage();
      if (Array.isArray(restoredWords) && restoredWords.length) {
        // B187：只恢复正常主存档，不再读取旧 B168 强制回退快照。
        state.words = await dedupeRestoredWords([...state.words, ...restoredWords]);
        if (candidate?.browsePractice) {
          setBrowsePracticeSnapshot(candidate.browsePractice, { merge: true, save: false, notify: true });
        }
        if (candidate === dbPayload && shouldUseDb && !pendingWordSave && candidate?.studySession) applyStudySessionSnapshot(candidate.studySession);
        else if (!state.activeId) {
          state.activeId = null;
          state.answerVisible = false;
          state.reviewUndo = null;
          resetTypingState();
        }
        }
    }
    await yieldToPage();
    saveStudyTime();
    renderStudyTime();
    // 黄金基线最后再兜一次底：只补旧证据，不覆盖更新的真实操作。
    b168ApplyGoldenBaselineToWords(state.words);
    state.studyTime = b168ProtectedStudyTime(state.studyTime);
    b168ApplyGoldenAncillaryStores();
  } catch (error) {
    wordHydrationFailed = true;
    console.error("本机词库读取失败", error);
    const reason = error?.message || "本机存档暂不可用";
    els.totalCount.title = reason;
    showToast("本机词库读取失败，已暂停自动保存。请重新打开页面。", 10000);
    renderStats();
    return;
  }
  mobileDbHydrated = true;
  chooseActiveWord();
  renderActiveCard();
  await yieldBetweenStartupTasks();
  renderStats();
  await yieldToPage();
  backfillCheckInFromExistingRecords();
  await yieldToPage();
  backfillReviewActionsFromExistingRecords();
  await yieldToPage();
  setTimeout(() => {
    renderModeButtons();
    renderPracticeButtons();
    renderLibrarySourceFilters();
    renderGroupProgress();
    renderWordList();
    scheduleBackgroundRender();
  }, 0);
  if (shouldPersistBuiltinWords || pendingWordSave) saveWords({ skipCloud: true });
  showToast("本机词库已加载", 2000);
}

function loadWords() {
  try {
    const parsed = parseLocalStoragePayload();
    if (!parsed) {
      shouldPersistBuiltinWords = true;
      return cloneBuiltinWords();
    }
    if (parsed && parsed.compact) {
      return loadCompactWords(parsed);
    }
    const words = Array.isArray(parsed) ? parsed.map(normalizeWord) : (Array.isArray(parsed.words) ? parsed.words.map(normalizeWord) : []);
    return applyBuiltinWords(words);
  } catch {
    shouldPersistBuiltinWords = true;
    return cloneBuiltinWords();
  }
}

function persistBuiltinWordsIfNeeded() {
  if (!shouldPersistBuiltinWords) {
    return;
  }
  saveWords();
  try {
    localStorage.setItem(BUILTIN_PACKAGE_KEY, "1");
  } catch {
    // Storage failures are handled by saveWords when possible.
  }
}

function splitMixedVocabularyFields(word) {
  const term = normalizeText(word.term);
  const match = term.match(/^([A-Za-z][A-Za-z '’.,!?-]*?)[\s:：—-]+(\p{Script=Han}[\p{Script=Han}\s，、；。！？（）]*)$/u)
    || term.match(/^([A-Za-z][A-Za-z '’.,!?-]*?)[（(](\p{Script=Han}[\p{Script=Han}\s，、；。！？]*)[）)]$/u);
  if (!match) return word;
  const meaning = normalizeText(word.meaning);
  const gloss = match[2].trim();
  if (meaning && meaning !== "未填中文" && meaning !== gloss && !/^genie$/i.test(match[1].trim())) return word;
  return {...word, term:match[1].trim(), meaning:meaning && meaning !== "未填中文" ? meaning : gloss};
}

function normalizeWord(word) {
  word = splitMixedVocabularyFields(word);
  const sources = normalizeWordSources(word);
  const groups = [...new Set([
    ...(Array.isArray(word.groups) ? word.groups : []),
    ...builtinGroupAliasesForTerm(word.term),
  ].map(normalizeText).filter(Boolean))];
  return {
    id: canonicalBuiltinAliasId(word.id || createId()),
    mergedIds: [...new Set((Array.isArray(word.mergedIds) ? word.mergedIds : []).filter(id => typeof id === "string" && id && id !== word.id))],
    mergedPracticeHistory: word.mergedPracticeHistory && typeof word.mergedPracticeHistory === "object" ? word.mergedPracticeHistory : undefined,
    term: window.GrammarLabels.display(word.term || ""),
    kind: ["word", "phrase"].includes(word.kind) ? word.kind : undefined,
    meaning: word.meaning || "",
    meaningEditedAt: typeof word.meaningEditedAt === "string" ? word.meaningEditedAt : "",
    coreMeaning: word.coreMeaning || "",
    coreFamily: word.coreFamily || "",
    coreFamilyLabel: word.coreFamilyLabel || "",
    coreFamilyOrder: Number(word.coreFamilyOrder || 0),
    coreRelation: word.coreRelation || "",
    coreRelationOrder: Number(word.coreRelationOrder || 0),
    coreItemOrder: Number.isFinite(Number(word.coreItemOrder)) ? Number(word.coreItemOrder) : 0,
    coreCrossLinks: Array.isArray(word.coreCrossLinks) ? word.coreCrossLinks.map((item) => ({ ...item })) : [],
    cet4ListeningOrder: Number.isFinite(Number(word.cet4ListeningOrder)) ? Number(word.cet4ListeningOrder) : 0,
    cet4ListeningOrders: word.cet4ListeningOrders && typeof word.cet4ListeningOrders === "object" ? { ...word.cet4ListeningOrders } : {},
    cet4TranslationOrder: word.cet4TranslationOrder && typeof word.cet4TranslationOrder === "object" ? { ...word.cet4TranslationOrder } : {},
    phrase: word.phrase || "",
    note: word.note || "",
    phonetic: word.phonetic || word.ipa || word.pronunciation || "",
    memoryChunks: Array.isArray(word.memoryChunks) ? word.memoryChunks.slice(0, 2).map((item) => ({
      text: normalizeText(item?.text || item),
      meaning: normalizeText(item?.meaning || ""),
      kind: normalizeText(item?.kind || "memory"),
    })).filter((item) => item.text) : [],
    tag: word.tag || "",
    groups,
    source: sources[0],
    sources,
    mastery: normalizeText(word.mastery || "未学"),
    forms: {
      third: normalizeText(word.forms?.third || word.forms?.thirdPerson || word.thirdPerson || ""),
      past: normalizeText(word.forms?.past || word.forms?.pastTense || word.pastTense || ""),
      participle: normalizeText(word.forms?.participle || word.forms?.pastParticiple || word.pastParticiple || ""),
    },
    important: Boolean(word.important),
    status: word.status || "new",
    stage: Number.isInteger(word.stage) ? word.stage : -1,
    nextReviewAt: word.nextReviewAt || "",
    lastStudiedAt: word.lastStudiedAt || "",
    createdAt: word.createdAt || new Date().toISOString(),
    updatedAt: word.updatedAt || new Date().toISOString(),
    history: Array.isArray(word.history) ? word.history : [],
    progress: normalizeModeProgress(word),
  };
}

function writeCompactStorage(payload) {
  const serialized = JSON.stringify(window.WordMemoryStorageCodec.encode(payload));
  localStorage.setItem(STORAGE_KEY + ':packed:v163', serialized);
  return serialized.length;
}

async function archivePreB163Storage() {
  const db = await openMobileDatabase();
  const legacyRaw = localStorage.getItem(STORAGE_KEY);
  await new Promise((resolve,reject) => {
    const tx=db.transaction(MOBILE_DB_STORE,'readwrite'), store=tx.objectStore(MOBILE_DB_STORE);
    for (const sourceKey of [MOBILE_DB_PRIMARY_KEY,MOBILE_DB_PREVIOUS_KEY]) {
      const archiveKey='b163-preserved:'+sourceKey;
      const request=store.get(archiveKey);
      request.onsuccess=()=>{if(!request.result){const old=store.get(sourceKey);old.onsuccess=()=>{if(old.result)store.put({key:archiveKey,original:old.result});};}};
    }
    const check=store.get('b163-preserved:legacy-local');
    check.onsuccess=()=>{if(!check.result&&legacyRaw)store.put({key:'b163-preserved:legacy-local',raw:legacyRaw});};
    tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);
  });
}

function commitWordsSave(options = {}) {
  if (PUBLIC_VIEWER_SLUG) return true;
  if (!options.allowRegression) state.studyTime = mergeStudyTimeForCloud(state.studyTime, loadStudyTime());
  saveStudyTime();

  // B187：正常保存当前真实状态，不再用历史下限阻止或反向覆盖进度。
  b168ApplyGoldenBaselineToWords(state.words);
  b168ApplyGoldenAncillaryStores();
  state.studyTime = b168ProtectedStudyTime(state.studyTime);
  b168GuardBlocked = false;

  saveDailyCompletedStore();
  saveCheckInStore();
  saveReviewActionStore();
  let mobilePayload = compactPayloadForStorage(state.words);
  let quickPayload = b169BuildQuickStoragePayload(state.words);
  let localSaved = false;
  try {
    cleanupStorageForWordSave();
    b169WriteQuickStorage(quickPayload);
    localSaved = true;
  } catch {
    // 不再把8200+条完整进度重复塞进 localStorage。快速区失败时，先保住 IndexedDB 完整快照。
    localSaved = false;
  }
  lastLocalStorageSaveSucceeded = localSaved;

  // B169：IndexedDB 是完整主存档；localStorage 只是黄金基线后的轻量增量快照。
  if (mobileDbHydrated) {
    queueMobileDatabaseWrite(mobilePayload, { notifyOnFailure: false }).then(async () => {
      // 完整快照已安全落盘后，释放旧版重复大对象，再重试轻量快速存档。
      if (!localSaved && !lastLocalStorageSaveSucceeded) {
        b169ReleaseRedundantLocalCopies();
        try {
          quickPayload = b169BuildQuickStoragePayload(state.words);
          b169WriteQuickStorage(quickPayload);
          lastLocalStorageSaveSucceeded = true;
        } catch {
          // 快速区仍不可写也不影响完整存档；仅在控制台记录，不再反复弹“空间不足”。
          console.warn("B169 quick snapshot unavailable; IndexedDB full snapshot is safe");
        }
      } else {
        // 旧大副本已无必要；在快速快照成功时也释放，避免再次把 localStorage 撑满。
        b169ReleaseRedundantLocalCopies();
      }
    }).catch((error) => {
      console.error("B169 IndexedDB save failed", error);
      if (!lastLocalStorageSaveSucceeded) showToast("本机存档保存失败，请立即导出备份。", 5000);
    });
  }
  if (!options.skipCloud) autoSaveCloudSoon();

  if (!localSaved && typeof indexedDB === "undefined") {
    showToast("本机存档保存失败，请立即导出备份");
    return false;
  }
  return true;
}

function flushBufferedWordSave(options = {}) {
  if (!mobileDbHydrated) return false;
  if (wordSaveTimer) {
    window.clearTimeout(wordSaveTimer);
    wordSaveTimer = null;
  }
  const shouldSave = pendingWordSave || options.force || options.immediate;
  const skipCloud = pendingWordSaveSkipCloud && options.skipCloud !== false;
  pendingWordSave = false;
  pendingWordSaveSkipCloud = true;
  return shouldSave ? commitWordsSave({ ...options, skipCloud }) : true;
}

function saveWords(options = {}) {
  if (PUBLIC_VIEWER_SLUG) return true;
  pendingWordSave = true;
  // 只要这一批里有一次普通保存，就不能跳过云同步。
  pendingWordSaveSkipCloud = pendingWordSaveSkipCloud && Boolean(options.skipCloud);
  if (options.immediate) {
    return flushBufferedWordSave({ ...options, force: true });
  }
  if (wordSaveTimer) window.clearTimeout(wordSaveTimer);
  wordSaveTimer = window.setTimeout(() => flushBufferedWordSave(), 260);
  return true;
}

async function saveWordsDurably(options = {}) {
  saveWords({ ...options, immediate: true });
  let indexedDbSaved = false;
  try {
    await mobileDbWriteChain;
    indexedDbSaved = true;
  } catch {
    indexedDbSaved = false;
  }
  return Boolean(lastLocalStorageSaveSucceeded || indexedDbSaved);
}

function showToast(message, duration = 2200) {
  els.toast.textContent = message;
  els.toast.classList.add("show");
  window.clearTimeout(showToast.timer);
  showToast.timer = window.setTimeout(() => els.toast.classList.remove("show"), Math.max(1200, Number(duration) || 2200));
}

function normalizeCloudSlug(value) {
  return String(value || "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "")
    .slice(0, 32);
}

function toWordMemoryCloudSlug(value) {
  const slug = normalizeCloudSlug(value).slice(0, 29);
  if (!slug) {
    return "";
  }
  return `wm-${slug}`;
}

function loadCloudConfig() {
  try {
    const parsed = JSON.parse(localStorage.getItem(CLOUD_CONFIG_KEY) || "{}");
    return {
      slug: normalizeCloudSlug(parsed.slug || ""),
      displayName: normalizeText(parsed.displayName || "专升本单词记忆"),
      pin: String(parsed.pin || ""),
      isPublic: parsed.isPublic !== false,
      autoSync: Boolean(parsed.autoSync),
    };
  } catch {
    return {
      slug: "",
      displayName: "专升本单词记忆",
      pin: "",
      isPublic: true,
      autoSync: false,
    };
  }
}

function saveCloudConfig(config) {
  if (PUBLIC_VIEWER_SLUG) {
    return;
  }
  try {
    localStorage.setItem(CLOUD_CONFIG_KEY, JSON.stringify(config));
  } catch {
    showToast("云同步设置保存失败");
  }
}

function isCloudReadOnly() {
  return Boolean(PUBLIC_VIEWER_SLUG || (EDITOR_VIEW_SLUG && !state.cloud.canEdit));
}

function guardEditable() {
  if (!mobileDbHydrated) {
    showToast(wordHydrationFailed ? "本机词库读取失败，请重新打开页面。" : "正在读取本机词库，请稍候。");
    return false;
  }
  if (PUBLIC_VIEWER_SLUG) {
    showToast("公开链接只能查看，不能修改");
    return false;
  }
  if (EDITOR_VIEW_SLUG && !state.cloud.canEdit) {
    openCloudDialog();
    setCloudStatus("这是协作链接，先输入编辑密码才能修改。", "warn");
    return false;
  }
  return true;
}

function setCloudStatus(message, tone = "") {
  if (!els.cloudStatus) {
    return;
  }
  els.cloudStatus.textContent = message || "";
  els.cloudStatus.dataset.tone = tone;
}

function defaultShareBaseUrl() {
  if (window.location.protocol === "http:" || window.location.protocol === "https:") {
    const url = new URL(window.location.href);
    url.search = "";
    url.hash = "";
    return url.href;
  }
  try {
    const saved = localStorage.getItem(SHARE_BASE_URL_KEY);
    return saved && !saved.startsWith("file:") ? saved : DEFAULT_SHARE_BASE_URL;
  } catch {
    return DEFAULT_SHARE_BASE_URL;
  }
}

function normalizeShareBaseUrl(value) {
  const candidate = normalizeText(value) || defaultShareBaseUrl();
  try {
    const url = new URL(candidate);
    if (url.protocol !== "http:" && url.protocol !== "https:") {
      return DEFAULT_SHARE_BASE_URL;
    }
    url.search = "";
    url.hash = "";
    return url.href;
  } catch {
    return DEFAULT_SHARE_BASE_URL;
  }
}

function normalizeSupabaseUrl(value) {
  const candidate = normalizeText(value);
  if (!candidate) {
    return "";
  }
  try {
    const url = new URL(candidate);
    if (url.protocol !== "https:" || !url.hostname.endsWith(".supabase.co")) {
      return "";
    }
    url.pathname = "";
    url.search = "";
    url.hash = "";
    return url.href.replace(/\/$/, "");
  } catch {
    return "";
  }
}

function currentSupabaseSettings() {
  try {
    const saved = JSON.parse(localStorage.getItem(SUPABASE_SETTINGS_KEY) || "{}");
    const url = normalizeSupabaseUrl(saved.url) || DEFAULT_SUPABASE_URL;
    const key = normalizeText(saved.key) || DEFAULT_SUPABASE_PUBLISHABLE_KEY;
    return { url, key };
  } catch {
    return { url: DEFAULT_SUPABASE_URL, key: DEFAULT_SUPABASE_PUBLISHABLE_KEY };
  }
}

function saveSupabaseSettingsFromDialog() {
  const url = normalizeSupabaseUrl(els.supabaseUrlInput?.value || "");
  const key = normalizeText(els.supabaseKeyInput?.value || "");
  if (!url || !key) {
    return { ok: false, message: "请填写 Supabase 项目地址和 anon public key" };
  }
  try {
    localStorage.setItem(SUPABASE_SETTINGS_KEY, JSON.stringify({ url, key }));
  } catch {
    return { ok: false, message: "浏览器无法保存 Supabase 配置" };
  }
  if (els.supabaseUrlInput) {
    els.supabaseUrlInput.value = url;
  }
  if (els.supabaseKeyInput) {
    els.supabaseKeyInput.value = key;
  }
  return { ok: true, url, key };
}

function hydrateCloudDialog() {
  if (!els.cloudDialog) {
    return;
  }
  const config = state.cloud.config;
  if (els.cloudSlugInput) {
    els.cloudSlugInput.value = EDITOR_VIEW_SLUG || PUBLIC_VIEWER_SLUG || config.slug || "";
    els.cloudSlugInput.readOnly = Boolean(EDITOR_VIEW_SLUG || PUBLIC_VIEWER_SLUG);
  }
  if (els.cloudNameInput) {
    els.cloudNameInput.value = config.displayName || "专升本单词记忆";
  }
  if (els.cloudPinInput) {
    els.cloudPinInput.value = PUBLIC_VIEWER_SLUG ? "" : config.pin || "";
  }
  if (els.cloudPublicInput) {
    els.cloudPublicInput.checked = config.isPublic !== false;
    els.cloudPublicInput.disabled = Boolean(PUBLIC_VIEWER_SLUG);
  }
  const supabaseSettings = currentSupabaseSettings();
  if (els.supabaseUrlInput) {
    els.supabaseUrlInput.value = supabaseSettings.url;
  }
  if (els.supabaseKeyInput) {
    els.supabaseKeyInput.value = supabaseSettings.key;
  }
  if (els.shareBaseUrlInput) {
    els.shareBaseUrlInput.value = normalizeShareBaseUrl(els.shareBaseUrlInput.value || defaultShareBaseUrl());
  }
  if (els.loadCloudButton) {
    els.loadCloudButton.disabled = Boolean(PUBLIC_VIEWER_SLUG);
  }
}

function openCloudDialog() {
  hydrateCloudDialog();
  if (!els.cloudDialog) {
    return;
  }
  if (typeof els.cloudDialog.showModal === "function" && !els.cloudDialog.open) {
    els.cloudDialog.showModal();
  } else {
    els.cloudDialog.setAttribute("open", "");
  }
}

function closeCloudDialog() {
  if (!els.cloudDialog) {
    return;
  }
  if (typeof els.cloudDialog.close === "function") {
    els.cloudDialog.close();
  } else {
    els.cloudDialog.removeAttribute("open");
  }
}

function readCloudFormConfig() {
  const supabaseSaved = saveSupabaseSettingsFromDialog();
  if (!supabaseSaved.ok) {
    setCloudStatus(supabaseSaved.message, "warn");
  }
  const slug = normalizeCloudSlug(els.cloudSlugInput?.value || state.cloud.config.slug);
  const config = {
    slug,
    displayName: normalizeText(els.cloudNameInput?.value || state.cloud.config.displayName || "专升本单词记忆"),
    pin: String(els.cloudPinInput?.value || state.cloud.config.pin || ""),
    isPublic: els.cloudPublicInput ? els.cloudPublicInput.checked : state.cloud.config.isPublic !== false,
    autoSync: state.cloud.config.autoSync,
  };
  state.cloud.config = config;
  return config;
}

function safeParseCloudResponse(text) {
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    const shortText = text.replace(/\s+/g, " ").trim().slice(0, 90);
    const detail = shortText ? `返回内容：${shortText}` : "返回内容为空";
    throw new Error(`云端接口没有返回 JSON，通常是 Supabase 服务未部署、接口被拦截或网络异常。${detail}`);
  }
}

function readableCloudError(error) {
  const message = normalizeText(error?.message || String(error || ""));
  if (!message) return "云同步失败，但本机学习记录已经保存。";
  if (/Unexpected token|not valid JSON|JSON/i.test(message)) {
    return "云同步失败：云端返回内容不是 JSON。大概率是 Supabase 接口没部署好或网络拦截。本机学习记录已经保存。";
  }
  if (/Failed to fetch|NetworkError|Load failed|fetch/i.test(message)) {
    return "云同步失败：网络连不上 Supabase。本机学习记录已经保存。";
  }
  if (/schema cache|PGRST202|Could not query|function|rpc|procedure/i.test(message)) {
    return "云同步失败：Supabase 云端表和函数还没建好。请先运行压缩包里的 supabase-word-memory-repair.sql，运行成功后等 30 秒再点保存。";
  }
  if (/upstream|connect error|connection|reset|timeout|503|502|504/i.test(message)) {
    return "云同步失败：Supabase 上游连接异常。本机学习记录已经保存，晚点再试即可。";
  }
  return message;
}

async function cloudRequest(functionName, payload) {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), CLOUD_REQUEST_TIMEOUT_MS);
  try {
    const supabase = currentSupabaseSettings();
    if (!supabase.url || !supabase.key) {
      throw new Error("请先填写 Supabase 项目地址和 anon public key");
    }
    const response = await fetch(`${supabase.url}/rest/v1/rpc/${functionName}`, {
      method: "POST",
      headers: {
        apikey: supabase.key,
        Authorization: `Bearer ${supabase.key}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await response.text();
    let data = null;
    try {
      data = safeParseCloudResponse(text);
    } catch (parseError) {
      throw parseError;
    }
    if (!response.ok) {
      throw new Error(data?.message || data?.hint || data?.details || "云端请求失败");
    }
    return data;
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("云端连接超过 12 秒。本机学习记录已先保存；请检查 Supabase 网络或稍后重试。");
    }
    throw new Error(readableCloudError(error));
  } finally {
    window.clearTimeout(timer);
  }
}

function cloudWordsPayload() {
  tickStudyTime(true);
  // v38：云端只保存一个压缩包，避免 1800+ 单词逐条插入导致超时。
  // 内置词条正文仍由网页自带；云端只同步掌握状态、重点、复习进度、自定义词和学习时长。
  return [{
    id: CLOUD_COMPACT_PAYLOAD_ID,
    type: "word-memory-compact-cloud",
    app: "专升本单词记忆",
    version: 51,
    studyTime: normalizeStudyTime(state.studyTime || {}),
    data: compactPayloadForStorage(state.words),
    updatedAt: new Date().toISOString(),
  }];
}

function cloudIncomingWords(data) {
  const incoming = Array.isArray(data?.words) ? data.words : Array.isArray(data) ? data : [];
  const compactCloud = incoming.find((item) => item && item.id === CLOUD_COMPACT_PAYLOAD_ID && item.data?.compact);
  if (compactCloud) {
    return {
      words: loadCompactWords(compactCloud.data, { captureSession: false }),
      studyTime: compactCloud.studyTime || null,
      compactCloud,
      incoming,
    };
  }
  const studyMeta = incoming.find((item) => item && item.id === CLOUD_STUDY_TIME_META_ID);
  const wordRecords = incoming.filter((item) => !(item && item.id === CLOUD_STUDY_TIME_META_ID));
  return {
    words: dedupeRuntimeWords(wordRecords.map(normalizeWord)),
    studyTime: studyMeta?.studyTime || null,
    compactCloud: null,
    incoming,
  };
}

function mergeCloudDataIntoLocal(data, options = {}) {
  const remote = cloudIncomingWords(data);
  const localWords = Array.isArray(state.words) ? state.words.map(normalizeWord) : [];
  // 本机记录放前面、云端记录放后面；真正胜负由 mergeProgressRecord 的最后操作时间决定。
  state.words = dedupeRuntimeWords([...localWords, ...(remote.words || [])]);
  if (remote.compactCloud?.data?.browsePractice) {
    setBrowsePracticeSnapshot(remote.compactCloud.data.browsePractice, { merge: true, save: false, notify: true });
  }
  if (!remote.compactCloud?.data?.reviewActions) backfillReviewActionsFromExistingRecords();
  if (remote.studyTime) {
    state.studyTime = mergeStudyTimeForCloud(state.studyTime, remote.studyTime);
    saveStudyTime();
  }
  const remoteSession = remote.compactCloud?.data?.studySession;
  if (options.applyStudySession && remoteSession) {
    applyStudySessionSnapshot(remoteSession);
  }
  return remote;
}

function isMissingCloudProfileError(error) {
  return /不存在|未找到|not found|no rows|PGRST116/i.test(String(error?.message || error || ""));
}

async function pullAndMergeCloudBeforeSave(config) {
  if (!config?.slug) return false;
  try {
    const data = await cloudRequest("load_word_memory_cloud", {
      p_slug: toWordMemoryCloudSlug(config.slug),
      p_pin: config.pin || null,
    });
    mergeCloudDataIntoLocal(data);
    suppressCloudSync = true;
    saveWords({ skipCloud: true, immediate: true });
    suppressCloudSync = false;
    return true;
  } catch (error) {
    suppressCloudSync = false;
    // 第一次建立云端编号时，云端不存在是正常情况；其他读取失败则停止保存，
    // 避免离线旧设备把较新的云端进度整包覆盖。
    if (isMissingCloudProfileError(error)) return false;
    throw error;
  }
}

async function saveLocalCloudSettingsOnly(config, options = {}) {
  if (PUBLIC_VIEWER_SLUG) {
    showToast("公开链接只能查看，不能保存");
    return false;
  }
  tickStudyTime(true);
  state.cloud.config = { ...state.cloud.config, ...config, autoSync: false };
  saveCloudConfig(state.cloud.config);
  const saved = await saveWordsDurably({ skipCloud: true });
  saveStudyTime();
  if (!saved) {
    setCloudStatus("本机存储失败。请先导出 JSON 备份，避免学习记录丢失。", "warn");
    showToast("本机存储失败，请立即导出备份");
    return false;
  }
  if (!options.silent) {
    setCloudStatus("已保存到本机。没有上传到云端。", "ok");
    showToast("已保存到本机");
  }
  if (options.closeDialog !== false) {
    closeCloudDialog();
  }
  return true;
}

async function saveCloudNow(options = {}) {
  const silent = Boolean(options.silent);
  if (PUBLIC_VIEWER_SLUG || (EDITOR_VIEW_SLUG && !state.cloud.canEdit)) {
    return false;
  }
  const config = options.config || state.cloud.config;
  if (!config.slug || config.pin.length < 4) {
    if (!silent) {
      setCloudStatus("请填写公开编号，并设置至少 4 位编辑密码。", "warn");
      showToast("云同步需要公开编号和编辑密码");
    }
    return false;
  }
  try {
    if (!silent) {
      setCloudStatus("正在保存到云端……");
    }
    // 保存前先拉取云端并按“最后一次操作”合并，防止另一台设备的旧 31 天记录
    // 覆盖手机上刚刚点“忘了”的 2 分钟记录。
    await pullAndMergeCloudBeforeSave(config);
    const result = await cloudRequest("save_word_memory_cloud", {
      p_slug: toWordMemoryCloudSlug(config.slug),
      p_pin: config.pin,
      p_words: cloudWordsPayload(),
      p_display_name: config.displayName || "专升本单词记忆",
      p_is_public: config.isPublic !== false,
    });
    state.cloud.config = { ...config, autoSync: true };
    saveCloudConfig(state.cloud.config);
    if (!silent) {
      setCloudStatus(`已保存到云端：${state.cloud.config.slug}`, "ok");
      showToast("已保存到云端并开启自动同步");
    }
    return result;
  } catch (error) {
    state.cloud.config = { ...state.cloud.config, ...config, autoSync: false };
    saveCloudConfig(state.cloud.config);
    const message = error.message || "云同步失败，但本机学习记录已经保存。";
    if (!silent) {
      setCloudStatus(`${message} 已关闭自动云同步，避免反复卡顿。`, "warn");
      showToast("云同步失败，本机已保存");
    }
    return false;
  }
}

async function loadCloudToLocal(options = {}) {
  const slug = normalizeCloudSlug(options.slug || state.cloud.config.slug || PUBLIC_VIEWER_SLUG || EDITOR_VIEW_SLUG);
  const pin = options.pin ?? state.cloud.config.pin ?? "";
  const publicView = Boolean(options.publicView || PUBLIC_VIEWER_SLUG);
  if (!slug) {
    setCloudStatus("请先填写公开编号。", "warn");
    return false;
  }
  try {
    if (!options.silent) {
      setCloudStatus("正在从云端加载……");
    }
    const data = await cloudRequest("load_word_memory_cloud", {
      p_slug: toWordMemoryCloudSlug(slug),
      p_pin: pin || null,
    });
    // 加载云端时不再整包替换本机，而是逐词按最后操作时间合并。
    // 这样手机“忘了”和电脑旧的“31天”发生冲突时，较新的操作会保留。
    const remote = mergeCloudDataIntoLocal(data, { applyStudySession: true });
    suppressCloudSync = true;
    if (!publicView) {
      saveWords({ skipCloud: true, immediate: true });
      state.cloud.config = {
        ...state.cloud.config,
        slug,
        pin,
        displayName: data?.display_name || state.cloud.config.displayName || "专升本单词记忆",
        isPublic: data?.is_public !== false,
        autoSync: true,
      };
      saveCloudConfig(state.cloud.config);
    }
    suppressCloudSync = false;
    if (!remote.compactCloud?.data?.studySession) {
      setActiveId(null);
      resetTypingState();
    }
    render();
    if (!options.silent) {
      setCloudStatus(`已连接并加载 ${state.words.length} 个词条，自动同步已开启。`, "ok");
      showToast("已连接云端并开启同步");
    }
    return true;
  } catch (error) {
    suppressCloudSync = false;
    setCloudStatus(error.message || "从云端加载失败", "warn");
    showToast(error.message || "从云端加载失败");
    return false;
  }
}

function autoSaveCloudSoon() {
  if (suppressCloudSync || PUBLIC_VIEWER_SLUG || (EDITOR_VIEW_SLUG && !state.cloud.canEdit)) {
    return;
  }
  const config = state.cloud.config;
  if (!config.autoSync || !config.slug || !config.pin) {
    return;
  }
  window.clearTimeout(cloudSyncTimer);
  cloudSyncTimer = window.setTimeout(() => {
    saveCloudNow({ silent: true });
  }, 1000);
}

function makeShareLink(kind) {
  const config = readCloudFormConfig();
  const base = normalizeShareBaseUrl(els.shareBaseUrlInput?.value || defaultShareBaseUrl());
  try {
    localStorage.setItem(SHARE_BASE_URL_KEY, base);
  } catch {
    // Link generation can continue without saving the address.
  }
  const url = new URL(base);
  url.search = kind === "edit" ? `?edit=${config.slug}` : `?public=${config.slug}`;
  return url.href;
}

async function copyText(text, successMessage) {
  try {
    await navigator.clipboard.writeText(text);
    showToast(successMessage);
  } catch {
    showToast(text);
  }
}

function copyPublicLink() {
  const config = readCloudFormConfig();
  if (!config.slug) {
    setCloudStatus("请先填写公开编号。", "warn");
    return;
  }
  copyText(makeShareLink("public"), "公开链接已复制");
}

function copyEditLink() {
  const config = readCloudFormConfig();
  if (!config.slug) {
    setCloudStatus("请先填写公开编号。", "warn");
    return;
  }
  copyText(makeShareLink("edit"), "协作链接已复制");
}

async function connectSharedEditCloud() {
  const config = readCloudFormConfig();
  config.slug = EDITOR_VIEW_SLUG || config.slug;
  if (!config.slug || config.pin.length < 4) {
    setCloudStatus("协作编辑需要公开编号和编辑密码。", "warn");
    return false;
  }
  try {
    setCloudStatus("正在验证编辑密码……");
    await cloudRequest("verify_word_memory_cloud_pin", {
      p_slug: toWordMemoryCloudSlug(config.slug),
      p_pin: config.pin,
    });
    state.cloud.canEdit = true;
    state.cloud.config = { ...config, autoSync: true };
    saveCloudConfig(state.cloud.config);
    await loadCloudToLocal({ slug: config.slug, pin: config.pin, silent: true });
    setCloudStatus("协作编辑已开启，之后的修改会自动同步。", "ok");
    showToast("协作编辑已开启");
    closeCloudDialog();
    return true;
  } catch (error) {
    setCloudStatus(error.message || "编辑密码不正确", "warn");
    showToast(error.message || "编辑密码不正确");
    return false;
  }
}

function renderCloudAccessState() {
  const readonly = isCloudReadOnly();
  document.body?.classList?.toggle("is-readonly-cloud", readonly);
  if (!els.readonlyBanner) {
    return;
  }
  if (PUBLIC_VIEWER_SLUG) {
    els.readonlyBanner.hidden = false;
    els.readonlyBanner.textContent = `正在查看公开词库：${PUBLIC_VIEWER_SLUG}，这里只能查看，不能编辑。`;
    return;
  }
  if (EDITOR_VIEW_SLUG && !state.cloud.canEdit) {
    els.readonlyBanner.hidden = false;
    els.readonlyBanner.textContent = `协作词库：${EDITOR_VIEW_SLUG}。输入编辑密码后才能修改并同步。`;
    return;
  }
  els.readonlyBanner.hidden = true;
}

function initializeCloudFromUrl() {
  if (PUBLIC_VIEWER_SLUG) {
    state.cloud.canEdit = false;
    state.words = [];
    setActiveId(null);
    render();
    loadCloudToLocal({ slug: PUBLIC_VIEWER_SLUG, publicView: true, silent: true }).then((ok) => {
      if (ok) {
        showToast("已打开公开词库，只能查看");
      }
    });
    return;
  }
  if (EDITOR_VIEW_SLUG) {
    state.cloud.canEdit = false;
    state.cloud.config = { ...state.cloud.config, slug: EDITOR_VIEW_SLUG, autoSync: false };
    state.words = [];
    setActiveId(null);
    render();
    openCloudDialog();
    setCloudStatus("这是协作链接，输入编辑密码后可以修改同一份云端数据。", "warn");
  }
}

function formatDateTime(value) {
  if (!value) {
    return "未安排";
  }
  const date = new Date(value);
  const sameDay = todayKey(date) === todayKey();
  const day = sameDay ? "今天" : `${date.getMonth() + 1}/${date.getDate()}`;
  return `${day} ${date.toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" })}`;
}

function formatTime(value) {
  return new Date(value).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function isGraduatedProgress(progress = {}) {
  return Number(progress.stage) >= REVIEW_STEPS.length - 1;
}

function isDue(word, date = nowDate(), mode = state.practiceMode) {
  const progress = modeProgress(word, mode);
  if (isGraduatedProgress(progress)) return false;
  return Boolean(progress.nextReviewAt && new Date(progress.nextReviewAt) <= date);
}

// B171：刚评分后的词在自己的 nextReviewAt 到来前不得被页面重绘/“全部抽查”立即塞回当前队列。
// 额外读取最近10分钟真实操作时间，确保刷新页面后“忘了2分钟 / 模糊8分钟”仍严格等待。
function isRecentReviewCooldown(word, date = nowDate(), mode = state.practiceMode) {
  const progress = modeProgress(word, mode);
  const nowMs = date.getTime();
  const key = `${mode}:${word?.id || ""}`;
  const runtimeUntil = Date.parse(state.reviewCooldowns?.[key] || "") || 0;
  if (runtimeUntil > nowMs) return true;
  if (runtimeUntil && runtimeUntil <= nowMs && state.reviewCooldowns) delete state.reviewCooldowns[key];

  const dueAt = Date.parse(progress.nextReviewAt || "") || 0;
  if (!dueAt || dueAt <= nowMs) return false;
  const lastActionAt = progressActionTime(progress);
  if (!lastActionAt) return false;
  const age = nowMs - lastActionAt;
  return age >= -5000 && age < 10 * 60 * 1000;
}

function isTodayReview(word, mode = state.practiceMode) {
  const progress = modeProgress(word, mode);
  if (isGraduatedProgress(progress)) return false;
  return Boolean(progress.nextReviewAt && todayKey(new Date(progress.nextReviewAt)) === todayKey());
}

function learnedToday(word, mode = state.practiceMode) {
  const progress = modeProgress(word, mode);
  return progress.history.some((entry) => todayKey(new Date(entry.time)) === todayKey());
}

function wordGroupName(word) {
  return wordGroupNames(word)[0] || "未分组";
}

function wordGroupNames(word) {
  const tag = normalizeText(word.tag);
  const primary = tag ? (tag.split("/")[0].trim() || tag) : "未分组";
  return [...new Set([
    primary,
    ...(Array.isArray(word.groups) ? word.groups : []),
    ...builtinGroupAliasesForTerm(word.term),
  ].map(normalizeText).filter(Boolean))];
}

function wordMatchesActiveGroup(word) {
  if (state.activeGroup === "all") return true;
  const groupNames = wordGroupNames(word);
  const rootGroup = activeRootGroupName(state.activeGroup);
  if (rootGroup) {
    return groupNames.some((groupName) => progressRootName(groupName) === rootGroup);
  }
  const activeExact = canonicalProgressGroupName(state.activeGroup);
  return groupNames.some((groupName) => canonicalProgressGroupName(groupName) === activeExact);
}

function wordTextBlob(word) {
  return [word.term, word.meaning, word.phrase, word.note, word.tag, ...(word.groups || []), ...(word.sources || [])].join(" ").toLowerCase();
}

function meaningSegments(text) {
  const raw = normalizeText(text || "");
  if (!raw) return [];
  return raw
    .split(/[；;。]|(?:\s+[/／]\s+)|(?:，(?=[^，]{1,18}(?:；|$)))/)
    .map((item) => normalizeText(item).replace(/^[,，、:：\s]+/, ""))
    .filter(Boolean)
    .slice(0, 8);
}

function hasMultiMeaning(word) {
  const parts = meaningSegments(word.meaning);
  return parts.length >= 2 || /；|;|一词多义|多义|熟词僻义/.test(word.meaning || word.note || "");
}

function hasFixedPhrase(word) {
  return Boolean(normalizeText(word.phrase)) || /搭配|短语|固定搭配|look forward to|be .* to|depend on|according to/i.test(wordTextBlob(word));
}

const RARE_MEANING_TERMS = new Set("case charge present park leave book match fair fine still light address rest mean right term course issue matter business raise lie bear sound spring capital subject object form figure deal".split(" "));
function hasRareMeaning(word) {
  const term = normalizeText(word.term).toLowerCase().replace(/[^a-z]/g, "");
  const text = wordTextBlob(word);
  return RARE_MEANING_TERMS.has(term) || /熟词僻义|僻义|考试义|多义|指控|充电|提出|出席|案件|期限|术语/.test(text);
}

function progressHasResult(word, matcher) {
  const progress = word.progress && typeof word.progress === "object" ? word.progress : {};
  return Object.values(progress).some((item) => Array.isArray(item?.history) && item.history.some((entry) => matcher(entry.result || "")))
    || (Array.isArray(word.history) && word.history.some((entry) => matcher(entry.result || "")));
}

function isSpellingWeakWord(word) {
  return word.important || progressHasResult(word, (result) => ["spell-wrong", "forms-wrong"].includes(result));
}

function isDictationWeakWord(word) {
  return word.important || progressHasResult(word, (result) => ["dictation-wrong", "spell-wrong"].includes(result));
}

function abilityMetric(wordOrId, type = "recognition") {
  const id = typeof wordOrId === "string" ? wordOrId : wordOrId?.id;
  const item = id ? memoryLabStore.metrics[id] : null;
  return normalizeAbilityStat(item?.[type]);
}

function abilityLabel(score = 0) {
  if (score >= 80) return "熟练";
  if (score >= 55) return "基本掌握";
  if (score >= 25) return "学习中";
  return "薄弱";
}

function recordMemoryMetric(word, type, correct, meta = {}) {
  if (!word?.id || !["recognition", "spelling"].includes(type)) return;
  const now = new Date().toISOString();
  const item = memoryLabStore.metrics[word.id] || {
    recognition: normalizeAbilityStat(),
    spelling: normalizeAbilityStat(),
    confusedWith: {},
    resetAt: "",
    updatedAt: "",
  };
  const stat = normalizeAbilityStat(item[type]);
  const responseMs = Math.max(0, Number(meta.responseMs) || 0);
  if (correct) stat.correct += 1;
  else stat.wrong += 1;
  if (responseMs) {
    stat.totalMs += responseMs;
    stat.lastMs = responseMs;
    if (responseMs >= 3500) stat.slow += 1;
  }
  const speedBonus = responseMs && responseMs <= 2200 ? 2 : 0;
  stat.score = Math.max(0, Math.min(100, stat.score + (correct ? 6 + speedBonus : -14)));
  stat.updatedAt = now;
  item[type] = stat;
  const confusedId = normalizeText(meta.confusedWithId || "");
  if (!correct && confusedId && confusedId !== word.id) {
    item.confusedWith[confusedId] = (Number(item.confusedWith[confusedId]) || 0) + 1;
  }
  item.updatedAt = now;
  memoryLabStore.metrics[word.id] = item;
  saveMemoryLabStore({ defer: Boolean(meta.deferStoreWrites) });
}

function recordRatingMetric(word, result, meta = null, options = {}) {
  if (!word) return;
  if (meta?.skipMetric) return;
  const correct = result === "remember" || result === "new";
  const mode = meta?.mode || "recall";
  const type = mode === "spelling" ? "spelling" : "recognition";
  recordMemoryMetric(word, type, correct, {
    responseMs: meta?.responseMs || 0,
    confusedWithId: meta?.confusedWithId || "",
    deferStoreWrites: Boolean(options.deferStoreWrites),
  });
}

function wordFamilyStem(value = "") {
  let term = normalizeText(typeof value === "string" ? value : value?.term || "").toLowerCase().replace(/[^a-z]/g, "");
  if (term.length < 4) return term;
  const suffixes = ["ization", "isation", "ational", "fulness", "ousness", "iveness", "ability", "ibility", "ation", "ition", "tion", "sion", "ment", "ness", "ance", "ence", "ancy", "ency", "ality", "ility", "ity", "ive", "ous", "ful", "less", "able", "ible", "ally", "ly", "er", "or", "ing", "ed", "es", "s"];
  for (const suffix of suffixes) {
    if (term.endsWith(suffix) && term.length - suffix.length >= 4) {
      term = term.slice(0, -suffix.length);
      break;
    }
  }
  return term;
}

function wordAbilitySummary(word) {
  const recognition = abilityMetric(word, "recognition");
  const spelling = abilityMetric(word, "spelling");
  return { recognition, spelling, recognitionLabel: abilityLabel(recognition.score), spellingLabel: abilityLabel(spelling.score) };
}

function weakScore(word) {
  let score = 0;
  if (word.important) score += 50;
  if (isDue(word)) score += 30;
  const progress = activeModeProgress(word);
  if (progress.stage < 1) score += 16;
  if (progress.status === "new") score += 8;
  if (progressHasResult(word, (result) => ["forgot", "fuzzy", "spell-wrong", "forms-wrong", "choice-wrong"].includes(result))) score += 30;
  return score;
}

function isWeakWord(word) {
  return weakScore(word) > 0;
}

function priorityOf(word) {
  if (word.priority) return word.priority;
  if (word.important || /重点|高频|核心|必背|四级|蓝色森林/i.test(wordTextBlob(word))) return "A";
  if (hasMultiMeaning(word) || hasFixedPhrase(word) || hasRareMeaning(word)) return "B";
  return "C";
}

const POS_CLASSIFY_LABELS = {
  noun: "名词",
  verb: "动词",
  numeral: "数词",
  adjective: "形容词",
  adverb: "副词",
};
const NOUN_COUNT_LABELS = {
  countable: "可数名词",
  uncountable: "不可数名词",
  both: "可数 / 不可数均可",
};
const VERB_TRANSITIVITY_LABELS = {
  transitive: "及物动词",
  intransitive: "不及物动词",
  both: "及物 / 不及物均可",
  linking: "系动词",
  auxiliary: "助动词",
  modal: "情态动词",
};
const LINKING_VERBS = new Set(["be", "become", "seem", "appear", "remain", "stay", "feel", "look", "sound", "smell", "taste", "grow", "turn", "get", "prove"]);
const AUXILIARY_VERBS = new Set(["be", "do", "have"]);
const MODAL_VERBS = new Set(["can", "could", "may", "might", "must", "shall", "should", "will", "would", "ought"]);
const NUMERAL_TERMS = new Set([
  "zero","one","two","three","four","five","six","seven","eight","nine","ten","eleven","twelve","thirteen","fourteen","fifteen","sixteen","seventeen","eighteen","nineteen","twenty","thirty","forty","fifty","sixty","seventy","eighty","ninety","hundred","thousand","million","billion","dozen",
  "first","second","third","fourth","fifth","sixth","seventh","eighth","ninth","tenth","eleventh","twelfth","thirteenth","fourteenth","fifteenth","sixteenth","seventeenth","eighteenth","nineteenth","twentieth"
]);
const BOTH_COUNT_NOUNS = new Set([
  "experience","time","room","paper","glass","chicken","light","hair","business","work","exercise","coffee","tea","food","education","behavior","behaviour","life","sound","language","truth","memory","thought","interest","success","failure","change","history","society","nature","power","service"
]);
const UNCOUNTABLE_NOUNS = new Set([
  "advice","information","news","furniture","luggage","baggage","equipment","homework","weather","traffic","progress","knowledge","money","music","bread","rice","water","milk","sugar","salt","air","evidence","research","health","happiness","luck","fun","damage","pollution","accommodation","permission","software","hardware","clothing","electricity","energy","patience","courage","honesty","freedom","peace","rubbish","garbage","trash","cash","medicine","tuition","transportation","transport","machinery","scenery","jewelry","jewellery","poetry","grammar","vocabulary","employment","unemployment","wealth","poverty","safety","importance"
]);

function normalizedTermKey(word) {
  return normalizeText(word?.term || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ");
}

function targetPosesFor(word) {
  const term = normalizedTermKey(word);
  if (NUMERAL_TERMS.has(term)) return ["numeral"];
  const raw = normalizeText(word?.meaning || "");
  const hits = [];
  const patterns = [
    ["noun", /(?:^|[\s;/／；，,、])(?:n|noun)\s*[.:：]/gi],
    ["verb", /(?:^|[\s;/／；，,、])(?:vt|vi|v|verb)\s*[.:：]/gi],
    ["numeral", /(?:^|[\s;/／；，,、])(?:num|numeral)\s*[.:：]/gi],
    ["adjective", /(?:^|[\s;/／；，,、])(?:adj|adjective)\s*[.:：]/gi],
    ["adverb", /(?:^|[\s;/／；，,、])(?:adv|adverb)\s*[.:：]/gi],
  ];
  patterns.forEach(([type, pattern]) => {
    for (const match of raw.matchAll(pattern)) hits.push({ type, index: match.index || 0 });
  });
  if (/数词/.test(raw)) hits.push({ type: "numeral", index: raw.indexOf("数词") });
  if (/形容词/.test(raw)) hits.push({ type: "adjective", index: raw.indexOf("形容词") });
  if (/副词/.test(raw)) hits.push({ type: "adverb", index: raw.indexOf("副词") });
  if (/名词/.test(raw)) hits.push({ type: "noun", index: raw.indexOf("名词") });
  if (/动词/.test(raw)) hits.push({ type: "verb", index: raw.indexOf("动词") });
  hits.sort((a, b) => a.index - b.index);
  return [...new Set(hits.map((item) => item.type))];
}

function primaryTargetPos(word) {
  const poses = targetPosesFor(word);
  return poses[0] || "";
}

function hasUnambiguousTargetPos(word) {
  return targetPosesFor(word).length === 1;
}

function isPosClassificationEligible(word) {
  if (isPhraseWord(word)) return false;
  return Boolean(primaryTargetPos(word));
}

function nounCountability(word) {
  const term = normalizedTermKey(word).replace(/'s$/, "");
  const raw = normalizeText(word?.meaning || "").toLowerCase();
  if (/两者均可|可数与不可数|可数或不可数|\[c\/?u\]|\[u\/?c\]/i.test(raw)) return "both";
  if (/不可数|\[u\]|\(u\)|uncountable/i.test(raw)) return "uncountable";
  if (/可数|\[c\]|\(c\)|countable/i.test(raw)) return "countable";
  if (BOTH_COUNT_NOUNS.has(term)) return "both";
  if (UNCOUNTABLE_NOUNS.has(term)) return "uncountable";
  const uncountableHint = /信息|建议|家具|设备|行李|作业|天气|交通|进步|知识|钱|音乐|面包|米饭|水|牛奶|糖|盐|空气|证据|研究|健康|幸福|运气|污染|电力|能源|耐心|勇气|诚实|自由|和平|垃圾|现金|学费|词汇|语法/.test(raw);
  if (uncountableHint) return "uncountable";
  return "countable";
}

function verbTransitivity(word) {
  const term = normalizedTermKey(word);
  const raw = normalizeText(word?.meaning || "").toLowerCase();
  if (/情态动词|modal\s*(?:verb)?/i.test(raw) || MODAL_VERBS.has(term)) return "modal";
  if (/助动词|aux(?:iliary)?\s*(?:verb)?/i.test(raw)) return "auxiliary";
  if (/系动词|linking\s*(?:verb)?/i.test(raw)) return "linking";
  const hasVt = /(?:^|[\s;/／；，,、])vt\s*[.:：]/i.test(raw) || /及物动词/.test(raw);
  const hasVi = /(?:^|[\s;/／；，,、])vi\s*[.:：]/i.test(raw) || /不及物动词/.test(raw);
  if (hasVt && hasVi) return "both";
  if (hasVt) return "transitive";
  if (hasVi) return "intransitive";
  if (LINKING_VERBS.has(term) && /系|表语|变得|保持|似乎|看起来|听起来|闻起来|尝起来/.test(raw)) return "linking";
  if (AUXILIARY_VERBS.has(term) && /助动/.test(raw)) return "auxiliary";
  return "";
}

function isNounCountabilityEligible(word) {
  return !isPhraseWord(word) && primaryTargetPos(word) === "noun";
}

function isVerbTransitivityEligible(word) {
  return !isPhraseWord(word) && primaryTargetPos(word) === "verb" && Boolean(verbTransitivity(word));
}

function normalizeFamilyTerm(value = "") {
  return normalizeText(value).toLowerCase().replace(/[^a-z]/g, "");
}

function familyStem(value = "") {
  let term = normalizeFamilyTerm(value);
  if (term.length < 5) return term;
  const rules = [
    [/ically$/, "ic"], [/ational$/, "ate"], [/fulness$/, "ful"], [/lessness$/, "less"],
    [/ization$/, "ize"], [/isation$/, "ise"], [/ability$/, "able"], [/ibility$/, "ible"],
    [/ically$/, "ic"], [/ously$/, "ous"], [/ively$/, "ive"], [/ally$/, "al"],
    [/ments?$/, ""], [/ness$/, ""], [/ities$/, "ity"], [/ity$/, ""],
    [/ations?$/, "ate"], [/itions?$/, ""], [/tions?$/, ""], [/sions?$/, ""],
    [/ances?$/, ""], [/ences?$/, ""], [/ables?$/, ""], [/ibles?$/, ""],
    [/ives?$/, ""], [/ous$/, ""], [/ful$/, ""], [/less$/, ""], [/ally$/, ""], [/ly$/, ""],
    [/ers?$/, ""], [/ors?$/, ""], [/al$/, ""], [/ic$/, ""], [/ize$/, ""], [/ise$/, ""], [/ify$/, ""],
  ];
  for (const [re, replacement] of rules) {
    if (re.test(term) && term.replace(re, replacement).length >= 4) {
      term = term.replace(re, replacement);
      break;
    }
  }
  if (term.endsWith("i") && term.length >= 5) term = term.slice(0, -1) + "y";
  return term;
}

function wordFamilyMembers(word, pool = state.words) {
  const stem = familyStem(word?.term || "");
  if (stem.length < 4) return [];
  const seen = new Set();
  return pool.filter((item) => {
    const term = normalizeFamilyTerm(item?.term || "");
    if (!term || isPhraseWord(item) || !primaryTargetPos(item)) return false;
    if (familyStem(term) !== stem || seen.has(term)) return false;
    seen.add(term);
    return true;
  }).sort((a, b) => a.term.localeCompare(b.term));
}

function isWordFamilyEligible(word) {
  return wordFamilyMembers(word).length >= 2;
}

function contextSentenceFor(word) {
  const term = normalizeText(word?.term || "");
  if (!term) return "";
  const presenter = window.WordContextPresenter;
  const catalogRecords = presenter?.contextsFor(word)?.records || [];
  if (catalogRecords[0]?.sentence) return catalogRecords[0].sentence;
  const candidates = [word?.example, word?.exampleSentence, word?.sentence, word?.phrase, word?.note]
    .filter(Boolean)
    .flatMap((value) => String(value).split(/[；;\n]/));
  return candidates.map(normalizeText).find((text) => {
    const exactMatch = window.WordContextEngine?.splitTarget(text, term);
    return exactMatch && text.split(/\s+/).length >= 4 && /[A-Za-z]/.test(text);
  }) || "";
}

function isPosContextEligible(word) {
  return Boolean(hasUnambiguousTargetPos(word) && contextSentenceFor(word));
}

function suffixHint(word) {
  const term = normalizeFamilyTerm(word?.term || "");
  const hints = [
    [/tion$|sion$|ment$|ness$|ity$|ance$|ence$/, "词尾常提示名词"],
    [/ous$|ful$|less$|able$|ible$|ive$|al$|ic$/, "词尾常提示形容词"],
    [/ly$/, "-ly 常提示副词，但 friendly、lovely 等是例外"],
    [/teen$|ty$|th$/, "词尾常见于基数词或序数词"],
  ];
  const match = hints.find(([re]) => re.test(term));
  return match ? match[1] : "结合词义、词尾和句中位置判断";
}

function meaningWithoutPosLabels(word) {
  const raw = normalizeText(word?.meaning || word?.phrase || word?.note || "未填释义");
  return raw
    .replace(/(?:^|[\s;/／；，,、])(?:n|noun|num|numeral|adj|adjective|adv|adverb|vt|vi|v|prep|pron|conj|det|art|aux|modal)\s*[.:：]/gi, " ")
    .replace(/\s+/g, " ")
    .replace(/^[：:；;，,、\s]+/, "")
    .trim() || "未填释义";
}

function practiceEligibleWords(words) {
  const archived = b239QueueProjection().archived;
  words = words.filter(word => !archived.has(word.id));
  switch (state.practiceMode) {
    case "forms":
      return words.filter(hasVerbForms);
    case "multiMeaning":
      return words.filter(hasMultiMeaning);
    case "rareMeaning":
      return words.filter(hasRareMeaning);
    case "fixedPhrase":
      return words.filter(hasFixedPhrase);
    case "spellingWeak":
      return words.filter(isSpellingWeakWord);
    case "dictationWeak":
      return words.filter(isDictationWeakWord);
    case "posClassify":
      return words.filter(isPosClassificationEligible);
    case "nounCountability":
      return words.filter(isNounCountabilityEligible);
    case "verbTransitivity":
      return words.filter(isVerbTransitivityEligible);
    case "wordFamily": {
      const counts = new Map();
      words.forEach((word) => {
        if (isPhraseWord(word) || !primaryTargetPos(word)) return;
        const stem = familyStem(word.term);
        if (stem.length >= 4) counts.set(stem, (counts.get(stem) || 0) + 1);
      });
      return words.filter((word) => {
        const stem = familyStem(word.term);
        return !isPhraseWord(word) && Boolean(primaryTargetPos(word)) && (counts.get(stem) || 0) >= 2;
      });
    }
    case "posContext":
      return words.filter(isPosContextEligible);
    default:
      return words;
  }
}

function resetTypingState() {
  state.spellingDraft = "";
  state.spellingResult = null;
  state.spellingHadError = false;
  state.spellingHintUsed = false;
  state.spellingAttemptRecorded = false;
  state.formDrafts = emptyVerbForms();
  state.formResult = null;
  state.revealStep = 0;
  state.contextIndex = 0;
  state.contextExpanded = false;
  state.choiceResult = null;
  state.posQuizResult = null;
}

function statusOf(word, mode = state.practiceMode) {
  const progress = modeProgress(word, mode);
  if (isGraduatedProgress(progress)) {
    return "mature";
  }
  if (isDue(word, nowDate(), mode)) {
    return "due";
  }
  if (progress.status === "new" || (progress.stage < 0 && !progress.nextReviewAt)) {
    return "new";
  }
  return "learning";
}

function statusLabel(status) {
  return {
    due: "到期",
    new: "新词",
    learning: "学习中",
    mature: "已毕业",
    important: "重点",
  }[status] || "新词";
}

function cloneWordForUndo(word) {
  return JSON.parse(JSON.stringify(word));
}

function cloneUndoValue(value) {
  if (value === undefined) return undefined;
  return JSON.parse(JSON.stringify(value));
}

function rememberReviewUndo(word, action) {
  const date = todayKey();
  const cooldownKey = `${state.practiceMode}:${word.id}`;
  state.reviewUndo = {
    wordId: word.id,
    word: cloneWordForUndo(word),
    action,
    practiceMode: state.practiceMode,
    mode: state.mode,
    activeGroup: state.activeGroup,
    sprintWasActive: Boolean(state.sprint.active),
    sprintSnapshot: cloneUndoValue(state.sprint),
    quickSessionSnapshot: cloneUndoValue(state.quickSession),
    cooldownKey,
    cooldownBefore: state.reviewCooldowns?.[cooldownKey] || "",
    sideEffectDate: date,
    dailyCompletedDayBefore: cloneUndoValue(dailyCompletedStore?.days?.[date]),
    checkInDayBefore: cloneUndoValue(checkInStore?.days?.[date]),
    reviewActionDayBefore: cloneUndoValue(reviewActionStore?.days?.[date]),
    memoryMetricExisted: Boolean(memoryLabStore?.metrics && Object.prototype.hasOwnProperty.call(memoryLabStore.metrics, word.id)),
    memoryMetricBefore: cloneUndoValue(memoryLabStore?.metrics?.[word.id]),
    memoryFlowBefore: cloneUndoValue(memoryLabStore?.flow),
    createdAt: new Date().toISOString(),
  };
}


const GAZE_PROTECTED_ACTIONS = new Set(["remember", "fuzzy", "forgot", "undo-review", "show", "speak", "speak-uk"]);
const GAZE_SAFE_ACTIONS = new Set([]);

function isProtectedGazeAction(action) {
  return GAZE_PROTECTED_ACTIONS.has(action);
}

function clearGazePending() {
  const control = state.gazeControl;
  control.pendingTargetKey = "";
  control.pendingTargetLabel = "";
  control.pendingUntil = 0;
  document.querySelectorAll(".gaze-armed").forEach((node) => node.classList.remove("gaze-armed"));
}

function setGazeStatus(message, tone = "") {
  if (els.gazeStatus) {
    els.gazeStatus.textContent = message;
  }
  if (els.gazePanel) {
    els.gazePanel.dataset.tone = tone;
  }
}

function updateGazeButton() {
  if (!els.gazeControlButton) return;
  const active = Boolean(state.fingerControl?.enabled);
  els.gazeControlButton.classList.toggle("active", active);
  document.body.classList.toggle("finger-active", active);
  document.body.classList.remove("gaze-active");
  els.gazeControlButton.innerHTML = active ? '<span aria-hidden="true">☝</span> 关闭手指' : '<span aria-hidden="true">☝</span> 手指已关闭';
}

function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function updateGazeGuidePosition() {
  if (!els.gazeGuide || !els.activeCard) return;
  const rect = els.activeCard.getBoundingClientRect();
  if (!rect.width || !rect.height) return;
  const viewportWidth = Math.max(320, window.innerWidth || document.documentElement.clientWidth || 320);
  const viewportHeight = Math.max(420, window.innerHeight || document.documentElement.clientHeight || 420);
  const markerWidth = viewportWidth <= 720 ? 106 : 136;
  const safePad = viewportWidth <= 720 ? 6 : 12;
  const sideTop = clampNumber(
    rect.top + Math.min(Math.max(rect.height * 0.46, 145), rect.height - 110),
    78,
    viewportHeight - 118
  );
  const centerTop = clampNumber(rect.top + 12, 78, viewportHeight - 102);
  const leftX = clampNumber(rect.left + 18, safePad, viewportWidth - markerWidth - safePad);
  const rightX = clampNumber(rect.right - markerWidth - 18, safePad, viewportWidth - markerWidth - safePad);
  const centerX = clampNumber(rect.left + rect.width / 2, markerWidth / 2 + safePad, viewportWidth - markerWidth / 2 - safePad);
  els.gazeGuide.style.setProperty("--gaze-left-x", `${Math.round(leftX)}px`);
  els.gazeGuide.style.setProperty("--gaze-right-x", `${Math.round(rightX)}px`);
  els.gazeGuide.style.setProperty("--gaze-center-x", `${Math.round(centerX)}px`);
  els.gazeGuide.style.setProperty("--gaze-side-top", `${Math.round(sideTop)}px`);
  els.gazeGuide.style.setProperty("--gaze-center-top", `${Math.round(centerTop)}px`);
}

function loadExternalScript(src, timeoutMs = 4500) {
  return new Promise((resolve, reject) => {
    if (window.webgazer && typeof window.webgazer.setGazeListener === "function") {
      resolve();
      return;
    }
    const existing = document.querySelector(`script[data-dynamic-src="${src}"]`);
    if (existing) existing.remove();
    const script = document.createElement("script");
    let done = false;
    const timer = window.setTimeout(() => {
      if (done) return;
      done = true;
      script.remove();
      reject(new Error(`脚本加载超时：${src}`));
    }, timeoutMs);
    script.src = src;
    script.async = true;
    script.crossOrigin = "anonymous";
    script.dataset.dynamicSrc = src;
    script.onload = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      resolve();
    };
    script.onerror = () => {
      if (done) return;
      done = true;
      window.clearTimeout(timer);
      script.remove();
      reject(new Error(`脚本加载失败：${src}`));
    };
    document.head.appendChild(script);
  });
}

function isCameraSecureContext() {
  return window.isSecureContext || location.protocol === "https:" || location.hostname === "localhost" || location.hostname === "127.0.0.1";
}

async function requestGazeCameraStream() {
  if (!isCameraSecureContext()) {
    throw new Error("摄像头只能在 HTTPS 网页或本机 localhost 使用，不能直接用 D 盘文件稳定开启");
  }
  if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
    throw new Error("当前浏览器不支持摄像头权限接口");
  }
  try {
    return await navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 320 }, height: { ideal: 240 } },
      audio: false,
    });
  } catch (error) {
    const name = error && error.name ? error.name : "";
    if (name === "NotAllowedError" || name === "PermissionDeniedError") {
      throw new Error("浏览器拒绝了摄像头权限：点地址栏左边小锁/网站设置，把摄像头改成允许");
    }
    if (name === "NotFoundError" || name === "DevicesNotFoundError") {
      throw new Error("没有检测到可用摄像头");
    }
    if (name === "NotReadableError" || name === "TrackStartError") {
      throw new Error("摄像头正在被其他软件占用，先关闭微信/钉钉/相机/会议软件再试");
    }
    throw new Error(error?.message || "摄像头开启失败");
  }
}

function stopMediaStream(stream) {
  try {
    stream?.getTracks?.().forEach((track) => track.stop());
  } catch (error) {}
}

async function ensureWebGazer() {
  if (window.webgazer && typeof window.webgazer.setGazeListener === "function") {
    return window.webgazer;
  }
  const sources = [
    "https://webgazer.cs.brown.edu/webgazer.js",
    "https://cdn.jsdelivr.net/npm/webgazer@2.1.1/dist/webgazer.min.js",
    "https://unpkg.com/webgazer@2.1.1/dist/webgazer.min.js",
    "https://cdn.jsdelivr.net/npm/webgazer/dist/webgazer.min.js",
  ];
  const errors = [];
  for (const src of sources) {
    try {
      await loadExternalScript(src);
      if (window.webgazer && typeof window.webgazer.setGazeListener === "function") return window.webgazer;
      errors.push(`${src} 未生成 webgazer`);
    } catch (error) {
      errors.push(error?.message || String(error));
    }
  }
  throw new Error(`眼神识别库加载失败，已切换备用模式。${errors.slice(0, 2).join("；")}`);
}

function readableGazeActionLabel(button) {
  const action = button?.dataset?.cardAction || "";
  const text = (button?.textContent || "").replace(/\s+/g, " ").trim();
  if (text) return text.length > 16 ? `${text.slice(0, 16)}…` : text;
  const labels = {
    remember: "记完",
    fuzzy: "模糊",
    forgot: "忘了",
    "undo-review": "撤回上一个",
    show: "显示释义",
    speak: "美音",
    "speak-uk": "英音",
    "toggle-important": "标重点",
  };
  return labels[action] || action || "按钮";
}

function gazeTargetFromPoint(data) {
  if (!data || !Number.isFinite(data.x) || !Number.isFinite(data.y) || !els.activeCard) return null;
  const x = data.x;
  const y = data.y;
  const buttons = Array.from(els.activeCard.querySelectorAll("[data-card-action]"))
    .filter((button) => !button.disabled && button.offsetParent !== null);
  let nearest = null;
  let nearestDistance = Infinity;
  for (const button of buttons) {
    const rect = button.getBoundingClientRect();
    if (!rect.width || !rect.height) continue;
    // v58: 只认按钮中间的安全区域，不再把按钮边缘也算进去，减少误触。
    const insetX = Math.min(34, Math.max(14, rect.width * 0.18));
    const insetY = Math.min(22, Math.max(10, rect.height * 0.20));
    const innerLeft = rect.left + insetX;
    const innerRight = rect.right - insetX;
    const innerTop = rect.top + insetY;
    const innerBottom = rect.bottom - insetY;
    const inside = x >= innerLeft && x <= innerRight && y >= innerTop && y <= innerBottom;
    if (!inside) continue;
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const distance = Math.hypot(x - cx, y - cy);
    if (distance < nearestDistance) {
      nearestDistance = distance;
      nearest = button;
    }
  }
  if (!nearest) return null;
  return {
    action: nearest.dataset.cardAction,
    label: readableGazeActionLabel(nearest),
    button: nearest,
  };
}

function stopGazeControl(message = "已关闭眼神翻词") {
  const control = state.gazeControl;
  control.enabled = false;
  control.starting = false;
  control.mode = "";
  control.lastZone = "center";
  control.lastTargetKey = "";
  control.zoneStartedAt = 0;
  control.cooldownUntil = 0;
  clearGazePending();
  control.fallbackBaseline = null;
  control.fallbackSamples = [];
  if (control.fallbackTimer) {
    window.cancelAnimationFrame(control.fallbackTimer);
    control.fallbackTimer = null;
  }
  stopMediaStream(control.fallbackStream);
  control.fallbackStream = null;
  if (control.fallbackVideo) {
    try { control.fallbackVideo.pause?.(); } catch (error) {}
    control.fallbackVideo.srcObject = null;
    control.fallbackVideo.remove();
    control.fallbackVideo = null;
  }
  if (control.fallbackCanvas) {
    control.fallbackCanvas.remove();
    control.fallbackCanvas = null;
  }
  if (window.webgazer) {
    try { window.webgazer.clearGazeListener?.(); } catch (error) {}
    try { window.webgazer.pause?.(); } catch (error) {}
    try { window.webgazer.showVideoPreview?.(false); } catch (error) {}
    try { window.webgazer.showPredictionPoints?.(false); } catch (error) {}
  }
  if (els.gazePanel) els.gazePanel.hidden = true;
  if (els.gazeGuide) els.gazeGuide.hidden = true;
  clearGazeHover();
  updateGazeButton();
  if (message) showToast(message);
}

function runGazeAction(target) {
  const word = activeWord();
  if (!word || !target?.action) return;
  const action = target.action;
  handleCardAction(action);
  setGazeStatus(`已触发：${target.label}`, "ok");
}

function clearGazeHover() {
  document.querySelectorAll(".gaze-hover").forEach((node) => node.classList.remove("gaze-hover"));
}

function markGazePending(target) {
  clearGazePending();
  const control = state.gazeControl;
  const key = `${target.action}:${target.label}`;
  control.pendingTargetKey = key;
  control.pendingTargetLabel = target.label;
  control.pendingUntil = Date.now() + 4500;
  target.button?.classList.add("gaze-armed");
}

function handleResolvedGazeTarget(target, emptyMessage = "保护模式：所有按钮都要先锁定，再看同一个按钮确认。") {
  const control = state.gazeControl;
  if (!control.enabled) return;
  const now = Date.now();
  if (now < control.cooldownUntil) return;

  if (control.pendingTargetKey && now > control.pendingUntil) {
    const oldLabel = control.pendingTargetLabel;
    clearGazePending();
    setGazeStatus(oldLabel ? `已取消“${oldLabel}”确认` : emptyMessage, "");
  }

  if (!target) {
    clearGazeHover();
    control.lastTargetKey = "";
    control.zoneStartedAt = now;
    setGazeStatus(control.pendingTargetKey ? `已锁定“${control.pendingTargetLabel}”，再看同一个按钮确认；4 秒后自动取消。` : emptyMessage, "");
    return;
  }

  const key = `${target.action}:${target.label}`;
  if (control.pendingTargetKey && control.pendingTargetKey !== key) {
    clearGazeHover();
    target.button?.classList.add("gaze-hover");
    setGazeStatus(`已锁定“${control.pendingTargetLabel}”。要执行就再看它；不想执行等 4 秒自动取消。`, "warn");
    return;
  }

  if (key !== control.lastTargetKey) {
    clearGazeHover();
    target.button?.classList.add("gaze-hover");
    control.lastTargetKey = key;
    control.zoneStartedAt = now;
  }

  const dwell = now - (control.zoneStartedAt || now);
  const protectedAction = isProtectedGazeAction(target.action);
  const isConfirming = control.pendingTargetKey === key;
  const requiredMs = isConfirming ? control.confirmDwellMs : (protectedAction ? control.dwellMs : control.safeDwellMs);
  const pct = Math.min(100, Math.round((dwell / requiredMs) * 100));
  const prefix = isConfirming ? "确认" : (protectedAction ? "锁定" : "看着");
  setGazeStatus(`${prefix}“${target.label}” ${pct}%`, protectedAction ? "warn" : "");

  if (dwell < requiredMs) return;

  if (protectedAction && !isConfirming) {
    markGazePending(target);
    control.cooldownUntil = now + 500;
    control.lastTargetKey = "";
    control.zoneStartedAt = 0;
    setGazeStatus(`已锁定“${target.label}”：4 秒内再看一次才会执行。`, "warn");
    return;
  }

  clearGazePending();
  control.cooldownUntil = now + 1800;
  control.lastTargetKey = "";
  control.zoneStartedAt = 0;
  clearGazeHover();
  runGazeAction(target);
}

function handleGazePoint(data) {
  handleResolvedGazeTarget(gazeTargetFromPoint(data));
}

function buttonTargetByAction(action) {
  const button = els.activeCard?.querySelector(`[data-card-action="${action}"]`);
  if (!button || button.disabled || button.offsetParent === null) return null;
  return { action, label: readableGazeActionLabel(button), button };
}

function fallbackTargetFromDirection(dx, dy) {
  // v59: 备用眼控更保守，方向不明显时一律不触发。布局按三列三行：
  // 记完 / 模糊 / 显示释义；撤回 / 美音 / 忘了；空 / 英音 / 空。
  if (Math.abs(dx) < 0.095 && Math.abs(dy) < 0.095) return null;
  let col = 1;
  if (dx < -0.16) col = 0;
  else if (dx > 0.16) col = 2;
  else if (Math.abs(dx) > 0.095) col = 1;
  let row = null;
  if (dy < -0.12) row = 0;
  else if (dy > 0.22) row = 2;
  else if (dy > 0.105) row = 1;
  if (row === null) return null;
  const actionRows = [
    ["remember", "fuzzy", "show"],
    ["undo-review", "speak", "forgot"],
    ["", "speak-uk", ""],
  ];
  const action = actionRows[row]?.[col] || "";
  return action ? buttonTargetByAction(action) : null;
}

function estimateEyeDirectionFromVideo(video, canvas, control) {
  const width = 160;
  const height = 120;
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx || video.readyState < 2) return null;
  try { ctx.drawImage(video, 0, 0, width, height); } catch (error) { return null; }
  const rx = Math.round(width * 0.22);
  const ry = Math.round(height * 0.22);
  const rw = Math.round(width * 0.56);
  const rh = Math.round(height * 0.34);
  const image = ctx.getImageData(rx, ry, rw, rh);
  const data = image.data;
  const grays = [];
  for (let i = 0; i < data.length; i += 4) {
    grays.push(data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114);
  }
  if (!grays.length) return null;
  const sorted = grays.slice().sort((a, b) => a - b);
  const threshold = sorted[Math.floor(sorted.length * 0.22)] + 10;
  let total = 0, sx = 0, sy = 0, p = 0;
  for (let y = 0; y < rh; y += 1) {
    for (let x = 0; x < rw; x += 1) {
      const gray = grays[p++];
      if (gray <= threshold) {
        const weight = Math.max(1, threshold - gray);
        total += weight;
        sx += x * weight;
        sy += y * weight;
      }
    }
  }
  if (total < 80) return null;
  const nx = sx / total / rw;
  const ny = sy / total / rh;
  if (!control.fallbackBaseline) {
    control.fallbackSamples.push({ nx, ny });
    if (control.fallbackSamples.length < 12) {
      setGazeStatus(`备用眼控校准中 ${control.fallbackSamples.length}/12：正视单词，不要动`, "");
      return null;
    }
    const sum = control.fallbackSamples.reduce((acc, item) => ({ x: acc.x + item.nx, y: acc.y + item.ny }), { x: 0, y: 0 });
    control.fallbackBaseline = { x: sum.x / control.fallbackSamples.length, y: sum.y / control.fallbackSamples.length };
    setGazeStatus("备用眼控已开启：保护模式开启。所有按钮都需要二次确认。", "ok");
    return null;
  }
  return { dx: nx - control.fallbackBaseline.x, dy: ny - control.fallbackBaseline.y };
}

async function startLocalGazeFallback(reason = "标准眼神识别不可用") {
  const control = state.gazeControl;
  const stream = await requestGazeCameraStream();
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.autoplay = true;
  video.srcObject = stream;
  video.style.position = "fixed";
  video.style.left = "-9999px";
  video.style.width = "1px";
  video.style.height = "1px";
  const canvas = document.createElement("canvas");
  canvas.hidden = true;
  document.body.append(video, canvas);
  await video.play().catch(() => {});
  control.fallbackStream = stream;
  control.fallbackVideo = video;
  control.fallbackCanvas = canvas;
  control.fallbackBaseline = null;
  control.fallbackSamples = [];
  control.mode = "fallback";
  control.enabled = true;
  control.starting = false;
  control.cooldownUntil = Date.now() + 1200;
  setGazeStatus(`${reason}，已启用本机备用眼控。先正视单词 1 秒校准。`, "warn");
  const tick = () => {
    if (!control.enabled || control.mode !== "fallback") return;
    const estimate = estimateEyeDirectionFromVideo(video, canvas, control);
    if (estimate) {
      handleResolvedGazeTarget(fallbackTargetFromDirection(estimate.dx, estimate.dy), "备用眼控保护模式：方向明显才识别；所有按钮都需要二次确认。");
    }
    control.fallbackTimer = window.requestAnimationFrame(tick);
  };
  tick();
  updateGazeButton();
  showToast("已启用备用眼控模式");
}

async function startGazeControl() {
  const control = state.gazeControl;
  if (control.enabled || control.starting) {
    stopGazeControl();
    return;
  }
  control.starting = true;
  control.mode = "starting";
  updateGazeButton();
  if (els.gazePanel) els.gazePanel.hidden = false;
  setGazeStatus("正在检查摄像头权限。首次使用请点允许。", "");
  let permissionStream = null;
  try {
    permissionStream = await requestGazeCameraStream();
    stopMediaStream(permissionStream);
    permissionStream = null;
    setGazeStatus("摄像头已允许，最多等待 6 秒加载标准眼神识别库；失败会自动切换备用模式。", "");
    const webgazer = await Promise.race([
      ensureWebGazer(),
      new Promise((_, reject) => window.setTimeout(() => reject(new Error("标准眼神识别库加载超过 6 秒，已改用备用模式")), 6000))
    ]);
    try { webgazer.showVideoPreview?.(false); } catch (error) {}
    try { webgazer.showPredictionPoints?.(false); } catch (error) {}
    try { webgazer.showFaceOverlay?.(false); } catch (error) {}
    try { webgazer.showFaceFeedbackBox?.(false); } catch (error) {}
    webgazer.setGazeListener((data) => handleGazePoint(data));
    const result = webgazer.begin();
    if (result && typeof result.then === "function") await result;
    control.enabled = true;
    control.starting = false;
    control.mode = "webgazer";
    control.lastZone = "center";
    control.lastTargetKey = "";
    control.zoneStartedAt = Date.now();
    control.cooldownUntil = Date.now() + 1000;
    setGazeStatus("已开启保护模式：所有按钮都需要先锁定，再看同一个按钮确认。", "ok");
    showToast("眼神翻词已开启");
  } catch (error) {
    stopMediaStream(permissionStream);
    try {
      await startLocalGazeFallback(error?.message || "标准眼神识别不可用");
      return;
    } catch (fallbackError) {
      control.enabled = false;
      control.starting = false;
      control.mode = "";
      if (els.gazePanel) els.gazePanel.hidden = false;
      if (els.gazeGuide) els.gazeGuide.hidden = true;
      const message = fallbackError?.message || error?.message || "眼神翻词开启失败";
      setGazeStatus(`开启失败：${message}`, "warn");
      showToast(`眼神翻词开启失败：${message}`);
    }
  }
  updateGazeButton();
}

function undoLastReview() {
  if (!state.reviewUndo) {
    showToast("没有可撤回的上一步");
    return;
  }
  if (!guardEditable()) {
    return;
  }
  const snapshot = state.reviewUndo;
  const index = state.words.findIndex((item) => item.id === snapshot.wordId);
  if (index < 0) {
    state.reviewUndo = null;
    showToast("上一个词已经不存在，不能撤回");
    renderActiveCard();
    return;
  }

  // B173：撤回必须先撤销 B171 的运行时冷却。否则虽然词条进度恢复了，
  // getQueue() 仍会把它当成“2/8分钟冷却中”过滤掉，造成点撤回却马上跳走。
  const cooldownKey = snapshot.cooldownKey || `${snapshot.practiceMode || state.practiceMode}:${snapshot.wordId}`;
  if (state.reviewCooldowns) {
    if (snapshot.cooldownBefore) state.reviewCooldowns[cooldownKey] = snapshot.cooldownBefore;
    else delete state.reviewCooldowns[cooldownKey];
  }

  state.words[index] = normalizeWord(snapshot.word);
  state.practiceMode = PROGRESS_MODES.includes(snapshot.practiceMode) ? snapshot.practiceMode : state.practiceMode;
  state.mode = ["due", "new", "all", "weak"].includes(snapshot.mode) ? snapshot.mode : state.mode;
  state.activeGroup = snapshot.activeGroup || state.activeGroup;

  // 同步恢复本次评分前的会话/统计内存，避免“词撤回了，但冲刺/快速练仍多算一次”。
  if (snapshot.quickSessionSnapshot) state.quickSession = cloneUndoValue(snapshot.quickSessionSnapshot);
  if (snapshot.sprintSnapshot) state.sprint = cloneUndoValue(snapshot.sprintSnapshot);

  const date = snapshot.sideEffectDate || todayKey();
  if (dailyCompletedStore?.days) {
    if (snapshot.dailyCompletedDayBefore === undefined) delete dailyCompletedStore.days[date];
    else dailyCompletedStore.days[date] = cloneUndoValue(snapshot.dailyCompletedDayBefore);
  }
  if (checkInStore?.days) {
    if (snapshot.checkInDayBefore === undefined) delete checkInStore.days[date];
    else checkInStore.days[date] = cloneUndoValue(snapshot.checkInDayBefore);
  }
  if (reviewActionStore?.days) {
    if (snapshot.reviewActionDayBefore === undefined) delete reviewActionStore.days[date];
    else reviewActionStore.days[date] = cloneUndoValue(snapshot.reviewActionDayBefore);
  }
  if (memoryLabStore?.metrics) {
    if (snapshot.memoryMetricExisted) memoryLabStore.metrics[snapshot.wordId] = cloneUndoValue(snapshot.memoryMetricBefore);
    else delete memoryLabStore.metrics[snapshot.wordId];
  }
  if (snapshot.memoryFlowBefore !== undefined) memoryLabStore.flow = cloneUndoValue(snapshot.memoryFlowBefore);

  setActiveId(snapshot.wordId);
  state.answerVisible = true;
  resetTypingState();
  state.lastAutoSpokenId = null;
  state.reviewUndo = null;

  // 把撤回后的状态立即写回，避免之前评分安排的延迟存储随后把旧状态再写回来。
  if (deferredLearningStoreTimer) window.clearTimeout(deferredLearningStoreTimer);
  deferredLearningStoreTimer = null;
  deferredLearningStoreDirty = { checkIn: false, reviewActions: false, memoryLab: false };
  saveDailyCompletedStore();
  saveCheckInStore();
  saveReviewActionStore();
  saveMemoryLabStore();
  saveWords();
  render();
  showToast("已撤回上一条，已恢复原进度并回到该词");
}

function quickSessionQuestionMode(session = state.quickSession) {
  const modes = Array.isArray(session?.questionModes) ? session.questionModes.filter((mode) => ["recall", "choice"].includes(mode)) : [];
  return modes.length ? modes[Math.max(0, Number(session.completed) || 0) % modes.length] : "choice";
}

function quickSessionSnapshot() {
  const session = state.quickSession || {};
  return {
    active: Boolean(session.active),
    ending: Boolean(session.ending),
    id: session.id || "",
    type: session.type || "",
    label: session.label || "",
    remaining: Array.isArray(session.queueIds) ? session.queueIds.length : 0,
    completed: Number(session.completed) || 0,
    correct: Number(session.correct) || 0,
    wrong: Number(session.wrong) || 0,
    startedAt: session.startedAt || "",
    endsAt: session.endsAt || "",
    questionMode: quickSessionQuestionMode(session),
    results: Array.isArray(session.results) ? session.results.slice(-30) : [],
  };
}

function notifyMemoryLab() {
  try { window.WordMemoryLab?.render?.(); } catch { /* optional enhancement */ }
}

function openMobileFocusForSession() {
  if (!mobileFocusController) initializeMobileFocus();
  if (!mobileFocusController) return;
  mobileFocusController.open();
  mobileFocusController.setMode(quickSessionQuestionMode());
}

function startQuickSession(config = {}) {
  const ids = [...new Set((Array.isArray(config.ids) ? config.ids : []).map(normalizeText).filter((id) => state.words.some((word) => word.id === id)))];
  if (!ids.length) {
    showToast(config.emptyMessage || "当前没有符合条件的单词");
    return false;
  }
  if (state.quickSession.active) finishQuickSession("replaced", { immediate: true });
  const now = new Date();
  const durationSeconds = Math.max(0, Number(config.durationSeconds) || 0);
  state.quickSession = {
    active: true,
    ending: false,
    id: `quick-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: normalizeText(config.type || "rapid"),
    label: normalizeText(config.label || "快速复习"),
    queueIds: ids,
    questionModes: (Array.isArray(config.questionModes) ? config.questionModes : [config.mode || "choice"]).filter((mode) => ["recall", "choice"].includes(mode)),
    startedAt: now.toISOString(),
    endsAt: durationSeconds ? new Date(now.getTime() + durationSeconds * 1000).toISOString() : "",
    completed: 0,
    correct: 0,
    wrong: 0,
    results: [],
    streaks: {},
    original: {
      practiceMode: state.practiceMode,
      mode: state.mode,
      activeGroup: state.activeGroup,
      activeId: state.activeId,
    },
  };
  state.practiceMode = "card";
  state.mode = "all";
  setActiveId(ids[0]);
  state.answerVisible = false;
  resetTypingState();
  render();
  window.setTimeout(openMobileFocusForSession, 0);
  notifyMemoryLab();
  return true;
}

function finishQuickSession(reason = "completed", options = {}) {
  const session = state.quickSession;
  if (!session?.active && !session?.ending) return null;
  const endedAt = new Date();
  const startedMs = Date.parse(session.startedAt || "") || endedAt.getTime();
  const weakIds = [...new Set((session.results || []).filter((item) => !item.correct).map((item) => item.wordId).filter(Boolean))].slice(0, 20);
  const report = {
    id: session.id || `quick-${endedAt.getTime()}`,
    type: session.type || reason,
    label: session.label || "快速复习",
    startedAt: session.startedAt || endedAt.toISOString(),
    endedAt: endedAt.toISOString(),
    completed: Number(session.completed) || 0,
    correct: Number(session.correct) || 0,
    wrong: Number(session.wrong) || 0,
    durationSeconds: Math.max(0, Math.round((endedAt.getTime() - startedMs) / 1000)),
    weakIds,
  };
  memoryLabStore.reports = [...(memoryLabStore.reports || []), report].slice(-30);
  saveMemoryLabStore();
  const original = session.original || {};
  state.quickSession = { active: false, ending: false, id: "", type: "", label: "", queueIds: [], questionModes: [], startedAt: "", endsAt: "", completed: 0, correct: 0, wrong: 0, results: [], streaks: {}, original: null };
  state.practiceMode = PROGRESS_MODES.includes(original.practiceMode) ? original.practiceMode : "card";
  state.mode = ["due", "new", "all", "weak"].includes(original.mode) ? original.mode : "due";
  state.activeGroup = original.activeGroup || "all";
  setActiveId(original.activeId || null);
  chooseActiveWord(false);
  if (options.immediate) {
    mobileFocusController?.close?.();
    render();
  } else {
    window.setTimeout(() => {
      mobileFocusController?.close?.();
      render();
      showToast(`${report.label}结束：完成 ${report.completed} 个，错 ${report.wrong} 个`);
      notifyMemoryLab();
    }, 260);
  }
  return report;
}

function tickQuickSession() {
  const session = state.quickSession;
  if (!session?.active || session.ending || !session.endsAt) return;
  if (Date.now() >= Date.parse(session.endsAt)) {
    session.ending = true;
    finishQuickSession("timeout");
  }
}

function updateQuickSessionAfterRating(word, result) {
  const session = state.quickSession;
  if (!session?.active || session.ending || !word?.id) return;
  const index = session.queueIds.indexOf(word.id);
  if (index >= 0) session.queueIds.splice(index, 1);
  const correct = result === "remember" || result === "new";
  if (correct) session.correct += 1;
  else session.wrong += 1;
  session.results.push({ wordId: word.id, result, correct, time: new Date().toISOString() });

  if (session.type === "today-errors") {
    const streak = correct ? (Number(session.streaks[word.id]) || 0) + 1 : 0;
    session.streaks[word.id] = streak;
    if (streak < 2) {
      const gap = correct ? 5 : 3;
      session.queueIds.splice(Math.min(gap, session.queueIds.length), 0, word.id);
    } else {
      session.completed += 1;
    }
  } else {
    session.completed += 1;
  }

  if (!session.queueIds.length || (session.endsAt && Date.now() >= Date.parse(session.endsAt))) {
    session.ending = true;
    finishQuickSession(session.queueIds.length ? "timeout" : "completed");
    return;
  }
  setActiveId(session.queueIds[0]);
  window.setTimeout(() => mobileFocusController?.setMode?.(quickSessionQuestionMode()), 0);
  notifyMemoryLab();
}

function miniRecapCandidates() {
  const ids = memoryLabStore.flow.recentIds || [];
  const ranked = ids.map((id) => state.words.find((word) => word.id === id)).filter(Boolean)
    .sort((a, b) => {
      const aa = wordAbilitySummary(a);
      const bb = wordAbilitySummary(b);
      const aScore = (100 - Math.min(aa.recognition.score || 0, aa.spelling.score || 0)) + weakScore(a);
      const bScore = (100 - Math.min(bb.recognition.score || 0, bb.spelling.score || 0)) + weakScore(b);
      return bScore - aScore;
    });
  const used = new Set(memoryLabStore.flow.recentMiniRecapIds || []);
  const fresh = ranked.filter((word) => !used.has(word.id));
  return (fresh.length >= 3 ? fresh : ranked).slice(0, 3);
}

function trackMiniRecap(word, result, options = {}) {
  if (!word?.id || state.quickSession.active || !memoryLabStore.flow.autoMiniRecap) return;
  if (!["new", "remember", "fuzzy", "forgot"].includes(result)) return;
  memoryLabStore.flow.recentIds = [...(memoryLabStore.flow.recentIds || []).filter((id) => id !== word.id), word.id].slice(-10);
  memoryLabStore.flow.completedSinceRecap = (Number(memoryLabStore.flow.completedSinceRecap) || 0) + 1;
  if (memoryLabStore.flow.completedSinceRecap < 10) {
    saveMemoryLabStore({ defer: Boolean(options.deferStoreWrites) });
    return;
  }
  const words = miniRecapCandidates();
  memoryLabStore.flow.completedSinceRecap = 0;
  memoryLabStore.flow.recentMiniRecapIds = [...new Set([...(memoryLabStore.flow.recentMiniRecapIds || []), ...words.map((item) => item.id)])].slice(-30);
  saveMemoryLabStore({ defer: Boolean(options.deferStoreWrites) });
  if (words.length < 3) return;
  window.setTimeout(() => startQuickSession({
    type: "mini-recap",
    label: "每10词小复盘",
    ids: words.map((item) => item.id),
    questionModes: ["choice", "recall"],
  }), 420);
}

function todayWrongWordIds() {
  const today = todayKey();
  const wrongResults = new Set(["forgot", "fuzzy", "spell-wrong", "forms-wrong", "dictation-wrong", "choice-wrong", "pos-wrong", "noun-wrong", "verb-wrong", "family-wrong", "context-wrong"]);
  return state.words.filter((word) => {
    const records = [];
    Object.values(word.progress || {}).forEach((progress) => { if (Array.isArray(progress?.history)) records.push(...progress.history); });
    if (Array.isArray(word.history)) records.push(...word.history);
    return records.some((entry) => wrongResults.has(entry.result) && entry.time && todayKey(new Date(entry.time)) === today);
  }).sort((a, b) => weakScore(b) - weakScore(a)).map((word) => word.id);
}

// B148: approval lives only for one synchronous completion, never in a save.
const TRANSLATION_SPELLING_BUILTINS = new Map(ALL_BUILTIN_WORDS.map(word => [word.id, word]));
let translationSpellingApproval = null;
function translationSpellingInfo(word) {
  // B198：四级翻译词不再强制拼写。普通学习、选择和到期复习可以直接完成。
  return null;
}

function translationSpellingSnapshot(word) {
  return JSON.stringify([word.updatedAt, word.stage, word.nextReviewAt, word.progress]);
}

function withTranslationSpelling(word, commit, evidence = null) {
  return typeof commit === "function" ? commit() : false;
}

function consumeTranslationSpelling(word, result) {
  return true;
}

function scheduleNext(word, result, options = {}) {
  if (!consumeTranslationSpelling(word, result)) return false;
  const progress = modeProgress(word);
  const completedAt = options.completedAt || nowDate();
  let nextStep = 0;
  let delay = REVIEW_STEPS[0].ms;
  let label = REVIEW_STEPS[0].label;

  if (result === "new" || result === "remember") {
    nextStep = Math.min(progress.stage + 1, REVIEW_STEPS.length - 1);
    if (progress.stage < 0) {
      nextStep = 0;
    }
    delay = REVIEW_STEPS[nextStep].ms;
    label = REVIEW_STEPS[nextStep].label;
  }

  if (result === "fuzzy") {
    nextStep = Math.max(0, progress.stage);
    delay = 8 * 60 * 1000;
    label = "8分钟";
    word.important = true;
  }

  if (result === "forgot") {
    nextStep = -1;
    delay = 2 * 60 * 1000;
    label = "2分钟";
    word.important = true;
  }

  // B099：只有“记完/会了”推进到最终阶段才毕业。
  // “模糊”必须仍然安排 8 分钟后复习，不能因为原 stage 已在末阶段就被误判为毕业。
  const primaryLearning = ["card", "spell"].includes(state.practiceMode);
  if (primaryLearning) {
    const planned = window.WordMemoryLearningPolicy.schedule(progress, result, completedAt.getTime());
    nextStep = planned.stage;
    delay = planned.delay;
    label = planned.label;
  }
  const graduated = !primaryLearning && (result === "new" || result === "remember") && nextStep >= REVIEW_STEPS.length - 1;
  const nextDate = graduated ? null : new Date(completedAt.getTime() + delay);
  progress.stage = nextStep;
  progress.status = graduated ? "mature" : "learning";
  progress.nextReviewAt = graduated ? "" : nextDate.toISOString();
  progress.lastStudiedAt = completedAt.toISOString();
  const cooldownKey = `${state.practiceMode}:${word.id}`;
  if (progress.nextReviewAt) state.reviewCooldowns[cooldownKey] = progress.nextReviewAt;
  else delete state.reviewCooldowns[cooldownKey];
  if (graduated) label = "已毕业";
  word.updatedAt = completedAt.toISOString();
  recordModeHistory(word, {
    time: completedAt.toISOString(),
    result,
    nextReviewAt: progress.nextReviewAt,
  }, state.practiceMode, { deferStoreWrites: Boolean(options.deferStoreWrites) });
  if (state.practiceMode === "card") {
    word.status = progress.status;
    word.stage = progress.stage;
    word.nextReviewAt = progress.nextReviewAt;
    word.lastStudiedAt = progress.lastStudiedAt;
  }
  const ratingMeta = state.pendingRatingMeta && state.pendingRatingMeta.wordId === word.id ? state.pendingRatingMeta : null;
  state.pendingRatingMeta = null;
  recordRatingMetric(word, result, ratingMeta, { deferStoreWrites: Boolean(options.deferStoreWrites) });
  updateQuickSessionAfterRating(word, result);
  trackMiniRecap(word, result, { deferStoreWrites: Boolean(options.deferStoreWrites) });
  markDailyCompleted(word, completedAt);
  if (!options.silent) {
    showToast(graduated ? "已完成长期记忆：不再自动复习" : `下次：${formatDateTime(progress.nextReviewAt)}（${label}后）`);
  }
  return true;
}

function resolveMergedWord(id) {
  // An archived alias may also exist as a live card. Always grade the selected ID.
  if (!id) return undefined;
  return state.words.find(word => word.id === id)
    || state.words.find(word => word.mergedIds?.includes(id));
}

function quickSessionWords() {
  const archived = b239QueueProjection().archived;
  const resolved = state.quickSession.queueIds.map(resolveMergedWord).filter(word => word && !archived.has(word.id));
  return [...new Map(resolved.map(word => [word.id, word])).values()];
}

// Keep this small, reviewed list out of normal card rotation; the full word list is unchanged.
const optionalReviewPhrases = new Set([
  "keep one's distance from", "miss by an inch", "walk over to", "with the passage of time",
  "make one's first television appearance", "shape children's personality development",
  "during long-distance journeys", "win the heart of", "pats off",
]);
function routinePhraseKey(term) {
  const cache = routinePhraseKey.cache ||= new Map();
  if (cache.has(term)) return cache.get(term);
  const key = computeRoutinePhraseKey(term);
  if (cache.size >= 20000) cache.clear();
  cache.set(term,key);
  return key;
}

function computeRoutinePhraseKey(term) {
  const reviewed = routinePhraseKey.reviewed ||= {"have sth. in common":"reviewed-duplicate:3","have in common":"reviewed-duplicate:3","sb. be forced to do sth.":"reviewed-duplicate:5","be forced to do sth.":"reviewed-duplicate:5","keep ... alive":"reviewed-duplicate:7","keep sb. alive":"reviewed-duplicate:7","keep sb. from doing":"reviewed-duplicate:10","keep...from":"reviewed-duplicate:10","whether or not":"reviewed-duplicate:12","whether ... or not":"reviewed-duplicate:12","be willing to do":"reviewed-duplicate:14","be willing to":"reviewed-duplicate:14","put into effect":"reviewed-duplicate:17","put sth. into effect":"reviewed-duplicate:17","take sth. into account":"reviewed-duplicate:18","take into account":"reviewed-duplicate:18","take into consideration":"reviewed-duplicate:19","take sth. into consideration":"reviewed-duplicate:19","not only...but also...":"reviewed-duplicate:20","not only ... but also":"reviewed-duplicate:20","in my opinion":"reviewed-duplicate:21","in one's opinion":"reviewed-duplicate:21","in my view":"reviewed-duplicate:22","in one's view":"reviewed-duplicate:22","to my mind":"reviewed-duplicate:23","to one's mind":"reviewed-duplicate:23","from one's point of view":"reviewed-duplicate:24","from my point of view":"reviewed-duplicate:24","so...that...":"reviewed-duplicate:26","so ... that ...":"reviewed-duplicate:26","get to know":"reviewed-duplicate:30","get to know sb/sth":"reviewed-duplicate:30","give sb. advice on sth.":"reviewed-duplicate:33","give advice on sth":"reviewed-duplicate:33","have something to do with":"reviewed-duplicate:34","have to do with":"reviewed-duplicate:34","be opposed to doing":"reviewed-duplicate:35","be opposed to sth.":"reviewed-duplicate:35","devote oneself to doing":"reviewed-duplicate:36","devote oneself to":"reviewed-duplicate:36","stick to doing":"reviewed-duplicate:37","stick to":"reviewed-duplicate:37","afford to do":"reviewed-duplicate:40","afford to":"reviewed-duplicate:40","on his way home":"reviewed-duplicate:43","on one's way home":"reviewed-duplicate:43","leave sb. alone":"latest-duplicate:8","leave alone":"latest-duplicate:8","don't have to do":"latest-duplicate:10","don't have to":"latest-duplicate:10","so as to do":"latest-duplicate:12","so as to":"latest-duplicate:12","put into practice":"latest-duplicate:42","put sth. into practice":"latest-duplicate:42","raw material(s)":"latest-expanded:3","raw materials":"latest-expanded:3","side effect":"latest-expanded:4","side effects":"latest-expanded:4","be interested in (doing) sth.":"latest-expanded:11","be interested in":"latest-expanded:11","rural area(s)":"latest-expanded:12","rural areas":"latest-expanded:12","rather than":"latest-expanded:24","a rather than b":"latest-expanded:24","make mistakes":"latest-expanded:29","make a mistake":"latest-expanded:29","have difficulty (in) doing sth.":"consolidated-practice:0","have difficulty in doing sth":"consolidated-practice:0","spend time doing sth.":"latest-expanded:67","spend time (in) doing":"latest-expanded:67","help sb. do sth.":"latest-expanded:69","help sb. (to) do sth.":"latest-expanded:69","remind sb. that...":"latest-expanded:98","remind sb. that + 从句":"latest-expanded:98","a sense of responsibility":"latest-expanded:106","sense of responsibility":"latest-expanded:106","seats for a film":"latest-expanded:108","a seat for a film":"latest-expanded:108","tickets for a concert":"latest-expanded:109","tickets to a concert":"latest-expanded:109","be busy doing sth.":"latest-expanded:116","be busy (in) doing":"latest-expanded:116","increase to":"latest-expanded:126","increase to 160":"latest-expanded:126","decrease by":"latest-expanded:127","decrease by 20%":"latest-expanded:127","increase by 60%":"latest-expanded:130","increase by":"latest-expanded:130","a demand for":"latest-expanded:131","demand for":"latest-expanded:131","a reason for":"latest-expanded:132","the reason for":"latest-expanded:132","a solution to":"latest-expanded:133","the solution to":"latest-expanded:133","an approach to":"latest-expanded:134","the approach to":"latest-expanded:134","got worse":"latest-expanded:156","get worse":"latest-expanded:156","it wasn't long before...":"latest-expanded:163","it was not long before...":"latest-expanded:163","not a but b":"latest-expanded:167","not...but...":"latest-expanded:167","attitude to/towards":"latest-expanded:195","the attitude to/towards":"latest-expanded:195","traffic lights":"latest-expanded:196","traffic light":"latest-expanded:196","hardly...when...:一......就......":"latest-expanded:229","hardly...when...":"latest-expanded:229","busy schedule":"latest-expanded:235","a busy schedule":"latest-expanded:235","compared with/to":"latest-expanded:244","compared with":"latest-expanded:244","the answer to":"latest-expanded:252","an answer to":"latest-expanded:252","remind sb. of sth.":"latest-expanded:274","emind sb. of sth.":"latest-expanded:274","social skills":"latest-expanded:275","social skill":"latest-expanded:275","nuclear energy/power":"latest-expanded:276","nuclear power":"latest-expanded:276","tuition fee":"latest-expanded:277","tuition fees":"latest-expanded:277","false/wrong/incorrect":"latest-expanded:281","wrong/false/incorrect":"latest-expanded:281","greenhouse gas":"latest-expanded:290","greenhouse gases":"latest-expanded:290","add ... to ...":"latest-expanded:291","add a to b":"latest-expanded:291","as is known to all":"latest-expanded:296","as is known to us all":"latest-expanded:296","may / might have done":"latest-expanded:299","might have done":"latest-expanded:299","concentrate on doing sth.":"latest-final:0","concentrate on (doing) sth.":"latest-final:0","be afraid of doing sth.":"latest-final:2","be afraid of (doing) sth.":"latest-final:2","the importance of":"latest-final:3","the importance of:......的重要性":"latest-final:3","buy sth. for+金额":"latest-final:5","buy sth. for + 金额":"latest-final:5","sell sth. for+金额":"latest-final:6","sell sth. for + 金额":"latest-final:6","pay+金额+for sth.":"latest-final:7","pay + 金额 + for sth.":"latest-final:7","search for":"latest-final:9","search for + 人或物":"latest-final:9","arrive in + 较大地点":"latest-final:11","arrive in":"latest-final:11","according to":"latest-final:13","according to:根据":"latest-final:13","arrive at":"latest-final:14","arrive at + 较小地点":"latest-final:14","besides + 名词":"latest-final:17","besides":"latest-final:17","tell sb about sth":"latest-final:21","ell sb. about sth.":"latest-final:21","round the corner":"latest-final:22","around the corner":"latest-final:22","a connection between a and b":"latest-final:23","connection between a and b":"latest-final:23","transfer":"latest-final:34","transfers":"latest-final:34","outlooks":"latest-final:40","outlook":"latest-final:40","in the charge of":"latest-final:46","be in the charge of":"latest-final:46","in contrast with/to":"latest-final:48","in contrast with":"latest-final:48","get on well with":"latest-final:50","get on (well) with sb.":"latest-final:50","may/might as well do sth.":"latest-final:52","might as well do sth.":"latest-final:52","be nothing to do with":"latest-final:53","have nothing to do with":"latest-final:53","increase in":"latest-final:57","an increase in":"latest-final:57","be surprised at/by":"latest-final:58","be surprised at":"latest-final:58","different from":"latest-final:75","be different from":"latest-final:75","as well as":"latest-final:85","a as well as b":"latest-final:85","allow sb./sth. to do sth.":"latest-final:91","allow sb. to do sth.":"latest-final:91","make progress":"latest-final:94","make progress in":"latest-final:94","in charge of":"latest-final:112","be in charge of":"latest-final:112","be in the wrong":"latest-final:113","in the wrong":"latest-final:113","do something about it":"latest-final:114","do something about":"latest-final:114","be patient with him":"latest-final:120","be patient with":"latest-final:120","offer sb sth =offer sth to sb":"latest-final:121","offer sth. to sb.":"latest-final:121","supply sb with sth= supply sth to sb":"latest-final:123","supply sb. with sth.":"latest-final:123","opposite to":"latest-final:129","be opposite to":"latest-final:129","in addition to":"latest-final:146","a in addition to b":"latest-final:146","the same...as...":"latest-final:153","be the same as":"latest-final:153","fill out the form":"latest-final:177","fill in/out the form":"latest-final:177","an introduction to":"latest-final:178","the introduction to":"latest-final:178","make up one's mind":"latest-final:183","make up one's mind to do":"latest-final:183","be in trouble":"latest-final:184","in trouble":"latest-final:184","set limits on":"latest-final:191","set limits":"latest-final:191","take responsibility for =be responsible for":"latest-final:196","take responsibility for":"latest-final:196","reflect on/upon":"latest-combination:3","reflect on":"latest-combination:3","rely on/upon (doing) sth.":"latest-combination:4","rely on":"latest-combination:4","depend on/upon (doing) sth.":"latest-combination:5","depend on":"latest-combination:5","be dependent on/upon (doing) sth.":"latest-combination:6","be dependent on":"latest-combination:6","protect sb. from/against sth.":"latest-combination:10","protect sb. from":"latest-combination:10","as if / as though":"latest-combination:22","as if":"latest-combination:22","as though":"latest-combination:22","recognize / recognise":"latest-combination:36","recognize":"latest-combination:36","licence = license":"latest-combination:39","licence":"latest-combination:39","for example/instance":"consolidated-practice:2","for example":"consolidated-practice:2","manual work/labor":"latest-combination:42","manual work":"latest-combination:42","have trouble/difficulty/problem doing sth.":"consolidated-practice:0","difficulty":"consolidated-practice:0","make a mistake / make mistakes":"latest-expanded:29","have dinner/supper":"latest-combination:77","have dinner":"latest-combination:77","with the help of sb. = with one's help":"latest-combination:82","with one's help":"latest-combination:82","by plane/airplane/air":"latest-combination:86","by plane":"latest-combination:86","have difficulty/trouble (in) doing sth.":"consolidated-practice:0","have trouble (in) doing sth.":"consolidated-practice:0","have problems (in) doing":"consolidated-practice:0","have difficulty/problem/trouble (in) doing sth.":"consolidated-practice:0","have difficulty / trouble / problems (in) doing sth.":"consolidated-practice:0","join in":"consolidated-practice:1","take part in":"consolidated-practice:1","participate in":"consolidated-practice:1","take part in=join in=participate in + 活动、比赛":"consolidated-practice:1","take part in / join in / participate in":"consolidated-practice:1","for instance":"consolidated-practice:2","for example / for instance":"consolidated-practice:2","come to a conclusion":"consolidated-practice:3","draw a conclusion":"consolidated-practice:3","come to / draw a conclusion":"consolidated-practice:3"};
  const spelling = String(term || "").normalize("NFKC").toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, " ").trim();
  if (Object.hasOwn(reviewed, spelling)) return reviewed[spelling];
  const key = builtinDedupeTermKey(term).replace(/\s*[.…]+$/g, "").trim().replace(/\s+/g, " ");
  if (/^keep (?:one's|your|his|her|their|our) distance from$/.test(key)) return "keep one's distance from";
  if (/^in order to(?: do(?: sth)?)?$/.test(key)) return "in order to";
  if (/^at the sight of(?: sth)?$/.test(key)) return "at the sight of";
  if (/^be equipped with(?: sth)?$/.test(key)) return "be equipped with";
  if (/^save (?:one's|someone's|somebody's|sb's) life$/.test(key)) return "save one's life";
  return key;
}

function uniqueCardPrompts(words, skipOptional = false) {
  if (state.practiceMode !== "card") return words;
  const seen = new Set();
  return words.filter(word => {
    if (/^dictation-(?:[1-4]|15)-/.test(word.id)) return true;
    const key = routinePhraseKey(word.term) || word.id;
    if ((skipOptional && optionalReviewPhrases.has(key)) || seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function getQueue() {
  if (state.quickSession.active) return uniqueCardPrompts(quickSessionWords());
  // Pick the same representative as the dashboard before filtering by due date.
  // Otherwise rating the first variant immediately exposes its duplicate.
  const pool = state.practiceMode === "card" ? visibleStudyVocabulary(state.words) : state.words;
  const scopedWords = practiceEligibleWords(pool.filter(wordMatchesActiveGroup)).filter((word) => !isRecentReviewCooldown(word));
  if (state.sprint.active) {
    return uniqueCardPrompts(sprintQueue(scopedWords), true);
  }
  const sorted = getOrderedStudyWords(scopedWords);

  if (state.mode === "new") {
    return uniqueCardPrompts(sorted.filter((word) => statusOf(word) === "new"), true);
  }
  if (state.mode === "all") {
    // 手动抽查是一次性浏览：本轮已经评分过的词不再塞回当前队列。
    // 这避免“明明记过又立刻出现”，同时不改变它原本的艾宾浩斯到期记录。
    const inspected = new Set(ensurePracticeSession().inspectedIds || []);
    const seenTerms = new Set(state.words.filter(word => inspected.has(word.id) || word.mergedIds?.some(id => inspected.has(id)))
      .filter(word => !/^dictation-(?:[1-4]|15)-/.test(word.id)).map(word => routinePhraseKey(word.term)));
    return uniqueCardPrompts(sorted.filter(word => !inspected.has(word.id) && !word.mergedIds?.some(id => inspected.has(id))
      && (state.practiceMode !== "card" || /^dictation-(?:[1-4]|15)-/.test(word.id) || !seenTerms.has(routinePhraseKey(word.term)))));
  }
  if (state.mode === "weak") {
    return uniqueCardPrompts(sorted.filter(isWeakWord).sort((a, b) => weakScore(b) - weakScore(a)));
  }
  return uniqueCardPrompts(sorted.filter((word) => isDue(word)), true);
}

function markManualInspection(word) {
  if (!word || state.mode !== "all" || state.sprint.active || state.quickSession.active) return;
  const session = ensurePracticeSession();
  const ids = Array.isArray(session.inspectedIds) ? session.inspectedIds : [];
  if (!ids.includes(word.id)) session.inspectedIds = [...ids, word.id];
}

function sprintQueue(words = state.words.filter(wordMatchesActiveGroup)) {
  const rank = (word) => {
    if (isDue(word)) {
      return 0;
    }
    if (word.important) {
      return 1;
    }
    if (statusOf(word) === "new") {
      return 2;
    }
    return 3;
  };
  return [...words].sort((a, b) => {
    const rankDiff = rank(a) - rank(b);
    if (rankDiff) {
      return rankDiff;
    }
    const aTime = activeModeProgress(a).nextReviewAt || "9999-12-31";
    const bTime = activeModeProgress(b).nextReviewAt || "9999-12-31";
    return aTime.localeCompare(bTime) || a.term.localeCompare(b.term, "en", { sensitivity: "base" });
  });
}

function withCardPracticeMode(callback) {
  const previousMode = state.practiceMode;
  state.practiceMode = "card";
  ensurePracticeSession("card");
  try {
    return callback();
  } finally {
    state.practiceMode = previousMode;
  }
}

const FOCUS_CYCLE_STORE_KEY = "wordPhrases220B225FocusCycleV2";
const FOCUS_CYCLE_DAYS = 30;
const FOCUS_GROUP_SIZE = 10;
let focusCycleStore = null;
let focusVocabularyKind = localStorage.getItem("wordPhrases220B225FocusKind") === "word" ? "word" : "phrase";
// 专注模式内部有两条入口：今日固定词组，和同一 progress.card 的艾宾浩斯到期复习。
// 只切换展示队列，不创建第二份学习存档。
let mobileFocusSessionKind = "daily";

function focusCycleWords() {
  // 严格使用原词库顺序：一轮从第一个词开始，不按薄弱度或随机顺序打乱。
  return state.words.filter((word) => word && normalizeText(word.id) && normalizeText(word.term) && (isPhraseWord(word) ? "phrase" : "word") === focusVocabularyKind);
}

function focusCycleSignature(words = focusCycleWords()) {
  return `${words.length}|${words[0]?.id || ""}|${words.at(-1)?.id || ""}`;
}

// Accept an older vocabulary only when its signature matches a strict prefix.
function focusStoreMatchesPrefix(store, words) {
  if (!store || typeof store.signature !== "string") return false;
  const [rawCount, first, last] = store.signature.split("|");
  const count = Number(rawCount);
  if (!Number.isInteger(count) || count < 1 || count > words.length) return false;
  if (String(words[0]?.id) !== first || String(words[count - 1]?.id) !== last) return false;
  const valid = new Set(words.slice(0, count).map(word => String(word.id)));
  if (Object.keys(store.reviewProgress || {}).some(id => !valid.has(id))) return false;
  return Object.values(store.daily || {}).every(plan => Array.isArray(plan.ids) && plan.ids.every(id => valid.has(String(id))));
}

const focusTracks = new Map();
let focusWriteChain = Promise.resolve();

function readLegacyFocusTrack(kind) {
  try {
    const track = JSON.parse(localStorage.getItem(FOCUS_CYCLE_STORE_KEY + ":" + kind) || "null");
    return track && typeof track === "object" && !Array.isArray(track) ? track : {};
  } catch { return {}; }
}

async function hydrateFocusTracks() {
  await Promise.all(["word", "phrase"].map(async (kind) => {
    const local = readLegacyFocusTrack(kind);
    const record = await readMobileDatabaseRecord(FOCUS_CYCLE_STORE_KEY + ":" + kind).catch(() => null);
    const track = record?.track;
    focusTracks.set(kind, track && typeof track === "object" && !Array.isArray(track)
      && (Number(track.savedAt) || 0) >= (Number(local.savedAt) || 0) ? track : local);
  }));
  focusCycleStore = null;
}

function persistFocusTrack(kind, track) {
  const key = FOCUS_CYCLE_STORE_KEY + ":" + kind;
  const snapshot = JSON.parse(JSON.stringify(track));
  snapshot.savedAt = Date.now();
  let localSaved = false;
  try {
    localStorage.setItem(key, JSON.stringify(snapshot));
    localSaved = true;
  } catch { /* IndexedDB can still save when localStorage is full. */ }
  focusTracks.set(kind, track);
  focusWriteChain = focusWriteChain.then(async () => {
    try {
      const db = await openMobileDatabase();
      await new Promise((resolve, reject) => {
        const txn = db.transaction(MOBILE_DB_STORE, "readwrite");
        txn.objectStore(MOBILE_DB_STORE).put({ key, track: snapshot });
        txn.oncomplete = resolve;
        txn.onabort = txn.onerror = () => reject(txn.error || new Error("Focus save failed"));
      });
      return true;
    } catch (error) {
      if (localSaved) return true;
      console.warn("Focus save failed", error);
      showToast("专注存档保存失败，请立即导出存档。");
      return false;
    }
  });
  return focusWriteChain;
}

function loadFocusCycleStore() {
  if (focusCycleStore) return focusCycleStore;
  focusCycleStore = focusTracks.get(focusVocabularyKind) || readLegacyFocusTrack(focusVocabularyKind);
  let migrated = false;
  for (const progress of Object.values(focusCycleStore.reviewProgress || {})) {
    if (progress?.status !== "chopped") continue;
    progress.status = "learning";
    progress.stage = Math.max(0, Number(progress.stage) || 0);
    progress.nextReviewAt = nowDate().toISOString();
    progress.history = Array.isArray(progress.history) ? progress.history : [];
    progress.history.push({time: progress.nextReviewAt, result: "chop-feature-removed", mode: "focus"});
    delete progress.choppedAt;
    migrated = true;
  }
  if (migrated) persistFocusTrack(focusVocabularyKind, focusCycleStore);
  return focusCycleStore;
}

function saveFocusCycleStore() {
  const saved = persistFocusTrack(focusVocabularyKind, focusCycleStore || {});
  if (typeof els !== "undefined" && els.groupProgress) renderGroupProgress();
  return saved;
}

function focusProgressFor(id, create = false) {
  const store = loadFocusCycleStore();
  store.reviewProgress = store.reviewProgress && typeof store.reviewProgress === "object" ? store.reviewProgress : {};
  const key = String(id || "");
  if (!key) return null;
  if (!store.reviewProgress[key] && create) {
    store.reviewProgress[key] = { stage: -1, status: "new", nextReviewAt: "", lastStudiedAt: "", history: [] };
  }
  return store.reviewProgress[key] || null;
}

function isFocusDue(id, date = nowDate()) {
  const progress = focusProgressFor(id);
  if (!progress || progress.status === "chopped" || Number(progress.stage) >= REVIEW_STEPS.length - 1) return false;
  return Boolean(progress.nextReviewAt && new Date(progress.nextReviewAt) <= date);
}

function focusTrackSnapshot(kind) {
  if (kind === focusVocabularyKind) return loadFocusCycleStore();
  try {
    const track = focusTracks.get(kind) || readLegacyFocusTrack(kind);
    let changed = false;
    for (const progress of Object.values(track.reviewProgress || {})) {
      if (progress?.status !== "chopped") continue;
      progress.status = "learning"; progress.stage = Math.max(0, Number(progress.stage) || 0);
      progress.nextReviewAt = nowDate().toISOString();
      progress.history = Array.isArray(progress.history) ? progress.history : [];
      progress.history.push({time: progress.nextReviewAt, result: "chop-feature-removed", mode: "focus"});
      delete progress.choppedAt; changed = true;
    }
    if (changed) persistFocusTrack(kind, track);
    return track;
  } catch { return {}; }
}

function setFocusVocabularyKind(kind) {
  const picked = kind === "phrase" ? "phrase" : "word";
  if (picked !== focusVocabularyKind) {
    saveFocusCycleStore();
    focusVocabularyKind = picked;
    try { localStorage.setItem("wordPhrases220B225FocusKind", picked); } catch { /* Tracks still save independently. */ }
    focusCycleStore = null;
    mobileFocusSessionKind = "daily";
    toggleMobileFocusHistory(false);
    toggleFocusChopped(false);
    focusDayPlan();
    renderMobileFocusTools();
    mobileFocusController?.restart?.();
  }
  document.querySelectorAll("[data-focus-vocab-select]").forEach((select) => { select.value = picked; });
  renderGroupProgress();
}

function focusArchivePayload() {
  const plan = focusDayPlan();
  tickStudyTime(true);
  saveFocusCycleStore();
  return {
    app: "专注模式独立存档", version: 2, exportedAt: new Date().toISOString(),
    vocabularyKind: focusVocabularyKind,
    studyTime: normalizeStudyTime(state.studyTime),
    tracks: JSON.parse(JSON.stringify({word: focusTrackSnapshot("word"), phrase: focusTrackSnapshot("phrase")})),
    focusCycleStore: JSON.parse(JSON.stringify(loadFocusCycleStore())),
    currentDate: todayKey(), currentGroup: Number(plan.group) || 0,
    completedGroups: plan.completedGroups || {}
  };
}

function exportFocusArchive() {
  const payload = focusArchivePayload();
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `专注模式存档-${todayKey()}-第${(Number(payload.currentGroup) || 0) + 1}组.json`;
  link.click();
  URL.revokeObjectURL(url);
  showToast(`专注存档已导出：当前第 ${(Number(payload.currentGroup) || 0) + 1} 组`);
}

async function importFocusArchive(event) {
  const file = event.target.files?.[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    const tracks = parsed?.tracks || { [focusVocabularyKind]: parsed?.focusCycleStore };
    if (parsed?.app !== "专注模式独立存档" || !tracks || typeof tracks !== "object") throw new Error("Invalid focus archive");
    let imported = 0;
    const staged = [];
    for (const kind of ["word", "phrase"]) {
      const incoming = tracks[kind];
      if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) continue;
      if (!incoming.signature && !Object.keys(incoming).length) continue;
      const words = state.words.filter((word) => (isPhraseWord(word) ? "phrase" : "word") === kind);
      if (incoming.signature !== focusCycleSignature(words) && !focusStoreMatchesPrefix(incoming, words)) throw new Error("Vocabulary mismatch");
      incoming.signature = focusCycleSignature(words);
      const validIds = new Set(words.map(word => String(word.id)));
      for (const plan of Object.values(incoming.daily || {})) {
        if (!Array.isArray(plan.ids) || plan.ids.some(id => !validIds.has(String(id)))) throw new Error("Invalid vocabulary ids");
      }
      const current = focusTrackSnapshot(kind);
      const a = Number(current.daily?.[todayKey()]?.group) || 0;
      const b = Number(incoming.daily?.[todayKey()]?.group) || 0;
      if (a > b) continue;
      staged.push([kind, incoming]);
    }
    if (!staged.length) { showToast("当前进度已更新，或存档中没有可恢复的记录。"); return; }
    if (!confirm("导入会恢复所选存档中的专注记录。请先导出当前存档作备份，是否继续？")) return;
    for (const [kind, incoming] of staged) {
      if (!await persistFocusTrack(kind, incoming)) throw new Error("Focus archive save failed");
      imported += 1;
    }
    if (parsed.studyTime) restoreStudyTimeFromArchive(parsed);
    focusCycleStore = null;
    if (["word", "phrase"].includes(parsed.vocabularyKind)) focusVocabularyKind = parsed.vocabularyKind;
    try { localStorage.setItem("wordPhrases220B225FocusKind", focusVocabularyKind); } catch { /* Tracks are already saved. */ }
    setFocusVocabularyKind(focusVocabularyKind);
    renderMobileFocusHistory(); renderMobileFocusTools(); mobileFocusController?.restart?.();
    showToast("已恢复 " + imported + " 个分区的专注存档。");
  } catch (error) {
    console.error("Focus archive import failed", error);
    showToast("导入失败：请使用这份词库导出的专注存档，词条或文件格式不匹配。");
  } finally { event.target.value = ""; }
}

function focusDayPlan() {
  const words = focusCycleWords();
  const ids = words.map((word) => String(word.id));
  const signature = focusCycleSignature(words), today = todayKey();
  const store = loadFocusCycleStore();
  if (store.signature !== signature && focusStoreMatchesPrefix(store, words)) {
    store.signature = signature;
    saveFocusCycleStore();
  }
  const startedMs = Date.parse(store.startedAt || "") || 0;
  let elapsed = startedMs ? Math.max(0, Math.floor((new Date(`${today}T12:00:00`).getTime() - startedMs) / 86400000)) : 0;
  const hasTodayPlan = Boolean(store.daily && store.daily[today] && Array.isArray(store.daily[today].ids));
  if (store.signature !== signature || !store.startedAt || elapsed >= FOCUS_CYCLE_DAYS || (Number(store.cursor || 0) >= ids.length && !hasTodayPlan)) {
    focusCycleStore = { ...store, version: 2, signature, startedAt: `${today}T00:00:00`, cursor: 0, daily: {} };
    elapsed = 0;
  }
  const active = loadFocusCycleStore();
  active.daily = active.daily && typeof active.daily === "object" ? active.daily : {};
  if (!active.daily[today]) {
    const day = Math.min(FOCUS_CYCLE_DAYS, Math.max(1, elapsed + 1));
    const left = Math.max(0, ids.length - Number(active.cursor || 0));
    const quota = Math.ceil(left / Math.max(1, FOCUS_CYCLE_DAYS + 1 - day));
    active.daily[today] = { ids: ids.slice(Number(active.cursor || 0), Number(active.cursor || 0) + quota), group: 0, quota };
    active.cursor = Number(active.cursor || 0) + quota;
    saveFocusCycleStore();
  }
  const plan = active.daily[today];
  // B204：旧版只保存了“已到第几组”。把当前组之前的完整十词组补成可回看的专注记录。
  plan.completedGroups = plan.completedGroups && typeof plan.completedGroups === "object" ? plan.completedGroups : {};
  const completedBefore = Math.max(0, Number(plan.group) || 0);
  let migrated = false;
  for (let group = 0; group < completedBefore; group += 1) {
    if (plan.completedGroups[group]) continue;
    const groupIds = plan.ids.slice(group * FOCUS_GROUP_SIZE, (group + 1) * FOCUS_GROUP_SIZE);
    if (!groupIds.length) continue;
    plan.completedGroups[group] = { ids: groupIds.map(String), completedAt: `${today}T00:00:00` };
    migrated = true;
  }
  if (migrated) saveFocusCycleStore();
  // 新版本只在第二关答题后产生专注复习记录；看完一组不冒充完成测试。
  return plan;
}

function migrateLegacyFocusProgress(plan) {
  if (!plan || plan.focusProgressMigrated || state.quickSession.active) return;
  const completedIds = Object.values(plan.completedGroups || {})
    .flatMap((record) => Array.isArray(record?.ids) ? record.ids : []);
  if (!completedIds.length) return;
  const learnedAt = nowDate();
  const nextReviewAt = new Date(learnedAt.getTime() + REVIEW_STEPS[0].ms).toISOString();
  let changed = 0;
  completedIds.forEach((id) => {
    const word = state.words.find((item) => String(item.id) === String(id));
    if (!word) return;
    const progress = focusProgressFor(id, true);
    if (Number(progress.stage) >= 0 || progress.nextReviewAt || progress.status === "mature" || progress.status === "chopped") return;
    progress.stage = 0;
    progress.status = "learning";
    progress.nextReviewAt = nextReviewAt;
    progress.lastStudiedAt = learnedAt.toISOString();
    progress.history = Array.isArray(progress.history) ? progress.history : [];
    const entry = { time: learnedAt.toISOString(), result: "focus-first-pass", nextReviewAt, mode: "focus" };
    progress.history.push(entry);
    changed += 1;
  });
  plan.focusProgressMigrated = true;
  saveFocusCycleStore();
  if (changed) renderMobileFocusTools();
}

function mobileFocusQueue() {
  if (state.quickSession.active) return quickSessionWords();
  if (mobileFocusSessionKind === "due") return mobileFocusDueQueue();
  const plan = focusDayPlan();
  if (plan.finished) return [];
  const group = Math.max(0, Number(plan.group) || 0);
  const ids = plan.ids.slice(group * FOCUS_GROUP_SIZE, (group + 1) * FOCUS_GROUP_SIZE);
  return ids.map((id) => state.words.find((word) => String(word.id) === String(id)))
    .filter((word) => word && !b239QueueProjection().archived.has(word.id) && focusProgressFor(word.id)?.status !== "chopped");
}

function mobileFocusDueQueue() {
  return focusCycleWords()
    .filter((word) => !b239QueueProjection().archived.has(word.id) && isFocusDue(word.id, nowDate()))
    .sort((a, b) => String(focusProgressFor(a.id)?.nextReviewAt || "").localeCompare(String(focusProgressFor(b.id)?.nextReviewAt || "")))
    .slice(0, FOCUS_GROUP_SIZE);
}

function mobileFocusDueCount() {
  return focusCycleWords().filter((word) => !b239QueueProjection().archived.has(word.id) && isFocusDue(word.id, nowDate())).length;
}

function renderMobileFocusTools() {
  const due = mobileFocusDueCount();
  if (els.mobileFocusDueInsideCount) els.mobileFocusDueInsideCount.textContent = String(due);
  if (els.mobileFocusTodayInsideButton) els.mobileFocusTodayInsideButton.classList.toggle("is-active", mobileFocusSessionKind === "daily");
  if (els.mobileFocusDueInsideButton) {
    els.mobileFocusDueInsideButton.classList.toggle("is-active", mobileFocusSessionKind === "due");
    els.mobileFocusDueInsideButton.disabled = due === 0 && mobileFocusSessionKind !== "due";
  }
}

function switchMobileFocusSession(kind = "daily") {
  const next = kind === "due" ? "due" : "daily";
  if (next === "due" && mobileFocusDueCount() === 0) {
    showToast("现在没有到期词；到时间后会在这里显示，不会混进今日新词组。");
    return;
  }
  mobileFocusSessionKind = next;
  toggleMobileFocusHistory(false);
  renderMobileFocusTools();
  mobileFocusController?.restart?.();
  if (next === "due") showToast("已进入专注模式的艾宾浩斯复习：每组最多 10 词。");
}

function mobileFocusNextGroup() {
  if (state.quickSession.active) return false;
  if (mobileFocusSessionKind === "due") {
    if (mobileFocusDueCount() > 0) return true;
    showToast("这批到期词已完成；下一次到期会继续出现在专注模式里。");
    mobileFocusSessionKind = "daily";
    renderMobileFocusTools();
    return false;
  }
  const plan = focusDayPlan();
  const next = (Number(plan.group) || 0) + 1;
  if (next * FOCUS_GROUP_SIZE >= plan.ids.length) {
    plan.finished = true; saveFocusCycleStore();
    showToast("今天固定的首轮任务已经完成；到期词会按艾宾浩斯安排复习。");
    return false;
  }
  plan.group = next; saveFocusCycleStore(); return true;
}

function markMobileFocusGroupComplete(ids = []) {
  if (state.quickSession.active || mobileFocusSessionKind === "due" || !ids.length) return;
  const plan = focusDayPlan();
  const group = Math.max(0, Number(plan.group) || 0);
  plan.completedGroups = plan.completedGroups && typeof plan.completedGroups === "object" ? plan.completedGroups : {};
  if (!plan.completedGroups[group]) {
    plan.completedGroups[group] = { ids: ids.map(String), completedAt: new Date().toISOString() };
    saveFocusCycleStore();
  }
}

function focusHistoryEntries() {
  const daily = loadFocusCycleStore().daily;
  if (!daily || typeof daily !== "object") return [];
  return Object.entries(daily)
    .flatMap(([date, plan]) => Object.entries(plan?.completedGroups || {}).map(([group, record]) => ({ date, group: Number(group) + 1, ...record })))
    .sort((a, b) => String(b.completedAt || b.date).localeCompare(String(a.completedAt || a.date)));
}

function renderMobileFocusHistory() {
  if (!els.mobileFocusHistoryList) return;
  const entries = focusHistoryEntries();
  if (!entries.length) {
    els.mobileFocusHistoryList.innerHTML = '<div class="mobile-focus-history-empty">还没有完整看完的十词组。完成第一组后会自动保存在这里。</div>';
    return;
  }
  const byDate = new Map();
  entries.forEach((entry) => {
    if (!byDate.has(entry.date)) byDate.set(entry.date, []);
    byDate.get(entry.date).push(entry);
  });
  els.mobileFocusHistoryList.innerHTML = [...byDate.entries()].map(([date, groups]) => `<section class="mobile-focus-history-date"><header><strong>${escapeHTML(date)}</strong><span>${groups.length} 组 · ${groups.reduce((sum, item) => sum + (item.ids || []).length, 0)} 词</span></header><div class="mobile-focus-history-date-groups">${groups.map((entry) => {
    const words = (entry.ids || []).map((id) => state.words.find((word) => String(word.id) === String(id))).filter(Boolean);
    return `<article class="mobile-focus-history-group"><header><strong>第 ${entry.group} 组</strong><span>${words.length} 词 · 已完整看完</span></header><div>${words.map((word) => `<p><b>${escapeHTML(word.term)}</b><em>${escapeHTML(word.meaning || "未填中文")}</em></p>`).join("")}</div></article>`;
  }).join("")}</div></section>`).join("");
}

function toggleMobileFocusHistory(show) {
  if (!els.mobileFocusHistory) return;
  const visible = typeof show === "boolean" ? show : els.mobileFocusHistory.hidden;
  if (visible) {
    if (els.mobileFocusChopped) els.mobileFocusChopped.hidden = true;
    renderMobileFocusHistory();
  }
  els.mobileFocusHistory.hidden = !visible;
}

function toggleFocusChopped() {} // B214: removed entry; retained for old internal close calls.

function skipFocusDueWord(id) {
  const progress = focusProgressFor(id);
  if (!progress || progress.status === "chopped") return;
  progress.nextReviewAt = new Date(nowDate().getTime() + 10 * 60 * 1000).toISOString();
  progress.history = Array.isArray(progress.history) ? progress.history : [];
  progress.history.push({ time: nowDate().toISOString(), result: "skipped-spelling", nextReviewAt: progress.nextReviewAt, mode: "focus" });
  saveFocusCycleStore();
  renderMobileFocusTools();
}

function mobileFocusGroupStatus() {
  if (state.quickSession.active) return `${state.quickSession.label || "专项练习"} · 本轮独立练习`;
  if (mobileFocusSessionKind === "due") {
    const due = mobileFocusDueCount();
    return `艾宾浩斯到期复习 · 本组 ${Math.min(FOCUS_GROUP_SIZE, due)} 词 · 剩余 ${due} 词`;
  }
  const plan = focusDayPlan();
  const totalGroups = Math.max(1, Math.ceil(plan.ids.length / FOCUS_GROUP_SIZE));
  const current = Math.min(totalGroups, (Number(plan.group) || 0) + 1);
  return `${focusVocabularyKind === "phrase" ? "短语" : "单词"} · 今日固定 ${plan.ids.length} 条 · ${plan.finished ? "今日已完成" : `第 ${current}/${totalGroups} 组 · 本组最多 10 条`}`;
}

function mobileFocusView(word) {
  return {
    term: word.term,
    phonetic: extractWordPhonetic(word),
    answer: word.meaning || "未填中文",
    // 专注首轮只保留词库原始释义；不再塞入自动生成的语块、搭配或短语提示。
    example: "",
  };
}

function mobileFocusChoiceHash(seed = "") {
  let hash = 2166136261;
  for (const char of String(seed)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function mobileFocusChoiceOptions(word, direction = "enToZh") {
  const reverse = direction === "zhToEn";
  const correct = normalizeText(reverse ? word?.term : (word?.meaning || "未填中文")) || (reverse ? "unknown word" : "未填中文");
  const correctKey = correct.toLowerCase();
  const phraseLike = /\s/.test(normalizeText(word?.term));
  const targetPos = primaryTargetPos(word);
  const targetStem = wordFamilyStem(word);
  const targetGroups = new Set(wordGroupNames(word));
  const confusion = memoryLabStore.metrics[word?.id]?.confusedWith || {};
  const candidates = [];
  const seen = new Set([correctKey]);

  const collect = (items) => {
    items.forEach((item) => {
      if (!item || item.id === word.id) return;
      const meaning = normalizeText(reverse ? item.term : (item.meaning || ""));
      const key = meaning.toLowerCase();
      if (!meaning || meaning === "未填中文" || seen.has(key)) return;
      seen.add(key);
      const sameShape = /\s/.test(normalizeText(item.term)) === phraseLike;
      const samePos = primaryTargetPos(item) === targetPos;
      const sameFamily = targetStem && wordFamilyStem(item) === targetStem;
      const sameGroup = wordGroupNames(item).some((group) => targetGroups.has(group));
      const confusedCount = Number(confusion[item.id]) || 0;
      const lengthGap = Math.abs(meaning.length - correct.length);
      const score = lengthGap
        + (sameShape ? 0 : 14)
        + (samePos ? 0 : 18)
        + (sameGroup ? 0 : 6)
        - (sameFamily ? 12 : 0)
        - Math.min(20, confusedCount * 5);
      candidates.push({
        id: item.id,
        meaning,
        score,
        rank: mobileFocusChoiceHash(`${word.id}|${item.id}|${meaning}`),
      });
    });
  };

  const kindWords = state.words.filter(item => isPhraseWord(item) === isPhraseWord(word));
  collect(kindWords.filter(wordMatchesActiveGroup));
  if (candidates.length < 12) collect(kindWords);

  const distractors = candidates
    .sort((a, b) => a.score - b.score || a.rank - b.rank)
    .slice(0, 3);

  const fallback = reverse
    ? ["unrelated answer", "unknown word", "no matching word"]
    : ["未掌握该词义", "与本词无关的释义", "暂无对应释义"];
  fallback.forEach((meaning) => {
    if (distractors.length < 3 && meaning.toLowerCase() !== correctKey && !distractors.some((item) => item.meaning === meaning)) {
      distractors.push({ id: "", meaning, score: 99, rank: mobileFocusChoiceHash(`${word.id}|fallback|${meaning}`) });
    }
  });

  return [{ id: word.id, meaning: correct }, ...distractors.slice(0, 3)]
    .map((item) => ({ ...item, rank: mobileFocusChoiceHash(`${word.id}|choice|${item.meaning}`) }))
    .sort((a, b) => a.rank - b.rank)
    .map((item) => ({ meaning: item.meaning, wordId: item.id }));
}

function applySharedCardRating(id, result, meta = {}) {
  const word = state.words.find((item) => item.id === id);
  if (!word || !["remember", "fuzzy", "forgot"].includes(result)) return;

  if (result === "remember" && translationSpellingInfo(word) && translationSpellingApproval !== word.id) {
    return withTranslationSpelling(word, () => applySharedCardRating(id, result, meta),
      meta.mode === "spelling" ? {correct: meta.spellingCorrect, input: meta.spellingInput} : null);
  }
  // 直接复用普通卡片的动作入口：同一 progress.card、同一 history、同一每日完成、同一云存档。
  if (state.practiceMode !== "card") switchPracticeMode("card");
  setActiveId(id);
  state.pendingRatingMeta = { wordId: id, ...meta };
  return handleCardAction(result);
}

function applyMobileFocusRating(id, result, meta = {}) {
  if (!id || !["remember", "fuzzy", "forgot"].includes(result)) return false;
  const progress = focusProgressFor(id, true);
  const completedAt = nowDate();
  let nextStep = 0;
  let delay = REVIEW_STEPS[0].ms;
  if (result === "remember") {
    nextStep = Math.min(Number(progress.stage) + 1, REVIEW_STEPS.length - 1);
    if (Number(progress.stage) < 0) nextStep = 0;
    delay = REVIEW_STEPS[nextStep].ms;
  } else if (result === "fuzzy") {
    nextStep = Math.max(0, Number(progress.stage));
    delay = 8 * 60 * 1000;
  } else {
    nextStep = -1;
    delay = 2 * 60 * 1000;
  }
  const graduated = result === "remember" && nextStep >= REVIEW_STEPS.length - 1;
  const nextReviewAt = graduated ? "" : new Date(completedAt.getTime() + delay).toISOString();
  progress.stage = nextStep;
  progress.status = graduated ? "mature" : "learning";
  progress.nextReviewAt = nextReviewAt;
  progress.lastStudiedAt = completedAt.toISOString();
  progress.history = Array.isArray(progress.history) ? progress.history : [];
  progress.history.push({ time: completedAt.toISOString(), result, nextReviewAt, mode: "focus", focusMode: meta.mode || "choiceReverse" });
  saveFocusCycleStore();
  renderMobileFocusTools();
  return true;
}

let mobileFocusController = null;

function initializeMobileFocus() {
  if (
    mobileFocusController
    || !els.mobileFocusEntry
    || !els.mobileFocusMode
    || typeof window.MobileFocus?.createController !== "function"
  ) return;

  const root = els.mobileFocusMode;
  mobileFocusController = window.MobileFocus.createController({
    elements: {
      entry: els.mobileFocusEntry,
      root,
      exit: root.querySelector("#mobileFocusExit"),
      card: root.querySelector("#mobileFocusCard"),
      audio: root.querySelector("#mobileFocusAudio"),
      previous: root.querySelector("#mobileFocusPrevious"),
      previousTerm: root.querySelector("#mobileFocusPreviousTerm"),
      previousMeaning: root.querySelector("#mobileFocusPreviousMeaning"),
      ratingButtons: Array.from(root.querySelectorAll("[data-mobile-focus-rate]")),
      count: root.querySelector("#mobileFocusCount"),
      progress: root.querySelector("#mobileFocusProgress"),
      progressFill: root.querySelector("#mobileFocusProgressFill"),
      term: root.querySelector("#mobileFocusTerm"),
      phonetic: root.querySelector("#mobileFocusPhonetic"),
      answer: root.querySelector("#mobileFocusAnswer"),
      meaning: root.querySelector("#mobileFocusMeaning"),
      detail: root.querySelector("#mobileFocusDetail"),
      source: root.querySelector("#mobileFocusSource"),
      title: root.querySelector("#mobileFocusTitle"),
      groupStatus: root.querySelector("#mobileFocusGroupStatus"),
      empty: root.querySelector("#mobileFocusEmpty"),
      completeTitle: root.querySelector("#mobileFocusCompleteTitle"),
      completeText: root.querySelector("#mobileFocusCompleteText"),
      completeActions: root.querySelector("#mobileFocusCompleteActions"),
      navigate: root.querySelector("#mobileFocusNavigate"),
      previousButton: root.querySelector("#mobileFocusPreviousButton"),
      nextButton: root.querySelector("#mobileFocusNextButton"),
      actions: root.querySelector(".mobile-focus-actions"),
      modeButtons: Array.from(root.querySelectorAll("[data-mobile-focus-mode]")),
      kicker: root.querySelector("#mobileFocusKicker"),
      tip: root.querySelector("#mobileFocusTip"),
      spelling: root.querySelector("#mobileFocusSpelling"),
      spellingInput: root.querySelector("#mobileFocusSpellingInput"),
      spellingCheck: root.querySelector("#mobileFocusSpellingCheck"),
      spellingClear: root.querySelector("#mobileFocusSpellingClear"),
      spellingFeedback: root.querySelector("#mobileFocusSpellingFeedback"),
      skipSpelling: root.querySelector("#mobileFocusSkipSpelling"),
      chop: root.querySelector("#mobileFocusChop"),
      choice: root.querySelector("#mobileFocusChoice"),
      choiceButtons: Array.from(root.querySelectorAll("[data-mobile-focus-choice]")),
      choiceFeedback: root.querySelector("#mobileFocusChoiceFeedback"),
    },
    queue: mobileFocusQueue,
    nextGroup: mobileFocusNextGroup,
    activeId: () => ensurePracticeSession("card").activeId || state.activeId,
    select: (id) => {
      if (!id) return;
      const canonicalId = canonicalBuiltinAliasId(id);
      state.practiceMode = "card";
      setActiveId(canonicalId);
      saveWords();
    },
    getWord: (id) => { const canonicalId = canonicalBuiltinAliasId(id); return state.words.find((word) => String(word.id) === String(canonicalId)); },
    view: mobileFocusView,
    renderAnswer: (view, answerElements, word) => {
      if (answerElements.meaning) answerElements.meaning.textContent = view.answer || "未填释义";
      if (answerElements.detail) {
        // 仅保留已制作的真实图片记忆。
        answerElements.detail.innerHTML = renderImageMemory(word, { compact: true });
      }
    },
    speak: (word) => speakTerm(String(word?.term || ""), { accent: "us" }),
    autoSpeak: (word) => {
      stopCurrentPronunciation();
      return speakTerm(String(word?.term || ""), { accent: "us", silent: true });
    },
    stopAudio: stopCurrentPronunciation,
    onClose: () => {
      // 下次从主页再次进入时，一律续接今天保存的词组；到期复习仅在本次专注会话里切换。
      if (!state.quickSession.active) mobileFocusSessionKind = "daily";
      toggleMobileFocusHistory(false);
      renderMobileFocusTools();
    },
    completeGroup: markMobileFocusGroupComplete,
    // 专注模式使用自己的 reviewProgress，不写入普通主存档的 progress.card。
    rate: applyMobileFocusRating,
    isChopped: () => false,
    isDueSession: () => mobileFocusSessionKind === "due",
    skipDue: skipFocusDueWord,
    // 专注复习写入独立 focus reviewProgress；可选拼写只用于当组自检，不能重复推进同一词。
    rateSpelling: () => true,
    cancelPendingRating: () => {},
    checkSpelling: (input, word) => isSpellingCorrect(input, word),
    choiceOptions: mobileFocusChoiceOptions,
    // 英文选中文只是第一关；第二关中文选英文才写入专注自己的艾宾浩斯进度。
    ratePreview: () => true,
    source: () => state.quickSession.active ? `${state.quickSession.label || "专项练习"} · 独立流程` : (mobileFocusSessionKind === "due" ? "专注存档到期复习 · 不混入普通主存档" : "按原顺序 · 两关选择 · 当前分区独立存档"),
    groupStatus: mobileFocusGroupStatus,
    title: () => state.quickSession.active ? (state.quickSession.label || "专项练习") : (mobileFocusSessionKind === "due" ? "艾宾浩斯专注复习" : "十词专注学习"),
  });
  els.mobileFocusTodayInsideButton?.addEventListener("click", () => switchMobileFocusSession("daily"));
  els.mobileFocusDueInsideButton?.addEventListener("click", () => switchMobileFocusSession("due"));
  els.mobileFocusHistoryInsideButton?.addEventListener("click", () => toggleMobileFocusHistory());
  els.mobileFocusHistoryClose?.addEventListener("click", () => toggleMobileFocusHistory(false));
  els.mobileFocusChoppedInsideButton?.addEventListener("click", () => toggleFocusChopped());
  els.mobileFocusChoppedClose?.addEventListener("click", () => toggleFocusChopped(false));
  els.mobileFocusMaskEnglish?.addEventListener("click", () => els.mobileFocusChopped?.classList.toggle("mask-english"));
  els.mobileFocusMaskChinese?.addEventListener("click", () => els.mobileFocusChopped?.classList.toggle("mask-chinese"));
  els.mobileFocusChoppedList?.addEventListener("click", (event) => {
    const button = event.target.closest("[data-focus-unchop]");
    if (!button) return;
    const progress = focusProgressFor(button.dataset.focusUnchop);
    if (!progress || progress.status !== "chopped") return;
    progress.status = "learning";
    progress.stage = Math.min(Number(progress.stage) || 0, REVIEW_STEPS.length - 2);
    progress.nextReviewAt = nowDate().toISOString();
    progress.history.push({ time: progress.nextReviewAt, result: "unchopped", mode: "focus" });
    saveFocusCycleStore();

    renderMobileFocusTools();
  });
  els.mobileFocusArchiveExportButton?.addEventListener("click", exportFocusArchive);
  els.mobileFocusArchiveImportButton?.addEventListener("click", () => els.mobileFocusArchiveInput?.click());
  els.mobileFocusArchiveInput?.addEventListener("change", importFocusArchive);
  renderMobileFocusTools();
}

function stableRandomRank(word) {
  const seed = `${todayKey()}-${word.id || word.term}`;
  let hash = 0;
  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 31 + seed.charCodeAt(index)) >>> 0;
  }
  return hash;
}

function getOrderedStudyWords(words, order = state.dictationOrder) {
  const sortedByDue = [...words].sort((a, b) => {
    const ad = activeModeProgress(a).nextReviewAt || "9999-12-31";
    const bd = activeModeProgress(b).nextReviewAt || "9999-12-31";
    return ad.localeCompare(bd);
  });

  const activeExactListeningGroup = canonicalProgressGroupName(state.activeGroup);
  if (/^四级听力\s*\d+$/i.test(activeExactListeningGroup) && ["new", "all"].includes(state.mode) && !["dictation", "dictationWeak"].includes(state.practiceMode)) {
    const listeningOrder = (word) => {
      const mapped = Number(word?.cet4ListeningOrders?.[activeExactListeningGroup]);
      if (Number.isFinite(mapped) && mapped > 0) return mapped;
      const legacy = Number(word?.cet4ListeningOrder);
      return Number.isFinite(legacy) && legacy > 0 ? legacy : 9999;
    };
    return [...words].sort((a, b) => listeningOrder(a) - listeningOrder(b));
  }

  if (/^四级翻译\s*\d+/i.test(activeExactListeningGroup) && ["new", "all"].includes(state.mode) && !["dictation", "dictationWeak"].includes(state.practiceMode)) {
    return [...words].sort((a, b) => Number(a.cet4TranslationOrder?.[activeExactListeningGroup] || 9999) - Number(b.cet4TranslationOrder?.[activeExactListeningGroup] || 9999));
  }

  if (isCet4CoreFamilyScope() && ["new", "all"].includes(state.mode) && !["dictation", "dictationWeak"].includes(state.practiceMode)) {
    return [...words].sort(cet4CoreFamilyCompare);
  }

  if (!["dictation", "dictationWeak"].includes(state.practiceMode)) {
    return sortedByDue.sort((a, b) => {
      const pa = priorityOf(a) === "A" ? 0 : (priorityOf(a) === "B" ? 1 : 2);
      const pb = priorityOf(b) === "A" ? 0 : (priorityOf(b) === "B" ? 1 : 2);
      return (Number(b.important) - Number(a.important)) || pa - pb || ((activeModeProgress(a).nextReviewAt || "9999-12-31").localeCompare(activeModeProgress(b).nextReviewAt || "9999-12-31"));
    });
  }

  switch (order) {
    case "important":
      return sortedByDue.sort((a, b) => Number(b.important) - Number(a.important));
    case "random":
      return sortedByDue.sort((a, b) => stableRandomRank(a) - stableRandomRank(b));
    case "az":
      return sortedByDue.sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
    case "due":
    default:
      return sortedByDue.sort((a, b) => {
        const dueDiff = Number(isDue(b)) - Number(isDue(a));
        if (dueDiff) {
          return dueDiff;
        }
        const aTime = activeModeProgress(a).nextReviewAt || "9999-12-31";
        const bTime = activeModeProgress(b).nextReviewAt || "9999-12-31";
        return aTime.localeCompare(bTime);
      });
  }
}

function chooseActiveWord(forceFirst = false) {
  const queue = getQueue();
  if (!queue.length) {
    setActiveId(null);
    state.answerVisible = false;
    return;
  }
  const activeStillValid = queue.some((word) => word.id === state.activeId);
  if (forceFirst || !activeStillValid) {
    setActiveId(queue[0].id);
    state.answerVisible = false;
    resetTypingState();
    state.lastAutoSpokenId = null;
  }
}

function activeWord() {
  return resolveMergedWord(state.activeId) || null;
}

function nextWordIdBeforeRating(currentWordId) {
  const queue = getQueue();
  if (!queue.length) return null;
  const currentWord = state.words.find((item) => item.id === currentWordId) || null;
  const currentTerm = normalizeText(currentWord?.term || "").toLowerCase();
  const preferDifferentTerm = !["dictation", "dictationWeak"].includes(state.practiceMode);
  const isPreferred = (candidate) => candidate?.id
    && candidate.id !== currentWordId
    && (!preferDifferentTerm || !currentTerm || normalizeText(candidate.term).toLowerCase() !== currentTerm);
  const isFallback = (candidate) => candidate?.id && candidate.id !== currentWordId;
  const currentIndex = queue.findIndex((item) => item.id === currentWordId);
  if (currentIndex >= 0) {
    for (let offset = 1; offset < queue.length; offset += 1) {
      const candidate = queue[(currentIndex + offset) % queue.length];
      if (isPreferred(candidate)) return candidate.id;
    }
    for (let offset = 1; offset < queue.length; offset += 1) {
      const candidate = queue[(currentIndex + offset) % queue.length];
      if (isFallback(candidate)) return candidate.id;
    }
    return null;
  }
  return queue.find(isPreferred)?.id || queue.find(isFallback)?.id || null;
}

function advanceAfterRating(previousWordId, preferredNextId = null) {
  // B108：preferredNextId 是 B100 在评分前、旧队列仍稳定时锁定的下一词。
  // 正常评分只改变刚完成的当前词，不会让这个已锁定候选失效，因此直接切过去，
  // 避免评分后再次过滤 + 排序 6700+ 词。只有没有锁定候选时才回退到完整队列计算。
  if (preferredNextId && preferredNextId !== previousWordId) {
    const previousWordFast = state.words.find((item) => item.id === previousWordId) || null;
    const preferredWordFast = state.words.find((item) => item.id === preferredNextId) || null;
    const preferDifferentTermFast = !["dictation", "dictationWeak"].includes(state.practiceMode);
    const previousTermFast = normalizeText(previousWordFast?.term || "").toLowerCase();
    const preferredTermFast = normalizeText(preferredWordFast?.term || "").toLowerCase();
    const distinctFast = preferredWordFast && (!preferDifferentTermFast || !previousTermFast || preferredTermFast !== previousTermFast);
    if (distinctFast) {
      setActiveId(preferredNextId);
      state.answerVisible = false;
      resetTypingState();
      state.lastAutoSpokenId = null;
      return;
    }
  }

  const queue = getQueue();
  if (!queue.length) {
    setActiveId(null);
    state.answerVisible = false;
    resetTypingState();
    state.lastAutoSpokenId = null;
    return;
  }

  // B100：评分会改变 stage / nextReviewAt，队列会立即重新排序。
  // 如果评分后再根据“当前词的新位置”找下一项，旧词可能因为重排又被选中。
  // 因此优先使用评分前已经锁定的下一词 ID。
  const previousWord = state.words.find((item) => item.id === previousWordId) || null;
  const previousTerm = normalizeText(previousWord?.term || "").toLowerCase();
  const preferDifferentTerm = !["dictation", "dictationWeak"].includes(state.practiceMode);
  const isDistinct = (candidate) => candidate?.id
    && candidate.id !== previousWordId
    && (!preferDifferentTerm || !previousTerm || normalizeText(candidate.term).toLowerCase() !== previousTerm);
  let nextId = null;
  const preferred = queue.find((item) => item.id === preferredNextId);
  if (preferredNextId && isDistinct(preferred)) {
    nextId = preferredNextId;
  }
  if (!nextId) {
    nextId = queue.find(isDistinct)?.id || queue.find((item) => item.id !== previousWordId)?.id || null;
  }

  // 只有当前筛选下确实没有第二个词时才允许结束；绝不自动选回刚评分的词。
  setActiveId(nextId);
  state.answerVisible = false;
  resetTypingState();
  state.lastAutoSpokenId = null;
}

function render() {
  renderCloudAccessState();
  chooseActiveWord();
  renderStats();
  renderDashboard();
  renderDailyReport();
  renderCheckInCalendar();
  renderClock();
  renderSprintStatus();
  updateGazeButton();
  renderModeButtons();
  renderPracticeButtons();
  renderDictationTools();
  renderLibrarySourceFilters();
  renderActiveCard();
  renderTimeline();
  renderGroupProgress();
  renderWordList();
}

function cancelBackgroundRender() {
  if (backgroundRenderHandle == null) return;
  if (typeof window.cancelIdleCallback === "function") window.cancelIdleCallback(backgroundRenderHandle);
  else window.clearTimeout(backgroundRenderHandle);
  backgroundRenderHandle = null;
}

function scheduleBackgroundRender() {
  cancelBackgroundRender();
  const run = () => {
    backgroundRenderHandle = null;
    renderStats();
    renderDashboard();
    renderDailyReport();
    renderCheckInCalendar();
    renderClock();
    renderSprintStatus();
    renderTimeline();
    renderGroupProgress();
    renderWordList();
  };
  // 等用户停顿后再刷新统计和长列表；连续按键时会反复取消，不抢当前卡片响应。
  backgroundRenderHandle = window.setTimeout(() => {
    backgroundRenderHandle = null;
    if (typeof window.requestIdleCallback === "function") {
      backgroundRenderHandle = window.requestIdleCallback(run, { timeout: 900 });
    } else {
      run();
    }
  }, 520);
}

function renderStudyTransition(options = {}) {
  // B100：评分后 activeId 已经被显式设置为“评分前锁定的下一词”。
  // 此时不要再运行 chooseActiveWord()，避免队列重算/筛选把指针改回去。
  if (!options.preserveActive) chooseActiveWord();
  renderActiveCard();
  renderModeButtons();
  renderPracticeButtons();
  renderDictationTools();
  // 到期数是评分后的第一屏信息，不能等后台 520ms 渲染才变化。
  renderStats();
  renderDashboard();
  scheduleBackgroundRender();
}

function focusTypingInputSoon() {
  window.requestAnimationFrame(() => {
    const input = els.activeCard?.querySelector?.("[data-spell-input], [data-form-input]");
    if (input && document.contains(input)) {
      try {
        input.focus({ preventScroll: true });
        const length = input.value?.length || 0;
        input.setSelectionRange?.(length, length);
      } catch {
        input.focus?.();
      }
    }
  });
}

function isPhraseWord(word) {
  if (word?.kind === "word" || word?.kind === "phrase") return word.kind === "phrase";
  const term = normalizeText(word?.term);
  const note = normalizeText(word?.note);
  const tag = normalizeText(word?.tag);
  return /\s/.test(term) || /短语/.test(note) || /短语/.test(tag);
}

function todayOperationEntries() {
  const today = todayKey();
  const acceptedResults = new Set(["new", "remember", "fuzzy", "forgot"]);
  return state.words.flatMap((word) => {
    const records = [];
    if (Array.isArray(word.history)) records.push(...word.history);
    Object.values(word.progress || {}).forEach((progress) => {
      if (Array.isArray(progress?.history)) records.push(...progress.history);
    });
    const seen = new Set();
    return records.filter((entry) => {
      if (!entry || !acceptedResults.has(entry.result) || !entry.time) return false;
      if (todayKey(new Date(entry.time)) !== today) return false;
      const key = [entry.time, entry.result, entry.mode || "card", entry.nextReviewAt || ""].join("|");
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).map((entry) => ({ ...entry, word }));
  });
}

function hasEverLearned(word) {
  const progress = modeProgress(word, "card");
  const progressHistory = Array.isArray(progress.history) ? progress.history : [];
  const legacyHistory = Array.isArray(word.history) ? word.history : [];
  const legacyStage = Number.isInteger(word.stage) ? word.stage : -1;
  const mastery = normalizeText(word.mastery || "未学");

  return progress.stage >= 0
    || legacyStage >= 0
    || (progress.status && progress.status !== "new")
    || (word.status && word.status !== "new")
    || Boolean(progress.lastStudiedAt || word.lastStudiedAt)
    || progressHistory.length > 0
    || legacyHistory.length > 0
    || (mastery && mastery !== "未学");
}

function renderStats() {
  if (!mobileDbHydrated) {
    els.totalCount.textContent = wordHydrationFailed ? "读取失败" : "加载中";
    if (!wordHydrationFailed) els.totalCount.title = "本机词库读取完成后显示统计";
    for (const node of [els.dueCount,els.todayCount,els.doneTodayCount,els.todayWordActionCount,els.todayPhraseActionCount]) {
      if (node) node.textContent = "—";
    }
    renderStudyTime();
    return;
  }
  // “已完成”按当天完成过的不同词条统计，并写入本机备份与云端压缩存档。
  // 同一云同步编号在手机和电脑加载后，会合并当天已完成词条，不会因换设备清零。
  syncTodayCompletedFromHistories();
  const activeWords = visibleStudyVocabulary(state.words);
  const completedDay = dailyCompletedStore.days[todayKey()];
  const completedIds = new Set([...(completedDay?.words || []), ...(completedDay?.phrases || [])]);
  const completedToday = activeWords.filter(word => completedIds.has(dailyCompletedWordId(word))
    || word.mergedIds?.some(id => completedIds.has(id))).length;

  // “已学习”是累计值：直接根据每个词条的真实卡片进度计算，跨天、刷新和重新打开都不会归零。
  const learnedItems = activeWords.filter(hasEverLearned);
  const learnedWords = learnedItems.filter((word) => !isPhraseWord(word)).length;
  const learnedPhrases = learnedItems.filter((word) => isPhraseWord(word)).length;

  if (els.totalCount.previousElementSibling) els.totalCount.previousElementSibling.textContent = "独立记忆卡";
  if (els.doneTodayCount.previousElementSibling) els.doneTodayCount.previousElementSibling.textContent = "累计已学习";
  const activeVocabularyCount = activeWords.length;
  els.totalCount.textContent = activeVocabularyCount;
  els.totalCount.title = `常用词库 ${activeVocabularyCount} 条，含归档和重复写法的原记录 ${state.words.length} 条`;
  if (els.browseTotalHint) els.browseTotalHint.textContent = `${activeVocabularyCount}词快速查阅`;
  els.dueCount.textContent = activeWords.filter((word) => isDue(word)).length;
  els.todayCount.textContent = completedToday;
  els.doneTodayCount.textContent = learnedItems.length;
  if (els.todayWordActionCount) els.todayWordActionCount.textContent = learnedWords;
  if (els.todayPhraseActionCount) els.todayPhraseActionCount.textContent = learnedPhrases;
  renderStudyTime();
}

function renderClock() {
  els.clockNow.textContent = nowDate().toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
}

function formatDuration(ms) {
  const safeMs = Math.max(0, ms);
  const minutes = Math.floor(safeMs / 60000);
  const seconds = Math.floor((safeMs % 60000) / 1000);
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function endSprint() {
  if (!state.sprint.active) {
    return;
  }
  state.sprint.active = false;
  state.sprint.endsAt = "";
  state.sprint.startedAt = "";
  showToast(`15分钟冲刺结束，完成 ${state.sprint.completed} 个`);
}

function renderSprintStatus() {
  if (!els.sprintStatus) {
    return;
  }
  if (!state.sprint.active) {
    els.sprintStatus.textContent = "15分钟未开始";
    els.sprintStatus.classList.remove("active");
    return;
  }
  const remaining = new Date(state.sprint.endsAt) - nowDate();
  if (remaining <= 0) {
    endSprint();
    els.sprintStatus.textContent = `本轮完成 ${state.sprint.completed} 个`;
    els.sprintStatus.classList.remove("active");
    return;
  }
  els.sprintStatus.classList.add("active");
  els.sprintStatus.textContent = `冲刺 ${formatDuration(remaining)} · ${state.sprint.completed} 个`;
}

function todayHistoryEntries(mode = state.practiceMode) {
  const today = todayKey();
  return state.words.flatMap((word) => modeProgress(word, mode).history
    .filter((entry) => todayKey(new Date(entry.time)) === today)
    .map((entry) => ({ ...entry, word })));
}

function dailyReportStats() {
  const entries = todayHistoryEntries();
  const studiedWords = new Set(entries.map((entry) => entry.word.id));
  const reviewEntries = entries.filter((entry) => ["new", "remember", "fuzzy", "forgot"].includes(entry.result));
  const spellingEntries = entries.filter((entry) => ["spell-correct", "spell-wrong", "forms-correct", "forms-wrong"].includes(entry.result));
  const spellingCorrect = spellingEntries.filter((entry) => ["spell-correct", "forms-correct"].includes(entry.result)).length;
  const forgotten = entries.filter((entry) => ["forgot", "spell-wrong", "forms-wrong", "dictation-wrong", "choice-wrong"].includes(entry.result)).length;
  const importantNow = state.words.filter((word) => word.important).length;
  const nextReview = state.words
    .map((word) => modeProgress(word))
    .filter((progress) => progress.nextReviewAt)
    .sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt))[0]?.nextReviewAt || "";
  syncStudyTimeDay();
  return {
    studied: studiedWords.size,
    reviews: Math.max(reviewEntries.length, reviewActionCount()),
    spellingTotal: spellingEntries.length,
    spellingCorrect,
    spellingRate: spellingEntries.length ? Math.round((spellingCorrect / spellingEntries.length) * 100) : 0,
    forgotten,
    importantNow,
    nextReview,
    todayStudyTime: state.studyTime?.todaySeconds || 0,
    totalStudyTime: state.studyTime?.totalSeconds || 0,
  };
}

function checkInStreakCount() {
  const activeDays = new Set(Object.keys(normalizeCheckInStore(checkInStore).days));
  let cursor = new Date();
  cursor.setHours(12, 0, 0, 0);
  if (!activeDays.has(localDateKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (activeDays.has(localDateKey(cursor))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

function earliestWordCreatedDate() {
  return state.words
    .map((word) => localDateKey(word.createdAt))
    .filter(Boolean)
    .sort()[0] || "--";
}

function renderCheckInCalendar() {
  if (!els.checkInCalendar) return;
  const normalized = normalizeCheckInStore(checkInStore);
  const dates = Object.keys(normalized.days).sort();
  const today = localDateKey();
  const todayEntry = normalized.days[today];
  const current = new Date();
  const monthDate = new Date(current.getFullYear(), current.getMonth() + checkInMonthOffset, 1);
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const monthPrefix = `${year}-${String(month + 1).padStart(2, "0")}`;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const leading = (new Date(year, month, 1).getDay() + 6) % 7;
  const cells = [];
  for (let index = 0; index < leading; index += 1) cells.push('<span class="checkin-day is-empty" aria-hidden="true"></span>');
  for (let day = 1; day <= daysInMonth; day += 1) {
    const date = `${monthPrefix}-${String(day).padStart(2, "0")}`;
    const entry = normalized.days[date];
    const active = Boolean(entry);
    const classes = ["checkin-day", active ? "is-active" : "", date === today ? "is-today" : "", date > today ? "is-future" : ""].filter(Boolean).join(" ");
    const detail = active ? `${entry.actions} 次学习动作 · ${entry.wordIds.length} 个词条` : "无学习记录";
    cells.push(`<span class="${classes}" title="${escapeHTML(`${date} · ${detail}`)}"><b>${day}</b>${active ? '<i>✓</i>' : '<i></i>'}<small>${active ? entry.wordIds.length || entry.actions : ""}</small></span>`);
  }
  while (cells.length % 7) cells.push('<span class="checkin-day is-empty" aria-hidden="true"></span>');

  els.checkInMonthLabel.textContent = `${year}年${month + 1}月`;
  els.checkInCalendar.innerHTML = `<div class="checkin-weekdays"><span>一</span><span>二</span><span>三</span><span>四</span><span>五</span><span>六</span><span>日</span></div><div class="checkin-days">${cells.join("")}</div>`;
  els.checkInStreak.textContent = String(checkInStreakCount());
  els.checkInTotalDays.textContent = String(dates.length);
  els.checkInFirstStudy.textContent = dates[0] || "暂无";
  els.checkInCreatedAt.textContent = earliestWordCreatedDate();
  els.checkInTodayStatus.textContent = todayEntry ? `今日已自动打卡 · ${todayEntry.actions} 次学习动作` : "今日还没有学习记录";
  els.checkInTodayStatus.classList.toggle("is-active", Boolean(todayEntry));
  if (els.checkInNext) els.checkInNext.disabled = checkInMonthOffset >= 0;
}

function renderDailyReport() {
  if (!els.dailyReport) {
    return;
  }
  const report = dailyReportStats();
  els.dailyReport.innerHTML = `
    <div class="panel-heading">
      <div>
        <p class="eyebrow">Report</p>
        <h2>今日战报</h2>
      </div>
      <span class="status-pill">${todayKey()}</span>
    </div>
    <div class="report-grid">
      <article><span>今日学习</span><strong>${report.studied}</strong><p>个词有记录</p></article>
      <article><span>今日时长</span><strong>${formatStudyTime(report.todayStudyTime)}</strong><p>总计 ${formatStudyTime(report.totalStudyTime)}</p></article>
      <article><span>复习动作</span><strong>${report.reviews}</strong><p>记完/会了/模糊/忘了</p></article>
      <article><span>拼写正确率</span><strong>${report.spellingTotal ? `${report.spellingRate}%` : "--"}</strong><p>${report.spellingCorrect}/${report.spellingTotal}</p></article>
      <article><span>忘记/拼错</span><strong>${report.forgotten}</strong><p>自动进入重点复盘</p></article>
      <article><span>重点词</span><strong>${report.importantNow}</strong><p>当前重点词本</p></article>
      <article><span>下次提醒</span><strong>${report.nextReview ? formatDateTime(report.nextReview) : "--"}</strong><p>按间隔复习生成</p></article>
    </div>`;
}

function renderModeButtons() {
  [
    [els.dueModeButton, "due"],
    [els.newModeButton, "new"],
    [els.allModeButton, "all"],
    [els.weakOnlyButton, "weak"],
  ].forEach(([button, mode]) => button?.classList.toggle("active", state.mode === mode));
}

function renderPracticeButtons() {
  document.querySelectorAll("[data-practice-mode]").forEach((button) => {
    button.classList.toggle("active", button.dataset.practiceMode === state.practiceMode);
  });
}

function renderDictationTools() {
  if (!els.dictationOrderSelect) {
    return;
  }
  if (els.dictationOrderSelect.value !== state.dictationOrder) {
    els.dictationOrderSelect.value = state.dictationOrder;
  }
  const visible = ["dictation", "dictationWeak"].includes(state.practiceMode);
  els.dictationOrderSelect.closest(".dictation-tools")?.classList.toggle("is-visible", visible);
}

function renderDashboard() {
  const newCount = state.words.filter((word) => statusOf(word) === "new").length;
  const dueNow = state.words.filter((word) => isDue(word)).length;
  const todayReview = state.words.filter(word => isTodayReview(word)).length;
  const newTarget = Math.min(30, newCount);
  const reviewTarget = Math.max(dueNow, todayReview);
  const reviewActions = reviewActionCount();
  const checkInDays = Object.keys(normalizeCheckInStore(checkInStore).days).length;
  const examDate = new Date(`${state.settings.examDate}T00:00:00`);
  const today = new Date(`${todayKey()}T00:00:00`);
  const dayDiff = Math.ceil((examDate - today) / (24 * 60 * 60 * 1000));

  els.examDays.textContent = Number.isFinite(dayDiff) ? Math.max(0, dayDiff) : "--";
  if (els.examDateInput.value !== state.settings.examDate) {
    els.examDateInput.value = state.settings.examDate;
  }
  els.todayNewTarget.textContent = newTarget;
  els.todayReviewTarget.textContent = reviewActions;
  els.dashboardCheckInStreak.textContent = String(checkInStreakCount());
  els.dashboardCheckInTotal.textContent = String(checkInDays);
  els.todayNewHint.textContent = newCount ? `还剩 ${newCount} 个新词，建议今天先拿下 ${newTarget} 个` : "新词清空了，今天专心复习";
  els.todayReviewHint.textContent = `今日已完成 ${reviewActions} 次复习动作；现在到期 ${dueNow} 个`;
  if (els.mobileFocusEntryHint) {
    const focusCount = mobileFocusQueue().length;
    els.mobileFocusEntryHint.textContent = focusCount
      ? `当前卡片队列 ${focusCount} 词；手机电脑恢复后停在同一进度`
      : "当前分组暂无待背词；本模式与普通卡片共用存档";
  }
}

function progressRootName(groupName = "") {
  const name = normalizeText(groupName);
  if (/^全方位/.test(name)) return "全方位";
  if (/^蓝色森林/.test(name)) return "蓝色森林";
  if (/^Word List/.test(name)) return "Word List";
  if (/^四级核心(?:\s|$)/.test(name)) return "四级";
  if (/^四级听力(?:\s|$)/.test(name)) return "四级";
  if (/^四级翻译(?:\s|$)/.test(name)) return "四级";
  if (/^四级(?:\s|$)/.test(name)) return "四级";
  if (/^短语练习/.test(name)) return "短语练习";
  if (/^第[一二三四]次听写内容$|^听写内容/.test(name)) return "听写内容";
  return "其他";
}

// B103：进度页里的“资料大类”与“真实分组”必须彻底区分。
// 以前 state.activeGroup = "蓝色森林" 同时可能表示：
// 1）整个蓝色森林大类；2）真的存在一个名字就叫“蓝色森林”的旧分组。
// 这会导致点最后那个“蓝色森林”卡片后，切到拼写时范围突然扩成整个蓝色森林。
// 现在大类使用 __root__ 前缀；普通分组永远按精确组名匹配。
function activeRootGroupName(activeGroup = state.activeGroup) {
  const value = normalizeText(activeGroup);
  return value.startsWith("__root__") ? normalizeText(value.slice("__root__".length)) : "";
}

function activeGroupDisplayName(activeGroup = state.activeGroup) {
  const root = activeRootGroupName(activeGroup);
  return root || normalizeText(activeGroup) || "all";
}

// B103：把“蓝色森林46 / 蓝色森林 46”等仅空格不同的历史组名视为同一个逻辑分组。
// 只影响进度页显示与分组筛选，不修改 word-data.js，也不会改用户任何学习进度。
function canonicalProgressGroupName(groupName = "") {
  const name = normalizeText(groupName);
  let match = name.match(/^蓝色森林\s*(\d+)$/i);
  if (match) return `蓝色森林 ${Number(match[1])}`;
  match = name.match(/^Word\s*List\s*(\d+)$/i);
  if (match) return `Word List ${Number(match[1])}`;
  match = name.match(/^短语练习\s*(\d+)$/i);
  if (match) return `短语练习 ${Number(match[1])}`;
  match = name.match(/^四级听力\s*(\d+)$/i);
  if (match) return `四级听力 ${Number(match[1])}`;
  match = name.match(/^四级翻译\s*(\d+)(.*)$/i);
  if (match) return `四级翻译 ${Number(match[1])}${normalizeText(match[2]) ? ` ${normalizeText(match[2])}` : ''}`;
  match = name.match(/^四级\s*(\d+)$/i);
  if (match) return `四级 ${Number(match[1])}`;
  match = name.match(/^全方位\s*(\d+)$/i);
  if (match) return `全方位 ${Number(match[1])}`;
  return name;
}

let progressGroupFilter = "全部";
let progressCet4Filter = "四级核心";

// B102：进度卡片必须按资料组编号自然排序，而不是按词条首次出现顺序。
// 例如“蓝色森林 1, 2, 3 ... 52”，避免出现 30, 35, 41, 16, 8 ... 的乱序。
function progressGroupSequence(name = "") {
  const text = normalizeText(name);
  const root = progressRootName(text);
  if (/^四级核心(?:\s|$)/.test(text)) {
    const unit = text.match(/\bUnit\s*(\d+)/i);
    if (unit) return Number(unit[1]);
  }
  if (root === "听写内容") {
    if (/第一次/.test(text)) return 1;
    if (/第二次/.test(text)) return 2;
    if (/第三次/.test(text)) return 3;
    if (/第四次/.test(text)) return 4;
  }
  const numbers = [...text.matchAll(/(\d+)/g)];
  return numbers.length ? Number(numbers[numbers.length - 1][1]) : Number.POSITIVE_INFINITY;
}

function progressGroupCompare(leftName = "", rightName = "") {
  const rootOrder = ["Word List", "蓝色森林", "四级", "短语练习", "全方位", "听写内容", "其他"];
  const leftRoot = progressRootName(leftName);
  const rightRoot = progressRootName(rightName);
  const rootDiff = rootOrder.indexOf(leftRoot) - rootOrder.indexOf(rightRoot);
  if (rootDiff) return rootDiff;

  if (leftRoot === "四级" && rightRoot === "四级") {
    const cet4Type = (name) => /^四级核心(?:\s|$)/.test(name) ? 0 : (/^四级听力(?:\s|$)/.test(name) ? 1 : (/^四级翻译(?:\s|$)/.test(name) ? 2 : 3));
    const typeDiff = cet4Type(leftName) - cet4Type(rightName);
    if (typeDiff) return typeDiff;
  }

  const leftSeq = progressGroupSequence(leftName);
  const rightSeq = progressGroupSequence(rightName);
  if (leftSeq !== rightSeq) return leftSeq - rightSeq;
  return String(leftName).localeCompare(String(rightName), "zh-CN", { numeric: true, sensitivity: "base" });
}

function progressCet4SectionName(groupName = "") {
  const name = canonicalProgressGroupName(groupName);
  if (/^四级核心(?:\s|$)/.test(name)) return "四级核心";
  if (/^四级听力(?:\s|$)/.test(name)) return "四级听力";
  if (/^四级翻译(?:\s|$)/.test(name)) return "四级翻译";
  if (/^四级(?:\s|$)/.test(name)) return "普通四级词库";
  return "";
}

function renderGroupProgress() {
  renderFocusProgressDashboard();
  renderGroupProgressLegacy();
}

function renderFocusProgressDashboard() {
  const box = document.getElementById("focusGroupProgress");
  if (!box) return;
  box.innerHTML = ["word", "phrase"].map(kind => {
    const words = state.words.filter(word => (isPhraseWord(word) ? "phrase" : "word") === kind);
    const store = focusTrackSnapshot(kind);
    const progress = store.reviewProgress || {};
    const learned = words.filter(word => Number(progress[word.id]?.stage ?? -1) >= 0 || progress[word.id]?.status === "chopped" || (progress[word.id]?.history || []).some(entry => entry.focusMode === "choiceReverse")).length;

    const due = words.filter(word => { const pr=progress[word.id]; return pr && pr.status !== "chopped" && Number(pr.stage) < REVIEW_STEPS.length-1 && pr.nextReviewAt && new Date(pr.nextReviewAt) <= nowDate(); }).length;
    const viewedIds = new Set(Object.values(store.daily || {}).flatMap(plan => Object.values(plan.completedGroups || {}).flatMap(record => record.ids || [])));
    const viewed = words.filter(word => viewedIds.has(String(word.id))).length;
    const percent = words.length ? Math.round(learned / words.length * 100) : 0;
    return `<article class="group-card"><strong>${kind === "word" ? "单词" : "短语"} · ${words.length} 条</strong><div class="progress-bar"><div class="progress-fill" style="width:${percent}%"></div></div><p>两关已练 ${learned}/${words.length} · 已看 ${viewed} · 到期 ${due}</p><button type="button" class="secondary-button" data-focus-kind-open="${kind}">继续专注学习</button></article>`;
  }).join("");
}

function renderGroupProgressLegacy() {
  const groups = new Map();
  state.words.forEach((word) => {
    wordGroupNames(word).forEach((rawName) => {
      const name = canonicalProgressGroupName(rawName);
      if (!groups.has(name)) groups.set(name, []);
      if (!groups.get(name).some((item) => item.id === word.id)) groups.get(name).push(word);
    });
  });

  if (!groups.size) {
    els.groupProgress.innerHTML = `<div class="group-card"><strong>暂无分组</strong><p>导入 Word List 后会显示进度</p></div>`;
    return;
  }

  const modeName = PROGRESS_MODE_LABELS[state.practiceMode] || "当前模式";
  const rootNames = ["全部", ...Array.from(new Set([...groups.keys()].map(progressRootName))).filter(Boolean)];
  if (!rootNames.includes(progressGroupFilter)) progressGroupFilter = "全部";
  const rootEntries = [...groups.entries()]
    .filter(([name]) => progressGroupFilter === "全部" || progressRootName(name) === progressGroupFilter)
    .sort(([leftName], [rightName]) => progressGroupCompare(leftName, rightName));
  const cet4Sections = ["四级核心", "四级翻译", "普通四级词库"];
  if (!cet4Sections.includes(progressCet4Filter)) progressCet4Filter = "四级核心";
  const shownEntries = progressGroupFilter === "四级"
    ? rootEntries.filter(([name]) => progressCet4SectionName(name) === progressCet4Filter)
    : rootEntries;
  // 四级总进度仍统计整个四级大类；二级按钮只控制下面具体分组，避免一次铺满几十组。
  const shownWordsRaw = progressGroupFilter === "全部" ? state.words : rootEntries.flatMap(([, words]) => words);
  const shownWords = [...new Map(shownWordsRaw.map((word) => [word.id, word])).values()];
  const learnedAll = shownWords.filter((word) => modeProgress(word).stage >= 0).length;
  const matureAll = shownWords.filter((word) => statusOf(word) === "mature").length;
  const dueAll = shownWords.filter((word) => isDue(word)).length;
  const importantAll = shownWords.filter((word) => word.important).length;
  const allPercent = shownWords.length ? Math.round((learnedAll / shownWords.length) * 100) : 0;

  const tabs = `<div class="progress-folder-tabs">${rootNames.map((name) => `<button class="progress-folder-tab ${name === progressGroupFilter ? "active" : ""}" data-progress-filter="${escapeHTML(name)}" type="button">${escapeHTML(name)}</button>`).join("")}</div>`;
  const cet4Tabs = progressGroupFilter === "四级" ? `<div class="progress-cet4-tabs">${cet4Sections.map((name)=>`<button class="progress-cet4-tab ${name===progressCet4Filter?'active':''}" data-progress-cet4-filter="${escapeHTML(name)}" type="button">${escapeHTML(name)}</button>`).join('')}</div>` : '';
  const allGroupName = progressGroupFilter === "全部" ? "all" : `__root__${progressGroupFilter}`;
  const allCard = `
      <article class="group-card progress-summary-card${state.activeGroup === allGroupName ? " active" : ""}" data-group-action="study" data-group="${escapeHTML(allGroupName)}" data-root-group="${escapeHTML(progressGroupFilter)}">
        <strong>${escapeHTML(progressGroupFilter === "全部" ? "全部词库" : progressGroupFilter + " 总进度")}</strong>
        <div class="progress-bar"><div class="progress-fill" style="width:${allPercent}%"></div></div>
        <p>${learnedAll}/${shownWords.length} 已学 · 到期 ${dueAll} · 重点 ${importantAll} · 稳定 ${matureAll}</p>
        <button class="text-button" type="button">只背这一大类</button>
      </article>`;

  const activeExactGroup = activeRootGroupName(state.activeGroup) ? "" : canonicalProgressGroupName(state.activeGroup);
  const cards = shownEntries.map(([name, words]) => {
    const learned = words.filter((word) => modeProgress(word).stage >= 0).length;
    const mature = words.filter((word) => statusOf(word) === "mature").length;
    const due = words.filter((word) => isDue(word)).length;
    const important = words.filter((word) => word.important).length;
    const percent = Math.round((learned / words.length) * 100);
    return `
      <article class="group-card${activeExactGroup === name ? " active" : ""}" data-group-action="study" data-group="${escapeHTML(name)}">
        <strong>${escapeHTML(name)}</strong>
        <div class="progress-bar"><div class="progress-fill" style="width:${percent}%"></div></div>
        <p>${learned}/${words.length} 已学 · 到期 ${due} · 重点 ${important} · 稳定 ${mature}</p>
        <button class="text-button" type="button">只背本组</button>
      </article>`;
  }).join("");

  els.groupProgress.innerHTML = tabs + cet4Tabs + allCard + cards;
}

function activateModuleFromApp(name = "study") {
  const titleMap = { folder: "英语资料夹", spelling: "拼写训练", peppa: "小猪佩奇", study: "记忆训练", smart: "构词归类", review: "快速复习", browse: "全词浏览", progress: "学习进度", manage: "管理词库" };
  const target = titleMap[name] ? name : "study";
  document.querySelectorAll("[data-module-target]").forEach((button) => {
    button.classList.toggle("active", button.dataset.moduleTarget === target);
  });
  document.querySelectorAll("[data-module-section]").forEach((section) => {
    section.classList.toggle("active", section.dataset.moduleSection === target);
  });
  const main = document.querySelector(".workspace");
  if (main) main.dataset.activeModule = target;
  try {
    history.replaceState(null, "", `#${target}`);
  } catch {
    // hash update is cosmetic; training still works without it.
  }
  window.scrollTo({ top: 0, behavior: "smooth" });
}


const MASTERY_LEVELS = ["未学", "认识", "熟悉", "掌握", "稳定"];

function masteryIndex(level) {
  const index = MASTERY_LEVELS.indexOf(normalizeText(level));
  return index >= 0 ? index : 0;
}

function masteryClass(level) {
  return `mastery-${masteryIndex(level)}`;
}

function setMastery(word, level) {
  if (!MASTERY_LEVELS.includes(level)) {
    return;
  }
  if (level === "稳定" && translationSpellingInfo(word) && translationSpellingApproval !== word.id) {
    return withTranslationSpelling(word, () => setMastery(word, level));
  }
  if (level === "稳定" && !consumeTranslationSpelling(word, "remember")) return false;
  word.mastery = level;
  if (level === "稳定") {
    word.status = "mature";
  }
  word.updatedAt = new Date().toISOString();
  saveWords();
  render();
  showToast(`已设为：${level}`);
}

function choiceOptionsFor(word) {
  const seed = normalizeText(word.term).split("").reduce((sum, char) => sum + char.charCodeAt(0), 0);
  const candidates = state.words
    .filter((item) => item.id !== word.id && normalizeText(item.term))
    .map((item, index) => ({ item, score: Math.abs((index * 37 + seed) % 997) }))
    .sort((a, b) => a.score - b.score)
    .slice(0, 3)
    .map((entry) => entry.item);
  const options = [word, ...candidates].slice(0, 4);
  return options
    .map((item, index) => ({ item, sortKey: (seed + index * 113) % 389 }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((entry) => entry.item);
}

function answerChoice(word, selectedTerm) {
  const correct = normalizeSpelling(selectedTerm) === normalizeSpelling(word.term);
  if (correct && translationSpellingInfo(word) && translationSpellingApproval !== word.id) {
    return withTranslationSpelling(word, () => answerChoice(word, selectedTerm));
  }
  state.choiceResult = { selectedTerm, correct };
  state.answerVisible = true;
  const completedAt = new Date();
  if (!correct) {
    word.important = true;
    word.errorReason = word.errorReason || "忘记中文";
  }
  recordMemoryMetric(word, "recognition", correct);
  state.pendingRatingMeta = { wordId: word.id, skipMetric: true, mode: "choice" };
  recordModeHistory(word, {
    time: completedAt.toISOString(),
    result: correct ? "choice-correct" : "choice-wrong",
    nextReviewAt: modeProgress(word).nextReviewAt || "",
  }, "choiceZhToEn");
  if (correct) {
    rememberReviewUndo(word, "remember");
    if (scheduleNext(word, modeProgress(word, "choiceZhToEn").stage < 0 ? "new" : "remember", { completedAt, silent: true }) === false) return false;
  }
  word.updatedAt = completedAt.toISOString();
  saveWords();
  renderActiveCard();
  showToast(correct ? "选对了，自动进入下一个" : "已加入重点词");
  if (correct) {
    window.setTimeout(() => {
      if (state.choiceResult?.correct) {
        state.answerVisible = false;
        resetTypingState();
        chooseActiveWord(true);
        render();
      }
    }, 550);
  }
}


function isCet4CoreFamilyScope() {
  const root = activeRootGroupName(state.activeGroup);
  if (root === "四级核心") return true;
  return /^四级核心(?:\s|$)/.test(activeGroupDisplayName(state.activeGroup));
}

function cet4CoreFamilyCompare(a, b) {
  const af = Number(a?.coreFamilyOrder || 999);
  const bf = Number(b?.coreFamilyOrder || 999);
  if (af !== bf) return af - bf;
  const ar = Number(a?.coreRelationOrder || 99);
  const br = Number(b?.coreRelationOrder || 99);
  if (ar !== br) return ar - br;
  const ai = Number(a?.coreItemOrder || 999);
  const bi = Number(b?.coreItemOrder || 999);
  if (ai !== bi) return ai - bi;
  return String(a?.term || "").localeCompare(String(b?.term || ""), "en", { sensitivity: "base" });
}

function cet4CoreFamilyMembers(word) {
  const family = normalizeText(word?.coreFamily);
  if (!family) return [];
  return state.words
    .filter((item) => item?.source === "四级核心" && normalizeText(item?.coreFamily) === family)
    .sort(cet4CoreFamilyCompare);
}

function renderCet4CoreFamilyContext(word) {
  if (word?.source !== "四级核心" || !normalizeText(word?.coreFamily)) return "";
  // B101：后面的跨词族关联筛选会使用 family。B095-B100 漏掉了这个局部变量，
  // 一旦评分后下一词恰好是四级核心词，renderActiveCard() 就会抛 ReferenceError，
  // 从而被主卡片按钮异常保护捕获，用户看到“按钮执行失败”并误以为没有前进。
  const family = normalizeText(word.coreFamily);
  const members = cet4CoreFamilyMembers(word);
  if (!members.length) return "";
  const groups = [];
  members.forEach((item) => {
    const relation = normalizeText(item.coreRelation) || "关联词";
    let group = groups.find((entry) => entry.relation === relation);
    if (!group) {
      group = { relation, items: [] };
      groups.push(group);
    }
    if (!group.items.some((entry) => normalizeSpelling(entry.term) === normalizeSpelling(item.term))) group.items.push(item);
  });
  const familyOrder = Number(word.coreFamilyOrder || 0);
  const familyName = normalizeText(word.coreFamily) || "词族";
  const familyLabel = `${familyOrder > 0 ? String(familyOrder).padStart(2, "0") + " " : ""}${familyName}`;
  const currentRelation = normalizeText(word.coreRelation) || "关联词";
  const crossReferences = (state.words || []).filter((item) => item?.source === "四级核心" && normalizeText(item?.coreFamily) !== family && Array.isArray(item?.coreCrossLinks) && item.coreCrossLinks.some((link) => normalizeText(link?.family) === family));
  return `<details class="cet4-core-family-study">
    <summary><b>${escapeHTML(familyLabel)}</b><span>当前：${escapeHTML(currentRelation)}</span><em>同族 ${members.length} 条</em></summary>
    <div class="cet4-core-family-study-groups">
      ${groups.map((group) => `<div class="cet4-core-family-study-group"><strong>${escapeHTML(group.relation)}</strong><div>${group.items.map((item) => `<span class="${item.id === word.id ? "is-current" : ""}">${escapeHTML(item.term)}</span>`).join("")}</div></div>`).join("")}
      ${crossReferences.length ? `<div class="cet4-core-family-study-group"><strong>跨词族关联</strong><div>${crossReferences.map((item) => `<span>${escapeHTML(item.term)}</span>`).join("")}</div></div>` : ""}
    </div>
  </details>`;
}

function studyMeaningForWord(word) {
  if (word?.meaningEditedAt && normalizeText(word.meaning)) return normalizeText(word.meaning);
  const activeTopic = normalizeText(state?.activeGroup || "");
  const topicMeaning = normalizeText(word?.topicMeanings?.[activeTopic] || "");
  if (topicMeaning) return topicMeaning;
  if ((word?.source === "四级核心" || activeTopic.startsWith("四级核心")) && normalizeText(word?.coreMeaning)) {
    return normalizeText(word.coreMeaning);
  }
  return normalizeText(word?.meaning || "") || "未填中文";
}

function splitAllMeaningSegments(text) {
  return normalizeText(text || "")
    .split(/[；;。]/)
    .map((item) => normalizeText(item).replace(/^[,，、:：\s]+/, ""))
    .filter(Boolean);
}

function renderCet4CoreAllMeaning(text) {
  const parts = splitAllMeaningSegments(text);
  if (!parts.length) return `<p class="word-meaning">未填中文</p>`;
  return `<div class="cet4-core-all-meaning">
    <div class="cet4-core-all-meaning-title">全部词义</div>
    ${parts.map((part) => `<p>${escapeHTML(part)}</p>`).join("")}
  </div>`;
}

// Ordinary combinations remain read-only and outside the review queue.
const ordinaryStop=new Set("the a an of in on at for from by to and or as it its be is are was were have has had do did doing not that this these those there their one one's you your our we they he she his her with without into out up down over under through after before between across about along during while can will could would should must may more most very much some other such than all sth sb".split(" "));
function ordinaryCardExamples(word) {
  const projection=b239QueueProjection();
  if (!projection.examples) {
    const examples=new Map(), byKey=new Map();
    const stop=ordinaryStop;
    const keyOf=t=>inlineClozeKey(t).replace(/[.?!]+$/,"");
    for(const x of visibleStudyVocabulary(state.words)){
      const key=keyOf(x.term);
      if(key && !stop.has(key)) byKey.set(key,x.id);
    }
    for(const x of state.words){
      if(!projection.archived.has(x.id)||b239QueueRules().get(x.id)?.[1]) continue;
      const key=keyOf(x.term), tokens=key.split(" ");
      if(tokens.length<2||tokens.length>7||!/^[a-z' -]+$/.test(key)||/[?!。]$/.test(x.term)) continue;
      const ids=new Set();
      for(let i=0;i<tokens.length;i++){
        for(let j=i+1;j<=tokens.length;j++){
          const term=tokens.slice(i,j).join(" ");
          if(term===key || stop.has(term))continue;
          const id=byKey.get(term);
          if(id && (j===i+1 || i===0)) ids.add(id);
        }
      }
      for(const id of ids){
        if(!examples.has(id))examples.set(id,new Map());
        examples.get(id).set(key,x);
      }
    }
    projection.examples=examples;
  }
  const rows=new Map(projection.examples.get(word.id)||[]);
  for(const x of Object.values(word.mergedPracticeHistory||{})){
    if(x.imported && x.ordinaryExample) rows.set(inlineClozeKey(x.term),x);
  }
  return [...rows.values()];
}

function renderCardSidebar(word,view,conceal) {
  const panel=els.todaySceneMemory;
  if(!panel||state.practiceMode!=="card"||conceal)return;
  const examples=ordinaryCardExamples(word);
  const imported=Object.values(word.mergedPracticeHistory||{}).filter(x=>x.imported && x.fixedExample);
  const extra=state.answerVisible ? view.extra || "" : imported.map(x=>x.term+" · "+x.meaning).join("\n");
  const phrases=compactCardPhrase(word,extra,examples);
  if(!phrases&&!examples.length)return;
  const rows=examples.map(x=>`<div class="example-row"><strong>${escapeHTML(x.term)}</strong><br>${escapeHTML(x.meaning)}</div>`).join("");
  panel.insertAdjacentHTML("afterbegin",`<section class="word-links">${phrases}${rows ? '<h3>常见组合</h3>'+rows : ''}</section>`);
  panel.hidden=false;
  panel.setAttribute("aria-label","当前词搭配和图片记忆");
  if(!panel.dataset.boundExamples){
    panel.dataset.boundExamples="1";
    panel.addEventListener("click",togglePhraseBlank);
  }
}

function togglePhraseBlank(event){
  const blank=event.target.closest("[data-phrase-answer]");
  if(!blank)return false;
  event.stopPropagation();
  const open=blank.classList.toggle("is-revealed");
  blank.setAttribute("aria-expanded",String(open));
  blank.textContent=open?blank.dataset.phraseAnswer:"____";
  return true;
}

function compactCardPhrase(word, text, examples=[]) {
  const related = b239QueueProjection().collocations.get(word.id) || [];
  const fixed=Object.values(word.mergedPracticeHistory||{}).filter(x=>x.imported && x.fixedExample);
  const lines = [...related.concat(fixed).map(x => x.term + " · " + x.meaning), ...text.replace(/^搭配[：:]\s*/, "").split(/[\n；;。！？]|(?<!\bsb|\bsth)(?<=[.!?])\s+(?=[A-Z])/)];
  const seen = new Set(examples.map(x=>inlineClozeKey(x.term))), items = [];
  for (const raw of lines) {
    const line = raw.trim().replace(/\s+/g," ");
    const key = line.split("·")[0].trim().toLowerCase();
    if (!key || seen.has(key) || line.length > 95 || line.split(" ").length > 13 || /_{2,}/.test(line)) continue;
    if (key === word.term.toLowerCase() || (text.length > 110 && !related.length && !fixed.length && !key.includes(word.term.toLowerCase()))) continue;
    seen.add(key);
    const item = inlineClozeFor({term:key});
    if (!item) { items.push(escapeHTML(line)); continue; }
    const blanks = item.parts.map((part,i)=>escapeHTML(part)+(i<item.answers.length
      ? `<button type="button" class="inline-cloze-blank" data-phrase-answer="${escapeHTML(item.answers[i])}" aria-label="核对搭配" aria-expanded="false">____</button>` : "")).join("");
    const gloss=line.includes("·") ? line.slice(line.indexOf("·")) : "";
    items.push(blanks + " " + escapeHTML(gloss));
  }
  if (!items.length) return "";
  return `<div data-primary-collocation><h3>搭配</h3>${items.map(item=>`<div class="example-row">${item}</div>`).join("")}</div>`;
}

function practiceView(word) {
  const safeMeaning = studyMeaningForWord(word);
  const safeTerm = word.term || "未命名";
  const phrase = b239CollocationText(word);

  if (GRAMMAR_PRACTICE_MODES.has(state.practiceMode)) {
    return {
      prompt: PROGRESS_MODE_LABELS[state.practiceMode] || "语法训练",
      target: safeTerm,
      hidden: "先完成当前判断",
      answer: safeMeaning,
      extra: "各训练模式独立记录进度",
    };
  }

  if (state.practiceMode === "threeStep") {
    return {
      prompt: "三步背诵",
      target: safeTerm,
      hidden: "先看英文，再点开中文和例句",
      answer: safeMeaning,
      extra: phrase ? `例句 / 搭配：${phrase}` : (word.note ? `备注：${word.note}` : ""),
    };
  }

  if (state.practiceMode === "choiceZhToEn") {
    return {
      prompt: "中文选英文",
      target: safeMeaning,
      hidden: "先选答案，再查看结果",
      answer: safeTerm,
      extra: phrase ? `搭配：${phrase}` : "",
    };
  }

  if (state.practiceMode === "multiMeaning") {
    return {
      prompt: "一词多义专项",
      target: safeTerm,
      hidden: "多义词释义已盖住",
      answer: safeMeaning,
      extra: phrase ? `常见搭配：${phrase}` : "重点看不同语境下的意思",
    };
  }

  if (state.practiceMode === "rareMeaning") {
    return {
      prompt: "熟词僻义专项",
      target: safeTerm,
      hidden: "考试义 / 僻义已盖住",
      answer: safeMeaning,
      extra: word.note ? `备注：${word.note}` : (phrase ? `搭配：${phrase}` : "不要只记最常见意思"),
    };
  }

  if (state.practiceMode === "fixedPhrase") {
    return {
      prompt: "固定搭配速记",
      target: phrase || safeTerm,
      hidden: "搭配含义已盖住",
      answer: phrase ? `${safeTerm}：${safeMeaning}` : safeMeaning,
      extra: phrase ? `固定搭配：${phrase}` : "暂无搭配，建议后续补充",
    };
  }

  if (state.practiceMode === "spellingWeak") {
    return {
      prompt: "拼写易错专项",
      target: safeMeaning,
      hidden: "英文已盖住",
      answer: safeTerm,
      extra: phrase ? `搭配：${phrase}` : "只刷拼错、模糊、重点里的拼写弱项",
    };
  }

  if (state.practiceMode === "dictationWeak") {
    return {
      prompt: "听写错词本",
      target: "先听读音，再把易错词拼出来",
      hidden: "答案已盖住",
      answer: safeTerm,
      extra: state.answerVisible ? safeMeaning : "",
    };
  }

  if (state.practiceMode === "forms") {
    return {
      prompt: "动词变形拼写",
      target: safeTerm,
      hidden: "三单 / 过去式 / 过去分词已盖住",
      answer: verbFormsAnswerText(word),
      extra: safeMeaning,
    };
  }

  if (state.practiceMode === "spell") {
    const pattern = new RegExp(escapeRegExp(safeTerm), "ig");
    const hintPhrase = phrase && pattern.test(phrase) ? phrase.replace(pattern, "____") : phrase;
    return {
      prompt: "看提示，拼出英文",
      target: safeMeaning,
      hidden: "输入英文后检查",
      answer: safeTerm,
      extra: hintPhrase ? `搭配提示：${hintPhrase}` : "",
    };
  }

  if (state.practiceMode === "dictation") {
    return {
      prompt: "听读音，拼写英文",
      target: "先听读音，再把单词或短语拼出来",
      hidden: "答案已盖住",
      answer: safeTerm,
      extra: state.answerVisible ? safeMeaning : "",
    };
  }

  if (state.practiceMode === "zhToEn") {
    return {
      prompt: "看中文，拼出英文",
      target: safeMeaning,
      hidden: "英文已盖住",
      answer: safeTerm,
      extra: phrase ? `搭配：${phrase}` : "",
    };
  }

  if (state.practiceMode === "phrase") {
    const pattern = new RegExp(escapeRegExp(safeTerm), "i");
    const blanked = phrase && pattern.test(phrase) ? phrase.replace(pattern, "____") : (phrase || safeMeaning);
    return {
      prompt: "搭配填空",
      target: blanked,
      hidden: "答案已盖住",
      answer: safeTerm,
      extra: safeMeaning,
    };
  }

  if (state.practiceMode === "enToZh") {
    return {
      prompt: "看英文，说中文",
      target: safeTerm,
      hidden: "中文已盖住",
      answer: safeMeaning,
      extra: phrase ? `搭配：${phrase}` : "",
    };
  }

  return {
    prompt: "卡片记忆",
    target: safeTerm,
    hidden: "释义已盖住",
    answer: safeMeaning,
    extra: phrase ? `搭配：${phrase}` : "",
  };
}

function renderVerbFormsBox(word) {
  if (state.practiceMode !== "forms") {
    return "";
  }
  const forms = verbForms(word);
  const drafts = state.formDrafts;
  const result = state.formResult;
  const answer = result ? `
    <div class="forms-summary ${result.correct ? "is-correct" : "is-wrong"}">
      ${result.correct ? "三个变形都拼对了" : `正确答案：${escapeHTML(verbFormsAnswerText(word))}`}
    </div>` : "";
  return `
    <div class="spell-box verb-forms-box">
      <div class="form-result-grid">
        <label>
          <span>三单</span>
          <input data-form-input="third" type="text" value="${escapeHTML(drafts.third)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="请输入三单">
        </label>
        <label>
          <span>过去式</span>
          <input data-form-input="past" type="text" value="${escapeHTML(drafts.past)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="请输入过去式">
        </label>
        <label>
          <span>过去分词</span>
          <input data-form-input="participle" type="text" value="${escapeHTML(drafts.participle)}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="请输入过去分词">
        </label>
      </div>
      <div class="spell-actions">
        <button class="primary-button" data-card-action="check-forms" type="button">检查变形</button>
        <button class="secondary-button" data-card-action="clear-spelling" type="button">重写</button>
        <button class="secondary-button audio-button" data-card-action="speak" type="button">播放原词</button>
      </div>
      <p>三个都填对才算通过；不规则词可以在添加单词时手动填准。</p>
      ${answer}
    </div>`;
}

function renderSpellingBox(word) {
  if (!["spell", "dictation", "spellingWeak", "dictationWeak"].includes(state.practiceMode)) {
    return "";
  }
  const result = state.spellingResult;
  const value = escapeHTML(state.spellingDraft);
  const feedback = result ? `
    <div class="spell-feedback ${result.correct ? "is-correct" : "is-wrong"}">
      ${state.practiceMode === "spell" ? `正确拼写：${escapeHTML(word.term)}。先看清差异，再按 Enter 进入下一词；本题会稍后重测。` : (result.correct ? "拼对了，再按一次 Enter 直接记住" : `拼错了，正确答案：${escapeHTML(word.term)}；再按一次 Enter 记为忘了`)}
    </div>` : "";
  const isDictationMode = ["dictation", "dictationWeak"].includes(state.practiceMode);
  const hint = isDictationMode
    ? "听不清可以点“播放读音”，不会就点显示答案。"
    : (state.practiceMode === "spell" ? "Enter 检查：首次独立拼对直接下一词；拼错先看反馈，再按 Enter，10分钟后重测。看过答案再改对不算独立通过。" : "第一次 Enter 检查；拼对后再按 Enter 直接记住，拼错后再按 Enter 记为忘了。");
  return `
    <div class="spell-box">
      <label>
        <span>${["dictation", "dictationWeak"].includes(state.practiceMode) ? "听写输入" : "拼写输入"}</span>
        <input data-spell-input type="text" value="${value}" autocomplete="off" autocapitalize="none" spellcheck="false" placeholder="在这里输入英文">
      </label>
      <div class="spell-actions">
        <button class="primary-button" data-card-action="check-spelling" type="button">检查拼写</button>
        <button class="secondary-button" data-card-action="clear-spelling" type="button">重写</button>
        <button class="secondary-button audio-button" data-card-action="speak" type="button">播放读音</button>
      </div>
      <p>${hint}</p>
      ${feedback}
    </div>`;
}


function renderThreeStepBox(word, view) {
  const step = Number(state.revealStep || 0);
  const meaning = step >= 1 ? `<div class="three-step-reveal"><b>中文释义</b><p>${escapeHTML(view.answer)}</p></div>` : `<div class="answer-mask">第2步：中文已盖住</div>`;
  const examples = step >= 2 ? `<div class="three-step-reveal"><b>例句 / 搭配 / 备注</b><p>${escapeHTML(view.extra || word.note || "暂无例句，后续可继续补")}</p></div>` : `<div class="answer-mask">第3步：例句和备注已盖住</div>`;
  return `
    <div class="three-step-box">
      <div class="three-step-head"><span class="step-dot active">1</span><span class="step-dot ${step >= 1 ? "active" : ""}">2</span><span class="step-dot ${step >= 2 ? "active" : ""}">3</span></div>
      ${meaning}
      ${examples}
      <div class="spell-actions">
        <button class="primary-button" data-card-action="next-reveal" type="button">${step < 1 ? "显示中文" : (step < 2 ? "显示例句" : "已全部显示")}</button>
        <button class="secondary-button" data-card-action="reset-reveal" type="button">重新盖住</button>
      </div>
    </div>`;
}

function renderChoiceBox(word) {
  const options = choiceOptionsFor(word);
  const result = state.choiceResult;
  return `
    <div class="choice-box">
      <p class="choice-tip">根据中文释义选出正确英文。</p>
      <div class="choice-grid">
        ${options.map((option, index) => {
          const selected = result && normalizeSpelling(result.selectedTerm) === normalizeSpelling(option.term);
          const correct = normalizeSpelling(option.term) === normalizeSpelling(word.term);
          const klass = result ? (correct ? "is-correct" : (selected ? "is-wrong" : "")) : "";
          return `<button class="choice-option ${klass}" data-card-action="choice:${encodeURIComponent(option.term)}" type="button"><span>${String.fromCharCode(65 + index)}.</span>${escapeHTML(option.term)}</button>`;
        }).join("")}
      </div>
      ${result ? `<div class="choice-result ${result.correct ? "is-correct" : "is-wrong"}">${result.correct ? "选对了" : `选错了，正确答案：${escapeHTML(word.term)}`}</div>` : ""}
    </div>`;
}

function posOptionClass(result, option, correctValue) {
  if (!result) return "";
  if (option === correctValue) return "is-correct";
  if (option === result.selected) return "is-wrong";
  return "";
}

function grammarChoiceButtons(labels, actionPrefix, correctValue, result, columns = "") {
  return Object.entries(labels).map(([value, label]) => {
    const klass = posOptionClass(result, value, correctValue);
    const disabled = result ? "disabled" : "";
    return `<button class="pos-choice-button ${columns} ${klass}" data-card-action="${actionPrefix}:${value}" type="button" ${disabled}>${label}</button>`;
  }).join("");
}

function grammarResultHTML(result, correctLabel, word) {
  if (!result || result.step !== "done") return "";
  const hint = result.correct ? "" : `<small>${escapeHTML(suffixHint(word))}</small>`;
  return result.correct
    ? `<div class="pos-result is-correct">回答正确：${escapeHTML(correctLabel || result.answerLabel || "")}</div>`
    : `<div class="pos-result is-wrong">回答错误，正确答案：${escapeHTML(correctLabel || result.answerLabel || "")}${hint}</div>`;
}


const CONTEXT_REVIEW_STOP_WORDS = new Set([
  "the", "and", "for", "with", "from", "that", "this", "these", "those", "have", "has", "had", "was", "were", "will", "would", "could", "should", "into", "onto", "than", "then", "when", "where", "what", "which", "while", "about", "after", "before", "during", "their", "there", "they", "them", "your", "you", "our", "ours", "his", "her", "hers", "its", "are", "is", "am", "been", "being", "can", "may", "might", "must", "not", "but", "because", "also", "very", "more", "most", "some", "any", "each", "every", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"
]);

function contextVocabularyReviewWords(word, sentence) {
  const target = normalizeText(word?.term || "").toLowerCase();
  const source = ` ${normalizeText(sentence).toLowerCase().replace(/[’‘`]/g, "'")} `;
  const matches = [];
  const seen = new Set();
  state.words.forEach((candidate) => {
    const term = normalizeText(candidate?.term || "").toLowerCase().replace(/[’‘`]/g, "'");
    if (!term || term === target || seen.has(term) || CONTEXT_REVIEW_STOP_WORDS.has(term)) return;
    if (term.length < 3 && !term.includes(" ")) return;
    const escaped = escapeRegExp(term).replace(/\\\s+/g, "\\s+");
    if (!new RegExp(`(^|[^a-z0-9'’-])${escaped}(?=$|[^a-z0-9'’-])`, "i").test(source)) return;
    seen.add(term);
    const progress = modeProgress(candidate, "card");
    matches.push({
      term: candidate.term,
      meaning: meaningSegments(candidate.meaning || candidate.phrase || "")[0] || "",
      important: Boolean(candidate.important),
      learned: Number(progress.stage) >= 0,
      length: term.length,
    });
  });
  return matches
    .sort((a, b) => Number(b.important) - Number(a.important) || Number(b.learned) - Number(a.learned) || b.length - a.length)
    .slice(0, 5);
}

function currentContextView(word) {
  const presenter = window.WordContextPresenter;
  if (!presenter || typeof presenter.viewFor !== "function") return null;
  const answered = Boolean(state.answerVisible || state.posQuizResult);
  const policy = presenter.contextPolicy(state.practiceMode, answered, state.revealStep);
  const view = presenter.viewFor(word, {
    index: state.contextIndex,
    concealed: policy.concealed,
  });
  return view?.available ? { view, policy } : null;
}

function renderContextCard(word) {
  const current = currentContextView(word);
  if (!current) return "";
  const { view, policy } = current;
  const study = contextStudyEntry(word, view)?.value || {};
  const markLabel = study.marked ? "★ 已标记" : "☆ 标记句子";
  const reviewCount = Number(study.reviewCount) || 0;

  if (!state.contextExpanded || !policy.showSentence) {
    const locked = !policy.showSentence;
    return `
      <section class="memory-context-card is-collapsed ${locked ? "is-locked" : ""}" aria-label="单词语境">
        <div class="memory-context-head">
          <div>
            <span>语境记忆</span>
            <small>${locked ? "完成当前答题后才可展开" : `${view.count} 个专升本语境 · 默认收起`}</small>
          </div>
          <button class="memory-context-expand" type="button" data-card-action="context-toggle" ${locked ? "disabled" : ""}>${locked ? "答题后展开" : "手动展开"}</button>
        </div>
      </section>`;
  }

  const sentenceTarget = view.sentence.concealed
    ? `<span class="memory-context-cloze">${view.sentence.target}</span>`
    : `<mark>${view.sentence.target}</mark>`;
  const translation = policy.showTranslation
    ? `<p class="memory-context-translation">${view.translation}</p>`
    : `<p class="memory-context-translation is-hidden">答题后显示中文译文</p>`;
  const sense = policy.showTranslation && view.sense
    ? `<span class="memory-context-sense">${view.sense}</span>`
    : "";
  const navigation = view.count > 1 ? `
    <div class="memory-context-nav" aria-label="切换语境">
      <button type="button" data-card-action="context-prev" aria-label="上一个语境">‹</button>
      <span>${view.index + 1} / ${view.count}</span>
      <button type="button" data-card-action="context-next" aria-label="下一个语境">›</button>
    </div>` : "";
  const kindLabel = view.contextKind === "metalinguistic-fallback" ? "表达说明" : "专升本语境";
  const reviewWords = contextVocabularyReviewWords(word, view.sentenceText);
  const reviewHTML = reviewWords.length ? `
    <div class="memory-context-review-words">
      <b>本句同时复习词库词</b>
      <div>${reviewWords.map((item) => `<span><strong>${escapeHTML(item.term)}</strong>${item.meaning ? ` · ${escapeHTML(item.meaning)}` : ""}</span>`).join("")}</div>
    </div>` : `<div class="memory-context-review-words is-empty"><b>本句重点</b><span>先理解目标词，再切换下一条语境反复复习。</span></div>`;

  return `
    <section class="memory-context-card ${view.contextKind === "metalinguistic-fallback" ? "is-fallback" : ""}" aria-label="单词语境">
      <div class="memory-context-head">
        <div>
          <span>语境记忆 · ${kindLabel}</span>
          <small>${reviewCount ? `已复习 ${reviewCount} 次` : "首次复习"}</small>
        </div>
        <div class="memory-context-head-actions">
          ${navigation}
          <button class="memory-context-mark ${study.marked ? "is-marked" : ""}" type="button" data-card-action="context-mark">${markLabel}</button>
          <button class="memory-context-collapse" type="button" data-card-action="context-toggle">收起</button>
        </div>
      </div>
      <p class="memory-context-sentence">${view.sentence.before}${sentenceTarget}${view.sentence.after}</p>
      ${translation}
      ${reviewHTML}
      <div class="memory-context-meta">
        <span>${escapeHTML(view.posLabel)}</span>
        <span>${escapeHTML(view.levelLabel)}</span>
        ${sense}
      </div>
    </section>`;
}

function highlightedContextSentence(word, sentence) {
  const term = normalizeText(word?.term || "");
  if (!term) return escapeHTML(sentence);
  const re = new RegExp(`(${escapeRegExp(term)})`, "ig");
  return escapeHTML(sentence).replace(re, "<mark>$1</mark>");
}

function renderPosClassificationCard(word) {
  const mode = state.practiceMode;
  const result = state.posQuizResult;
  const sourceHint = wordSources(word).join(" / ") || "当前词库";
  let title = PROGRESS_MODE_LABELS[mode] || "语法训练";
  let question = "";
  let note = "";
  let resultText = "";
  let displayMeaning = meaningWithoutPosLabels(word);

  if (mode === "posClassify") {
    const correctPos = primaryTargetPos(word);
    const buttons = grammarChoiceButtons(POS_CLASSIFY_LABELS, "pos-choice", correctPos, result?.kind === "pos" ? result : null);
    question = `<div class="pos-question-block"><h4>请选择正确词性</h4><p>判断当前主要义项：名词、动词、数词、形容词或副词。</p><div class="pos-choice-grid pos-five-grid">${buttons}</div></div>`;
    resultText = grammarResultHTML(result, POS_CLASSIFY_LABELS[correctPos], word);
    note = "多词性词会按词库中最先出现的主要义项训练；标注冲突的词自动跳过。";
  } else if (mode === "nounCountability") {
    const correctValue = nounCountability(word);
    const buttons = grammarChoiceButtons(NOUN_COUNT_LABELS, "noun-choice", correctValue, result?.kind === "noun" ? result : null, "noun-count-button");
    question = `<div class="pos-question-block"><h4>这个名词属于哪一类？</h4><p>按当前主要义项判断可数性。</p><div class="pos-choice-grid noun-count-grid">${buttons}</div></div>`;
    resultText = grammarResultHTML(result, NOUN_COUNT_LABELS[correctValue], word);
    note = "同一个词在不同含义下可数性可能不同，系统按当前词库释义判断。";
  } else if (mode === "verbTransitivity") {
    const correctValue = verbTransitivity(word);
    const buttons = grammarChoiceButtons(VERB_TRANSITIVITY_LABELS, "verb-choice", correctValue, result?.kind === "verb" ? result : null);
    question = `<div class="pos-question-block"><h4>这个动词属于哪一类？</h4><p>判断及物性或特殊动词类型。</p><div class="pos-choice-grid verb-type-grid">${buttons}</div></div>`;
    resultText = grammarResultHTML(result, VERB_TRANSITIVITY_LABELS[correctValue], word);
    note = "答案包括：及物、不及物、两者均可、系动词、助动词和情态动词。";
  } else if (mode === "wordFamily") {
    const family = wordFamilyMembers(word);
    const options = [word, ...family.filter((item) => item.id !== word.id)].slice(0, 4);
    while (options.length < 4) {
      const filler = state.words.find((item) => !options.some((option) => option.id === item.id) && primaryTargetPos(item) && !isPhraseWord(item));
      if (!filler) break;
      options.push(filler);
    }
    options.sort((a, b) => a.term.localeCompare(b.term));
    const buttons = options.map((item) => {
      const value = item.id;
      const klass = posOptionClass(result?.kind === "family" ? result : null, value, word.id);
      const disabled = result ? "disabled" : "";
      return `<button class="pos-choice-button ${klass}" data-card-action="family-choice:${escapeHTML(value)}" type="button" ${disabled}>${escapeHTML(item.term)}<small>${escapeHTML(POS_CLASSIFY_LABELS[primaryTargetPos(item)] || "")}</small></button>`;
    }).join("");
    displayMeaning = meaningWithoutPosLabels(word);
    question = `<div class="pos-question-block"><h4>根据释义选择正确词形</h4><p>同一词族中注意名词、动词、形容词和副词形式。</p><div class="pos-choice-grid">${buttons}</div></div>`;
    resultText = grammarResultHTML(result, word.term, word);
    note = `同词族参考：${family.slice(0, 6).map((item) => item.term).join(" / ")}`;
  } else if (mode === "posContext") {
    const correctPos = primaryTargetPos(word);
    const sentence = contextSentenceFor(word);
    displayMeaning = highlightedContextSentence(word, sentence);
    const buttons = grammarChoiceButtons(POS_CLASSIFY_LABELS, "context-choice", correctPos, result?.kind === "context" ? result : null);
    question = `<div class="pos-question-block"><h4>判断标记词在句中的词性</h4><p class="context-sentence">${displayMeaning}</p><div class="pos-choice-grid pos-five-grid">${buttons}</div></div>`;
    displayMeaning = meaningWithoutPosLabels(word);
    resultText = grammarResultHTML(result, POS_CLASSIFY_LABELS[correctPos], word);
    note = "根据句中位置判断，不只依赖词尾。";
  }

  const contextCard = mode === "posContext" && !result ? "" : renderContextCard(word);
  els.activeCard.innerHTML = `
    <div class="pos-training-card">
      <div class="pos-training-head">
        <span class="pos-training-badge">${escapeHTML(title)}</span>
        <span class="pos-training-source">${escapeHTML(sourceHint)}</span>
      </div>
      <h3 class="pos-training-term">${escapeHTML(word.term)}</h3>
      <p class="pos-training-meaning">${escapeHTML(displayMeaning)}</p>
      ${contextCard}
      ${question}
      ${resultText}
      <div class="pos-training-actions">
        <button class="secondary-button" data-card-action="pos-speak" type="button">播放读音</button>
        <button class="secondary-button" data-card-action="pos-skip" type="button">跳过本题</button>
      </div>
      <p class="pos-training-note">${escapeHTML(note)}</p>
    </div>`;
}

function renderMasteryBox(word) {
  const level = normalizeText(word.mastery || "未学");
  return `
    <div class="mastery-box ${masteryClass(level)}">
      <div class="mastery-title"><span>掌握等级</span><b>${escapeHTML(level)}</b></div>
      <div class="mastery-buttons">
        ${MASTERY_LEVELS.map((item) => `<button class="mini-pill ${item === level ? "active" : ""}" data-card-action="set-mastery:${escapeHTML(item)}" type="button">${escapeHTML(item)}</button>`).join("")}
      </div>
    </div>`;
}


function compactMeaningParts(word) {
  const raw = normalizeText(word?.meaning || word?.phrase || word?.note || "");
  if (!raw) return [];
  const posRegex = /\b(?:exclamation|modal|aux|prep|pron|conj|det|num|adj|adv|vt|vi|n|v|int|art)\./gi;
  const matches = [...raw.matchAll(posRegex)].map((match) => ({ label: match[0], index: match.index }));
  const cleanDefinition = (text) => normalizeText(text)
    .replace(/^[\s:：,，;；、.。/／-]+/, "")
    .split(/[；;，,、。]/)
    .map((item) => normalizeText(item).replace(/^\(?[^\u4e00-\u9fa5A-Za-z0-9]+/, ""))
    .find(Boolean) || "";
  const normalizeLabels = (labels) => {
    const seen = new Set();
    return labels
      .map((label) => normalizeText(label).toLowerCase())
      .filter((label) => {
        if (!label || seen.has(label)) return false;
        seen.add(label);
        return true;
      })
      .join("/");
  };
  const parts = [];
  if (!matches.length) {
    const fallback = cleanDefinition(raw);
    return fallback ? [{ label: "释义", text: fallback }] : [];
  }
  let pendingLabels = [];
  for (let i = 0; i < matches.length; i += 1) {
    const start = matches[i].index;
    const end = i + 1 < matches.length ? matches[i + 1].index : raw.length;
    const segment = raw.slice(start, end);
    const labels = [...segment.matchAll(posRegex)].map((match) => match[0]);
    const afterLabel = segment.replace(new RegExp(`^(?:\\s|/|／|、|,|，|;|；|和|及|or|and|${labels.map(escapeRegExp).join("|")})+`, "i"), "");
    const definition = cleanDefinition(afterLabel);
    if (!definition) {
      pendingLabels.push(...labels);
      continue;
    }
    const label = normalizeLabels([...pendingLabels, ...labels]) || "释义";
    pendingLabels = [];
    if (!parts.some((item) => item.label === label && item.text === definition)) {
      parts.push({ label, text: definition });
    }
    if (parts.length >= 4) break;
  }
  return parts;
}

function renderPreviousWordHint() {
  const previous = state.reviewUndo?.word;
  if (!previous) return "";
  const parts = compactMeaningParts(previous);
  if (!parts.length) return "";
  return `
    <div class="previous-word-hint">
      <span class="previous-word-label">上一个</span>
      <b>${escapeHTML(previous.term || "上一词")}</b>
      <span>${parts.map((part) => `${escapeHTML(part.label)} ${escapeHTML(part.text)}`).join(" · ")}</span>
    </div>`;
}

function extractWordPhonetic(word) {
  const cached = window.PronunciationSupport?.local(word?.term);
  if (cached) return cached;
  const direct = String(word?.phonetic || word?.ipa || '').trim();
  if (direct && /^[A-Za-zɑɒæʌɔəɜː:ɪiʊuɛeɡθðʃʒŋˈˌ'`.\-\s()r]+$/.test(direct)) return `/${direct}/`;
  const candidates = [word?.phonetic, word?.ipa, word?.pronunciation, word?.note, word?.phrase]
    .filter(Boolean)
    .map((value) => String(value));
  for (const value of candidates) {
    const match = value.match(/\/[A-Za-zɑɒæʌɔəɜː:ɪiʊuɛeɡθðʃʒŋˈˌ\'`\.\-\s\(\)r]+\//);
    if (match && match[0].length >= 4 && match[0].length <= 180) {
      return match[0].replace(/\s+/g, " ").trim();
    }
  }
  return "";
}

function renderAudioButton(label, action, phonetic) {
  return `<button class="secondary-button audio-button phonetic-audio" data-card-action="${escapeHTML(action)}" type="button" aria-label="${escapeHTML(label)}朗读"><span>${escapeHTML(label)}</span></button>`;
}

function memoryChunksOf(word) {
  return (Array.isArray(word?.memoryChunks) ? word.memoryChunks : [])
    .map((item) => ({
      text: normalizeText(item?.text || item),
      meaning: normalizeText(item?.meaning || ""),
      kind: normalizeText(item?.kind || "memory"),
    }))
    .filter((item) => item.text)
    .slice(0, 2);
}

function renderMemoryChunks(word) {
  const chunks = memoryChunksOf(word);
  if (!chunks.length) return "";
  return `<details class="memory-chunks-v52 memory-chunks-v53" aria-label="高频词组和记忆语块">
    <summary><span>高频词组 · 记忆语块（可选）</span><small>需要时再展开</small></summary>
    <div class="memory-chunks-list-v52">
      ${chunks.map((item, index) => `<div class="memory-chunk-v52"><b>${index + 1}</b><span>${escapeHTML(item.text)}</span>${item.meaning ? `<em>${escapeHTML(item.meaning)}</em>` : ""}</div>`).join("")}
    </div>
  </details>`;
}

function renderImageMemory(word, options = {}) {
  const api = window.WordMemoryImageMemory;
  if (!api?.build || !api?.render) return "";
  const scene = api.build(word);
  // B069：只有已经制作并接入的正式场景图才允许显示，未配图词不生成通用占位图。
  if (!scene?.customScene || !scene?.asset) return "";
  return api.render(word, options) || "";
}

function renderTodaySceneMemory(word) {
  if(!document.getElementById("word-links-style")){
    const css=document.createElement("style");
    css.id="word-links-style";
    css.textContent=`
    .hero-workbench .word-links{padding:6px 8px;color:#21453b;overflow-wrap:anywhere}
    .word-links h3{font:700 17px/1.5 system-ui;color:#126654;margin:4px 0 8px}
    .word-links .example-row{padding:10px 0;border-top:1px solid #dce9e3;font-size:16px;line-height:1.55}
    .word-links .example-row strong{font-size:18px}
    .word-links .inline-cloze-blank{font-size:inherit;min-width:3em;padding:1px 5px}
    .hero-workbench > #todaySceneMemory:not([hidden]){display:block}
    @media(min-width:1121px){
      .hero-workbench > .schedule-panel{display:flex;flex-direction:column;overflow:hidden;box-sizing:border-box}
      .hero-workbench > .schedule-panel > .time-ladder{min-height:0;overflow-y:auto}
      .hero-workbench > #todaySceneMemory{max-height:80vh;overflow-y:auto}
    }`;
    document.head.append(css);
  }
  if (!els.todaySceneMemory) return;
  const image = word && state.practiceMode !== "threeStep" && state.answerVisible
    ? renderImageMemory(word, { open: true })
    : "";
  const showScene = Boolean(image);
  els.todaySceneMemory.innerHTML = image;
  els.todaySceneMemory.hidden = !showScene;
  els.todaySceneMemory.classList.toggle("showing-official-scene", showScene);
  els.todaySceneMemory.closest(".hero-workbench")?.classList.toggle("has-official-scene", showScene);
}

function memoryChunksPlain(word) {
  const chunks = memoryChunksOf(word);
  return chunks.map((item, index) => `语块${index + 1}：${item.text}${item.meaning ? `（${item.meaning}）` : ""}`).join("\n");
}

function renderLayeredMeaning(answerText) {
  const parts = splitAllMeaningSegments(answerText);
  if (parts.length <= 1) {
    return `<p class="word-meaning">${escapeHTML(answerText)}</p>`;
  }
  const labels = ["核心义", "常考义", "扩展义"];
  return `<div class="meaning-layers">${parts.map((part, index) => `<p><b>${labels[index] || "补充义"}</b><span>${escapeHTML(part)}</span></p>`).join("")}</div>`;
}

function renderErrorReasonBox(word) {
  if (!state.answerVisible && !word.important) return "";
  const reasons = ["忘记中文", "拼写不熟", "相似词混了", "听音不熟", "一词多义", "搭配没记住"];
  const current = normalizeText(word.errorReason || "");
  return `<div class="error-reason-box"><span>错词原因</span>${reasons.map((reason) => `<button class="mini-pill ${current === reason ? "active" : ""}" data-card-action="set-error-reason:${escapeHTML(reason)}" type="button">${escapeHTML(reason)}</button>`).join("")}</div>`;
}


function renderAbilityBox(word) {
  const summary = wordAbilitySummary(word);
  const statText = (stat) => stat.correct || stat.wrong ? `${stat.correct}对 / ${stat.wrong}错` : "暂无测试";
  return `<div class="ability-dual-box" aria-label="认识度与拼写度">
    <div><span>认识度</span><b>${summary.recognition.score}</b><em>${summary.recognitionLabel}</em><small>${statText(summary.recognition)}</small><i style="--ability:${summary.recognition.score}%"></i></div>
    <div><span>拼写度</span><b>${summary.spelling.score}</b><em>${summary.spellingLabel}</em><small>${statText(summary.spelling)}</small><i style="--ability:${summary.spelling.score}%"></i></div>
  </div>`;
}

function renderPlainListCard() {
  const queue = getQueue().slice(0, 14);
  if (!queue.length) {
    els.activeCard.innerHTML = `<div class="empty-card"><div><h3>纯文字速刷暂无单词</h3><p>切换到新词记忆、全部抽查或只背不会的继续。</p></div></div>`;
    return;
  }
  els.activeCard.innerHTML = `
    <div class="plain-speed-card">
      <div class="plain-speed-head"><h3>纯文字速刷</h3><p>一屏多词，适合快速过重点和到期词。</p></div>
      <div class="plain-speed-list">
        ${queue.map((word) => `<article class="plain-speed-row" data-id="${escapeHTML(word.id)}"><b>${escapeHTML(word.term)}</b><span>${escapeHTML(word.source === "四级核心" ? studyMeaningForWord(word) : (meaningSegments(word.meaning)[0] || word.meaning || word.phrase || "未填释义"))}</span><em>${priorityOf(word)}级</em><div><button data-card-action="studyword:${escapeHTML(word.id)}:remember" class="primary-button" type="button">记完</button><button data-card-action="studyword:${escapeHTML(word.id)}:fuzzy" class="secondary-button" type="button">模糊</button><button data-card-action="studyword:${escapeHTML(word.id)}:forgot" class="danger-button" type="button">忘了</button></div></article>`).join("")}
      </div>
    </div>`;
}

// B227: adapt only the existing card presentation. Original word IDs and ratings remain unchanged.
function inlineClozeKey(term) {
  return String(term || "").normalize("NFKC").replace(/’/g, "'").trim().toLowerCase().replace(/\s+/g, " ");
}
const reviewedModalCloze = {
  "they may be at home": {parts:["They ", " be at home."], answers:["may"], hint:"他们可能在家。考查可能性推测。", curated:true},
  "they must be at home": {parts:["They ", " be at home."], answers:["must"], hint:"他们一定在家。考查有把握的肯定推测。", curated:true},
};
const reviewedClozePromptFixes = {
  "run out of": {
    "parts": [
      "run ",
      " supplies"
    ],
    "answers": [
      "out of"
    ],
    "hint": "用完补给。"
  },
  "in the charge of": {
    "parts": [
      "in ",
      " charge of the manager"
    ],
    "answers": [
      "the"
    ],
    "hint": "由经理负责。留意主动负责与由某人负责的结构区别。"
  },
  "it was + 时间段 + before...": {
    "parts": [
      "It was two hours ",
      " the rescue team arrived."
    ],
    "answers": [
      "before"
    ],
    "hint": "两个小时后救援队才到。"
  },
  "it will be + 时间段 + before...": {
    "parts": [
      "It will be two weeks ",
      " the shop opens."
    ],
    "answers": [
      "before"
    ],
    "hint": "还要过两周商店才开业。"
  },
  "it was + 时间点 + when...": {
    "parts": [
      "It was seven o'clock ",
      " I got home."
    ],
    "answers": [
      "when"
    ],
    "hint": "我到家时是七点。这里的七点是当时的钟点。"
  },
  "it was + 时间状语 + that...": {
    "parts": [
      "It was at seven o'clock ",
      " I got home."
    ],
    "answers": [
      "that"
    ],
    "hint": "我正是在七点到家的。考查强调句。"
  }
};
function inlineClozeFor(word) {
  if (state.practiceMode !== "card" || !word) return null;
  const entries = window.InlineClozeData;
  const key = inlineClozeKey(word.term);
  const modalKey = key.replace(/\.$/, "");
  if (Object.hasOwn(reviewedModalCloze, modalKey)) return reviewedModalCloze[modalKey];
  const entry = entries && Object.hasOwn(entries, key) ? entries[key] : null;
  if (Object.hasOwn(reviewedClozePromptFixes,key)) return {...entry,...reviewedClozePromptFixes[key],curated:true};
  if (entry?.curated === true) return entry;
  const focus = {"protect a against b":"against","it was evening before...":"before","it was evening when...":"when","it will be three years before...":"before","as far as i can remember":"far","it will be long before...":"before","it was long before...":"before","to one's astonishment":"to","hit sb. in the face":"in","as far as i can see":"far","name a as b":"as","agree to sth.":"to","hope to be done":"be done","in my view":"in","so + adj. + that":"that","so + adv. + that":"that","have no idea how to do sth.":"how","be known to":"to","the key to success":"to","the key to solving the problem":"solving","at a price of":"at","be thankful for sth.":"for","have trouble with sth.":"with","have problems with sth.":"with","be of great help":"of","be of no use":"of","be of no value":"of","at a low price":"at","to one's amazement":"to","to one's satisfaction":"to","to one's disappointment":"to","to one's sorrow":"to","be confident of":"of","be confident that + 从句":"that","apologize for doing sth.":"doing","against the rules":"against","the key to doing sth.":"doing","a way for sb to do sth":"to","to one's embarrassment":"to","two pieces of advice":"pieces","a friend of hers":"hers","to one's delight":"to","in one's sixties":"in","two pieces of bread":"pieces","at my aunt's":"at","a piece of advice":"piece","a friend of mine":"mine","be of great value to":"to","play the piano":"the","be connected to":"to","be confident about":"about","waste time on sth":"on","there is nothing wrong with":"with","put sth. to good use":"to","pat sb. on the back":"on","be surrounded with":"with",
    "be involved in doing sth.":"doing","warn sb. against doing sth.":"against",
    "talk sb. out of doing sth.":"out of","talk sb. into doing sth.":"into",
    "ask sb. not to do sth.":"not to","warn sb. not to do sth.":"not to",
    "be similar in":"in","be similar to":"to","be equipped for":"for","be equipped with":"with",
    "for fear of":"of","for fear that":"that","be different in":"in","be different from":"from",
    "break away":"away","break away from":"from","be busy doing sth.":"doing","be busy with sth.":"with",
    "be worthy of being done":"of being","be worthy to be done":"to be","be worth doing":"doing",
    "be used to doing":"doing","be used to do sth.":"do","have difficulty (in) doing sth.":"doing",
    "have difficulty with sth.":"with","be ready to do":"to","be afraid that...":"that",
    "be surprised that...":"that","be made into":"into","be made by":"by","be made from":"from",
    "be made of":"of","be made for":"for","be made in":"in","be used as":"as","be used for":"for"
  };
  if (!Object.hasOwn(focus,key) && entry?.answers?.length && entry.parts?.length === entry.answers.length+1) {
    const restored = entry.parts.map((part,i)=>part+(entry.answers[i] || "")).join("");
    if (inlineClozeKey(restored) === key && /[a-z]{2}/i.test(entry.parts.join(" ")) &&
        entry.answers.every(a=>/^(?:to|in|of|for|on|with|up|at|as|out|from|by|about|into|that|under|off|over|against|beyond|down|after|between|away|through|around|when|but|behind|aside|without|out of|up to|up with)$/i.test(a))) return entry;
  }
  if (!Object.hasOwn(focus,key)) return null;
  const token=focus[key], pos=key.lastIndexOf(token);
  return {parts:[key.slice(0,pos),key.slice(pos+token.length)],answers:[token],hint:word.meaning || ""};
}
function inlineClozeHint(word, item) {
  let hint = item.curated ? item.hint : (studyMeaningForWord(word) || item.hint);
  if (!/[\u4e00-\u9fff]/.test(hint || "")) hint = item.hint;
  // A bilingual gloss can contain the missing English word; conceal that token as well.
  for (const token of item.answers.flatMap(a => a.match(/[a-z]+/gi) || [])) {
    hint = String(hint || "").replace(new RegExp("\\b" + escapeRegExp(token) + "\\b", "gi"), "____");
  }
  return hint;
}
function renderInlineClozePrompt(item) {
  return item.parts.map((part, index) => escapeHTML(part) + (index < item.answers.length
    ? `<button type="button" class="inline-cloze-blank${state.answerVisible ? " is-revealed" : ""}" data-card-action="show" aria-label="${state.answerVisible ? "隐藏答案" : "显示答案"}" aria-expanded="${state.answerVisible}">${state.answerVisible ? escapeHTML(item.answers[index]) : "____"}</button>` : "")).join("");
}
function renderInlineClozeRelated(item) {
  if (!state.answerVisible || !item.related?.length) return "";
  const related = item.related.map(key => window.InlineClozeData?.[key]).filter(Boolean);
  if (!related.length) return "";
  return `<details class="inline-cloze-related"><summary>同类搭配对比（不计入本次评分）</summary>${related.map(other => `<div><b>${escapeHTML(other.term)}</b><span>${escapeHTML(other.hint)}</span></div>`).join("")}</details>`;
}

function renderActiveCard() {
  const word = activeWord();
  renderTodaySceneMemory(word);
  if (!word) {
    const manualInspectionDone = state.mode === "all" && !state.sprint.active && !state.quickSession.active;
    const message = manualInspectionDone ? "本轮手动抽查已完成" : (GRAMMAR_PRACTICE_MODES.has(state.practiceMode) && state.words.length ? "当前分组没有可训练词条" : (state.practiceMode === "forms" && state.words.length ? "当前没有可练的动词变形" : (state.words.length ? "现在没有到期词" : "先加入第一批单词")));
    const detail = manualInspectionDone ? "本轮评分过的词已全部跳过；这不代表它们重新到期。需要重新抽查时，再点一次“手动抽查”。" : (GRAMMAR_PRACTICE_MODES.has(state.practiceMode) && state.words.length ? "当前模式会自动跳过不符合条件或标注不明确的词条；可切换到“全部”或其他词库" : (state.practiceMode === "forms" && state.words.length ? "短语不会进入变形练习；可以切换 Word List 或添加单个动词" : (state.words.length ? "切到“新词记忆”或“手动抽查”继续" : "把你发来的单词和短语放进词库")));
    els.activeCard.innerHTML = `
      <div class="empty-card">
        <div>
          <h3>${message}</h3>
          <p>${detail}</p>
          <button class="primary-button" data-card-action="new-mode">新词记忆</button>
        </div>
      </div>`;
    return;
  }

  const progress = activeModeProgress(word);
  const status = statusOf(word);
  if (GRAMMAR_PRACTICE_MODES.has(state.practiceMode)) {
    renderPosClassificationCard(word);
    return;
  }
  if (state.practiceMode === "plainList") {
    renderPlainListCard();
    return;
  }
  const typingMode = ["spell", "dictation", "forms", "spellingWeak", "dictationWeak"].includes(state.practiceMode);
  const hidePhoneticForSpelling = ["spell", "dictation", "spellingWeak", "dictationWeak"].includes(state.practiceMode);
  const letters = typingMode ? [] : word.term.replace(/[^a-zA-Z]/g, "").slice(0, 9).split("");
  const ribbon = typingMode
    ? (state.practiceMode === "forms" ? "<span>F</span><span>O</span><span>R</span><span>M</span>" : "<span>S</span><span>P</span><span>E</span><span>L</span><span>L</span>")
    : (letters.length ? letters.map((letter) => `<span>${escapeHTML(letter)}</span>`).join("") : "<span>W</span><span>O</span><span>R</span><span>D</span>");
  const view = practiceView(word);
  const cloze = inlineClozeFor(word);
  const concealCloze = cloze && !state.answerVisible;
  const manualInspectionHint = state.mode === "all" && !state.sprint.active && !state.quickSession.active
    ? '<p class="translation-required-label">手动抽查：本轮已评分的词不会重复；它不等于到期复习。</p>'
    : "";
  const contextCard = concealCloze ? "" : renderContextCard(word);
  const cet4CoreFamilyContext = concealCloze ? "" : renderCet4CoreFamilyContext(word);
  const choiceBox = state.practiceMode === "choiceZhToEn" ? renderChoiceBox(word) : "";
  const previousHint = renderPreviousWordHint();
  const phonetic = extractWordPhonetic(word);
  const threeStepBox = state.practiceMode === "threeStep" ? renderThreeStepBox(word, view) : "";
  const answer = state.practiceMode === "threeStep" ? "" : (state.answerVisible
    ? renderLayeredMeaning([...new Set([...splitAllMeaningSegments(view.answer), ...splitAllMeaningSegments(word.meaning)])].join("；"))
    : `<div class="answer-mask">${escapeHTML(cloze ? "先回想空格，再核对答案" : view.hidden)}</div>`);
  const extra = state.practiceMode === "threeStep" ? "" : (state.answerVisible && view.extra ? `<p class="word-phrase">${escapeHTML(view.extra)}</p>` : "");
  renderCardSidebar(word,view,concealCloze);
  const note = state.practiceMode === "threeStep" ? "" : (state.answerVisible && word.note ? `<p class="word-note">备注：${escapeHTML(word.note)}</p>` : "");
  const memoryChunksBox = state.practiceMode === "threeStep" ? "" : (state.answerVisible ? renderMemoryChunks(word) : "");
  const important = word.important ? `<p class="important-line">重点词</p>` : "";
  const masteryBox = renderMasteryBox(word);
  const errorReasonBox = renderErrorReasonBox(word);
  const abilityBox = renderAbilityBox(word);
  const spellingBox = state.practiceMode === "forms" ? renderVerbFormsBox(word) : renderSpellingBox(word);
  const undoDisabled = state.reviewUndo ? "" : "disabled";
  const quickActions = `
    <div class="quick-review-actions action-grid-v59 action-grid-v61">
      <button class="primary-button" data-card-action="remember" type="button">${state.practiceMode === "card" ? (state.answerVisible ? "回想正确，下一词" : (cloze ? "回想好了，核对答案" : "回想好了，核对词义")) : (state.practiceMode === "spell" ? (state.spellingResult ? (state.spellingHadError || state.spellingHintUsed ? "看过答案，稍后再测" : "确认并继续") : "检查拼写") : (progress.stage < 0 ? "记完" : "会了"))}</button>
      <button class="secondary-button" data-card-action="fuzzy" type="button">模糊</button>
      <button class="secondary-button meaning-button" data-card-action="show" type="button">${state.answerVisible ? (cloze ? "隐藏答案" : "隐藏词义") : (cloze ? "显示答案" : "显示词义")}</button>
      <button class="secondary-button" data-card-action="undo-review" type="button" ${undoDisabled}>撤回上一个</button>
      ${renderAudioButton("美音", "speak", phonetic)}
      <button class="danger-button" data-card-action="forgot" type="button">忘了</button>
      <span class="action-spacer" aria-hidden="true"></span>
      ${renderAudioButton("英音", "speak-uk", phonetic)}
      <span class="action-spacer" aria-hidden="true"></span>
    </div>`;

  els.activeCard.innerHTML = `
    <div class="card-top">
      <div class="card-study-layout">
        <div class="card-study-main">
          ${typingMode ? `<div class="letter-ribbon">${ribbon}</div>` : ""}
          ${previousHint}
          <p class="quiz-prompt">${escapeHTML(view.prompt)}</p>
          ${manualInspectionHint}
          ${translationSpellingInfo(word) ? '<p class="translation-required-label">四级翻译 · 记完需拼写通过</p>' : ''}
    <div class="word-term-row">
            <h3 class="${state.practiceMode === "card" || state.practiceMode === "enToZh" ? "word-term" : "quiz-target"}${cloze ? " inline-cloze-term" : ""}">${cloze ? renderInlineClozePrompt(cloze) : escapeHTML(view.target)}</h3>
            <button class="auto-uk-toggle${state.settings.autoBritishNext ? " is-on" : ""}" data-card-action="toggle-auto-uk" type="button" aria-pressed="${state.settings.autoBritishNext ? "true" : "false"}" title="拼写模式答对后播放当前词；普通卡片进入下一词时播放英音">英音自动：${state.settings.autoBritishNext ? "开" : "关"}</button>
          </div>
          ${cloze ? `<p class="inline-cloze-hint">${escapeHTML(inlineClozeHint(word, cloze))}</p>${state.answerVisible ? `<p class="inline-cloze-original">原词条：${escapeHTML(word.term)}</p>` : ""}` : ""}
          ${hidePhoneticForSpelling || concealCloze ? "" : (phonetic ? `<p class="word-phonetic-line">${escapeHTML(phonetic)}</p>` : `<p class="word-phonetic-line" data-ipa-term="${escapeHTML(word.term)}"></p>`)}
          ${contextCard}
          ${cet4CoreFamilyContext}
          
          ${quickActions}
    <button class="secondary-button" data-card-action="remove-word" type="button">移除这个词</button>
    <div id="pronunciationStatus" class="pronunciation-status"><span data-pronunciation-message role="status" aria-live="polite"></span><button type="button" class="secondary-button" data-pronunciation-retry data-card-action="speak-system-us" hidden>重试系统语音</button></div>
          ${spellingBox}
          ${choiceBox}
          ${threeStepBox}
          ${answer}
          ${cloze ? renderInlineClozeRelated(cloze) : ""}
          ${state.practiceMode === "card" && state.answerVisible && !PUBLIC_VIEWER_SLUG ? '<button class="secondary-button" data-card-action="edit-meaning" type="button">修改中文意思</button>' : ""}
          ${state.practiceMode === "card" ? "" : extra}
          ${note}${state.answerVisible ? window.review14?.detail(word)||"" : ""}
        </div>
      </div>
      ${memoryChunksBox}
      ${important}
      ${abilityBox}
      ${errorReasonBox}
      ${masteryBox}
      <p class="next-line">下次：${formatDateTime(progress.nextReviewAt)} · ${statusLabel(status)}</p>
    </div>
    <div class="card-bottom">
      <div class="stage-track">${(["card", "spell"].includes(state.practiceMode) ? window.WordMemoryLearningPolicy.steps : REVIEW_STEPS).map((step, index) => `<span title="${escapeHTML(step.label)}" class="stage-dot${index <= progress.stage ? " active" : ""}"></span>`).join("")}</div>
      <div class="card-actions">
        <button class="secondary-button" data-card-action="toggle-important">${word.important ? "取消重点" : "标重点"}</button>
      </div>
    </div>`;

  updateGazeGuidePosition();

  // B058：卡片一出现就静默预热当前读音和下一词英音，减少点击后的网络等待。
  warmCurrentAndNextPronunciation(word);

  if (["dictation", "dictationWeak"].includes(state.practiceMode) && state.lastAutoSpokenId !== word.id) {
    state.lastAutoSpokenId = word.id;
    window.setTimeout(() => speakTerm(word.term, { silent: true, accent: "us" }), 120);
  }
}

function renderTimeline() {
  const todayWords = visibleStudyVocabulary(state.words)
    .filter(word => typeof isManuallyRemovedWord !== "function" || !isManuallyRemovedWord(word))
    .filter(isTodayReview)
    .filter(wordMatchesActiveGroup)
    .sort((a, b) => activeModeProgress(a).nextReviewAt.localeCompare(activeModeProgress(b).nextReviewAt));

  if (!todayWords.length) {
    els.todayTimeline.innerHTML = `<div class="time-slot"><strong>今天</strong><div><span>暂无安排</span></div></div>`;
    return;
  }

  els.todayTimeline.innerHTML = todayWords.slice(0, 18).map((word) => `
    <div class="time-slot">
      <strong>${formatTime(activeModeProgress(word).nextReviewAt)}</strong>
      <div>
        <span>${escapeHTML(word.term)}</span>
        <span>${escapeHTML(word.meaning || word.phrase || "未填释义")}</span>
      </div>
    </div>`).join("");
}

function b239QueueRules() {
  return b239QueueRules.data ||= new Map(Object.entries({"bf-docx-20261012-phrase-010":["human well-being","","","人类福祉；民生安康；民生安康\n人类福祉"],"bf-docx-phrase-20261025-041":["local community","","","当地社区"],"bf-docx-phrase-20261025-075":["living creature","","","生物"],"bf-docx-phrase-20261025-080":["physical and mental health","","","身心健康"],"study-phrases-20261123-aebddcedab0ee5":["high school students","","","高中生"],"study-phrases-20261123-e66c6275202813":["go to the beach","","","去海边"],"study-phrases-20261123-bf526304858f1b":["for vacation","","","去度假；度假时"],"study-phrases-20261123-4c14ade56a149f":["travel around Europe","","","周游欧洲"],"study-phrases-20261123-9b3ed88ae8752a":["meet global challenges","","","应对全球性挑战"],"study-phrases-20261123-372b6f4695c6d4":["global food security","","","全球粮食安全"],"bf-study-20261129-5":["rich flavors","","","丰富的口味"],"bf-study-20261129-8":["time pressure","","","时间压力"],"bf-study-20261129-10":["processed food","","","加工食品"],"bf-study-20261129-12":["eating patterns","","","饮食模式"],"bf-study-20261129-28":["mineral resources","","","矿产资源"],"bf-study-20261129-29":["pollution risks","","","污染风险"],"bf-study-20261129-42":["logical thinking","","","逻辑思维"],"bf-study-20261129-57":["consumer society","","","消费社会"],"bf-study-20261130-1":["family education","","","家庭教育"],"bf-study-20261130-2":["personality development","","","个性发展"],"bf-study-20261130-4":["growth path","","","成长历程"],"bf-study-20261130-6":["proper guidance","","","恰当引导"],"bf-study-20261130-8":["material rewards","","","物质奖励"],"bf-study-20261130-10":["patient understanding","","","耐心的理解"],"bf-study-20261130-11":["sincere support","","","真诚的支持"],"bf-study-20261130-15":["mental needs","","","心理需求"],"bf-study-20261130-22":["practical information","","","实用信息"],"bf-study-20261130-30":["outside news","","","外界新闻"],"bf-study-20261130-32":["information sources","","","信息来源"],"bf-study-20261130-36":["misleading remarks","","","误导性言论"],"bf-study-20261130-41":["professional knowledge","","","专业知识"],"bf-study-20261130-43":["various industries","","","各行各业"],"bf-study-20261130-48":["extra cost","","","额外支出"],"bf-study-20261130-61":["practical experience","","","实践经验"],"bf-study-20261130-68":["household objects","","","家居物品"],"bf-study-20261130-74":["unavoidable risks","","","难以避免的风险"],"bf-study-20261130-79":["trust problems","","","信任问题"],"bf-study-20261130-81":["individual sellers","","","个人卖家"],"bf-study-20261130-82":["hidden barriers","","","隐性障碍"],"bf-study-20261130-85":["consumer markets","","","消费市场"],"bf-study-20261130-88":["writing competence","","","写作能力"],"bf-study-20261130-116":["wedding ceremonies","","","婚礼仪式"],"bf-study-20261130-126":["social platforms","","","社交平台"],"bf-study-20261130-131":["learning resources","","","学习资源"],"bf-review-20261130-2":["long-lasting influence","","","持久影响"],"bf-review-20261130-3":["emotional confusion","","","情绪困惑"],"bf-review-20261130-7":["change greatly","","","变化很大"],"bf-review-20261130-8":["ordinary people","","","普通人"],"bf-review-20261130-12":["diverse information sources","","","多样的信息来源"],"bf-review-20261130-15":["constant updates","","","不断更新"],"bf-review-20261130-16":["enterprise management","","","企业管理"],"bf-review-20261130-18":["practical courses","","","实用课程"],"bf-review-20261130-19":["working skills","","","工作技能"],"bf-review-20261130-21":["training projects","","","培训项目"],"bf-review-20261130-26":["young consumers","","","年轻消费者"],"bf-review-20261130-27":["used books","","","用过的书籍"],"bf-review-20261130-36":["overall effects","","","总体影响"],"bf-review-20261130-41":["modern designs","","","现代设计"],"bf-review-20261130-63":["mental stability","","","情绪稳定"],"bf-review-20261130-68":["potential victims","","","潜在受害者"],"bf-review-20261130-71":["social well-being","","","社会福祉"],"bf-review-20261130-77":["younger generations","","","年轻一代"],"bf-review-20261130-83":["traditional crafts","","","传统工艺"],"bf-review-20261130-84":["modern transformation","","","现代转型"],"prov-gestures-20261130-15":["show feelings","","","表现情感"],"prov-gestures-20261130-35":["mean surprise","","","表示惊讶"],"prov-gestures-20261130-50":["older people","","","年长者"],"prov-gestures-20261130-51":["younger people","","","年轻人"],"prov-gestures-20261130-67":["different cultures","","","不同文化"],"prov-gestures-20261130-63":["facial expressions","","","面部表情"],"prov-gestures-20261130-71":["speak different languages","","","说不同的语言"],"prov-gestures-20261130-75":["understand each other","","","互相理解"],"prov-gestures-20261130-82":["express feelings","","","表达感情"],"prov-gestures-20261130-84":["the best title for this passage","","","本文最恰当的标题"],"prov-gestures-20261130-55":["according to the passage","","","根据文章"],"prov-gestures-20261130-77":["from this passage","","","从本文来看"],"bf-docx-phrase-010":["put forward some suggestions/advice","bf-docx-phrase-004","put forward","提出建议"],"bf-study-20261130-114":["focus on","bf-docx-phrase-20261027-020","focus on (doing) sth.","关注；专注于"],"study-phrases-20261123-eece8bb9e95e17":["relate to each other","bf-docx-20261013-phrase-013","relate to","彼此关联"],"bf-study-20261130-12":["pay too much attention to","bf-review-20261130-4","pay attention to","过于关注"],"bf-docx-20261016-phrase-012":["prefer doing A to doing B","bf-docx-20261016-phrase-020","prefer A to B","相比做B更喜欢做A"],"bf-docx-20261013-phrase-020":["play an important role in doing sth.","bf-review-20261130-24","play a role in","在……中扮演重要角色"],"bf-study-20261129-33":["play a decisive role in","bf-review-20261130-24","play a role in","在……中起决定性作用"],"bf-study-20261130-63":["play an irreplaceable role in","bf-review-20261130-24","play a role in","在……中起不可替代的作用"],"bf-study-20261130-69":["instead of doing sth.","bf-docx-phrase-20261025-031","instead of","而非做某事；而不是做……"],"bf-docx-phrase-20261025-013":["tell from","bf-study-20261130-35","tell A from B","区分；辨别"],"bf-docx-20261013-phrase-010":["belong to/with","study-phrases-20261123-36b5ac4e2e79a6","belong to","属于"],"prov-gestures-20261130-74":["never fail to do sth.","bf-docx-20261011-phrase-014","fail to do sth.","总能做某事"],"prov-gestures-20261130-38":["stretch out one’s tongue","prov-gestures-20261130-37","stretch out","伸出舌头"],"bf-review-20261130-85":["a small but growing number of","bf-study-20261130-19","a growing number of","数量不多但不断增加的"],"bf-study-20261130-76":["second-hand items","bf-review-20261130-25","second-hand goods","二手物品"],"bf-review-20261130-73":["in everyday life","bf-study-20261130-9","in daily life","在日常生活中"],"bf-docx-phrase-017":["spoken/oral English","","","英语口语"],"bf-docx-20261015b-phrase-008":["rural area(s)","","","农村地区"],"bf-docx-20261016-phrase-016":["economic growth","","","经济增长"],"bf-docx-phrase-20261025-042":["renewable resources","","","可再生资源"],"study-phrases-20261123-05992462937d5e":["a great success","","","一件大获成功的事"],"study-phrases-20261123-ff1f0084209050":["catch the early train","","","赶早班火车"],"study-phrases-20261123-1cb17163e0a023":["boarding school","","","寄宿学校"],"study-phrases-20261123-242623638a42bc":["exchange student","","","交换生"],"study-phrases-20261123-04ea34f4cc1e92":["on the Internet","","","在网上"],"study-phrases-20261123-80c0345df4fb06":["a second-hand car","","","一辆二手车"],"study-phrases-20261123-13192c4987bec7":["offer help","","","提供帮助"],"study-phrases-20261123-f93b0b6620032d":["gain a scholarship","","","获得奖学金"],"bf-study-20261129-11":["large intake of","","","大量摄入"],"bf-study-20261129-15":["in the early stage of","","","在……的早期阶段"],"bf-study-20261129-20":["large-scale promotion","","","大规模推广"],"bf-study-20261129-23":["relieve pressure","","","缓解压力"],"bf-study-20261129-25":["cannot be ignored","","","不可忽视"],"bf-study-20261129-37":["leave deep impressions","","","留下深刻印象"],"bf-study-20261129-46":["a piece of furniture","","","一件家具"],"bf-study-20261129-55":["limit the number of","","","限制……的数量"],"bf-study-20261129-71":["best-selling book","","","畅销书"],"bf-study-20261130-21":["ways of doing sth.","","","做某事的方式"],"bf-study-20261130-23":["over recent decades","","","近几十年来"],"bf-study-20261130-24":["forms of information media","","","信息媒介形式"],"bf-study-20261130-25":["information technology","","","信息技术"],"bf-study-20261130-38":["official information platforms","","","官方信息平台"],"bf-study-20261130-50":["long-term team development","","","团队长期发展"],"bf-study-20261130-52":["strengthen self-confidence","","","增强自信"],"bf-study-20261130-57":["real-world job demands","","","实际工作需求"],"bf-study-20261130-60":["short-term lectures","","","短期讲座"],"bf-study-20261130-62":["in real work situations","","","在实际工作场景中"],"bf-study-20261130-70":["consumption pattern","","","消费模式"],"bf-study-20261130-71":["waste of resources","","","资源浪费"],"bf-study-20261130-75":["in real transactions","","","在实际交易中"],"bf-study-20261130-84":["second-hand trade","","","二手交易"],"bf-study-20261130-86":["extracurricular reading","","","课外阅读"],"bf-study-20261130-87":["improve one’s vocabulary","","","扩大词汇量"],"bf-study-20261130-113":["offer new perspectives","","","提供新的视角"],"bf-study-20261130-119":["within families","","","在家族内部"],"bf-study-20261130-122":["in recent years","","","近年来"],"bf-study-20261130-130":["public library systems","","","公共图书馆系统"],"bf-study-20261130-150":["ease suffering","","","减轻痛苦"],"bf-review-20261130-1":["shape children’s personality development","","","影响孩子的个性发展"],"bf-review-20261130-5":["acquire parenting skills","","","掌握育儿技能"],"bf-review-20261130-6":["build closer relationships","","","建立更亲密的关系"],"bf-review-20261130-11":["understanding of the world","","","对世界的认识"],"bf-review-20261130-14":["judging habits","","","判断习惯"],"bf-review-20261130-22":["improve vocational competence","","","提高职业能力"],"bf-review-20261130-23":["staff-ability improvement","","","员工能力提升"],"bf-review-20261130-30":["the development of","","","……的发展"],"bf-review-20261130-31":["long-term extracurricular reading","","","长期课外阅读"],"bf-review-20261130-39":["be widely used","","","被广泛使用"],"bf-review-20261130-40":["for a long time","","","长期以来"],"bf-review-20261130-48":["for the past four years","","","在过去四年里"],"bf-review-20261130-50":["play an instrument","","","演奏乐器"],"bf-review-20261130-51":["plenty of practice","","","大量练习"],"bf-review-20261130-70":["promote social well-being","","","促进社会福祉"],"bf-review-20261130-74":["traditional folk art","","","传统民间艺术"],"bf-review-20261130-78":["hand-by-hand demonstration","","","手把手示范（截图原文）"],"bf-review-20261130-79":["cultural creative goods","","","文创商品"],"bf-review-20261130-88":["traditional Western treatments","","","传统西方疗法"],"prov-gestures-20261130-2":["express one’s feelings","","","表达自己的感情"],"prov-gestures-20261130-10":["in any language","","","在任何语言中"],"prov-gestures-20261130-12":["laughter or crying","","","笑或哭"],"prov-gestures-20261130-17":["show one’s teeth","","","露出牙齿"],"prov-gestures-20261130-21":["behavior patterns","","","行为模式"],"prov-gestures-20261130-24":["Chinese and English literature","","","中英文文学作品"],"prov-gestures-20261130-29":["be deeply shocked","","","深感震惊"],"prov-gestures-20261130-39":["stick out one’s tongue","","","伸舌头"],"prov-gestures-20261130-42":["in the same culture","","","在同一种文化中"],"prov-gestures-20261130-44":["understand and express feelings","","","理解和表达感情"],"prov-gestures-20261130-45":["experiments have shown that","","","实验已表明"],"prov-gestures-20261130-48":["on people’s faces","","","在人的脸上"],"prov-gestures-20261130-49":["studies show that","","","研究表明"],"prov-gestures-20261130-57":["what people’s gestures mean","","","人们手势的含义"],"prov-gestures-20261130-59":["describe one’s feelings","","","描述自己的感情"],"prov-gestures-20261130-60":["in words or gestures","","","用语言或手势"],"prov-gestures-20261130-64":["be misunderstood","","","被误解"],"prov-gestures-20261130-65":["people of different ages","","","不同年龄的人"],"prov-gestures-20261130-68":["people of different sexes","","","不同性别的人"],"prov-gestures-20261130-70":["people of different countries","","","不同国家的人"],"prov-gestures-20261130-66":["have different understanding","","","有不同的理解（截图措辞）"],"prov-gestures-20261130-72":["have different abilities to do sth.","","","做某事的能力各不相同"],"prov-gestures-20261130-73":["have the same understanding of","","","对……有相同的理解"],"prov-gestures-20261130-83":["more efficiently than","","","比……更高效"],"bf-docx-phrase-005":["promise sb. sth.","bf-docx-phrase-001","promise sth. to sb.","允诺某人某物"],"bf-docx-phrase-013":["buy sb. sth.","bf-docx-phrase-008","buy sth. for sb.","给某人买某物"],"bf-docx-20261011-phrase-002":["talk with sb.","bf-docx-20261011-phrase-004","talk to sb.","和某人交谈；与……交谈"],"bf-docx-20261015b-phrase-015":["have nothing in common","bf-docx-20261015b-phrase-013","in common","毫无共同之处"],"bf-docx-20261015b-phrase-016":["have sth. in common","bf-docx-20261015b-phrase-013","in common","有共同之处"],"bf-docx-20261015b-phrase-020":["have much in common","bf-docx-20261015b-phrase-013","in common","有不少共同点"],"bf-docx-20261016-phrase-013":["offer sth. to sb.","bf-docx-20261016-phrase-007","offer sb. sth.","给某人提供某物；v. 主动为某人提供某物；向某人提供某物"],"bf-docx-20261016-phrase-004":["provide sth. for sb.","bf-docx-20261016-phrase-001","provide sb. with sth.","给某人提供某物；为某人提供某物"],"bf-docx-20261016-phrase-017":["supply sth. to sb.","bf-docx-20261016-phrase-006","supply sb. with sth.","给某人提供某物"],"bf-study-20261129-63":["spend time doing sth.","bf-docx-20261015b-phrase-006","sb. spends time/money (in) doing sth.","花时间做某事"],"bf-study-20261130-28":["rely heavily on","bf-docx-phrase-20261027-036","rely on/upon (doing) sth.","高度依赖"],"bf-study-20261130-141":["become interested in","bf-docx-20261013-phrase-014","be interested in (doing) sth.","对……产生兴趣"],"bf-review-20261130-67":["the ability to do sth.","bf-docx-20261013-phrase-012","have the ability to do sth.","做某事的能力"],"bf-docx-20261011-phrase-020":["fly away","","","飞走"],"bf-docx-20261013-phrase-009":["have a rest","","","休息"],"bf-docx-20261015b-phrase-019":["raise money","","","筹款"],"study-phrases-20261123-e26ae45532e43a":["take a walk","","","散步"],"study-phrases-20261123-e72b8dbfc4ffe3":["by bus","","","乘公交车"],"bf-study-20261130-31":["be limited by","","","受……限制"],"bf-study-20261130-34":["face the challenge of","","","面临……的挑战"],"bf-study-20261130-40":["develop habits","","","养成习惯"],"bf-study-20261130-65":["become increasingly popular among","","","越来越受……欢迎"],"bf-study-20261130-72":["ease the pressure of","","","缓解……的压力"],"bf-study-20261130-121":["face the danger of","","","面临……的危险"],"bf-review-20261130-17":["for sb.","","","对某人而言"],"bf-review-20261130-42":["spread across","","","在……传播"],"bf-review-20261130-46":["grow more popular","","","越来越受欢迎"],"bf-review-20261130-47":["chairman of","","","……的主席"],"bf-review-20261130-59":["a vital part of","","","……至关重要的一部分"],"bf-review-20261130-66":["move far beyond","","","远远超出"],"bf-review-20261130-75":["with a history of","","","已有……的历史"],"prov-gestures-20261130-4":["be understood in different ways","","","被以不同方式理解"],"prov-gestures-20261130-5":["in different ways","","","以不同的方式"],"prov-gestures-20261130-19":["this is probably because","","","这可能是因为"],"prov-gestures-20261130-56":["can hardly do sth.","","","几乎无法做某事"],"prov-gestures-20261130-58":["be sure what sb. means","","","确定某人的意思"],"prov-gestures-20261130-62":["most of the people","","","大多数人"],"prov-gestures-20261130-69":["in a different way","","","以不同方式"],"4aa7aa37-295a-42f8-85b0-6dd52b9cbb88":["defects","linked-word-g2v65g","defect","n. 缺点；缺陷；瑕疵；故障；v. 叛逃"],"linked-word-1m1ske":["lies","c9f2a944-0f67-4782-8531-ea906635001d","lie","n. 谎言, 假象, 位置\nvi. 躺着, 说谎, 位于, 展现, 存在, 停泊\nvt. 谎骗"],"linked-word-1lezi3f":["regarded","linked-word-19la6kq","regard","n. 关心, 注意, 尊敬, 关系, 问候\nvt. 视为, 注意, 考虑, 和...有关, 看待\nvi. 注视, 注意"],"linked-word-j0u8ae":["changing","d0d2bed4-994e-4956-a512-b2b134dfd927","change","v. 交换；兑换；改变（change的ing形式）"],"linked-word-1uxasbl":["saves","1f005762-96b7-427f-8257-b038740e2499","save","n. 救球\nvt. 解救, 挽救, 储蓄, 保存, 节省, 保留\nvi. 挽救, 节省, 救球\nprep. 除...之外\n[计] 保存"],"linked-word-1u8mb2k":["debated","linked-word-vkujs0","debate","n. 辩论, 讨论\nv. 争论, 辩论"],"linked-word-139o5uk":["fears","linked-word-1ky4oav","fear","n. 恐惧；担心"],"linked-word-ptxkps":["scenes","b7104301-f318-40b2-931b-d62e01bd9d70","scene","场面；景象"],"linked-word-1mhrhwb":["directions","linked-word-1pzrnmy","direction","n. 指示；方向；用法说明书（direction的复数形式）"],"linked-word-1iibvy5":["affairs","3025a76a-8055-4dca-8069-5f6f1e35b837","affair","事务；私事"],"linked-word-4yhj30":["properties","045b652b-edec-4d62-abae-6d924ce26157","property","性质；属性"],"linked-word-q6mp8k":["instructions","linked-word-10ve6an","instruction","使用说明；操作指示"],"linked-word-tqq1ob":["tips","55e7b9cc-bfcf-4425-91a3-f408a6c1343c","tip","n. 秘诀, 技巧；小贴士, 小窍门"],"linked-word-1oduhwd":["elected","165dc1a2-c4e1-468b-956b-7b91f59e97a7","elect","vt. 选举, 推选"],"linked-word-d1whx9":["overwhelmed","ead71fe5-2eb9-449a-a36b-c53282a7636f","overwhelm","v. 淹没( overwhelm的过去式和过去分词 ); 压倒; 覆盖; 压垮"],"linked-word-6zg928":["interests","61f1f178-5619-42da-baa6-3f379ed7f040","interest","n. 兴趣( interest的名词复数 ); 利益; 利息; 关注"],"linked-word-ibmitl":["migrating","cd6c3b01-a1df-46da-b97f-2fd0d52f788e","migrate","v. 迁徙；迁移；移居（migrate的ing形式）"],"linked-word-xqtbd2":["posted","128f6344-5bce-4ccf-88fe-6561e6c301ed","post","v. 贴出；布置；通告（post的过去分词）"],"linked-word-o5iwsq":["declining","linked-word-1mcitnd","decline","v. 下降；减少；衰退；婉拒；adj. 日益衰落的"],"linked-word-10s8vr3":["expanding","linked-word-1v1k15i","expand","v. 扩大；扩展；膨胀；扩充；adj. 不断扩大的"],"linked-word-1ja1w6r":["remembered","linked-word-1jkozj6","remember","v. 记得, 牢记( remember的过去式和过去分词 ); 纪念; 记着; 回想起"],"linked-word-oheuqt":["parts","97001d1a-ca8b-4f9b-86af-6a3bec7edec6","part","n. 部分；零件；部件；角色；v. 分离"],"linked-word-9pi473":["attracted","linked-word-7gq9q6","attract","吸引\n的兴趣\n被吸引的"],"linked-word-gf2amg":["corrected","fd65a110-0388-48a7-88f5-0b8c58708637","correct","a. 修正的；校正的；折算的"],"linked-word-i3l6oo":["listed","745c8bec-a8e8-4564-bbe4-a0737f5845b3","list","a. 列出的\n[经] 上市的, 已登录的, 表列的"],"7aa442ee-2d22-4b08-bc60-1b00a56cc502":["The wind is picking up.","","","风正在变大。"],"bf-docx-20261012-phrase-014":["lack of","c854383b-a6b3-45c4-b751-d61d39174dad","lack","欠缺"],"bf-docx-20261013-phrase-002":["receive from","dbec3417-1ff7-4604-8300-b4bfaf0df5dc","receive","从……收到（物品、信件、钱款）"],"bf-docx-20261015b-phrase-018":["graduate from","linked-word-z7wjmk","graduate","从……毕业；毕业于"],"bf-docx-phrase-20261025-018":["originate from","linked-word-wyhbwt","originate","起源于"],"bf-docx-phrase-20261025-044":["serve as","9b8dd8a2-2c13-445a-999b-ac314550a649","serve","充当；担任"],"bf-docx-phrase-20261027-037":["rest on/upon (doing) sth.","f52fbd7f-cae1-4021-9d79-14e836ce3b8a","rest","基于；依托；有赖于"],"study-phrases-20261123-b339b4527a2aa8":["be crucial to doing sth","0e76a81a-f305-4680-985e-d53e03577fab","crucial","对做某事至关重要"],"bf-study-20261129-1":["struggle to do","b1f5f22b-49cc-4e18-96e4-479e184b41ba","struggle","努力做……；艰难地做……"],"bf-study-20261129-24":["point out","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","指出"],"bf-minimalism-e-7":["instruct sb. to do sth.","fcf7e7e5-6f5a-4561-954a-ac20cd6d518e","instruct","指导某人做某事"],"bf-study-20261130-46":["regard A as B","linked-word-19la6kq","regard","把A视为B；把 A 看作 B"],"bf-study-20261130-106":["describe A as B","648f3022-3bf6-4521-a487-47c87851901f","describe","将A描述为B"],"bf-study-20261130-115":["point sb. in the right direction","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","为某人指明正确方向"],"bf-review-20261130-38":["serve to do sth.","9b8dd8a2-2c13-445a-999b-ac314550a649","serve","起到……的作用"],"bf-review-20261130-61":["misunderstand A as B","ab4f4a49-b800-46a1-bb8b-eae14ffef65a","misunderstand","误把A理解成B"],"bf-review-20261130-65":["contribute to","linked-word-83gxay","contribute","促进；促成；为……作贡献"],"prov-gestures-20261130-43":["differ in","linked-word-1hmc499","differ","在……方面不同"],"prov-gestures-20261130-78":["conclude that","64526368-1702-4d18-8e43-3e56921f6f6d","conclude","得出……结论"],"7e2a70fe-4877-4ee0-878a-64ffc80adaa3":["8. 专升本速记","","",""],"8de685a6-0298-4c53-9708-3bb993e90bff":["draw up an agreement","linked-word-1arkdg3","draw","起草协议"],"d2efeda3-e9c3-4e1c-9b0e-e7ee4be6201d":["draw up a contract","linked-word-1arkdg3","draw","起草合同"],"1c1671c3-0a8e-4e6b-bf4b-1cb2305beda1":["draw up a plan","linked-word-1arkdg3","draw","制定计划"],"ec2136e0-4861-4d1c-a1da-534644687fa3":["draw up a list","linked-word-1arkdg3","draw","拟订清单"],"25e5c3cc-48b2-421f-a64c-e2324ceecb55":["draw up","linked-word-1arkdg3","draw","起草；制定"],"388fd3a4-4808-47c3-8431-092a7a83ba79":["draw back","linked-word-1arkdg3","draw","后退；退缩"],"76d3a2a4-ec19-4f97-b180-18159c2ab77d":["draw out","linked-word-1arkdg3","draw","拉出；延长"],"46d6ed25-1bf7-413a-ae7b-405a499ede71":["draw in","linked-word-1arkdg3","draw","吸引；进入"],"0918675e-df53-44a6-854c-e9f7d487b31d":["draw near","linked-word-1arkdg3","draw","临近；接近"],"13d441a5-37ba-4538-ab6f-c046d3d21614":["draw one's attention to","linked-word-1arkdg3","draw","引起某人对……的注意"],"1f28a6f6-36ef-44ce-b193-53e875b929e6":["a decline in","linked-word-1mcitnd","decline","……的下降"],"43e53a02-6aee-4950-9599-228e46c863f8":["attitude to/towards","20cb3471-ef85-405c-b4e2-639e7db3819e","attitude","对……的态度"],"0156f6b1-77cc-4d9d-8a3c-9f488e73d919":["seek a job","linked-word-o7qoxd","seek","寻找工作"],"bbaa08f8-4d0f-4798-be29-08810d7c495c":["be certain about","fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","certain","对……有把握；确信"],"de8d2d9d-0664-43a8-bfae-8bd970fee833":["be certain of","fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","certain","对……确信"],"52c6a069-2efb-4105-bdcb-99a4d1872cbc":["be certain to do sth.","fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","certain","一定会做某事"],"c11187f4-e48a-4f85-9f7d-c32b44c80307":["be qualified for","7d17a8a4-89e1-40ba-b0dd-822179cdbad0","qualified","有资格胜任……；有资格胜任某事"],"8fef273c-713e-4935-bccd-b9b4c031f2ae":["accompany sb. to sp.","linked-word-wkzrj8","accompany","陪伴某人去某地"],"c9f1b9a9-b446-405a-9da1-ddd67b3f8641":["accompany sb. on the piano","linked-word-wkzrj8","accompany","用钢琴为某人伴奏"],"95e51213-622f-4e37-9205-5a556eab799d":["point to","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","指向；表明"],"9741b1ae-a9db-45e7-9f18-011531e779da":["point at","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","指着"],"b97f925d-96f0-45ea-8221-abbcec99c577":["point of view","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","观点；看法"],"4726c6a4-b917-4904-979c-908e46adaa22":["realize one's dream","ce739545-ee2f-4de8-bba8-ab7f336fddf2","realize","实现某人的梦想"],"b2fd8d6e-13c3-479f-b23c-0f08d17ebee2":["be impatient with","2987400e-3c2e-4885-9a1b-428196fec3dc","impatient","对……不耐烦"],"1c3cf708-ac06-4ac8-a893-29d838e39d6f":["be content with","linked-word-145thoi","content","对……感到满足"],"c702d154-164a-4f2d-be43-2264af421e20":["4. 意群划分","","",""],"dcd07805-6305-4346-bf23-673335b96e20":["be strict in sth.","linked-word-a7elx0","strict","对某事严格；对某事要求严格"],"6d54c057-1ef3-48fa-a7d8-69bef8aca471":["differ from","linked-word-1hmc499","differ","与……不同"],"b0fc68b2-17e8-437a-828c-9fbedc75ff17":["draw on","linked-word-1arkdg3","draw","利用；借鉴"],"6e56b99f-111d-4cff-b261-e5501b4529a2":["attitude towards life","20cb3471-ef85-405c-b4e2-639e7db3819e","attitude","对生活的态度"],"b136d0da-475a-450d-9b7b-f1392843a4e8":["attitude towards work","20cb3471-ef85-405c-b4e2-639e7db3819e","attitude","对工作的态度"],"c993a064-8058-4863-b742-d8d5d63ab099":["lack sth.","c854383b-a6b3-45c4-b751-d61d39174dad","lack","缺乏某物（动词）"],"d8a970ea-294a-4a49-8117-c94a912f1ccf":["a lack of sth.","c854383b-a6b3-45c4-b751-d61d39174dad","lack","缺乏某物（名词）"],"8648e6b5-7d1f-4088-b97c-03caa7cf2882":["be qualified to do sth.","7d17a8a4-89e1-40ba-b0dd-822179cdbad0","qualified","有资格做某事"],"0225e05f-03ad-4892-a622-d6ce1c770b3b":["contribute to doing","linked-word-83gxay","contribute","有助于做某事"],"5badb5f7-752c-4283-8c03-7d87cd4b42dd":["be qualified for=be competent for","7d17a8a4-89e1-40ba-b0dd-822179cdbad0","qualified","胜任（求职信、招聘广告）"],"c5f93173-2d97-4074-b510-28c362f2beaa":["distinguish A from B","1d626b74-c1b5-4df3-8e3c-2eb230534520","distinguish","区分A 和B；区分 A 与 B"],"7adf6908-1f3e-4a1f-a73e-a2f0acc63300":["differ from =be different from","linked-word-1hmc499","differ","与...不同"],"f421bcf8-d287-4b45-a0b7-b0c8c1b7760c":["importance /significance","eb955837-0d7b-4236-b75e-511f4111f603","importance","n. 重要性"],"5a435d75-f739-4ffe-81d7-a52c8c2a3301":["afford to do","8ca7f5fd-9ee4-401c-a468-50f4c2326eb4","afford","v. 负担得起做某事；有能力做某事；有足够的时间或金钱做某事；承担得起做某事的后果；有能力做……；承担得起做……"],"linked-word-d6jubd":["a certain level of","fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","certain","一定程度的……"],"linked-word-f4944m":["be crucial for","0e76a81a-f305-4680-985e-d53e03577fab","crucial","对……至关重要"],"linked-word-z9mnt2":["attitude towards sth","20cb3471-ef85-405c-b4e2-639e7db3819e","attitude","对某事的态度"],"linked-word-1jtsx2u":["offer ways for sb to do sth","linked-word-1hsbjz1","offer","为某人提供做某事的方法"],"linked-word-6f34vh":["struggle for","b1f5f22b-49cc-4e18-96e4-479e184b41ba","struggle","为……奋斗；为……而奋斗"],"linked-word-1d21hnf":["a struggle","b1f5f22b-49cc-4e18-96e4-479e184b41ba","struggle","一件艰难的事\n一件困难的事"],"linked-word-x4ezhj":["draw a conclusion","linked-word-1arkdg3","draw","得出结论"],"linked-word-nq5wxy":["lack of time","c854383b-a6b3-45c4-b751-d61d39174dad","lack","缺少时间"],"linked-word-1ylefu9":["a habit of doing sth","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","做某事的习惯"],"linked-word-1e4monc":["offer a guarantee","linked-word-1hsbjz1","offer","作出保证"],"linked-word-369hx6":["regard as","linked-word-19la6kq","regard","把……视为"],"linked-word-1w4zbl8":["offer to do sth.","linked-word-1hsbjz1","offer","主动提出做某事"],"linked-word-1x420yd":["offer walking tours","linked-word-1hsbjz1","offer","v. 提供徒步游览服务；提供步行观光活动；组织徒步导览"],"linked-word-1hknh71":["draw attention","linked-word-1arkdg3","draw","引起关注"],"linked-word-1e3bt0x":["courses","3f56450e-e17f-44a5-a9c6-96822eae5d7c","course","[医] 月经"],"linked-word-1wgnfw4":["chips","03b2391a-9cf2-4439-a926-df37c977ee78","chip","n. 炸土豆条；小木片；（作赌注用的）圆形筹码；缺口（chip的复数形式）"],"linked-word-ssvjw7":["searching","linked-word-zkjvzd","search","a. 搜索的, 遍寻的, 彻底的, 敏锐的\nn. 搜索, 检查"],"linked-word-w6tp77":["exposed","linked-word-120lcrm","expose","a. 暴露的, 无掩蔽的, 易受攻击的"],"linked-word-1pyez2p":["disturbed","linked-word-cw49hs","disturb","a. 混乱的"],"linked-word-1ufra2b":["divorced","linked-word-zckhl1","divorce","a. 离婚的"],"84297e76-eb40-4722-a735-91d7319dbd49":["injured","3133468f-59cd-4253-92e5-cf2636560457","injure","adj. 受伤的"],"linked-word-1v6irof":["warmly","linked-word-102bcjc","warm","adv. 亲切地, 温暖地, 热心地"],"linked-word-ho2upi":["permanently","linked-word-1vunqdh","permanent","adv. 永久, 不变, 持久\n[计] 永久性的"],"linked-word-1rgwi0n":["impressively","linked-word-1xpvtow","impressive","adv. 令人难忘地；感人地"],"linked-word-nmfwuq":["dramatically","54f54a46-d58e-4fe4-a7ab-27b6852600a7","dramatic","adv. 戏剧地, 引人注目地, 突然地"],"a1dd5fea-a060-403d-8aa5-f82c412814dc":["enthusiastically","3ce2590d-001a-4781-ace3-be2f0fd09a06","enthusiastic","adv. 热情地；积极地"],"linked-word-17j7bsx":["passionately","linked-word-s4ojzu","passionate","adv. 热情地, 激昂地"],"linked-word-rbp1e3":["medically","22e9143e-54ce-47aa-8794-2d6983fb940a","medical","adv. 医学, 医疗, 医术, 内科, 医药"],"cd9846c2-6bc5-4851-97b4-22877e38c981":["no matter who","a6bb45f7-d06c-49b5-bcb0-a91439149c26","no matter what","无论谁"],"5ea09490-977c-40d6-9642-46d3787a1d6d":["no matter which","a6bb45f7-d06c-49b5-bcb0-a91439149c26","no matter what","无论哪一个"],"1c2eaf3e-1044-4d40-b2e8-57720024114d":["no matter when","a6bb45f7-d06c-49b5-bcb0-a91439149c26","no matter what","无论何时"],"197d8241-dbd9-46e7-9a52-70aeb4b0d913":["no matter where","a6bb45f7-d06c-49b5-bcb0-a91439149c26","no matter what","无论何地"],"5dadca70-d11e-4f4d-bb51-65282009e956":["no matter how","a6bb45f7-d06c-49b5-bcb0-a91439149c26","no matter what","无论怎样"],"e2d565a2-d781-4145-ae3e-4f4ab9fa9b14":["as early as possible","1601c83e-ba5b-4817-94de-ef0a6f1c7670","as quickly as possible","尽早"],"bef361aa-6572-40c4-becc-6effa211ba61":["as much as possible","1601c83e-ba5b-4817-94de-ef0a6f1c7670","as quickly as possible","尽可能多地"],"c3432d9e-c87c-4954-91f7-14ae705fa378":["as far as possible","1601c83e-ba5b-4817-94de-ef0a6f1c7670","as quickly as possible","尽可能地"],"b1a30660-7949-4f36-ba89-1154437c70ca":["as carefully as possible","1601c83e-ba5b-4817-94de-ef0a6f1c7670","as quickly as possible","尽可能仔细地"],"bdc67d83-fe2b-491a-a5ca-3b6ce6bc3e3f":["pick up a pen","linked-word-1fk1u6t","pick up","捡起一支笔"],"b31da159-4e51-4b83-92cc-f8d89273ba13":["pick up a friend","linked-word-1fk1u6t","pick up","开车接朋友"],"7341e674-b213-4e74-a4eb-fd013e50075b":["pick up English","linked-word-1fk1u6t","pick up","（无意中）学会英语"],"10562dc7-9356-4eff-aae8-d1101dc80c39":["pick up a signal","linked-word-1fk1u6t","pick up","接收信号"],"7e08417e-7bee-4612-8819-2576d0164cdd":["pick up a habit","linked-word-1fk1u6t","pick up","养成某种习惯"],"23b6f5f6-7e4a-4e4a-b590-3e12793bad6e":["on hearing the news","0741ad7c-bc9f-4c8e-a140-f375864b2d8a","on/upon doing sth.","一听到消息"],"526ccbff-67c9-4606-bda1-7f59f7335b57":["on seeing him","0741ad7c-bc9f-4c8e-a140-f375864b2d8a","on/upon doing sth.","一见到他"],"8e84cc93-a3d8-44ca-91d9-9bcab84f5606":["on arriving home","0741ad7c-bc9f-4c8e-a140-f375864b2d8a","on/upon doing sth.","一到家"],"2d88e0ca-2447-4abb-82fd-35992755016b":["on receiving the letter","0741ad7c-bc9f-4c8e-a140-f375864b2d8a","on/upon doing sth.","一收到信"],"5c3da25e-81bd-4246-9e58-13171d575565":["give up doing sth.","bf-docx-20261011-phrase-006","give up","放弃做某事"],"41e913e0-9d90-477e-9ca5-7ef8fd151d48":["give up smoking","bf-docx-20261011-phrase-006","give up","戒烟"],"70f8a047-8c3e-4c64-94fc-50fa803f1293":["as if","aad6af36-b78a-47a5-a46b-b9e7da886ce5","as if / as though","好像；仿佛"],"d6bd33b2-a8a8-40ca-84fe-e1affc326ba7":["as though","aad6af36-b78a-47a5-a46b-b9e7da886ce5","as if / as though","好像；仿佛"],"a03ef120-9184-4d7b-8dad-b8c4ac6295bd":["name after","f24419f5-7ab7-4f61-a083-a14a0b20e18e","name A after B","命名"],"f62a9ae7-2897-4fb7-8fb2-0f5377ab65a5":["be named after","f24419f5-7ab7-4f61-a083-a14a0b20e18e","name A after B","以……的名字命名"],"c5507548-b738-4a80-8020-7f1c3a6ed0a9":["on your left","","","在你的左边"],"283acdca-8a12-4d5a-a46a-0ef9d2d3420e":["on your right","","","在你的右边"],"ab9a54ea-8e8f-459a-aa64-be16fd983678":["go to a concert","","","去听音乐会"],"2533e32b-1910-452a-8649-2a9723f1300f":["in newspapers","","","在报纸上"],"be895df7-775d-411d-936c-2ee611b889dd":["I know","","","我知道"],"2f57d94e-9be7-49e1-b125-c0e4ebb9fab5":["we should","","","我们应该"],"bf-docx-20261015-phrase-014":["in the bed","","","在床上"],"study-phrases-20261123-addc0400253fb3":["a great honor","","","莫大的荣幸"],"d7a1d78e-d2b5-4f67-a940-241f10cfef68":["post an advertisement","","","发布广告"],"1795abc5-c116-41ca-8dcc-4e70555bd2d2":["become a reality","","","成为现实"],"3e5785e8-3891-4607-9158-d6f74fd50568":["speak fluent English","","","说流利的英语"],"253e67cc-70a6-40de-a73b-2ee8d3612102":["speak English fluently","","","流利地说英语"],"eb807e22-2526-4ca8-ae24-f2a9551ac304":["traffic lights","","","交通信号灯"],"afb90f6d-9539-4904-9213-a40b43c98d9d":["turn left/right","","","向左／右转"],"bc61a323-c292-402e-bcb6-6d837c25f1d7":["go straight ahead","","","一直向前走"],"b36e513c-1ceb-42e1-9289-42ab234ae887":["physical health","","","身体健康"],"d50f57c2-d1db-408e-877e-4cc62d59b8c7":["mental work","","","脑力劳动"],"94b4a5be-4695-4afe-b9f6-dcc5b0cc6f7a":["manual work","","","体力劳动"],"2af9e12b-e95e-4157-84ff-67f08c29e2ee":["production line","","","生产线"],"1c230479-c3f6-4192-8dfb-1b3beaba300c":["social status","","","社会地位"],"b7f6f10b-e501-4e09-be3f-cb178cd9ce68":["be in a delicate situation","","","处于微妙的境地"],"2bf9034f-80b6-41e6-8137-daab050900f4":["go to bed early","","","早睡"],"247931d5-0107-45cb-a4b3-35485d35a86b":["across the desert","","","横穿沙漠"],"f3a45af1-a395-42bf-959b-f04fa3a68b50":["across the river","","","横渡河流"],"603b2255-0bf7-42a8-b6bc-ae1261d4607c":["across the bridge","","","横过桥梁"],"6e63ca35-8898-4b82-bb9a-788c40c707cc":["through the forest","","","穿过森林"],"be4fa96f-7828-498f-85df-15ee6fa49e3a":["through the tunnel","","","穿过隧道"],"b8bb8a49-ebdd-43ec-8084-b5aa90a973d9":["through the window","","","穿过窗户"],"59616c2a-5081-4746-a640-358737dfa21d":["through the crowd","","","穿过人群"],"fba9922b-e7e0-4530-ac3d-bf945d978ca4":["branch office","","","分公司；办事处"],"949bc495-c914-4374-8bf7-17b657bc5f18":["busy schedule","","","繁忙的日程"],"830f94e1-a9e9-4ed1-be9c-93e284033d43":["once a month","","","每月一次"],"76bc4454-a046-49f2-b9a1-d3b4611ac41f":["arrive at the airport","","","到达机场"],"59511ef5-98c1-4016-b32b-fdf0a46892db":["stay at home","","","待在家里"],"78215f3d-ce34-468b-941d-e553778cee3f":["for several hours","","","持续几个小时"],"d518773f-1665-45a9-8720-3bede7b75d97":["drive to work","","","开车去上班"],"74dad52f-6eea-417f-aa6d-16309fff0bd3":["get a driver's license","","","取得驾驶执照"],"2459fd54-ad3b-4695-9b9b-f93511e794c9":["write with a pen","","","用钢笔写字"],"32a9effa-1055-4883-807a-704db3d96cf2":["write with a pencil","","","用铅笔写字"],"4c5e7235-afaf-4251-a382-4fcfa7571750":["write in ink","","","用墨水写字"],"4a692e98-0069-4a38-95ce-89f0c1e2b443":["write in English","","","用英语写作"],"d21d8ba4-e37e-4999-b594-bcefb85c1729":["write in pencil","","","用铅笔写字（强调书写材料）"],"ac1c9f9e-1513-4584-8e81-a2b213a31de0":["write by hand","","","手写"],"fc197839-2d7d-4610-8779-96a6614b27c7":["write on paper","","","在纸上写字"],"7859f23a-34cb-4b1e-8607-cab7d7c58da4":["transfer money","","","转账；汇款"],"72e09ea4-8ea5-463a-b0f8-9d75333e8baf":["Valentine's Day","","","情人节"],"90833873-52cc-46d6-a413-b10104bcc912":["carry out a plan","","","执行计划"],"d53de0cc-127e-45ae-bc77-764b8b4e9915":["carry out a task","","","执行任务"],"b8f14a0f-0350-4e52-9bd9-8e6ef61f62bf":["carry out an experiment","","","进行实验"],"db29a34f-f2a7-434e-a92e-ba1dbc02cdb3":["carry out research","","","开展研究"],"333c681a-cc0e-4546-af2c-ee966cc5ad02":["carry out an investigation","","","开展调查"],"3e8190e6-f4a6-47cb-a4de-b950b6106793":["carry out an order","","","执行命令"],"dcedd419-226b-43d9-a98d-69445838605f":["know a lot about sth.","","","对某事了解很多"],"8d29bf46-5df3-47a2-a227-2d6bdccef56b":["know little about sth.","","","对某事了解很少"],"13eb6df2-551d-4818-8ed6-439fbba5ae92":["know nothing about sth.","","","对某事一无所知"],"f76945ac-a9ad-4745-a7d1-00b9646aeb53":["a book on history","","","一本关于历史的书"],"2a011456-3d01-487d-9a9b-03575f47d643":["a speech on education","","","关于教育的演讲"],"498a54f8-b600-4804-96e3-4bdc1587b12d":["a report on the environment","","","关于环境的报告"],"3d18a65e-9f17-4f5c-85ff-a3b3bdb2365e":["an article on science","","","一篇关于科学的文章"],"ac7671f2-b98b-46c8-b617-fd24e03e95c1":["via satellite","","","通过卫星"],"158eb3f5-4e2f-44e0-b250-cc19b14b23d7":["via email","","","通过电子邮件"],"8c21a75a-6a4f-4fcc-a539-7d94945b6258":["via the Internet","","","通过互联网"],"17664703-c711-4d19-9d1b-cf6da46560d4":["via WeChat","","","通过微信"],"69272c6e-6073-426c-9c9e-ba1d5fd20284":["via Beijing","","","经由北京"],"d3423960-bcc2-405c-aaaf-16e4ef916f49":["in a dress","","","穿着连衣裙"],"0707bb51-1fc2-4b48-a733-f9d5e25f5a45":["in uniform","","","穿着制服"],"c43d0645-2b6b-4b32-94b8-5cf82b2d50a4":["in black","","","穿着黑色衣服"],"a504f6f5-f937-48e7-acf0-8742488c66ae":["in white","","","穿着白色衣服"],"4da474bd-0dff-4dec-8921-0797c6352252":["beneath the trees","","","在树下"],"4327c2f6-cbb5-4eda-921f-da2eced5ba7f":["above zero","","","零度以上"],"ac23a628-b83e-4e50-a627-4e106d5a9ab4":["below zero","","","零度以下"],"40f5d3d8-c197-4af1-89e3-259badbb9254":["books for children","","","表示适用对象；儿童读物"],"17b7b688-7da2-4e5e-a5bc-d5d5512d909c":["thank you for your help","","","表示原因；感谢你的帮助"],"76f82a8b-221d-4b39-aa95-a5f12815799c":["for three years","","","表示时间段；持续三年"],"a9c8ec78-165b-4307-ac9d-342d94e61f46":["leave for Beijing","","","表示目的地；动身前往北京"],"8855b2f9-88ad-4123-b4a9-f309417e00e9":["buy it for $10","","","表示价格；花10美元购买它"],"023a9fbc-b76a-440f-971c-e0e3adb053aa":["over 100 people","","","超过；超过100人"],"20cbf2ba-656a-48c0-a0e0-5a5ff9816eae":["talk over dinner","","","边吃晚饭边交谈"],"081b4336-daf7-485d-b6ef-cfc801b39f13":["pass the exam","","","通过考试"],"9ae6d253-1f1d-4722-bf72-ae107e25075c":["the right option","","","合适的选择"],"f56fad98-7d5f-4b6c-815b-22f37beb461c":["straight line","","","直线"],"linked-word-1r7k705":["signs","bd24af56-ed12-4ee6-8295-1cb3874137fb","sign","标志；指示牌"],"linked-word-p0h2fl":["holds","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","v. 保存；把握（hold的第三人称单数）"],"linked-word-1t26vv6":["pulling","fb9786b1-0151-4caf-bae0-6099bd2f2390","pull","v. 拉；拖；拔；牵引；吸引"],"linked-word-krzdqk":["destroyed","a11204d6-9bd5-49ec-a156-3c70ebe85758","destroy","a. 被毁, 毁坏；遭破坏的"],"linked-word-1kbqy4b":["reflected","1c02d732-0bd9-49ac-b680-7e338fcee777","reflect","a. 反射的；得自他人的"],"5d915b17-f33a-478a-97ff-79f8c7a163b1":["deliberately","59391e95-1057-45d3-8c91-cad4eae4e76f","deliberate","adv. 故意地；蓄意地；有意地"],"fb45663e-dfb2-4aec-888a-b0c1d399ca81":["be strict with sb.","linked-word-a7elx0","strict","对某人要求严格；对某人严格；对某人严格要求；对....严格（短语）"],"fe727bc6-4042-473d-9cc1-bacf809fc672":["be strict about sth.","linked-word-a7elx0","strict","对某事要求严格"],"bf-docx-phrase-20261025-077":["prefer (sb.) to do sth.","04a00811-3e4b-4828-bb59-ecc7b2459b88","prefer","宁愿（某人）做某事"],"bf-docx-phrase-20261025-078":["prefer to do A rather than do B","04a00811-3e4b-4828-bb59-ecc7b2459b88","prefer","宁愿做A也不愿做B"],"6399a1c5-0dc5-4917-8476-78724b65eefc":["prefer to do sth.","04a00811-3e4b-4828-bb59-ecc7b2459b88","prefer","更喜欢做某事"],"c315b0c6-f3ed-43ef-a52f-21a49a492cdc":["prefer doing sth.","04a00811-3e4b-4828-bb59-ecc7b2459b88","prefer","更喜欢做某事"],"85b676ff-84a3-4329-a41d-bcf9496b32cf":["promise to do sth.","f3188e57-ffa2-4cb4-b953-63a04d016b90","promise","承诺做某事"],"6889b937-838b-4327-8b82-0b45467430ba":["make a promise","f3188e57-ffa2-4cb4-b953-63a04d016b90","promise","作出承诺"],"2256a1de-c0f3-495d-b8d8-250e0f9fbb56":["keep one's promise","f3188e57-ffa2-4cb4-b953-63a04d016b90","promise","遵守承诺"],"2919cef7-42bd-422c-9963-415cbcb2b147":["break one's promise","f3188e57-ffa2-4cb4-b953-63a04d016b90","promise","违背承诺"],"2e952293-d4d3-4d26-a588-ae0564ea4c4d":["be in demand","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","有需求；受欢迎"],"4fff7668-2134-4ce1-87d4-c41b34e1edee":["be in great demand","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","需求量很大"],"91477504-0881-4c9c-9d43-95e7f0e75785":["meet the demand for","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","满足对……的需求"],"f8047366-b168-4414-83a4-fb313ecb19d8":["on demand","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","按需；一经要求"],"1f2bcf4a-e924-4fa3-b181-632942bca75d":["in demand","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","需求量大；受欢迎"],"ef09977f-deee-4313-b71a-74efba673802":["meet the demand","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","满足需求"],"fcefa900-452f-415c-a54d-cc4d5ae820f8":["demand to do sth.","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","要求做某事"],"4c9d8de3-6ad6-4477-8ce4-8cc2b6f3692a":["demand that sb. (should) do sth.","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","要求某人做某事"],"c06ed7f0-89e0-4827-bf58-84d3a85a6053":["remember to do sth.","linked-word-1jkozj6","remember","记得去做某事；记得要做某事（未做）"],"e56d802e-edd4-4945-8502-a1c5bbe01678":["remember doing sth.","linked-word-1jkozj6","remember","记得做过某事；记得做过某事（已做）"],"ebf7ddc9-0ec7-457e-b18d-b80a0330fc24":["The chair is made of wood.","bf-docx-phrase-20261025-006","be made of","椅子由木头制成。"],"4bd0513f-8988-4701-9ba8-33264a657450":["Paper is made from wood.","bf-docx-phrase-20261025-008","be made from","纸由木头制成。"],"0b03348f-7f8f-4728-b430-94ab8ebb780a":["The chair is made by workers.","fb675ef4-d2d0-4039-8ca9-f4e4bc74bbde","be made by","椅子由工人制造。"],"5363dd67-7d2e-45c8-be62-3ae4e2491223":["as far as we are concerned","cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","as far as sb. is concerned","就我们而言"],"c97a4241-4d70-4060-8bba-3bbc84243eea":["as far as he is concerned","cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","as far as sb. is concerned","就他而言"],"75ec470f-3074-4031-ad54-2ad829b3dcf3":["as far as the problem is concerned","cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","as far as sb. is concerned","就这个问题而言"],"9c8c9a5a-fbca-40b4-a75a-98590bf70758":["focus on doing sth.","bf-docx-phrase-20261027-020","focus on (doing) sth.","专注于做某事"],"20498272-3258-4194-8408-58f890b5bbb9":["tickets for a concert","","","音乐会的门票"],"e43000e7-e9ac-424b-951b-fd889fdad321":["a room for two people","","","供两人入住的房间"],"831137f0-c983-48d1-b0a6-7f82dc9686e1":["a gift for sb.","","","给某人的礼物"],"f9666e86-a27d-417b-a479-ace571637eb0":["the weather","","","天气"],"2f6e3017-544c-41f8-bbc8-805f35837e3f":["got worse","","","变得更糟"],"3b931cc1-004d-4b38-bcad-1dab3282df02":["work together","","","共同工作；合作"],"7da37814-11f7-4ff5-9d1d-9d3200bcc29f":["work hard","","","努力工作"],"07190379-9a38-4664-99b1-348fa39b397b":["take the train","","","乘坐火车"],"357f9e97-9318-435d-96d3-edec90a7dd50":["follow the road","","","沿着道路走"],"ef663be2-b4b2-4a7c-a5ce-bf748307252e":["reach a place","","","到达某地"],"0d30857e-3239-4227-873e-3e735ab11056":["attend a meeting","","","参加会议"],"9f884cc4-a4ba-47e2-85a6-4c60265bdf97":["attend an interview","","","参加面试"],"a0137742-5155-46a1-8cd9-34df95676ffd":["attend a training class","","","参加培训课程"],"3ad1cda3-14c8-4e21-8805-b9612537b909":["save money","","","存钱；省钱"],"24c1b4e5-4988-49eb-b4a0-39ea0993f81c":["save time","","","节省时间"],"a1f1a4eb-f24b-4543-a82c-0dd2ad9b9092":["I like A and B.","","","A 和 B 都喜欢。"],"a4d2cea8-39e4-4066-b31d-467c90cb73f8":["I don't like A or B.","","","A 和 B 都不喜欢。"],"3ac3c326-3481-47c2-afb1-ab7130ef9bd5":["I like A or B.","","","喜欢 A 或 B。"],"7c88d8c3-54b4-4f0b-a624-1da21157f6c8":["I don't like A, but I like B.","","","不喜欢 A，但喜欢 B。"],"6ac46c27-e185-44a7-a8d6-fb15d44669fa":["They must be at home.","","","他们一定在家。"],"c0779c3f-b951-4ffa-802c-d7428c71b383":["They may be at home.","","","他们可能在家。"],"faa107d3-8c1c-4905-83b1-4fc24822ccab":["They can't be at home.","","","他们不可能在家。"],"5ff53703-288d-4bce-9eb7-11ca222b39e7":["They mustn't go home.","","","他们不准回家。"],"3dfdae3d-fa02-4a47-be54-3e286556ef00":["You can't study too hard.","","","你再怎么努力学习也不为过。"],"dd5e8b8d-555e-4c23-bb1f-2913e2d5458d":["We can't emphasize it too much.","","","我们再怎么强调它也不为过。"],"bb31f979-4d9f-44c4-9990-3dd514269596":["You can't be too careful.","","","你再怎么小心也不为过。"],"bf-docx-20261013-phrase-001":["be concerned with","23090523-d798-4dac-827f-2e9c183a595a","concerned","与……有关"],"bf-docx-20261013-phrase-003":["be concerned about","23090523-d798-4dac-827f-2e9c183a595a","concerned","担心；关心；担忧某事"],"bf-docx-20261013-phrase-006":["be likely to do sth.","9ad3079b-91c4-4f5e-b4ac-a678d57d0f68","likely","可能做某事"],"bf-study-20261129-75":["strike a balance between ... and ...","d8a568e7-3fde-462b-a782-b3f8b5db8c70","strike","在……之间取得平衡"],"31886997-0e6c-41aa-8e95-282fa4300099":["be pleased with","4ea0a043-f7c4-4a57-92a0-9e33be1b5a07","pleased","对……感到高兴、满意；对某事满意；对……感到满意"],"b756bac5-775b-4cec-bd7a-0dfd7044d66f":["blame sb. for sth.","linked-word-ojlm90","blame","因某事责备某人；因……责备某人"],"4341fe38-8b94-4fd9-ae49-feed1ebf65d8":["criticize sb. for sth.","4ce0327d-84fc-4d77-8023-d65ff307b093","criticize","因某事批评某人；因……批评某人"],"48375a6b-abec-413c-9906-edfe331fd1f2":["be occupied with sth.","linked-word-9slrk9","occupied","忙于某事"],"863c8df7-7bb5-446f-9e51-1840abaa0eb4":["be occupied in doing sth.","linked-word-9slrk9","occupied","忙于做某事"],"bab7fbd8-de02-41ab-8bce-f311c42ea6ae":["be rude to sb.","linked-word-3cwswb","rude","对某人粗鲁；adj. 对……粗鲁的；对……无礼的；对……不客气的"],"3eb2834a-ed08-4def-814a-665091f335c2":["strike sb.","d8a568e7-3fde-462b-a782-b3f8b5db8c70","strike","使某人突然想到；打击某人"],"8cb3b1e0-6700-4794-bcd4-046327a0f2b4":["strike a balance","d8a568e7-3fde-462b-a782-b3f8b5db8c70","strike","达到平衡"],"9506a2ea-5e18-43b9-9a57-f1f001bc80b1":["save sb. from sth.","1f005762-96b7-427f-8257-b038740e2499","save","使某人免于某种危险；拯救某人，使其免于……"],"72d8a592-63fe-4727-b8cc-8c1b6b92c0f4":["save one's life","1f005762-96b7-427f-8257-b038740e2499","save","挽救某人的生命"],"4a21bc5d-5a20-4940-bb75-606906ad95c3":["save up","1f005762-96b7-427f-8257-b038740e2499","save","储蓄；攒钱"],"b1a1fd8d-c8cd-4f4b-9aa0-5fbab494df8e":["save money for sth.","1f005762-96b7-427f-8257-b038740e2499","save","为某事攒钱"],"01b23388-b54f-4092-9169-bf5fb15a72d7":["a ticket for a concert","linked-word-s1sa91","ticket","音乐会的门票"],"d71fd069-01e6-4a8d-80f4-76b361ba3abf":["a ticket to a concert","linked-word-s1sa91","ticket","音乐会的门票"],"c63ca549-7864-42a6-9011-61f0b9fd984b":["a ticket to Beijing","linked-word-s1sa91","ticket","去北京的车票或机票"],"3520f51d-cbcc-4f11-a156-b70d991f33c5":["a seat on a train","e51c1337-d7bd-476b-a9f8-17de59b35def","seat","火车上的座位"],"50ac6abc-7e92-40de-a475-4f44a2d12094":["a seat for","e51c1337-d7bd-476b-a9f8-17de59b35def","seat","为……预留的座位"],"0952dc39-c82b-4a79-b21b-7ee789791323":["a request for","53125cd3-8654-47ca-ba82-9baed2ccc650","request","对……的请求"],"795395cd-8255-4a4b-bf5b-b6faf075bd98":["a demand for","34e27ca5-2ce6-45e7-a29a-b2c984ab344d","demand","对……的需求"],"affca555-9563-4e49-aea1-849d83dc5d6b":["a reason for","1b0d52de-44c0-441e-9df8-f9ffe39adc8b","reason","……的原因"],"0603e86e-302d-4052-909d-707ec8103fd3":["an approach to","linked-word-1jb5d4p","approach","……的方法"],"76feaacd-da82-421b-98dc-bf43ae80d5aa":["seat oneself","e51c1337-d7bd-476b-a9f8-17de59b35def","seat","坐下"],"1c62318c-9586-4098-bd8f-a8e6e80d9d75":["request for sth.（名词搭配）","53125cd3-8654-47ca-ba82-9baed2ccc650","request","对某物的请求"],"58addb89-496e-4edd-9b41-742dd999caad":["request sb. to do sth.","53125cd3-8654-47ca-ba82-9baed2ccc650","request","请求某人做某事"],"linked-word-1to6kbo":["strike sb. as ...","d8a568e7-3fde-462b-a782-b3f8b5db8c70","strike","给某人以……的印象；使某人觉得……"],"linked-word-1b9fxp2":["approach to","linked-word-1jb5d4p","approach","处理……的方法"],"linked-word-snynoh":["an approach to doing sth.","linked-word-1jb5d4p","approach","做某事的方法"],"linked-word-op8808":["strike against","d8a568e7-3fde-462b-a782-b3f8b5db8c70","strike","撞上"],"linked-word-1nbxtwb":["be occupied in","linked-word-9slrk9","occupied","忙于做……"],"bf-review-20261130-13":["more and more","","","越来越多的"],"prov-gestures-20261130-53":["body language","","","肢体语言"],"7448d478-8d51-4a1d-b7be-113a7e6f0c45":["security check","","","安全检查"],"37b221ba-9b04-4fe9-8f50-faf92eb276c8":["high-speed train","","","高速列车；高铁"],"bfa373b8-b599-4039-8a9a-f0a163fba86d":["keep fit","","","保持健康"],"24cf95c0-e031-4ab0-bcbb-fba616d15baa":["keep healthy","","","保持健康"],"1afebb7f-a156-49f7-a554-77968f51475e":["with a pen","","","用钢笔"],"34d1723e-dde1-4568-b6a9-766ee44bef58":["in English","","","用英语"],"393ed9ae-99a1-46f2-bbf7-b4e6b582814d":["saved the boy","","","救了那个男孩"],"a31a86ee-69b7-4f9e-b7e8-d674c5d8fc94":["Arrive before five.","","","五点之前到达。"],"8a008952-335d-49ce-859e-bf729c2fc1f6":["Stay until five.","","","一直待到五点。"],"a2da5163-146e-453d-a17c-7efbfa5a408b":["Arrive at five.","","","五点到达。"],"2cbece75-4c27-4f53-a4b1-e5d60e9891fe":["Arrive around five.","","","五点左右到达。"],"965843bb-6f0c-4249-8835-674b7bda185c":["in public places","","","在公共场所"],"6e2e7682-714c-4da9-8647-5ef794d95e2d":["in a few days","","","几天后"],"eff4735d-b5dc-498b-8961-7a0df219c5e5":["at school","","","在学校"],"65d44882-7746-4404-b13e-209054af74f3":["at the bus stop","","","在公交车站"],"5ccd9e92-a7ab-4125-af4a-968975614036":["at the entrance","","","在入口处"],"ae1373ad-71d6-44c4-b3ad-b67f5dbd75e0":["on the floor","","","在地板上"],"946dc753-8554-4680-801a-871d3c5c017a":["on the wall","","","在墙上"],"954784fb-5423-46dc-8db6-b922b2577da4":["on the left","","","在左边"],"a54ce977-ce45-4214-9d3e-d58beb538ad3":["on the right","","","在右边"],"56424eb9-a0f2-4e4a-bb4b-94cd75af77c0":["in the wall","","","在墙体内部"],"5df09523-c482-406d-bb3e-59187ced4601":["in the countryside","","","在乡村"],"ef336b6c-24a1-4ea0-a5f3-8f815fc04e59":["win by two points","","","以两分的优势获胜"],"c22b8a03-c4f7-46e0-9b7d-dd1214d606ec":["be taller by 5 cm","","","高出5厘米"],"db9f063d-dfcb-4c7d-829c-72b8962a37a1":["operate a machine","","","操作机器"],"f6db1672-e1b2-41e6-95ba-f3854139e075":["operate a business","","","经营企业"],"3fcce196-c3e6-471c-af9c-226ce755564f":["get on a bus","","","上公交车"],"5d573963-0e72-4552-977f-f7cfcd50366f":["get off a bus","","","下公交车"],"2dccf7cc-1535-4033-8fd3-3a855853d936":["get on a train","","","上火车"],"0cf67cdd-8988-45b9-90ac-28cd9039c6c2":["get off a train","","","下火车"],"b09d40fe-65d6-44c4-b13f-063cb8907cde":["get into a car","","","上小汽车"],"770ca0b7-9909-4399-a0a8-b295edc3c066":["get out of a car","","","下小汽车"],"47a48a11-3956-45e6-a470-7978111e77a8":["whatever you like","","","任何你喜欢的东西"],"0a8ce0ad-d1b4-4982-ae68-e4275cfbcec7":["wherever you go","","","无论你去哪里"],"bf-docx-20261012-phrase-011":["physical condition","","","身体状况"],"bf-docx-20261012-phrase-018":["living condition","","","生活条件"],"bf-docx-phrase-20261025-048":["traditional energy","","","传统能源"],"study-phrases-20261123-1c40cc251c130e":["quantify the impact","","","量化影响"],"bf-study-20261129-2":["tight timetables","","","紧张的日程"],"bf-study-20261129-6":["immediate desires","","","即时需求"],"bf-study-20261129-27":["stable power supply","","","稳定供电"],"bf-study-20261129-31":["technical conditions","","","技术条件"],"bf-study-20261129-40":["physical reactions","","","生理反应"],"bf-study-20261129-41":["sweaty palms","","","手心出汗"],"bf-study-20261129-47":["decorative objects","","","装饰品"],"bf-study-20261129-58":["reduce possessions","","","减少个人物品"],"bf-study-20261129-65":["the latest trends","","","最新潮流"],"bf-minimalism-e-6":["memorable items","","","有纪念意义的物品"],"bf-minimalism-e-9":["domestic happiness","","","居家生活的幸福"],"bf-study-20261130-14":["inner feelings","","","内心感受"],"bf-study-20261130-16":["family workshops","","","家庭专题交流会"],"bf-study-20261130-18":["parenting skills","","","育儿技能"],"bf-study-20261130-29":["printed materials","","","印刷材料"],"bf-study-20261130-39":["trustworthy materials","","","可信的资料"],"bf-study-20261130-100":["repeat passages","","","反复演奏的乐段"],"bf-review-20261130-29":["quality defects","","","质量缺陷"],"bf-review-20261130-52":["onstage communication","","","台上交流"],"prov-gestures-20261130-1":["words and gestures","","","语言和手势"],"prov-gestures-20261130-33":["suggest anger","","","表现愤怒"],"prov-gestures-20261130-41":["express strong dislike","","","表示强烈反感"],"prov-gestures-20261130-47":["recognize emotions","","","辨认情绪"],"study-phrases-20261123-816b10811c6b64":["attend the international conference","","","出席国际会议"],"study-phrases-20261123-9163435e52cb22":["for breakfast","","","作为早餐；早餐吃……"],"study-phrases-20261123-921d3ea2b97e9a":["make one’s first television appearance","","","首次在电视上亮相"],"bf-study-20261129-17":["win wide praise","","","广受赞誉"],"bf-study-20261129-18":["ease energy shortages","","","缓解能源短缺"],"bf-study-20261129-32":["public-speaking anxiety","","","公开演讲焦虑"],"bf-study-20261129-43":["smooth flow of expressions","","","表达的流畅性"],"bf-study-20261129-49":["the essentials","","","必需品"],"bf-study-20261129-62":["a fulfilling life","","","充实的生活"],"bf-study-20261130-49":["a worthy investment","","","值得投入的项目"],"bf-study-20261130-51":["polish working skills","","","磨炼工作技能"],"bf-study-20261130-64":["circulation of second-hand goods","","","二手商品的流转"],"bf-study-20261130-77":["hidden quality defects","","","隐蔽的质量缺陷"],"bf-study-20261130-93":["turn the pages of the score","","","翻乐谱"],"bf-study-20261130-94":["break the flow of sound","","","打断音乐的连贯性"],"bf-study-20261130-97":["go back to the right spot","","","回到正确的位置"],"bf-study-20261130-117":["good-luck wishes","","","对好运的祝愿"],"bf-study-20261130-127":["attract millions of views","","","吸引数百万次观看"],"bf-study-20261130-129":["lasting vitality","","","持久的生命力"],"bf-review-20261130-9":["in earlier times","","","在过去"],"bf-review-20261130-20":["meet job demands","","","满足工作需求"],"bf-review-20261130-28":["carry hidden defects","","","存在隐蔽缺陷"],"bf-review-20261130-33":["sit beside","","","坐在……旁边"],"bf-review-20261130-34":["the original meaning of","","","……的原义"],"bf-review-20261130-37":["advances in science","","","科学进步"],"bf-review-20261130-53":["indicate a page turn","","","示意翻页"],"bf-review-20261130-60":["live piano performance","","","现场钢琴演出"],"bf-review-20261130-81":["shoot short-video clips","","","拍摄短视频"],"bf-review-20261130-82":["paper-cutting procedures","","","剪纸步骤"],"prov-gestures-20261130-9":["mean the same thing","","","意思一样"],"prov-gestures-20261130-54":["understand body language","","","理解肢体语言"],"prov-gestures-20261130-76":["equally intelligent","","","同样聪明"],"bf-study-20261129-36":["worries over","","","对……的担忧"],"bf-study-20261130-144":["find little relief","","","几乎没有得到缓解"],"prov-gestures-20261130-13":["striking similarities","","","n. 惊人的相似之处；显著的共同点；明显的相似性"],"prov-gestures-20261130-25":["a phrase like","","","n. 像……这样的短语；类似于……的表达；诸如……的词组"],"d5793cfc-f60a-462c-ab91-92d257357f09":["across the street","","","横穿街道；在街对面"],"b339a2a5-6f60-4bde-ad55-a109bfb67285":["be absent from school","6a1198b6-8c99-444b-bbc0-a3d1bfcc0bf2","be absent from","缺课；没去上学"],"58b0866b-7741-41e4-ba94-1d07cb047b92":["seats for a film","","","观看某部电影的座位"],"049d02b3-85c2-4c2c-a656-2d3245d219dc":["The PLA man","","","那名解放军战士"],"fd70a76f-5fde-4777-a279-57cf71a1b514":["from death","","","使其免于死亡"],"d362c04b-eeea-4aec-b78d-02ba358ad99c":["Arrive by five.","","","最迟五点到达。"],"4b5ad5f3-abd2-4d00-a194-bc5a3d691228":["whenever you like","","","随时"],"bf-docx-20261013-phrase-005":["be related to","linked-word-1u3obaw","related","与……有关"],"bf-docx-20261015b-phrase-002":["meet with","linked-word-11yptue","meet","遭遇；经受"],"bf-docx-phrase-20261025-046":["reflect on/upon","1c02d732-0bd9-49ac-b680-7e338fcee777","reflect","反省；回想；回顾"],"bf-docx-phrase-20261025-055":["look forward to doing sth.","3081cc2f-ec24-4a0e-a455-5da15323766f","look","期待做某事"],"bf-docx-phrase-20261025-056":["look out","3081cc2f-ec24-4a0e-a455-5da15323766f","look","当心"],"bf-docx-phrase-20261025-057":["look down upon/on sth.","3081cc2f-ec24-4a0e-a455-5da15323766f","look","看不起；蔑视"],"bf-docx-phrase-20261025-058":["look down","3081cc2f-ec24-4a0e-a455-5da15323766f","look","俯视"],"bf-docx-phrase-20261025-059":["look through","3081cc2f-ec24-4a0e-a455-5da15323766f","look","浏览；看穿"],"bf-docx-phrase-20261025-062":["look after","3081cc2f-ec24-4a0e-a455-5da15323766f","look","照顾；照顾某人；照顾\n照顾；照料"],"bf-docx-phrase-20261025-063":["look up","3081cc2f-ec24-4a0e-a455-5da15323766f","look","查阅"],"bf-docx-phrase-20261025-065":["look at","3081cc2f-ec24-4a0e-a455-5da15323766f","look","看"],"bf-docx-phrase-20261025-067":["look into","3081cc2f-ec24-4a0e-a455-5da15323766f","look","调查"],"bf-docx-phrase-20261025-070":["look for","3081cc2f-ec24-4a0e-a455-5da15323766f","look","寻找"],"bf-docx-phrase-20261027-006":["be necessary for","41101544-72d2-4ae5-8358-f304457c8b92","necessary","对……必不可少"],"study-phrases-20261123-278efac2484cfe":["look beyond","3081cc2f-ec24-4a0e-a455-5da15323766f","look","把眼光放到……以外"],"bf-study-20261129-48":["lie around","c9f2a944-0f67-4782-8531-ea906635001d","lie","随处摆放"],"bf-minimalism-e-1":["part with","97001d1a-ca8b-4f9b-86af-6a3bec7edec6","part","舍弃、割舍（物品）"],"bf-study-20261130-47":["see A as B","c44795eb-559d-4330-8398-82453869a235","see","把A视为B"],"bf-review-20261130-89":["be amazed that","linked-word-2czyc5","amazed","对……感到惊讶"],"0363978a-ada8-48cd-a19a-6a86e950c3d6":["leave sb. alone","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","不打扰某人；让某人独处；别打扰某人；不干涉"],"99ce7875-6abf-46cd-9205-e59ba0d40f9f":["might as well do sth.","0285fd30-c81b-4821-8f53-314128160f86","might","不妨做某事；倒不如做某事"],"1ae478fd-a4a0-47ac-8732-6fa5e7bbad46":["may as well do sth.","fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","may","不妨做某事"],"c57917c9-29f1-43e6-b383-c80288247939":["must do","aa3b9993-5afc-4c59-804d-2743c1fcc36d","must","必须做；对现在情况的肯定推测"],"95f961e3-7ba4-4bf4-833d-00e736921744":["can't do","1fab11c5-2324-4f9a-a51c-1f0034fe5920","can't","不能做"],"8310a3ec-ed40-4baa-9b8a-0fd53695f2a6":["can't have done","1fab11c5-2324-4f9a-a51c-1f0034fe5920","can't","过去不可能做过"],"43798420-7795-470c-86f3-d509a5031633":["may have done","fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","may","过去可能做过"],"05b63e11-1916-4903-a231-69728a169906":["could have done","b253d737-c371-4838-b565-9c1988316cf0","could","本来能够做却没做；也可表示过去可能做过；过去可能做了；本可以做"],"293bae2c-7f01-4373-9a54-3a023d3bd1a6":["must be done","aa3b9993-5afc-4c59-804d-2743c1fcc36d","must","必须被做"],"16469f4b-4ab3-4ead-bc5d-8e9a97c13a46":["may be done","fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","may","可能被做"],"3810d218-01d3-4598-aabb-be6efdd51603":["may not","fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","may","可能不"],"4f53fc18-cd55-495c-9c03-92a8f1d933e2":["remind sb. that...","b15ddc73-9a93-49ed-b205-30e571b55633","remind","提醒某人……"],"909b3c33-b563-4c02-ad0f-75f664f13d4e":["look over","3081cc2f-ec24-4a0e-a455-5da15323766f","look","检查；审阅"],"0fcc4969-3807-4291-826b-fb3b7588a660":["be amazed at/by","linked-word-2czyc5","amazed","对……感到惊奇"],"466ea6c8-12d0-48ed-bf18-659d69640eb2":["leave sth. unfinished","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","使某事处于未完成状态"],"76ab493a-6cc6-4d7d-892c-3e0ffa83b0ff":["leave sth. undone","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","某事没有做完"],"636628c0-f606-4322-b7b2-92265ca843c0":["move to","08674214-4786-4c1c-ac56-94aec8b8af01","move","搬到；迁往"],"a2792fb1-a9b7-4471-ad74-a8b95780122c":["move into","08674214-4786-4c1c-ac56-94aec8b8af01","move","搬进"],"84c80867-b243-407b-b8a5-06a9eca8d68e":["move out of","08674214-4786-4c1c-ac56-94aec8b8af01","move","搬出"],"f45769d5-e6a5-4de1-a0e7-b2af64c6c203":["feel free to do sth.","d66ac3be-437b-4c8a-ab11-98522c0c4bd0","feel","请随意做某事"],"29976058-657d-4507-b980-675f2d2034ee":["protection from","742933e9-e21b-40fd-bbb4-d36bb5a3d359","protection","免受……的保护"],"acbf530d-fd87-4c47-8adf-d8acab935aed":["protection against","742933e9-e21b-40fd-bbb4-d36bb5a3d359","protection","对……的防护"],"c24d606d-bb06-43ca-9d85-148ffc0e787d":["change into","d0d2bed4-994e-4956-a512-b2b134dfd927","change","换上；变成"],"08a5cdad-adee-4b9b-b112-f6f25e831a81":["change A into B","d0d2bed4-994e-4956-a512-b2b134dfd927","change","把 A 变成 B"],"4f25b9bb-1e5e-4cb0-8b59-a6b88824e931":["change from A to B","d0d2bed4-994e-4956-a512-b2b134dfd927","change","从 A 转变为 B"],"0ad09172-43ac-4ee2-b55c-49e6571a8b70":["be unfair to sb.","cd3f65a6-a062-4b22-ba22-0f9ca8d3715b","unfair","对某人不公平"],"95dcf44c-1727-4c88-9df3-36a0603b6b5e":["forgive sb. for","linked-word-n5qg3d","forgive","因……原谅某人；因某事原谅某人"],"af566834-4a71-4ee5-810f-394ff5fb66e9":["seem like","9d3fecd3-bf2f-433b-8baf-564ee5aec6c7","seem","似乎像……"],"fbcc2378-068f-4f2a-a56b-d154be7bb704":["at the meeting","","","在会议上"],"ed3f922e-6867-4c25-9dbf-0cca4128ac8f":["look upon A as B","3081cc2f-ec24-4a0e-a455-5da15323766f","look","把 A 视为 B"],"d1f373c1-c759-49f1-9dd8-b90e15bfeddb":["refer to A as B","b11d87f1-cce1-4523-96eb-bbc67e676725","refer","把 A 称为 B"],"01d56a9f-6919-46d3-b425-1aa950bd522c":["be scared of","linked-word-hj9qvx","scared","害怕……"],"cc38d30a-cc21-49dd-ab0c-fe258ec2b6ff":["in one's car","","","乘坐某人的汽车"],"0d64d840-a625-4f9f-8084-53e621d74517":["on the bus","","","在公交车上"],"9ca0ff17-7b9f-4f68-8fec-e89ed4720906":["on the train","","","在火车上"],"d74d97ce-1623-43a2-802a-16e6d4ed6220":["remain unchanged","","","保持不变"],"2fb495cf-d130-41f5-82d8-bd0a23096b1a":["remain silent","","","保持沉默"],"fa900b84-e381-40b0-ac90-ac8035e1a0e5":["do the housework","","","做家务"],"a51c75ae-57cc-46f1-a50e-9e0e42ebc7f1":["do the dishes","","","洗餐具"],"d9af5635-c3e2-4fd2-a968-0fa6cee48dbf":["once in a while","eeac7c9c-fe83-4241-a1e9-da6756c08d3b","once","偶尔；间或"],"2ad15759-e320-472d-99ce-a5cdcacd2cc2":["look sb. in the eye","3081cc2f-ec24-4a0e-a455-5da15323766f","look","直视某人的眼睛"],"45266b99-9d2b-4655-a48b-0c942bcf4556":["have a dream","","","有一个梦想"],"135aca54-1911-4202-9340-174c6f250006":["in the near future","","","在不久的将来"],"8770606d-ecf2-4fe4-a7a5-912b515db20d":["if necessary","1a949d9e-3a5d-4937-8829-bdc04d94aa02","if","如果有必要"],"1a1400b3-ed4e-4cbe-a48d-d1a1a56e74fd":["if possible","1a949d9e-3a5d-4937-8829-bdc04d94aa02","if","如果可能"],"4b824a88-fb4f-4e8b-82b5-a03a09310910":["unless otherwise stated","3006d4c5-04ee-4d9e-ad73-9133cdae7f7c","unless","除非另有说明"],"5064719c-f0c6-420d-bca4-077eae38c8c1":["job seeker","","","求职者"],"d93a852a-ec79-475b-960a-4e68cfddda8c":["corporate culture","","","企业文化"],"3535cab9-3659-4b1e-a9a6-6f265938403e":["on one's left/right","","","在某人的左边／右边"],"0df1e731-621d-4214-9e2e-7e4689b7313e":["in one's own words","","","用某人自己的话"],"2a7cab17-aa2e-4492-a3a5-a10c66078c2f":["job opportunity","","","工作机会"],"a7fdf602-e21b-4e61-9e0b-34efdf1d84ff":["except that","c0f74556-78f5-4683-9a4f-93295e28b46f","except","除了……这一点之外"],"966cd6d7-63d9-4fb1-a6f0-0e09cdc3e363":["in darkness","","","在黑暗中"],"17915008-226c-4599-a455-05bb9718d207":["on both sides of","","","在……的两侧"],"fc8493a3-661a-431c-8c80-df78f2bba13b":["be friendly with","ecd19773-e340-409d-be58-801bd9b9f35e","friendly","与……关系友好；与某人友好相处"],"5666fbdc-51ee-4763-9ce0-0bb81264d1ba":["beyond one's ability","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","超出某人的能力"],"8292e1e4-b30f-4920-a2a1-8a76a7ed74dc":["beyond one's control","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","超出某人的控制范围"],"f6c161cc-c813-43b5-b4ba-9e048490b213":["beyond one's imagination","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","超出某人的想象"],"afcee7da-235f-47e6-a62c-2f6eb5efeab0":["beyond one's expectations","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","超出某人的预期"],"576492e3-1674-4d17-a302-71dcf0d600db":["beyond repair","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","无法修复"],"902a9b7b-05f9-43f2-9ff5-610f1eff121b":["beyond recognition","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","无法辨认"],"3deda7d4-7a49-4c05-8c84-31b1a4750b2e":["beyond doubt","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","毫无疑问"],"41a59702-12e5-408a-a6a9-743ef5429a56":["beyond belief","e680b9b2-f552-4115-a7e6-478d9f2758dc","beyond","难以置信"],"1d64e1cc-680c-4d6a-90a7-d4c84b316213":["after doing","f401644a-6044-4bbb-ae1a-563775b1a914","after","在做……之后；做完某事后"],"4b2525c3-1bdd-4728-9050-467a98973b73":["without doing","2b94f94b-b403-4175-9c08-5010db7df80b","without","没有做……；没有做某事"],"507066da-2c76-4e49-80e2-69488b8229c1":["be pale with fear","","","吓得脸色苍白"],"8205290c-6ee0-4b9b-bc63-b6e376f16256":["delay doing sth.","091b0185-bd49-4653-841a-c8262084dcc0","delay","推迟做某事"],"14752f7f-f300-4934-aa58-7893c886d344":["see sb. do sth.","c44795eb-559d-4330-8398-82453869a235","see","看到某人做某事，强调完整过程"],"7759d9d2-e7dc-4edf-aecb-c1a56e2a2fec":["see sb. doing sth.","c44795eb-559d-4330-8398-82453869a235","see","看到某人正在做某事"],"0673c10c-7b44-44a5-9ce2-488f93e9f0d0":["occur to sb.","f7d3ce29-6341-4871-ae20-456afbc13800","occur","某人突然想到"],"c3486cc6-0687-4fc5-b488-b8afb9870cc9":["be friendly to sb.","ecd19773-e340-409d-be58-801bd9b9f35e","friendly","对某人友好；adj. 对……友好的；对……友善的；对……有益的；对……无害的"],"06e5f1d0-6902-4299-9d59-16e8c2c54bb3":["know about sth.","05c3de9e-4d45-4955-9d24-0c15fb07423f","know","了解某事；知道有关……的情况"],"ab6942c1-8c43-4417-ae8a-38e7fb9c6c96":["know of","05c3de9e-4d45-4955-9d24-0c15fb07423f","know","听说过；知道……的存在"],"a731c641-7706-4a10-b15b-5ad7c61b7107":["contrast A with B","2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","contrast","将 A 与 B 进行对比"],"9e2c28e2-cf5e-4e34-9d86-7cd27a5c0e64":["attribute A to B","d3fad280-48ad-408c-af4b-b6077008e9fc","attribute","将 A 归因于 B"],"c2e7d3c7-8f67-4d4c-a311-f764dd04621e":["under one's leadership","","","在某人的领导下"],"8d6ee0d1-44c5-48e6-848e-25b43eb0e17a":["impress sb. with sth.","92e9a478-d5d9-4f14-ae2e-239392254107","impress","以某事给某人留下深刻印象"],"561a49dc-e2d6-4a23-9e7b-4faba9eb244c":["lie to sb.","c9f2a944-0f67-4782-8531-ea906635001d","lie","对某人撒谎"],"9f1cf9f1-11df-4a05-a1f3-820598b9019e":["disagree with sb.","linked-word-1sq449l","disagree","不同意某人的意见"],"3c651bc4-d023-4e9d-91a9-4db44874f0c1":["suspect sb. of doing sth.","8c308041-9863-40b6-a4e6-c2f8b0a1ef43","suspect","怀疑某人做了某事"],"cc4d2368-3aa2-4465-bfec-c17830b064b4":["reward sb. for sth.","31bb2026-1ed7-494d-b05a-8257d10d4a75","reward","因某事奖励某人"],"1e24a73e-2cd9-4060-8065-00e9b19bfe62":["without one's help","","","没有某人的帮助"],"1de4f6c9-3c14-4416-b1a2-3835f3e46f46":["without doubt","2b94f94b-b403-4175-9c08-5010db7df80b","without","毫无疑问"],"e11f41af-9590-46fb-b1a9-7fbd86db1aa3":["without hesitation","2b94f94b-b403-4175-9c08-5010db7df80b","without","毫不犹豫"],"beb9e35f-9429-4bef-b79f-4636f614e483":["without permission","2b94f94b-b403-4175-9c08-5010db7df80b","without","未经允许"],"e2dd7901-b759-403a-8156-0afebc6d8539":["search A for B","linked-word-zkjvzd","search","搜查A以寻找B"],"dc8e20b5-0c9f-4497-ac41-ef66e5ca800c":["be allergic to","5fe36a46-b547-45ef-ac06-7722dd070de5","allergic","对……过敏"],"1d3b6198-9fab-4154-9c93-185dabc329dc":["qualify for","8ad12b0d-52b1-4632-93ec-49d7f0cce8e0","qualify","获得……的资格"],"d4cdf36a-c97e-4a4a-af01-28c53d6c2f92":["suspect sb. of sth.","8c308041-9863-40b6-a4e6-c2f8b0a1ef43","suspect","怀疑某人做了某事"],"38898419-e5ab-49e1-9e37-afadf4bb58bf":["insure against","adf0f1fd-9768-4362-a6e6-32ea4c1e122f","insure","投保以防范……"],"16079f6e-903e-46a8-8a18-72955e3f400c":["link between A and B","90066fbe-85c4-46c8-9445-9c19da3b3870","link","A与B之间的联系"],"fdf99f79-6919-4c8d-aec1-13a99054173a":["stick to doing","9e939dd9-26f2-4919-9cd9-b9c59d656f09","stick","坚持做某事"],"42c08b14-7ddd-411e-8b7d-9a990f6111f5":["seem to do sth.","9d3fecd3-bf2f-433b-8baf-564ee5aec6c7","seem","似乎做某事；v. 似乎做某事；好像做某事；看起来……；显得……"],"ce031257-e822-40b8-bfbe-5b57320475f1":["except for","c0f74556-78f5-4683-9a4f-93295e28b46f","except","除了……以外"],"97b55a0a-a900-4b04-a44a-395de42f2705":["lie down","c9f2a944-0f67-4782-8531-ea906635001d","lie","躺下"],"2363f896-31f1-490b-9821-e59dd1213f62":["be curious about","cdab6661-0de2-475b-87eb-d9a7e430108e","curious","对……感到好奇；对某事感到好奇"],"c055c875-2754-418a-a74b-c4aaefa10b3e":["be curious to do sth.","cdab6661-0de2-475b-87eb-d9a7e430108e","curious","很想做某事；好奇地想做某事"],"9ca8d3d1-9fe9-4567-b5c7-6c465f50944c":["rush out of","linked-word-cgvyr","rush","冲出……"],"a065a6fa-35c2-48d4-af54-f23bd04b6742":["rush into","linked-word-cgvyr","rush","冲进……"],"e9955e43-7da5-483a-b00a-cce2f21f8a60":["rush to do sth.","linked-word-cgvyr","rush","急忙做某事"],"721ea16f-37c9-4fcf-a09f-a8cafff00932":["be serious about","efe7ab69-503a-48b9-bad0-c6ab28f24d51","serious","认真对待"],"f93df788-b823-42ef-b3c5-15128afac703":["be enthusiastic about","3ce2590d-001a-4781-ace3-be2f0fd09a06","enthusiastic","热衷于……"],"7e33f15b-742e-4d8c-b1ac-1668a67985de":["be passionate about","linked-word-s4ojzu","passionate","对……充满热情"],"f098ee1b-156e-4116-94ca-b09f8b0ef08e":["be particular about","linked-word-aojbai","particular","对……挑剔；讲究；对某事挑剔"],"577f2dc4-10c1-4442-99d4-df112e854f1a":["be critical of","d33f3fe7-da81-4583-bc3b-ed2099807f13","critical","对……持批评态度"],"dee95a74-cf7a-4d95-a8ad-d5b65ac03e3d":["comment on","linked-word-srcfha","comment","对……发表评论"],"e2951082-d83d-44be-b7d1-7399364606c7":["be junior to","50f08ddf-11e1-4ff6-8c87-d787ff821f61","junior","比……年轻；资历更低"],"866ba4c4-5aa5-450d-b4b3-f1a4a1e18ee1":["be senior to","8c0151bb-defa-49d7-af08-cd7c7491a6bf","senior","比……年长；资历更高"],"4a2ab513-ef65-4f17-a4af-a75b72a88308":["be superior to","linked-word-txjeym","superior","优于……"],"e38e0753-5988-4fb5-9d1d-d785fa0d6967":["be picky about","f83ab4c1-2fe2-4b84-98c5-f100b9d2dd29","picky","对……挑剔"],"4b6fb0ff-f34f-452b-8c5a-d2a387a66c50":["be relevant to","a1f149f1-5e2d-492e-8919-dd44866c5e59","relevant","与....相关"],"4490b3da-ac0e-4a31-9760-0069238b3855":["be distinct from","342fcf0a-5140-4072-9ef6-7c869e809ad6","distinct","与....截然不同"],"a3bb365e-2823-49f2-82b0-7d26e3bc8204":["be vital to","37ec4852-d8c0-4d07-9bc4-b761fd0d0c79","vital","对....重大；对……至关重要"],"c45e5e4e-7943-4eb4-9f9a-8303599f3574":["be dedicated to","linked-word-1c1wlaa","dedicated","v. 致力于；献身于；投身于；专注于；全身心投入（to 为介词，后接名词或动名词）"],"5eaa6bf5-a30f-499a-8730-75ff3dbcf821":["be suitable for","9e5b2e2f-bc0a-478e-850f-014613f0e528","suitable","适合....；适合于"],"8984e670-8562-4048-9866-d2cab9cf22c7":["be amazed at=be surprised at","linked-word-2czyc5","amazed","对…感到惊讶"],"linked-word-14gk12k":["be delighted with","linked-word-xipplz","delighted","对……感到高兴"],"linked-word-96ccf6":["be delighted to do","linked-word-xipplz","delighted","很高兴做某事"],"linked-word-42a5qm":["be required to do sth","linked-word-10rzsio","required","被要求做某事"],"linked-word-rf79jl":["be sensitive to","linked-word-195jyof","sensitive","对……敏感"],"linked-word-16suaeq":["be motivated to do sth.","linked-word-cpxg9g","motivated","被激励做某事"],"linked-word-1fed4a2":["be associated with","linked-word-1j8bdir","associated","与……有关"],"linked-word-1l68vp":["be accused of","linked-word-1ppjzob","accused","被指责……"],"r14-59f8aaee360cea0f":["be designed for","linked-word-1qyvoge","designed","专为……设计"],"r14-56172a5182f0272e":["be designed to","linked-word-1qyvoge","designed","旨在；被设计用来"],"r14-90e08ba3f3e92afd":["be intended to","linked-word-1clx2ii","intended","旨在"],"558bca6a-213d-4275-9c57-c9bfc5e1cc46":["develop a habit of doing","cf228a3e-ab05-43e9-890e-2764108fac81","develop","养成做某事的习惯"],"0bb2bd50-2c4e-45f2-8545-b3cb832776df":["hold one's attention","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","吸引并保持某人的注意力"],"3bf9bd8a-d4e6-44b9-91ac-8d8cd9b8623e":["correct a mistake","fd65a110-0388-48a7-88f5-0b8c58708637","correct","纠正错误"],"a4fe359c-9c1d-4137-b7c8-5fb33445d642":["solve a problem","5de40012-372a-460c-adaa-dcece7fde931","solve","解决问题"],"5c6bcb50-b6fc-4ff3-b9ee-1518e6e67857":["relieve stress","2d1681b5-4f38-4a2a-ad54-f140c53c4132","relieve","缓解压力"],"405c14e0-de1f-4fd8-a962-bde59763ee1d":["sign an agreement","bd24af56-ed12-4ee6-8295-1cb3874137fb","sign","签署协议"],"1f3cca49-b7a4-4c07-b2dc-0c76c0f3ad9c":["reach a decision","2bf56f2c-28a3-48ca-99d3-0214603d534f","reach","作出决定"],"b7b5cbe8-9b4d-48b1-aa1a-1026614d04cf":["achieve one's goal","f3069f05-afaf-49c2-9b08-eb8ccad1b7ec","achieve","实现某人的目标"],"313551f8-948d-414f-a530-02a2599cff97":["leave an impression on","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","给……留下印象；给某人留下印象"],"4fdc920e-2340-42b4-984a-55b9f4fc0197":["hold a position","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","担任职务"],"bf48cf3f-a2e9-44ec-9c29-872ca67f42c5":["develop an interest in","cf228a3e-ab05-43e9-890e-2764108fac81","develop","培养对……的兴趣"],"e289749c-75b5-4dfd-9b5a-958f0ca4386f":["lay the foundation for","2480f915-c54b-462f-a863-e188d1b5c89d","lay","为……奠定基础"],"0f55fd2c-f2c5-4714-bbaf-c7cf26843ea7":["watch over","1165e1f3-2234-4f1d-a2c7-f0cd32a14029","watch","看护；守护"],"ff895371-33f4-4b81-b503-e0dd57f684c3":["remind sb. of sth.","b15ddc73-9a93-49ed-b205-30e571b55633","remind","使某人想起某事"],"b108b38b-fcdf-4b2f-8481-47b7351991d3":["rid sb. of sth.","af845ade-7ef0-4f4e-b612-43a896559e53","rid","使某人摆脱某事"],"a05cba0e-25ee-476c-af38-d3911ed7513a":["remind sb. to do sth.","b15ddc73-9a93-49ed-b205-30e571b55633","remind","提醒某人做某事"],"4f2295a4-b0cb-402a-a9f4-dc0e5719a6cd":["congratulate sb. on sth.","e6bbcf81-5056-4e80-94d1-ce14e3a46ca9","congratulate","因某事祝贺某人"],"7d6994dc-011a-486f-b23d-6fe32297fe46":["congratulate sb. on doing sth.","e6bbcf81-5056-4e80-94d1-ce14e3a46ca9","congratulate","祝贺某人做成某事"],"89f88042-3533-4139-bfe1-09f440b2110f":["lay emphasis on","2480f915-c54b-462f-a863-e188d1b5c89d","lay","强调；重视……"],"3ed1bb27-3101-4aec-854d-d98d674d2a23":["attempt to do sth.","linked-word-15ips8e","attempt","试图做某事"],"d6a89bb8-7265-4b67-8c6f-0c5f31bb4706":["bridge the gap","ec2baf1d-7b67-4f95-af44-df0b3f04dc9d","bridge","消除隔阂，缩小差距"],"768c6caf-47d2-4552-a953-bb2d58d8a8ea":["modern society","","","现代社会"],"03784053-c25c-43e1-8e83-6a43dd4d99a4":["fatal disease","","","绝症"],"f8e3996e-7011-4b3f-87bd-79ded7fc5625":["medical reform","","","医疗改革"],"9e0d563e-6e8d-4535-becf-90cc4d258fcd":["education reform","","","教育改革"],"361a9571-abe6-4f66-be58-9664715207c9":["invade one’s privacy","225416c7-1885-42a3-8471-1148468bba79","invade","侵犯某人的隐私"],"675d0713-403c-4e1a-95ac-d0b7048a66d9":["TV program","","","电视节目"],"78069277-0939-4b2d-86a5-bb16f669b6f4":["computer program","","","电脑程序"],"cdd23537-fa2e-4f1f-a223-91a39fc5ec63":["fund a project","c6bf194e-81fe-4fef-9d9a-365e3396f1e9","fund","为一个项目提供资金"],"6066d77b-0a29-4404-8ede-362e9bdb9ce8":["relevant work experience","","","相关的工作经验；相关工作经验（写作）"],"926aed94-1641-4d5a-b1dc-129239ab2b84":["confess to doing sth.","ef4b6086-bf08-4e3d-a466-5ca449e5a05c","confess","v. 承认做过某事；坦白做过某事；供认做过某事"],"db24bec5-656c-4399-97a9-7a913b21566e":["natural scenery","","","自然风景"],"5bdee602-79cc-4bca-a7ef-179a5bc75ffe":["criminal act","","","犯罪行为."],"81b820e8-887e-4d7c-a1de-984b384e6876":["extra money","","","n. 额外的钱；多余的钱；额外收入"],"614a9e5d-18d0-475b-9487-2f5ae9f92a45":["extra time","","","n. 额外的时间；富余时间；加时赛"],"1861af55-9d60-4d44-99cd-e85f00e33fbd":["feasible plan/solution","","","n. 可行的计划／可行的解决方案"],"50b2324f-307e-4937-9c3c-4e64cad10cb9":["aspire to do sth.","a67da437-0aca-4302-bec1-0f568cd0a913","aspire","渴望做某事"],"e7512f0e-3065-4293-8857-5eed7e05eaef":["deliver babies","82b23d86-5cb4-4fb2-a6bb-805e910768c9","deliver","接生"],"ce775ec9-63fd-4512-b2f2-493af5810dd6":["deliver a speech","82b23d86-5cb4-4fb2-a6bb-805e910768c9","deliver","发表演说"],"08c07068-b60a-4399-842a-89e5becc4368":["deliver goods","82b23d86-5cb4-4fb2-a6bb-805e910768c9","deliver","送货"],"579f0e37-d565-4b21-b3e1-7f1b686c1960":["slight cold","","","n. 轻微的感冒；轻度感冒"],"36d375fe-70fa-45fa-bd6f-5423a12293a1":["slight difference","","","n. 细微的差异；微小的区别；些许不同"],"37c247a7-33af-4922-9149-2971beffa8c9":["international standard","","","国际标准"],"68134886-11ed-414c-9246-153227436d04":["national standard","","","国家标准"],"92a86c2c-c780-4c4a-931e-af5317594f49":["excessive drinking","","","酗酒"],"8fcbce59-a6d2-440c-b88a-6e065cdfb721":["adequate preparation","","","充分的准备"],"c2ad51fe-bf3b-4fce-831b-0f18a1553cf0":["grammar rules","","","语法规则"],"06472714-1209-4fb3-ac95-b0b66d9c4be9":["major factor","","","主要的因素"],"f98794f2-1862-4521-b7d6-6b87043a149e":["bare hills","","","n. 光秃秃的山丘；没有植被的山丘"],"84923e8f-e9fa-426e-a0b7-b784c58a9bf7":["hold one’s breath","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","屏住呼吸"],"8136fb69-8dfb-4dba-82c3-a78d7c20ed47":["modern architecture","","","现代建筑"],"b894392e-1092-42c4-ab7e-d380e394fd5c":["traditional architecture","","","传统建筑"],"59692093-1138-480b-b6c2-231a624c21d7":["visual effect","","","视觉效果"],"9fcbd59e-5380-4871-adcc-0412fc6fc942":["virtual meeting","","","虚拟会议"],"0cd38bfb-e190-4905-bf9d-870020796b01":["release pressure","ffc8faaf-1286-46c9-936a-4117569d379a","release","释放压力"],"7501c82c-8bae-4d3a-897c-8e1eaa7ab54a":["severe pain","","","剧痛"],"655f3eee-275c-4499-a9ad-a4ba1bfc128d":["severe weather","","","恶劣的天气"],"6158837e-6b4e-40e5-b242-e1d6f3990cf3":["severe punishment","","","严厉的惩罚"],"ad3aa3ac-e51b-4eb2-aeee-cfc3127d09e8":["online platform","","","线上平台"],"f7013964-a734-4258-914c-4d832583082d":["speech platform","","","演讲台"],"9659b060-e65e-471b-abe3-79c1cc41d4da":["separate A from B","a4fccccd-7ae9-410b-b09f-142013655171","separate","把A 和B 分开"],"80595ce1-8739-4d28-a890-97104630e252":["rank among","5bd08966-0e94-450e-a65d-d7f77666ef86","rank","位列....当中"],"51f6c9cd-b227-4725-8ac0-b1a082ddbafd":["commercial value","","","商业价值"],"7c61420b-b650-410f-9fe2-431e737c8e85":["range from...to...","linked-word-1xlrl5e","range","从....到....变化、（在……到……内）变动"],"30ef44a4-dcf6-42e2-a721-5acbe3eb0c0b":["current situation","","","现状"],"2f1765ee-6d0b-4310-af00-9a46e2323c5b":["expose to","linked-word-120lcrm","expose","接触...."],"0cc4ae6b-40a8-4031-9b86-e19e794a111c":["impose a tax","linked-word-albp16","impose","征税"],"e09f75d6-1a78-4a71-9aa5-7a5bd350a45f":["impose a fine","linked-word-albp16","impose","罚款"],"fb00cb32-1af4-4b9a-8436-bc7a95690991":["impose sth. on sb.","linked-word-albp16","impose","把....强加于某人"],"283bf979-d3ad-4284-93d0-44cb095cfe1e":["professional certification","","","职业认证"],"d0adb015-6b32-4df6-9498-e13b8ed1608c":["negative opinion","","","消极观点"],"56ae85de-6360-4b5a-a933-a1d5c080bdf7":["positive attitude","","","积极态度"],"2254bb7e-b392-480c-ad22-a7940d03400a":["replace A with B","1b7ea7f4-adfc-4219-aa5f-d65577f2f2a4","replace","用B 代替A"],"91020d65-2c23-4421-a9ab-e1c28248cece":["medical expenses","","","医疗费"],"dcecb784-6c02-401d-8308-7068b46cdf94":["urban development","","","城市发展"],"6fd77e83-aa06-4a7b-9fc4-0e2e6e5a9245":["leave behind","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","留下；留下，遗留，遗弃；忘带；把……抛在后面"],"c335f3d9-728d-4896-9d89-04c9090934ee":["light blue","","","浅蓝色"],"5ee1964e-4303-4694-b3d6-e8321763ccd7":["model plane","","","模型飞机"],"d0f171da-323d-43a8-8263-b11ddcc2bff1":["overall cost","","","总成本"],"8aeb1ce9-fbfa-4b45-950e-be7de1939cb6":["drop out","linked-word-1b2jxcc","drop","退出，辍学"],"a6369281-1871-41d4-9de1-45398ffaa0cc":["drop in","linked-word-1b2jxcc","drop","顺便拜访"],"dda33001-ebbb-4e1e-bf5c-531a95c97a8c":["dim light","","","n. 昏暗的光线；微弱的光线；暗淡的灯光"],"a4deb31c-b6f9-4371-be07-21d8502b17f5":["quite rich / quite big","","","adj. 相当富有的／相当大的；十分富裕的／非常大的"],"c9f23934-b327-49ec-8e70-7a45abc4e6c0":["quit smoking","06084c44-60e5-45fc-a4c8-277ce245313f","quit","戒烟"],"4c8ad965-b66d-4ee5-8603-bbc7f0a34439":["search the room","","","搜查某地"],"51318c73-8d25-40c2-a9bc-9d47c3fadc2f":["research papers","","","研究论文"],"017e33a6-5488-43d0-b6b8-6898a6e4ad98":["sign a contract","bd24af56-ed12-4ee6-8295-1cb3874137fb","sign","签署一份合同；签订合同"],"7895484e-4974-4976-8eb3-067f52fbaeb6":["online course","","","线上课程"],"ca67615c-dc73-41b6-9ec5-124d3ac35073":["burn out","3182ede7-7f2c-4979-aa13-7df55b754514","burn","燃尽，精疲力尽"],"3800288d-69dc-416d-9fe4-cf9335c8cf1c":["lay off","2480f915-c54b-462f-a863-e188d1b5c89d","lay","解雇"],"29c21fb7-ae7c-41df-81ae-77b2d86c4ed8":["lay aside","2480f915-c54b-462f-a863-e188d1b5c89d","lay","把...放到一边"],"0dbb4414-f0c1-4402-ab47-3b6bf2cb02a4":["match up to","6ce72d29-89ef-433a-9572-5691faa9cb98","match","与....相匹配"],"e4ea234d-6f93-4409-8f8b-1455dd636119":["bank clerk","","","银行职员"],"a6e9edf8-35a7-4f2c-9500-b82e9a61c08a":["hunt for","linked-word-rd4tr8","hunt","寻找"],"5bae5952-1382-4263-bdec-89ef8c71b0ca":["severe drought","","","严重的干旱"],"110734f2-070b-4266-bdb2-7e75a6c58164":["dry land","","","旱地"],"832ae11b-765b-405e-a7fe-a46591ad2fea":["hold back","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","抑制，妨碍"],"58214db7-b25b-4f8c-b393-6c69188bec69":["hold on","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","坚持，别挂断"],"fd15bc90-162b-494e-bdf6-afc12954cb88":["reasoning ability","","","推理能力"],"9fa37520-3011-46ec-b300-1d99748fe266":["leave for","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","动身去，前往；动身前往"],"60bc956e-893e-44be-835e-14249973cb25":["stay up","853f5f30-294d-41fd-86ad-5c2bf62bf588","stay","熬夜"],"8f691a60-aa86-46c6-8971-1c2117d0cd1f":["see sb. off","c44795eb-559d-4330-8398-82453869a235","see","为某人送别"],"linked-word-zuktzp":["warm up","linked-word-102bcjc","warm","暖和起来"],"linked-word-179i8a0":["lie in","c9f2a944-0f67-4782-8531-ea906635001d","lie","在于"],"linked-word-px0bnb":["tie ... together","linked-word-lqaz9b","tie","把……绑在一起"],"linked-word-1a18owv":["freedom from","linked-word-pnhjyp","freedom","免于……；不受……影响"],"linked-word-6rm3pi":["after work","","","下班后"],"linked-word-13of4r9":["state of mind","f527bedd-948e-4207-a11d-db79243c6fc6","state","心境；精神状态"],"linked-word-10uxtt0":["household waste","","","生活垃圾"],"linked-word-1dfwity":["indulge in","linked-word-gcshan","indulge","沉迷于"],"linked-word-8tzjjf":["overall human well-being","","","人的整体身心健康与幸福状态"],"linked-word-m0d284":["reliable source","","","可靠的来源"],"linked-word-1hqz5bg":["favorite pastime","","","最喜欢的消遣"],"linked-word-qtqat0":["negative impact","","","负面影响"],"linked-word-1k3xocf":["natural environment","","","自然环境\n自然环境的常用搭配"],"linked-word-13v6pgw":["interfere in","b0c7b03a-2cf4-40fc-afdf-a2e85d90e8dd","interfere","干涉；介入"],"linked-word-14ev3la":["pay for","7669dfcd-683d-40b0-8031-6dddd3044eb3","pay","为……付款；为……付出代价"],"linked-word-sgy8me":["share sth. with sb.","3b7d8de0-f310-4af4-a03f-cd6dd24f6b52","share","与某人分享某物"],"linked-word-1bkndxf":["possession of a passport","","","持有护照"],"linked-word-x6f31m":["energy source","","","能源来源"],"fb517276-61e1-41f9-a1cb-0984ae0ef2e8":["by contrast","2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","contrast","相比之下"],"4f1aa9f2-0cb5-459a-8cbb-cc39c959d6be":["beyond suspicion","linked-word-13x5ixg","suspicion","无可怀疑"],"d4abfc6d-69f7-419c-a25e-f9367f518846":["under suspicion","linked-word-13x5ixg","suspicion","受到怀疑"],"1ead544f-320b-438a-86a8-a256576d5e2b":["with curiosity","7c6b9da0-da3d-4d4c-a3af-c43ed50de44d","curiosity","好奇地"],"12da99a4-e275-4686-946c-5ce08697c389":["under repair","linked-word-bgqlkk","repair","正在维修中"],"c227faed-d5ce-4626-aae1-acb9a349223b":["in particular","linked-word-aojbai","particular","尤其；特别"],"b089a768-e1dd-46bd-bf7d-c81311665f84":["in essence","a700a50e-1134-431d-abaf-6d60d4685b52","essence","本质上"],"1f4202c2-9269-44d5-9c12-6be50ad15c56":["under arrest","fd29afef-f1bf-4e76-9585-9ccea7a9e93b","arrest","被逮捕"],"5394bd32-f7a1-4c31-be2a-c3bc390f3e96":["under attack","09feb2cc-9c80-4961-b146-f825e1a1d080","attack","受到攻击"],"15b61129-0bbc-4520-8b27-82d246f68a7b":["state of emergency","f527bedd-948e-4207-a11d-db79243c6fc6","state","紧急状况"],"62752c74-966e-4dc2-9a41-0db27ff2cded":["state of health","f527bedd-948e-4207-a11d-db79243c6fc6","state","健康状况"],"c9d115f2-5b0e-4671-b825-f290daba6b58":["English major","","","英语专业"],"3a07a681-cf4f-45a8-b79f-770559147544":["public property","","","公共财产"],"4962020e-c260-4486-a0a5-2c7fd915d21f":["private property","","","个人资产"],"f2c1b28a-d6db-449e-826c-1edfe59f61bd":["sincere invitation","","","诚挚的邀请"],"9bedb918-9bb4-449f-a1e0-123dbbceb4b1":["instant noodles","","","方便面"],"758a657c-a8bc-4e30-b9b5-7112cd8a5804":["instant coffee","","","速溶咖啡"],"f07ec234-56b6-404f-8741-21c2e532b554":["train platform","","","火车站台"],"03a251f0-5316-4dd3-950a-2f2494d07934":["by accident","31d92d53-0128-4a5e-b1a8-67c7f7826cb1","accident","偶然地"],"158f989c-2a00-40fa-93ab-957bab296e20":["English department","","","英语系"],"573a39e7-d4f8-4efa-81fd-6d3ac548e1f2":["product certification","","","产品认证"],"99a67149-010e-406f-8491-4d75ea59d4e7":["text file","","","文本文件"],"b277d10d-bc5e-4b0c-ba5f-1aaa127a77a6":["audio book","","","有声书"],"b82c3299-1362-4d08-8e84-b4b6a324df16":["water source","","","水源"],"b6223272-069d-46b4-bf0a-ad16f2697e02":["look forward to","3081cc2f-ec24-4a0e-a455-5da15323766f","look","期待，盼望"],"8eaa4eb2-6d2c-499f-af65-c27ef795310a":["world war","","","世界大战"],"301eafda-5054-45fe-832f-b94e2e659fab":["traffic safety","","","交通安全"],"0b5a5029-0e8b-445f-be44-9954cf78886a":["business partner","","","生意伙伴"],"3695832f-1276-446a-983d-91db3333b47a":["study partner","","","学习搭档"],"3c8320a3-340f-41e1-9b75-60a499a01d8b":["fitness facility","","","健身设备"],"85ffa69e-f974-4b15-a87f-c31ab405f995":["sudden death","","","猝死"],"30e1e748-2390-4714-92e9-3e1b564fc5fd":["shopping list","","","购物清单"],"5fc59b3d-17cc-4716-80cb-c1482b1e1e0b":["pay the bill","7669dfcd-683d-40b0-8031-6dddd3044eb3","pay","结账"],"linked-word-1uapq1k":["rush by","linked-word-cgvyr","rush","飞快经过"],"linked-word-13y1rp5":["lift one's mood","linked-word-1wh0518","lift","改善某人的心情"],"linked-word-rlop1i":["change one's mood","","","改变某人的心情"],"linked-word-5wuilr":["reflect the spirit of","1c02d732-0bd9-49ac-b680-7e338fcee777","reflect","体现……的精神"],"linked-word-ovknek":["regardless of","linked-word-1fxua43","regardless","不管；不论"],"linked-word-1ect92q":["behind schedule","linked-word-1pasc21","behind","落后于计划\n晚于预定安排"],"linked-word-1m6g926":["car accident","","","车祸；交通事故"],"linked-word-1hftv15":["drop a case","linked-word-1b2jxcc","drop","撤销案件；不再追究案件"],"linked-word-1l6247u":["mental tension","","","精神紧张"],"linked-word-jmq5dy":["in disorder","linked-word-92wvcp","disorder","杂乱；无序"],"linked-word-14vcmcp":["loss of confidence","866303b7-2cce-453f-9d76-faf725d2aec4","loss","信心丧失"],"linked-word-8fay9f":["pay particular attention to","7669dfcd-683d-40b0-8031-6dddd3044eb3","pay","特别留意……"],"linked-word-1c6oqs6":["achieve a goal","f3069f05-afaf-49c2-9b08-eb8ccad1b7ec","achieve","实现目标"],"linked-word-zzwf8u":["of importance","eb955837-0d7b-4236-b75e-511f4111f603","importance","重要的"],"linked-word-4kmbka":["hold a reception","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","举办招待会；举行接待活动"],"linked-word-79ojlu":["welcome reception","","","欢迎招待会"],"linked-word-13bt5hg":["industry benchmark","","","行业标杆"],"linked-word-1naum7e":["leave a good impression on","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","给……留下好印象"],"linked-word-p4pf3s":["watch one's diet","1165e1f3-2234-4f1d-a2c7-f0cd32a14029","watch","留意饮食；控制饮食"],"linked-word-1gy9iio":["leave a message","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","留言；留口信"],"linked-word-8s50ax":["stick with","9e939dd9-26f2-4919-9cd9-b9c59d656f09","stick","继续使用；坚持"],"linked-word-1vilsbg":["resist the temptation of","linked-word-1gu1lsn","resist","抵制……的诱惑"],"linked-word-1kdifxf":["feel ashamed of","d66ac3be-437b-4c8a-ab11-98522c0c4bd0","feel","因……感到羞愧"],"linked-word-v8h42t":["outlook on life","d81fac73-c4c1-490b-bf8a-537895c0cbed","outlook","人生观；对生活的看法"],"linked-word-1op9ymi":["refer to","b11d87f1-cce1-4523-96eb-bbc67e676725","refer","指的是；提及；参考"],"linked-word-if0une":["stay away","853f5f30-294d-41fd-86ad-5c2bf62bf588","stay","避开；不靠近"],"linked-word-1x7nqf3":["urban residential areas","","","城市住宅区"],"linked-word-j1xzci":["within a year","","","在一年之内"],"linked-word-1a6mr2s":["bright artificial lights","","","明亮的人造灯光"],"linked-word-19sd9ge":["endless unimportant tasks","","","没完没了的琐事"],"linked-word-1p0sev6":["urgent matters","","","紧急事务"],"linked-word-1022w9m":["lasting tiredness","","","持久的疲惫"],"linked-word-18xx66u":["without applying for a visa","","","无须申请签证"],"linked-word-1lm7gnc":["pay off","7669dfcd-683d-40b0-8031-6dddd3044eb3","pay","取得回报；奏效；还清"],"linked-word-ma3zyq":["can't wait to do sth.","1fab11c5-2324-4f9a-a51c-1f0034fe5920","can't","迫不及待做某事"],"linked-word-1jr5s46":["improvement in","e8bc405a-9e4b-4aaf-9b67-4472b56c08a1","improvement","在……方面的进步"],"linked-word-1i4k9np":["confess that","ef4b6086-bf08-4e3d-a466-5ca449e5a05c","confess","坦白承认……"],"linked-word-z9rtm3":["cheat sb. of sth.","36577e95-eae7-4b15-9093-5094c95e092f","cheat","骗取某人的某物"],"linked-word-xd6219":["departure from","linked-word-194lx0v","departure","偏离"],"linked-word-c5q191":["long-term investment","","","长期投资"],"linked-word-89tvdk":["move someone to tears","08674214-4786-4c1c-ac56-94aec8b8af01","move","把某人感动得落泪"],"linked-word-y7vem0":["literary style","","","文学风格"],"linked-word-11uubif":["feel detached from","d66ac3be-437b-4c8a-ab11-98522c0c4bd0","feel","感觉与……疏离"],"linked-word-wc5g78":["cheap disposable goods","","","廉价的一次性商品"],"linked-word-18yquc9":["play a key role","4ecba8f3-23f0-4861-80c1-7f1bcd34a905","play","发挥关键作用"],"r14-80176958c0a10193":["feel it one's duty to do sth","d66ac3be-437b-4c8a-ab11-98522c0c4bd0","feel","认为做某事是自己的责任"],"r14-cf5d5991a7234372":["feel like doing sth","d66ac3be-437b-4c8a-ab11-98522c0c4bd0","feel","想要做某事"],"r14-2b30614115847ba7":["look like","3081cc2f-ec24-4a0e-a455-5da15323766f","look","看起来像……"],"r14-5ab7dcbeb751e47b":["might as well","0285fd30-c81b-4821-8f53-314128160f86","might","不妨"],"r14-63e5c913c7d38f2a":["must have done","aa3b9993-5afc-4c59-804d-2743c1fcc36d","must","想必已经……（对过去的肯定推测）；过去一定做了"],"r14-c7b44ccb41ffafea":["play tricks on","4ecba8f3-23f0-4861-80c1-7f1bcd34a905","play","捉弄……"],"r14-2463589f8ff55c44":["can't agree more","1fab11c5-2324-4f9a-a51c-1f0034fe5920","can't","完全赞同"],"r14-8502c95214848710":["hurt one's feelings","07eb5778-c782-492a-99f9-a43fcb8f2a54","hurt","伤害某人的感情"],"r14-4b04c26ab7e69714":["leave sb with sth","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","使某人剩下……；给某人留下……"],"r14-57283b3324936aa9":["light up","170defa7-1153-4e28-81e6-33dda636616e","light","照亮；点亮"],"r14-99511c9e1e80ce16":["meet the challenge","linked-word-11yptue","meet","迎接挑战"],"r14-21701cf02ddb1eec":["reach a consensus on","2bf56f2c-28a3-48ca-99d3-0214603d534f","reach","就……达成共识"],"r14-a0359ce6c8dd50e3":["reach an agreement","2bf56f2c-28a3-48ca-99d3-0214603d534f","reach","达成协议"],"r14-6b71d1946d029480":["research on","linked-word-rfgyq4","research","关于……的研究"],"r14-0d51fddf3da4be67":["similarity between","linked-word-v49h4m","similarity","……之间的相似之处"],"r14-02d0bc6de8cd7840":["stick sth on sth","9e939dd9-26f2-4919-9cd9-b9c59d656f09","stick","把某物贴在某物上"],"linked-word-2ou6yl":["on schedule","095bb832-e559-4c19-b0f4-b3b67e821220","schedule","按计划；如期"],"7bc90c3c-e1de-4b71-b2c7-aec0ed969f3a":["must be doing","aa3b9993-5afc-4c59-804d-2743c1fcc36d","must","现在一定正在做"],"6127595e-f118-4ccb-9e38-aedd83cad195":["must have been done","aa3b9993-5afc-4c59-804d-2743c1fcc36d","must","过去一定被做了"],"1c40fb43-c561-40c6-83f0-8fded85cd668":["disturb one's sleep","","","打扰某人睡眠"],"9afb8fa4-8d3a-4514-a7d5-826e20c621f6":["disturb one's rest","","","打扰某人休息"],"799f60a8-edc0-4e15-aef0-6c1fa707419d":["interrupt a conversation","","","打断谈话"],"13555088-5769-4f0d-b9d8-18abe18f18b9":["interrupt a meeting","","","打断会议"],"93640949-9d33-46f2-8e40-a58894837822":["interrupt a speech","","","打断演讲"],"f962f7ff-6e13-4de4-b9e7-1851aa28b973":["interfere with","b0c7b03a-2cf4-40fc-afdf-a2e85d90e8dd","interfere","干扰；妨碍"],"a9ace5f3-03da-4319-92a1-6e6c1cc49cab":["release sth. into...","ffc8faaf-1286-46c9-936a-4117569d379a","release","将某物释放、排放到……中"],"d56b0b37-db59-44cd-a344-28053757711d":["relieve sb. of sth.","2d1681b5-4f38-4a2a-ad54-f140c53c4132","relieve","解除某人的负担、责任等"],"b0052a16-30fd-4f5e-9742-035af852ff42":["confirm that...","d56dc2e0-b3f8-40b5-9ac5-d2a314af0567","confirm","确认；证实……"],"9e34c252-0f50-43d4-9a12-0843d4194e1c":["inquire about","0ffcb414-c0f7-4ce6-a064-82c4df578148","inquire","询问；打听"],"2ce013ca-31cb-4210-93d5-ea72830f00c6":["inquire into","0ffcb414-c0f7-4ce6-a064-82c4df578148","inquire","调查；查究"],"7bd2d07a-deae-4290-ba62-a2e8552c5ba8":["remove A from B","82b2e1a8-efd1-44b6-b51d-0d4f19155ec7","remove","将 A 从 B 中移除"],"462d03a2-ba86-41d5-8b23-ad831e626781":["hold one's position","557fa23a-897c-44fb-aad5-763db0d4ed98","hold","坚持自己的立场"],"6aa6876b-1e7c-4380-bbed-ce80aa751ec0":["identify A as B","7f8b9933-0170-402d-8a57-0e8d6fde2fa2","identify","确认 A 为 B"],"7e459f2b-166c-4fa0-b5ee-8843127497b5":["identify with","7f8b9933-0170-402d-8a57-0e8d6fde2fa2","identify","认同；产生共鸣；与……产生共鸣"],"738f7756-2511-4ab4-9862-68b73ce1503f":["grab sb. by the arm","7320d7be-9952-48cd-a353-62d98b7b97ed","grab","抓住某人的胳膊"],"e8cba629-5ec5-44ea-9083-5b795cf1c00b":["pull sb. out of","fb9786b1-0151-4caf-bae0-6099bd2f2390","pull","把某人从……拉出来"],"263f3e02-e8a8-4df8-81df-01e57ad23755":["leave out","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","遗漏；省略"],"7f805794-3104-448c-9054-824e0d1f4694":["leave off","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","停止；中断"],"b18fed55-44f3-4d05-aa35-047efb8efdc4":["leave sth. to sb.","8ffc6493-047a-470a-bd0f-874d2cd0d1e4","leave","把某事交给某人处理"],"e19d0d97-2b56-4804-b874-859eadcf9d2b":["compel sb. to do sth.","linked-word-calnfn","compel","强迫某人做某事"],"cb96e5cc-25b9-42d3-b593-48c1959787d5":["realize that...","ce739545-ee2f-4de8-bba8-ab7f336fddf2","realize","意识到……"],"f6f55861-ac92-4d18-9e09-f2d888c02986":["justify doing sth.","linked-word-1br4p3j","justify","证明做某事是合理的"],"ab8ff142-f98f-4194-8cf6-39129fe51051":["struggle against","b1f5f22b-49cc-4e18-96e4-479e184b41ba","struggle","与……作斗争"],"ae5db5ba-ce3f-485f-9878-81ec1233f74f":["resolve to do sth.","linked-word-1cjiu77","resolve","下定决心做某事"],"4058542e-7f53-4b74-9791-59d3cca66e34":["recall doing sth.","linked-word-p41p68","recall","回忆起做过某事"],"650264ec-567c-4a92-be25-1b7bda0e1fe5":["contract a disease","5d8bb174-893b-44f4-8248-4e083cffe65c","contract","患病；染上疾病"],"bf-docx-phrase-018":["adjust to (doing) sth.","linked-word-nq9ym7","adjust to","调整以适应"],"bf-docx-20261012-phrase-015":["have an effect on","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","对……有影响；对……产生影响"],"bf-docx-20261012-phrase-017":["side effect","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","副作用"],"bf-docx-20261012-phrase-019":["take effect","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","生效；起作用"],"bf-docx-20261012-phrase-020":["cut down (on)","linked-word-1p404p5","cut down","砍倒；削减"],"bf-docx-20261013-phrase-011":["be able to do sth.","linked-word-xntwkx","be able to","能够做某事"],"bf-docx-20261015-phrase-010":["get out of the habit of doing sth.","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","改掉……的习惯；戒掉做某事的习惯"],"bf-docx-20261015-phrase-013":["form/develop a/the habit of doing sth.","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","养成……的习惯"],"bf-docx-20261015-phrase-015":["keep the habit of doing sth.","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","保持……的习惯"],"bf-docx-20261016-phrase-018":["make a difference (to sth.)","linked-word-c6097b","make a difference","对……产生影响；有作用"],"bf-docx-phrase-20261025-023":["out of curiosity","7c6b9da0-da3d-4d4c-a3af-c43ed50de44d","curiosity","出于好奇"],"bf-docx-phrase-20261025-024":["out of stock","693cbb54-8648-4d1c-8017-ed2f0cafae50","stock","缺货"],"bf-docx-phrase-20261025-026":["out of reach","2bf56f2c-28a3-48ca-99d3-0214603d534f","reach","够不到"],"bf-docx-phrase-20261027-009":["it's necessary to do sth.","41101544-72d2-4ae5-8358-f304457c8b92","necessary","有必要做某事"],"bf-docx-phrase-20261027-014":["concentrate on (doing) sth.","linked-word-oqzf6w","concentrate on","专心于（做）某事；集中精力做某事"],"bf-docx-phrase-20261027-015":["do well in doing sth.","linked-word-zjb3ir","do well in","擅长做某事"],"bf-docx-phrase-20261027-016":["be good at doing sth.","linked-word-c5mpca","be good at","擅长做某事"],"bf-docx-phrase-20261027-058":["in need of sth.","bf-docx-phrase-20261027-062","in need","需要某物"],"bf-study-20261129-45":["pass on ... to ...","bf-study-20261130-67","pass on","把……传递给……"],"bf-review-20261130-10":["rely on A for B","linked-word-11l4agw","rely on","依靠A获取B"],"402587b6-75c4-4ad7-9559-7c00142b4201":["had better do sth.","linked-word-996oko","had better","最好做某事"],"4dbeed50-1e1b-4722-9457-8fb9bf9f36e2":["would rather do sth.","linked-word-t86cpc","would rather","宁愿做某事"],"6cc8babb-94e2-49c0-a306-de266cf6d262":["wait for sb./sth.","6eeae16f-ae80-4b5f-ba0a-5ccb65ccc192","wait for","等待某人或某物"],"0069a553-6ff5-4e34-9fbd-0e441f067cf6":["care about sb./sth.","c2a35660-7fd7-43ea-a9ff-aa346635f224","care about","关心某人或某事"],"46664808-5e90-4f5c-a245-835076d56843":["be angry at sb.","prov-gestures-20261130-18","be angry","生某人的气；因某事生气"],"bf007fbc-1849-47ac-9061-64dc335dc70b":["be angry about sth.","prov-gestures-20261130-18","be angry","因某事生气"],"3fcefde3-53cc-49bb-a55d-99243a48cbf8":["be angry with sb. for doing sth.","prov-gestures-20261130-18","be angry","因某人做了某事而生气"],"ab76a3ac-184a-40f7-b69b-03bd1e2fae8e":["be angry with sb. about sth.","prov-gestures-20261130-18","be angry","因某事而生某人的气"],"4902ab73-3184-4b4b-beb5-c0b69f0e2de6":["be engaged in doing sth.","r14-0fe7189f03738d96","be engaged in","从事某事；忙于做某事"],"3c8a33a2-3f12-4c48-8002-0fc38787c43c":["be absorbed in doing sth.","9197ad3a-00c3-4e79-bf1d-54efcb25d429","be absorbed in","专心于做某事"],"b402463c-cced-4e2a-87ff-64d6893f72fa":["be angry with sb.","prov-gestures-20261130-18","be angry","生某人的气"],"b4493660-2ff2-4c46-b737-4b1f9e8189a2":["be angry at/about sth.","prov-gestures-20261130-18","be angry","因某事生气"],"46539096-ffb4-4cc4-abd8-3dd617f8c74b":["get into the habit of doing","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","逐渐养成做某事的习惯"],"a5f57c21-7401-4afa-951d-9ab1df7e04c7":["fall into the habit of doing","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","逐渐形成做某事的习惯"],"51ee0b58-d70c-4658-9d52-eb1def3cbf84":["out of habit","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","出于习惯"],"ddf5d68e-33bd-4df8-b00e-e5ebfbb7a1af":["be accustomed to doing sth.","36be8037-c7bd-447c-9e40-ba3b519c078d","be accustomed to","习惯于做某事"],"e73bfbdc-fb78-4bbb-b6b8-739a5fad9ad0":["operate on a patient","","","给病人做手术"],"49ac7a6b-89a7-45da-8e39-6d0435fa0210":["a pair of trousers","","","一条长裤"],"f903e47a-454b-46c9-bed1-358772d5d56e":["end up with","linked-word-6o2dv7","end up","最终得到；以……告终"],"b614d7fd-649f-4440-ab71-d5c47bba8f2b":["think of A as B","r14-81eb50c177ac7271","think of","把 A 看作 B"],"4ddb8b20-ea32-4139-8015-ba3ac39559fd":["live up to one's name","e360dbc9-1561-42ec-ade0-3b2f65d90146","live up to","名副其实"],"4aa61e4d-d2b7-4f46-a7c0-aadf94630dfb":["live up to one's expectations","e360dbc9-1561-42ec-ade0-3b2f65d90146","live up to","不辜负某人的期望"],"eae949d5-d72e-47fa-92a6-30dd461a9223":["learn from one's mistakes","bf-docx-phrase-20261027-018","learn from","从错误中吸取教训"],"843336b3-4f74-4ea2-909a-ded0d471b70c":["would rather do A than do B","linked-word-t86cpc","would rather","宁愿做 A 而不愿做 B"],"07cbd094-9685-446e-8379-868645a05767":["a rise in prices","","","价格上涨"],"6eba960e-9d09-4f9f-8c68-a3dd904ba560":["rise by 20%","","","上涨了20%"],"1405b48c-4bff-4683-9f3b-19c33eacf3eb":["rise to 200","","","上涨到200"],"350eedd5-c30b-4057-9da3-b558fd2c508d":["a rise of 20%","","","20%的涨幅"],"7094fadc-08b2-4014-9756-d90dd740700a":["be about to do...when...","linked-word-1krmap6","be about to","正要做……这时突然……"],"09564e39-a018-4a76-bba8-2dacf874a4bb":["be about to do sth.","linked-word-1krmap6","be about to","即将做某事"],"63252b49-ad6e-44ce-a5c7-91555136e5fd":["have patience with sb.","linked-word-1o7jqhu","have patience","对某人有耐心"],"01adc452-1534-42b4-acab-0bc918755200":["be bad at doing sth.","fa167999-47c5-4f14-ba06-519934963427","be bad at","不擅长做某事"],"35a83e02-7b52-4a5d-99c1-f394184d4323":["can't stand doing sth.","9d679626-3c4b-46a2-8c77-755b0c28e451","can't stand","无法忍受做某事"],"943f9771-25b5-4736-a2e3-4c443a49a4a9":["suggest that sb. (should) do sth.","prov-gestures-20261130-28","suggest that","建议某人做某事"],"753db129-db7a-4856-bc87-5e221246b622":["make a living by doing","f7d7d0f2-cf97-40d4-a795-5a233ab7977b","make a living","靠做某事谋生"],"8e5644e3-e643-4f1e-a768-a329b82b00e5":["lead to doing","bf-study-20261129-61","lead to","导致做某事"],"2d95e95a-79a5-4732-a4aa-f5e9f1961029":["keep on doing","55fe17c3-4a5f-46a6-962f-a541d16b5c00","keep on","继续做某事"],"3b977ff0-b00a-405f-ad3d-8039ed7e43f1":["insist on doing sth.","1fad94f2-f4f7-47fa-930e-055ffbbbbd21","insist on","坚持做某事"],"29cf0034-014b-4d38-be4f-162aa09260da":["be against one's opinion","","","反对某人的观点"],"edac8d11-fbcb-493f-b27c-f7ba9ba614a1":["agree with one's opinion","154fd59b-ffb4-4785-be70-9f7259002e0b","agree with","同意某人的观点"],"69ad7f0f-3a15-4528-a151-ad46f08e0556":["praise sb. for doing sth.","0e87c912-9cc6-45cb-8832-664eaf29096c","praise sb. for","因某人做了某事而表扬他"],"5cf29b6c-79ec-4f1a-83be-ed1ffa021b62":["lose confidence in","linked-word-1n7rcv4","lose confidence","对……失去信心"],"b815acfc-ceeb-4df0-8636-d43a2a9330f8":["apologize to sb. for sth.","1426e0ba-c66e-4db2-a2e4-3af62fefe6bd","apologize to sb.","因某事向某人道歉"],"ec1e74ac-a196-4745-8b01-18aae627b971":["lean against the wall","","","倚靠；靠着墙"],"6294f899-9984-408a-9856-e63a18a4462e":["protect against disease","","","防御；预防疾病"],"d4d44cac-b4fa-469a-b2a1-b51303028d80":["in return for","516e1008-bb44-456c-9cbc-89d63d86f217","in return","作为对……的回报"],"c02bd844-1a16-41b7-a952-80e8dbd2e83a":["social media platform","","","社交媒体平台"],"7022ca35-3de3-4c40-97dd-012cadc606be":["turn on the light","","","开灯"],"c7fe2898-83b7-4246-bab2-144dbafb2918":["put up a poster","","","张贴海报"],"89b1bf27-e222-4e9a-80d7-fd4d93e462d4":["a couple of days","","","一两天，两三天，几天"],"c8f6047d-7c94-469b-bee1-e8b5c10a4ba3":["beyond reach","2bf56f2c-28a3-48ca-99d3-0214603d534f","reach","够不着"],"512812ba-0312-41ae-af2a-7ef55ed5379e":["within reach","2bf56f2c-28a3-48ca-99d3-0214603d534f","reach","够得着，力所能及"],"650c4adf-af96-46ba-9e7b-3be1d239365d":["get up early","","","早起"],"linked-word-1b43k9":["apart from doing sth","bf-study-20261129-7","apart from","除了做某事之外"],"linked-word-1mps6hy":["cut down on","linked-word-1p404p5","cut down","减少；削减"],"linked-word-outtzq":["make an appointment with sb","linked-word-dxcllr","make an appointment","与某人预约"],"linked-word-xajiec":["too much bread","","","过多面包"],"linked-word-2oy1gx":["a piece of bread","","","一片面包"],"linked-word-11rvx1a":["be full of energy","11614277-cbba-4abc-905f-a352ed209745","be full of","精力充沛"],"linked-word-rqmxyh":["take a chance to do","07b7de4a-bea6-4793-93a6-546ed9623108","take a chance","利用机会做……"],"linked-word-l8fku9":["the rest of the work","","","剩下的工作"],"linked-word-ylf7en":["give up the habit of doing sth.","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","改掉做某事的习惯"],"linked-word-132n6h9":["a piece of paper","","","一张纸"],"linked-word-18wdvli":["in case of emergencies","31c5b8a5-4b5b-4e32-ac07-a639c8e52eb8","in case of","以备紧急情况"],"linked-word-10r097w":["learn from mistakes","bf-docx-phrase-20261027-018","learn from","从错误中学习"],"linked-word-n95w1r":["get in touch with","7e26f442-4d69-4d21-967f-3cfa72682658","get in touch","接触；与……取得联系"],"linked-word-1tjv4or":["make an effort to do sth.","linked-word-1t4aho0","make an effort","努力做某事"],"linked-word-b9f7di":["take turns doing sth.","linked-word-jmwow6","take turns","轮流做某事"],"linked-word-19roxyu":["set limits for","linked-word-1ib7kyp","set limits","为……设定限度"],"linked-word-1jkskhd":["come to china","","","来到中国"],"linked-word-1cwgj0a":["a few greetings","","","几句问候语"],"linked-word-1ymnlts":["end up doing","linked-word-6o2dv7","end up","最终做了……"],"linked-word-tx5tuc":["adapt to new circumstances","","","适应新情况"],"linked-word-lsl4jo":["at risk of","8943c01f-5635-4db7-94f0-ed58d9023c84","at risk","面临……的风险"],"linked-word-63drsk":["be experienced in doing","01b05f2b-aeac-4805-a2f1-1a02136d82ab","be experienced in","有做……的经验"],"8feb93e1-7f94-4273-8379-b69b0720d702":["punish sb. for doing sth.","0bf98344-0890-4ade-9cfc-39e030ab017b","punish sb. for","因某人做某事而惩罚某人"],"88a191c1-c4d9-4643-8251-b53e045df9df":["be punished for doing sth.","r14-142e40e160a1a391","be punished for","因做某事而受到惩罚"],"5dcebb6d-8b9a-4fea-bda5-d270e13b26e4":["give in to","bf-docx-20261011-phrase-019","give in","向……屈服；让步；向……让步"],"27027bb1-dd37-4a21-bc05-6223d63deaa8":["tend to do sth.","linked-word-1tsj9a1","tend to","倾向于做某事；往往会做某事"],"8f80e3a4-98f4-4540-a7a4-171b4ee99f2f":["break away from","5c90a01e-5fc0-4b22-8173-16b4c5962fe2","break away","脱离；摆脱"],"a2ac32c6-787d-4cf6-b2a6-155a924b9b5a":["had better not do sth.","linked-word-996oko","had better","最好不要做某事"],"04645983-8497-4113-9e2d-538cbaf2528e":["bring down prices","","","降低价格"],"e42af860-1d7c-4a7a-aaa1-389b581b17e3":["be bathed in sunlight","","","沐浴在阳光中"],"5b555dae-8355-4f33-bd0b-1918669fb279":["be bathed in a festive atmosphere","","","沉浸在节日氛围中"],"linked-word-fyx566":["set limits on","linked-word-1ib7kyp","set limits","限制"],"bf-docx-20261012-phrase-001":["come into effect","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","生效；开始实施"],"bf-docx-20261012-phrase-013":["bring/put into effect","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","实施"],"bf-docx-phrase-20261025-020":["from one's perspective","linked-word-40sk2a","perspective","从某人的角度看"],"bf-docx-phrase-20261025-038":["out of order","2fd8e9cd-7e95-4abb-b53e-a9a1ea660ada","order","出故障；秩序混乱"],"bf-docx-phrase-20261027-013":["learn a lesson","e51ed522-0a1b-454e-bd89-1222ee828468","lesson","吸取教训"],"bf-docx-phrase-20261027-050":["give/deliver a lecture (on)","34d6c0dd-7846-49fb-90e0-73f9d345360a","lecture","作（关于……的）讲座"],"study-phrases-20261123-9bf379f4c367db":["a wide range of","linked-word-1xlrl5e","range","多种多样的；各种各样的"],"bf-study-20261129-53":["cannot afford to do","8ca7f5fd-9ee4-401c-a468-50f4c2326eb4","afford","负担不起做某事"],"d946e88c-0170-4da7-ad10-bd7888b6976f":["in order to do","2fd8e9cd-7e95-4abb-b53e-a9a1ea660ada","order","为了做某事"],"4aadb790-bd56-4077-93dd-486f4a89af8e":["It is worthwhile to do / doing sth.","linked-word-d1evdc","worthwhile","做某事是值得的"],"9ab65c6d-ba9c-4884-8470-f93840e98249":["an invitation to a party","","","参加聚会的邀请"],"6e5eac61-6a82-4bda-bc49-298e4aa409e2":["a preparation for","linked-word-1owt3a2","preparation","为……做的准备"],"2d6d60df-37c4-4334-af08-299c08bc1a28":["book a ticket","","","订票"],"5bb68f48-ae17-4cf7-a606-64a550bb08d0":["be in the habit of doing","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","有做某事的习惯"],"fb2706f6-ed5f-4ebc-81f6-584242521197":["form a habit of doing","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","形成做某事的习惯"],"226d8444-8cb8-4e88-ada9-ec3b24b0e66b":["break a bad habit","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","改掉坏习惯"],"cdaae1b4-c2bc-42ce-9a0b-73227b1d7b7e":["in the distance","8e121c12-fbba-484c-97a3-ffc72f1402a4","distance","在远处"],"16b82387-7ab2-4bc8-81c9-d427f8a034fc":["at a distance","8e121c12-fbba-484c-97a3-ffc72f1402a4","distance","在一定距离外"],"149d1e8a-9f58-4ed7-a8c1-0229551d73d8":["from a distance","8e121c12-fbba-484c-97a3-ffc72f1402a4","distance","从远处"],"ba4e19be-8e4c-4607-9fbc-b092b3977adc":["keep one's distance from","8e121c12-fbba-484c-97a3-ffc72f1402a4","distance","与……保持距离"],"6476cfb8-795c-47db-9f2a-ecd388c9ad0f":["at one's request","53125cd3-8654-47ca-ba82-9baed2ccc650","request","应某人的请求"],"82256439-8995-4178-a7fd-b7da96934a9c":["take sth. seriously","1fbb9bf2-c0da-41d0-ab2c-a432c557b4d9","seriously","认真对待某事"],"b0751658-4a5f-4364-8b5f-33873fee48dd":["It is necessary for sb. to do sth.","41101544-72d2-4ae5-8358-f304457c8b92","necessary","某人有必要做某事"],"57a9f030-3ca6-4992-96bf-1d7dc12e1af3":["for a change","d0d2bed4-994e-4956-a512-b2b134dfd927","change","换换花样"],"7eb763ef-30ae-4004-b116-a5b6840b6b2f":["satisfy one's curiosity","7c6b9da0-da3d-4d4c-a3af-c43ed50de44d","curiosity","满足某人的好奇心"],"d1997c50-c01f-4dcf-815f-0ee59a820cba":["for the moment","linked-word-3fg2vx","moment","暂时"],"5aeed496-d8fc-47d0-b41b-71f0fee92f1a":["in a moment","linked-word-3fg2vx","moment","马上；一会儿"],"e65eeed0-fbc3-467b-bbc4-61f12feebb51":["show concern for","11556360-d333-48b0-9caf-96aa2e9cbb60","concern","对……表示关心"],"b6acda1a-de99-42ef-b584-d77270c1b414":["have an advantage over","29bee65c-3a20-41bf-bd81-4b10d7c1ff2c","advantage","比……有优势"],"e293e4a7-6308-420d-9eab-c644c600beb7":["be at an advantage","29bee65c-3a20-41bf-bd81-4b10d7c1ff2c","advantage","处于有利地位"],"96381782-f123-4a4e-a957-1f1e75248e56":["put into effect","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","实施；使生效；实施某事"],"9097287f-f3dc-42d3-8bf7-e7dc4e45aa26":["There is no doubt that...","b1fb4811-d986-474b-b1fa-138e56694ef3","doubt","毫无疑问……"],"56228114-d93e-4364-ae1e-0fcb87fc0718":["take advantage of","29bee65c-3a20-41bf-bd81-4b10d7c1ff2c","advantage","利用……"],"82006fec-785d-4701-881c-f94d90a8684c":["in order that","2fd8e9cd-7e95-4abb-b53e-a9a1ea660ada","order","为了；以便"],"6ec3c89b-98dc-47ac-a751-352af9cb16bf":["be on the point of doing...when...","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","正要做……这时突然……"],"d65f0f58-4fd6-4254-a330-898642049c5f":["be on the point of doing sth.","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","正要做某事"],"27b524f9-8bab-4c03-881c-8b3517b1de1b":["on the point of","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","正要；即将"],"dcca565f-6a82-4260-8795-5d1579d95b02":["to the point","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","切题；中肯"],"924603dc-38d4-4f4e-8105-a0dd5a7318d9":["beside the point","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","离题；不相关"],"59669123-eab6-49f5-a4f2-cf8086dca88e":["attach importance to","eb955837-0d7b-4236-b75e-511f4111f603","importance","重视……"],"4fc67bdc-ef41-44ca-b19e-c5d9d8e96817":["stand out from the crowd","","","脱颖而出"],"f122cf02-c697-4b37-ada9-c379033cde58":["make a fortune","4c70fafb-1968-435a-96f5-3ec5da6a47be","fortune","发财；赚大钱"],"0ee14fa9-222a-49f9-954a-73aa08ed0167":["give a lecture on","34d6c0dd-7846-49fb-90e0-73f9d345360a","lecture","就……作讲座"],"2dc4b382-a24b-4bcf-9e1c-bd08ecdfa1f4":["give a speech on","7d3218f5-88f6-4c83-a16c-6a3c231f45f2","speech","就……发表演讲"],"a1e10068-ad41-46f1-af50-4228cb149b2e":["do research on sth.","linked-word-rfgyq4","research","对某事进行研究"],"63c90321-c376-4bcb-aeed-c9527ff009f8":["have a positive effect on","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","对……有积极影响"],"f6422b18-d0a9-4f09-8773-2cdcb8d24843":["have a negative effect on","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","对……有消极影响"],"d0b21414-6816-4cda-a5d0-c1a6f25633aa":["have no effect on","988f2e76-8fe0-4664-9a15-0d88abf0f65a","effect","对……没有影响"],"a79d2589-98a1-4680-8031-6ba6d89bf20b":["keep to the point","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","紧扣主题；不离题"],"a88bee82-4763-4505-8f15-8e3f4557f952":["come to the point","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","切入正题；直奔主题"],"db409b12-549f-438b-8f70-e3cd14dd4518":["in contrast with","2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","contrast","与……形成对比；与……相比"],"76159618-925e-4fee-8f14-db5db6e3c5fa":["in contrast to","2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","contrast","与……相比；与……形成对比"],"bade98e1-aee6-41d5-b116-be496c23f4bd":["in agreement with","39df585a-4a6b-4787-9e0e-ec6f579469ea","agreement","与……一致"],"6e4a327c-259d-4bb3-8d78-fefba0e88a6c":["to some extent","83e15dbb-afcd-4dac-86b7-0df09d8a8e74","extent","在某种程度上"],"8d7a335c-4204-44a1-af53-edcace9498df":["to a certain extent","83e15dbb-afcd-4dac-86b7-0df09d8a8e74","extent","在一定程度上"],"dda2212a-4987-477a-8c3b-504fa590cdb4":["to a great extent","83e15dbb-afcd-4dac-86b7-0df09d8a8e74","extent","在很大程度上"],"1eed04c5-a031-4e4d-a9bb-4af276f8a714":["to a large extent","83e15dbb-afcd-4dac-86b7-0df09d8a8e74","extent","在很大程度上"],"8940663f-aec0-4693-95ad-d768e42e9e62":["to what extent","83e15dbb-afcd-4dac-86b7-0df09d8a8e74","extent","在何种程度上"],"09fdba76-4d5b-4a21-8ea8-4142a7cfefd6":["have an influence on","340aa65e-1530-4043-82ba-5a480f1e0420","influence","对……有影响；对某人产生影响"],"73348fe3-98ba-4d70-bcaa-4bf2b5fab557":["have an impact on","linked-word-8g3ixj","impact","对……产生影响；对某人产生影响"],"db0a7d87-b278-4ff9-a9bc-2108c685dd6f":["have an influence over","340aa65e-1530-4043-82ba-5a480f1e0420","influence","对……有支配力或影响力"],"6899712b-5e1a-42dc-98a5-ae5b1dd12565":["make an impression on sb.","84bf186a-2756-4c9e-b600-532eddc03749","impression","给某人留下印象"],"f3042495-7ad9-4c63-86d8-a3678d71779a":["have an impression of sb.","84bf186a-2756-4c9e-b600-532eddc03749","impression","对某人有某种印象"],"e44611a1-3056-42c6-bf28-03a4fe442917":["a positive attitude towards","20cb3471-ef85-405c-b4e2-639e7db3819e","attitude","对……持积极态度"],"a78dc85d-4be9-4ad5-b417-53860cd9264f":["a negative attitude towards","20cb3471-ef85-405c-b4e2-639e7db3819e","attitude","对……持消极态度"],"2de87bef-da27-4345-914e-d6a3ef5f750c":["the entrance to","linked-word-1et5ngz","entrance","……的入口"],"718a9cbd-707e-41e4-b73b-0341667910ca":["in search of","linked-word-zkjvzd","search","寻找；寻求"],"4397d27d-0304-4710-b503-13e78f950e9a":["have difficulty (in) doing sth.","f3a03862-5bb2-4c04-a601-861940cd5ec8","difficulty","做某事有困难"],"38fc1148-8b3a-4a0d-88c8-d56326faaed7":["be of great importance","eb955837-0d7b-4236-b75e-511f4111f603","importance","非常重要"],"eeff67ce-8d04-4da1-a875-6b2610cd42e0":["have difficulty with sth.","f3a03862-5bb2-4c04-a601-861940cd5ec8","difficulty","在某方面有困难"],"ff142f97-7899-48f0-a824-b60b79792708":["to one's regret","linked-word-6odjvg","regret","令某人遗憾的是"],"b849f6d2-5326-4e0a-a55d-01fc12b5df19":["show interest in","61f1f178-5619-42da-baa6-3f379ed7f040","interest","对……表现出兴趣"],"7e4fe8bd-d48d-4e36-9aad-37b3509eb469":["take an interest in","61f1f178-5619-42da-baa6-3f379ed7f040","interest","对……产生兴趣"],"6d538677-7624-4fd7-8d92-ecdecd16ce2e":["lose interest in","61f1f178-5619-42da-baa6-3f379ed7f040","interest","对……失去兴趣"],"11f261db-a7b4-4b3c-bc2a-79fe02604694":["commit a crime","5d270701-ac29-4197-af22-dbb70b85b6e4","crime","犯罪（动词短语）"],"32f1979d-015c-4fc3-9ea5-abf300217e06":["in harmony with","685d38c5-0467-4690-90e0-f84630517db5","harmony","与....和谐共处"],"bace27aa-d346-4a44-8bdc-789922b585f3":["abundant natural resources","","","丰富的自然资源"],"b6698fa1-be28-45b2-a68e-de6017fc957f":["a hollow tree","","","n. 一棵空心的树；一棵中空的树"],"5d1a4e22-75d4-42f8-94a8-d01cb56a0157":["an empty box","","","n. 一个空盒子；一个空箱子"],"e10c3fe4-4239-4575-b27e-a3e1b43b234e":["in an instant","93260ca0-54b9-4dc6-b372-e1b310cda36d","instant","立刻"],"a7dae2ba-acd6-49ab-ace7-5738c1162bd7":["launch a campaign","linked-word-1gxz7w3","campaign","发起运动"],"7b0ff636-a0bd-47c2-a5eb-02bd67c40101":["make a decision","e8e20543-5cd7-43de-84f5-6888a22cb447","decision","作出决定"],"d726f4aa-1ec1-4f0a-a435-6dca843a2157":["as a whole","982e1522-bc8e-404e-a8fe-74c8b3b7f7a2","whole","总体上"],"74e0c110-23dc-49ac-9f6d-e965cdff402d":["at the moment","linked-word-3fg2vx","moment","现在"],"0983883a-d5ae-486b-bc9d-0e72a2ea66f0":["accept an invitation","linked-word-w1mbry","invitation","接受邀请"],"13ce6dc5-2f5e-43ef-9413-db15c8c7f442":["place of interest","61f1f178-5619-42da-baa6-3f379ed7f040","interest","名胜古迹"],"6e975ac8-399f-486f-b661-c740a081b2ff":["have a meeting","","","开会"],"linked-word-gledug":["have no doubt","b1fb4811-d986-474b-b1fa-138e56694ef3","doubt","毫不怀疑；确信"],"linked-word-1d0cs55":["have the right to do sth.","438e2f0c-490f-48ff-aa8b-35b776aa153d","right","有权做某事"],"linked-word-ca0tia":["in memory of","60806eb6-75a2-4d4d-846f-388070b07516","memory","为了纪念"],"linked-word-1suc6w7":["in modern society","","","在现代社会"],"linked-word-17m60kx":["in the process of","linked-word-17jcdbu","process","在……的过程中"],"linked-word-n1isjg":["it is a struggle to do","b1f5f22b-49cc-4e18-96e4-479e184b41ba","struggle","做某事很艰难"],"linked-word-uzuc54":["sharp contrast to","2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","contrast","与……形成鲜明对比"],"linked-word-1xoocc7":["the natives' hospitality","","","当地人的好客"],"linked-word-ru9kkp":["have a good appetite","linked-word-90q9w7","appetite","胃口好"],"linked-word-zk6tfk":["lose one's appetite","linked-word-90q9w7","appetite","失去食欲"],"linked-word-p6zei0":["live in harmony with","685d38c5-0467-4690-90e0-f84630517db5","harmony","与……和谐相处"],"505cb024-cc5f-4d39-9856-7a7509e369b7":["go on strike","d8a568e7-3fde-462b-a782-b3f8b5db8c70","strike","举行罢工"],"9b59da6d-621a-4344-9988-595b77884f64":["get out of trouble","bf-docx-phrase-20261027-059","get into trouble","摆脱困境"],"8f4d90fd-c715-46b8-a439-63978d4edbb2":["make good use of","c5be021f-b80d-4816-b423-c426b1735897","make use of","好好利用"],"f85ddfa1-e5c5-44ff-ace9-c9e2e9c6bb6f":["take responsibility for doing sth.","9dfd4c0b-a5f1-4ba0-b2c1-702d6bf5f8d8","take responsibility for","为做某事承担责任"],"211ed0f4-a87c-40e5-8909-67912d6d7273":["since the beginning of","0ce9b3c7-75a1-43d8-b44c-4957e844eace","beginning","自从……开始以来"],"d1a1c803-ddd7-44db-8529-dc560e4056f3":["from the beginning","0ce9b3c7-75a1-43d8-b44c-4957e844eace","beginning","从一开始"],"788dc1cc-2c06-446a-bd37-7f0ca68763cf":["in the beginning","0ce9b3c7-75a1-43d8-b44c-4957e844eace","beginning","起初；最初"],"f3796e51-993c-4a51-94d7-4889f368d59e":["make good progress","bf-docx-20261011-phrase-008","make (great) progress","取得不错的进展"],"6b40d849-af00-480c-843c-c7eae068dfcb":["make progress in","bf-docx-20261011-phrase-008","make (great) progress","在……方面取得进步"],"eb8b58fa-9130-4f9b-a2b7-d30302dec664":["keep a close eye on","e82cd5f0-1174-4c19-b4ab-7d5e327dc97a","keep an eye on","密切关注；密切监视"],"d4c67a9b-8d5d-4514-a4e6-d2c62b916a9d":["be in one's infancy","linked-word-1t5jsmv","infancy","处于起步阶段"],"e2599d5a-ca1c-4205-86c2-010a5b8e7f3e":["with regard to","linked-word-19la6kq","regard","关于"],"29d90480-caae-44c4-9c48-fac8ad8382f5":["traditional moral values","","","传统道德价值观"],"ecb9f74e-7fec-4bd9-b665-a4edeee70f97":["a horrible experience","","","一次可怕的经历"],"linked-word-w9ajdp":["at the beginning of","0ce9b3c7-75a1-43d8-b44c-4957e844eace","beginning","在……之初"],"linked-word-ywbd4c":["make an observation","linked-word-106mmzx","observation","提出观察所得的看法；作观察"],"linked-word-azdlxt":["a delay of two hours","","","晚点两小时\n两小时的延误\n两小时延误"],"linked-word-1r68lqo":["have a taste for","linked-word-11kj898","taste","喜欢；欣赏；对……有鉴赏兴趣"],"linked-word-1g97zl7":["have an interest in","61f1f178-5619-42da-baa6-3f379ed7f040","interest","对……感兴趣"],"linked-word-1lwp4xw":["take pleasure in","75079008-5e40-4db1-9093-d156acc6f71d","pleasure","以……为乐；从……中获得乐趣"],"linked-word-ta3aen":["a career as a lawyer","","","律师生涯"],"linked-word-9jlxov":["lose one's temper","a0360082-e6c2-4825-b012-1bd32169f174","temper","发脾气"],"linked-word-1qzog30":["growing popularity among consumers","","","消费者越来越喜欢"],"linked-word-161k3q7":["make a promise to sb","f3188e57-ffa2-4cb4-b953-63a04d016b90","promise","向某人作出承诺"],"linked-word-bd8e1q":["keep a promise","f3188e57-ffa2-4cb4-b953-63a04d016b90","promise","遵守承诺"],"linked-word-1mqlhxa":["do an experiment","linked-word-19vz4nm","experiment","做实验"],"linked-word-z3lgeg":["the cause of the accident","","","事故的原因"],"linked-word-1fu3a34":["a sense of achievement","6d18b22d-43d3-4d6e-9fc8-038fc3835c10","achievement","成就感"],"linked-word-9s2ot4":["bring pleasure to sb","75079008-5e40-4db1-9093-d156acc6f71d","pleasure","给某人带来快乐"],"linked-word-119x7wz":["the right size","","","合适的尺码"],"linked-word-1rgcx6m":["high-speed railway technology","","","高速铁路技术"],"linked-word-18g3bl1":["from the perspective of","linked-word-40sk2a","perspective","从……的角度来看"],"linked-word-1gazgif":["set a benchmark","linked-word-7ep97w","benchmark","设立基准"],"linked-word-1cijeuc":["set a precedent","linked-word-1d8fevf","precedent","开先例"],"linked-word-12l34v6":["in the aftermath of","linked-word-o7zb2b","aftermath","在……过后；在……余波中"],"linked-word-93u6xq":["have a passion for","linked-word-17cyj7i","passion","对……有热情；酷爱……"],"linked-word-1184tdk":["there is little doubt that","b1fb4811-d986-474b-b1fa-138e56694ef3","doubt","几乎可以肯定……"],"linked-word-fuse6q":["science and technology","","","科学技术"],"linked-word-nuyu6d":["every aspect of","","","……的各个方面"],"linked-word-1lde8y2":["an alternative to","linked-word-1iy0x9k","alternative","……的替代选择"],"linked-word-1linpam":["give a vivid description of","linked-word-ejr4o9","description","生动地描述……"],"linked-word-11qggdl":["there is no point in doing sth.","a524cb75-fc30-4e70-850c-c66b90cf3dba","point","做某事没有意义"],"linked-word-18qu3b3":["forms of entertainment","","","娱乐形式"],"linked-word-ghy9tb":["to one's relief","bf-study-20261130-145","relief","令某人松一口气的是"],"linked-word-1isb0et":["show a sharp contrast with","2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","contrast","与……形成鲜明对照"],"linked-word-1evvmmp":["from a different perspective","linked-word-40sk2a","perspective","从不同的角度"],"linked-word-1ge7ayw":["have a negative impact on","linked-word-8g3ixj","impact","对……有负面影响"],"linked-word-1n6jsyn":["suffer serious injuries","","","身受重伤"],"linked-word-103rdj1":["form the habit of doing sth.","a7f22097-3b2e-4749-848b-dc9bfa51a1a5","habit","养成做某事的习惯"],"linked-word-1r1n2rn":["during long-distance journeys","","","在长途旅程中"],"linked-word-ho2bx9":["double within a year","","","v. 在一年内翻倍；在一年内增加到两倍"],"linked-word-1shljbq":["at the very beginning","0ce9b3c7-75a1-43d8-b44c-4957e844eace","beginning","一开始"],"linked-word-mvr4nk":["the main reason for","1b0d52de-44c0-441e-9df8-f9ffe39adc8b","reason","……的主要原因"],"linked-word-8eghn8":["be more likely to","9ad3079b-91c4-4f5e-b4ac-a678d57d0f68","likely","更有可能……"],"linked-word-x2wqmr":["reduce the likelihood of","linked-word-1sn1gj7","likelihood","降低……的可能性"],"linked-word-7hl807":["a tendency to","linked-word-9o9hl7","tendency","做……的倾向"],"linked-word-lkgclo":["contrary to popular belief","linked-word-dqkd7l","contrary","与普遍看法相反"],"linked-word-1pm9zv0":["be less likely to","9ad3079b-91c4-4f5e-b4ac-a678d57d0f68","likely","不太可能……"],"linked-word-1vbokvo":["have a reputation for","linked-word-1ayboq","reputation","以……出名"],"linked-word-1gsmaop":["fall victim to","1a35550e-ac96-459d-b748-b0007e083066","victim","受到……的伤害"],"linked-word-1b3qmce":["be under attack from","09feb2cc-9c80-4961-b146-f825e1a1d080","attack","受到……的冲击"],"linked-word-5u8z8q":["arouse one's appetite","linked-word-90q9w7","appetite","激起某人的食欲"],"r14-aa42f4274ad5b954":["at the first attempt","linked-word-15ips8e","attempt","第一次尝试时"],"r14-6cfb8e5d56cc92bb":["be found guilty","3205089d-28b0-4119-bcf2-3a0fa493de15","guilty","被判有罪"],"r14-3132a24f86a6a370":["make a speech","7d3218f5-88f6-4c83-a16c-6a3c231f45f2","speech","发表演讲"],"linked-word-1tz026o":["ahead of schedule","095bb832-e559-4c19-b0f4-b3b67e821220","schedule","提前；早于预定时间"],"linked-word-tnrwx1":["on the contrary","linked-word-dqkd7l","contrary","正相反；恰恰相反"],"93350931-0e1f-4597-a6c8-00b695da51a1":["pursue a hobby","","","从事业余爱好"],"78725c51-93b8-4dd1-8ead-b8ac4a70d4b2":["keep one's temper","a0360082-e6c2-4825-b012-1bd32169f174","temper","控制脾气；保持冷静"],"3dfac2bc-959d-4d09-9908-d0711e89c125":["have a tendency to do sth.","linked-word-9o9hl7","tendency","有做某事的倾向"],"98db100b-d48a-4ead-a952-0895425c28a8":["a collection of","c2d29044-0d75-46eb-bec7-4080938783b0","collection","一批；一系列；一组收藏品"],"45160386-a979-4701-a972-2849c860a528":["minimize the impact of","linked-word-8g3ixj","impact","尽量减少……的影响"],"ca04e16a-743b-43d5-947c-88e2c2f08fb2":["keep in contact with","a25d2126-8f56-451e-87c1-a6abb3de2972","contact","与……保持联系"],"62136cc9-8dc8-4030-a2a6-e84c8c0265dd":["to one's horror","f44fa7fa-552a-425e-90cf-2aa67edc4d8a","horror","令某人惊恐的是"],"bf-docx-phrase-003":["be afraid of (doing) sth.","bf-docx-phrase-002","be afraid to do sth.","害怕会发生某事（担心后果）；害怕做某事或担心发生某事"],"bf-docx-phrase-20261027-003":["be bad for","fa167999-47c5-4f14-ba06-519934963427","be bad at","对……有害；不利于"],"bf-docx-phrase-20261027-010":["be good for","linked-word-c5mpca","be good at","对……有益；有利于"],"study-phrases-20261123-efc0174ffe265f":["be made for","bf-docx-phrase-20261025-006","be made of","v. 为……而制造；专为……设计；适合……；天生适合……"],"prov-gestures-20261130-81":["be used in doing sth.","bf-study-20261130-108","be used for","用于做某事"],"73d89de8-49c8-41ca-a8ef-7b3579e68f58":["be worthy of being done","95680b75-bfd0-4588-a11d-3b4773db76f7","be worthy of sth.","值得被做"],"9754dde5-da4a-45ab-9e90-b859e9f3d4f2":["be worthy to be done","95680b75-bfd0-4588-a11d-3b4773db76f7","be worthy of sth.","值得被做"],"8e08c17f-1aff-49b1-a3c2-fe2f97bdd4b8":["be busy doing sth.","4a260ba1-b758-4762-86fd-794a6820ed9d","be busy with sth.","忙于做某事"],"ae08e3ca-8e25-449b-acac-8f9d601711f7":["be familiar to sb.","f076c295-9c62-42f5-814a-05f676c07b69","be familiar with","为某人所熟悉；为……所熟悉"],"71fe32f4-2403-4ca3-9197-086376719894":["be dying to do sth.","f7551998-8930-4447-9574-b29ddc48bbe4","be dying for sth.","非常渴望做某事"],"ab5fd53e-2ed3-417c-bed6-d83d3682f4e7":["be made into","bf-docx-phrase-20261025-006","be made of","被制成……"],"00ae9bb9-2314-47b3-b9c3-c7976d666c18":["be made in","bf-docx-phrase-20261025-006","be made of","在……制造"],"892ed94a-346c-4931-b999-1cad74fe29c4":["be ready for sth.","bf-study-20261129-76","be ready to do","为某事做好准备；为……做好准备"],"4f1b0835-e220-462b-8a5b-83856526f533":["be wrong about sth.","2f6ab281-cfd7-4d1a-9c85-421c933adc9e","be wrong with sth.","对某事的判断有误"],"5d11082e-b607-4bac-8880-5368dfc91aff":["be wrong to do sth.","2f6ab281-cfd7-4d1a-9c85-421c933adc9e","be wrong with sth.","做某事是不对的"],"d7909467-b778-40dd-8b54-a839d787bf22":["be astonished to do","68eb02af-4066-4aed-a922-fb5f73699a9b","be astonished at","做某事时感到惊讶"],"07f88402-a0a1-4461-b95f-3a1f8c05e535":["be afraid of sth.","bf-docx-phrase-002","be afraid to do sth.","害怕某事物；害怕……"],"e586fd39-ab03-4288-a184-02445c94a156":["be afraid that...","bf-docx-phrase-002","be afraid to do sth.","恐怕……；担心……"],"eb323d8e-3b52-4b74-ad66-82d247577280":["be surprised to do","bf-docx-phrase-20261025-068","be surprised at","做某事时感到惊讶"],"030f8afa-cf48-4d2b-ad14-d51357df36d4":["be surprised that...","bf-docx-phrase-20261025-068","be surprised at","对……感到惊讶"],"1d4ca387-a77e-4eb5-9b87-c305bf2b9f4d":["be good with","linked-word-c5mpca","be good at","善于与……相处或处理……"],"3dc12b1f-5113-4df6-814d-14af828a347e":["be bad to","fa167999-47c5-4f14-ba06-519934963427","be bad at","对……不好"],"ad145154-bd9a-4623-9282-574ad40b89c7":["be bad with","fa167999-47c5-4f14-ba06-519934963427","be bad at","不善于应对或处理……"],"9ca108b1-5800-4c67-bc1f-21345ae33ab6":["be responsible to sb.","c4a40fba-002b-417f-9c7b-442398f6d968","be responsible for","对某人负责"],"1be10a0c-aac1-41ca-84c0-9541ba301791":["be good to","linked-word-c5mpca","be good at","对……友善"],"2542834d-03e5-41f4-99b0-cb3636f391a5":["be busy with sth. =be busy (in) doing sth.","4a260ba1-b758-4762-86fd-794a6820ed9d","be busy with sth.","忙于做某事"],"linked-word-vxxvp7":["be worth the effort","42d12331-9843-412e-9025-a6166de81099","be worth doing","值得付出努力"],"r14-4a56eaa85959d266":["be used as","bf-study-20261130-108","be used for","被用作……"],"bf-docx-20261013-phrase-018":["as far as...be concerned","cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","as far as sb. is concerned","就……而言"],"bf-docx-20261016-phrase-014":["be famous/known as","bf-docx-20261016-phrase-008","be famous/known for","作为……出名"],"bf-docx-phrase-20261025-054":["be similar in","bf-docx-phrase-20261025-060","be similar to","在某方面相像"],"bf-docx-phrase-20261025-066":["be equipped for","5a847361-6912-40f2-9b62-42e60c441c75","be equipped with","为……做好准备；配备"],"bf-docx-phrase-20261027-065":["convince sb. of sth.","bf-docx-phrase-20261027-063","convince sb. to do sth.","使某人信服某事；使某人相信某事"],"study-phrases-20261123-7499c86d86bebf":["find it hard to do sth","r14-7357c64df5b4eb56","find it difficult to do sth","觉得做某事很难"],"bf-review-20261130-45":["be prepared to do sth.","356d5155-dc3f-4ef4-8979-640355d4d019","be prepared for","准备做某事"],"prov-gestures-20261130-52":["find it easier to do sth.","r14-7357c64df5b4eb56","find it difficult to do sth","觉得做某事更容易"],"5ddb429f-e682-4680-a08d-051457b988d9":["as time goes by conj.","c8e695ae-48f4-4fc3-86e0-1a16bbc278a8","as time goes by","随着"],"0e516612-ae1a-43c9-9475-c231fde88f9f":["as good as adv.","ad66735d-ede0-400e-9f20-d7dcee603132","as good as","同样地"],"e8ad12b9-58ce-4b7f-b7ce-5d92458b16ba":["increase from 100","d0cac990-fbd9-4394-b3d6-79591e10c3c1","increase from A to B","从100开始增长"],"4c8e455f-bb01-4c6e-80eb-82c594077d65":["increase from 100 to 160","","","从100增长到160"],"fb76f618-34bf-4fab-b7da-7a555860b879":["at the earliest","72115be5-656d-439f-b05d-7234c8944ec0","at the latest","最早"],"c2d0a44d-0dba-4bc8-adba-7931666b94d4":["warn sb. not to do sth.","73c0b43c-2531-4112-b887-9212ee3d201d","warn sb. against doing sth.","警告某人不要做某事"],"245a2c93-5d6c-4532-8348-74de2a245b85":["warn sb. to do sth.","73c0b43c-2531-4112-b887-9212ee3d201d","warn sb. against doing sth.","告诫某人做某事"],"6edad85a-3abd-4f86-b11f-3a65060d4632":["warn sb. about sth.","73c0b43c-2531-4112-b887-9212ee3d201d","warn sb. against doing sth.","提醒某人注意某事"],"50cd541f-3818-4ff7-bd48-01110f5abf96":["warn sb. that...","73c0b43c-2531-4112-b887-9212ee3d201d","warn sb. against doing sth.","警告某人……"],"231cbe06-f2af-417b-b3c9-30a1c3ee8660":["advise sb. against doing","linked-word-uux0k3","advise sb. to do sth.","建议某人不要做某事"],"64f7cdc1-b96b-45f1-b997-1c72a5a38d78":["on one's lap","","","在某人的腿上"],"727d2b84-b72a-4303-8914-ba59596ec2fa":["It is possible to do sth.","e973b358-2083-4604-b8e4-f54935a5c108","It is + adj. + to do sth.","有可能做某事"],"0219d898-edd0-47a1-875f-57546f50ac47":["be free of","a0c15f58-c384-4ee3-a332-69255d5a55db","be free from","没有；摆脱"],"38aaed9f-a384-4f08-9a1b-7acf9621d912":["in the evening","","","在傍晚；在晚上"],"36ff02ca-f586-40c1-a7fe-efb4c2816308":["talk sb. out of doing sth.","1bcd1991-2b18-46de-b46b-4af0b3260d9e","talk sb. into doing sth.","说服某人不做某事"],"cc2a7df6-cbe4-4707-b09b-8263e1bd8065":["in the short run","linked-word-ykj2zc","in the long run","从短期来看"],"8f70503e-535d-4b72-87e2-dde4e2bae567":["in the short term","67ab53e8-a599-4685-8461-c617b77c73a4","in the long term","从短期来看"],"02162357-4644-442f-b78f-a41f5be3d784":["as far as I am concerned","cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","as far as sb. is concerned","就我而言"],"6bf7ae4f-c23b-4ae4-94d1-8e161c6c245f":["have no idea about sth.","41036d51-88c9-4f93-bf13-f7341c7734e4","have no idea of sth.","不了解某事"],"75d7d73c-c6fe-47bf-9c9e-7e63d3a59e90":["It is difficult for sb. to do sth.","d9fe45aa-321f-4121-8e3b-1816d0194111","It is + adj. + for sb. + to do sth.","对某人来说做某事很困难"],"18b26b22-1de7-4c26-b3f9-37c0f3d833d3":["be convinced that...","bf-docx-phrase-20261027-057","be convinced of","坚信……"],"96c99a81-15c5-4a07-bc8d-4ea53c53ebac":["convince sb. that...","bf-docx-phrase-20261027-063","convince sb. to do sth.","使某人相信……"],"841462a8-f360-46c2-8e44-b81a76e4761c":["help sb. with sth.","bf-study-20261130-17","help sb. do sth.","在某方面帮助某人"],"e0dcc4cd-b15e-4bd8-bb3f-afa60b161f01":["in a car","","","乘坐汽车"],"5ebbc8a9-504b-4897-9e04-a1923adb1074":["be dependent on","bf-docx-phrase-20261027-042","be dependent on/upon (doing) sth.","依赖于"],"02cf66c8-9b5f-4d1a-8168-9cc4fa15af6d":["be different in","bf-docx-20261016-phrase-010","be different from","在……方面不同"],"e6ccb786-ce57-4b22-9659-10a554f62ef1":["ask sb. if...","56a6748d-eb1d-48e3-9e65-07271e6546b6","ask sb. to do sth.","询问某人是否……"],"38833b74-b3b9-4e16-a59a-3144f76f307b":["by the kilogram","e56c02d6-f160-4795-a950-fc5faef5e8b0","by the hour","按公斤"],"494f8237-d562-47cd-a854-fc1703da8589":["by the pound","e56c02d6-f160-4795-a950-fc5faef5e8b0","by the hour","按磅"],"31c178ff-7310-48df-a2c8-8948b5510dd2":["by the day","e56c02d6-f160-4795-a950-fc5faef5e8b0","by the hour","按天"],"8958238b-e5da-4743-88fe-c0c0885bd070":["by the dozen","e56c02d6-f160-4795-a950-fc5faef5e8b0","by the hour","按打（12个）"],"ab28b2f8-99e6-4932-9e64-08c200f73755":["by the meter","e56c02d6-f160-4795-a950-fc5faef5e8b0","by the hour","按米"],"b40303b2-f7a5-44db-8503-8883a9248b37":["by the ton","e56c02d6-f160-4795-a950-fc5faef5e8b0","by the hour","按吨"],"5a0217dd-6bb3-4c40-bf2a-1b17b660f17b":["charge sb. with sth.","f5554806-e2f9-4273-96fc-2147eeb59fa3","charge sb. for sth.","指控某人某事"],"07c5a368-a868-4861-aed3-a4b2b0264029":["connect A with B","bf-docx-phrase-20261025-033","connect A with/to B","将A与B联系起来"],"790b921a-ec9b-46d1-9709-8c469442e29d":["connect A to B","bf-docx-phrase-20261025-033","connect A with/to B","将A连接到B"],"0e764b8c-e054-4ac5-b772-0d00f7cc4389":["at the same age","","","在相同的年龄"],"3ac39582-80eb-4394-a63e-39f3a6c933b9":["ask sb. not to do sth.","56a6748d-eb1d-48e3-9e65-07271e6546b6","ask sb. to do sth.","要求某人不要做某事。"],"97e668f1-d734-4654-9995-53067cb3b472":["warn sb. of sth.","73c0b43c-2531-4112-b887-9212ee3d201d","warn sb. against doing sth.","警告某人注意某事；警告某人某事"],"d1edaa01-be8f-4094-ad4d-3ac01403a911":["at the same level","","","介词短语：在同一水平上；处于相同等级；达到相同程度"],"6ac131ac-f194-424a-a372-762f9973dad7":["for fear that","0ec57e19-2b88-4338-b548-79c4856c45f0","for fear of","唯恐，以防（引导 目的状语）"],"64286791-a25f-473f-a265-24bfcc776b7b":["With the rapid development of","75aa75c5-80a2-4b93-8000-5f55afc0587f","with the development of","..... 随着....的快速发展"],"0244ea8e-7923-4fab-9587-cde5dc752cac":["help sb. to do sth=help sb do sth=help sb with sth","bf-study-20261130-17","help sb. do sth.","帮助某人做某事"],"linked-word-1voswe8":["be born at","prov-gestures-20261130-20","be born with","出生于……"],"linked-word-1hordfg":["allow sb. sth.","9934913f-f888-4ee4-bea2-9475057bd6e0","allow sb. to do sth.","允许某人获得／拥有某事物"],"linked-word-e7emhe":["it is hard to do sth","e973b358-2083-4604-b8e4-f54935a5c108","It is + adj. + to do sth.","做某事很难"],"linked-word-blghv8":["a good business idea","","","一个好商业点子"],"linked-word-1gwxggc":["apply for a job","","","申请工作"],"linked-word-9vdn2y":["a sense of belonging","5ce66f11-c85d-4082-8d13-fe901e750f45","a sense of responsibility","归属感"],"linked-word-1vk4fc8":["apply for a visa","","","申请签证"],"r14-8e426c71b8e4bf2b":["find it impossible to do sth","r14-7357c64df5b4eb56","find it difficult to do sth","发现做某事是不可能的"],"4edaba22-8449-4ec3-a370-9d1f19a11e0d":["It is kind of sb. to do sth.","88d62ee5-f4c0-46ca-9cd0-d2537c5a8df1","It is + adj. + of sb. + to do sth.","某人做某事真是太好了"],"a8f55726-6157-4b40-9c42-a736ab5df035":["be involved in doing sth.","a1cbe421-9b44-4dd4-aa8b-8e1081d21b23","be involved in sth.","参与做某事"],"89a81c4d-9312-4cfa-9036-848a718c4cf3":["protect A against B","4521b8d5-eb4f-4140-b4f0-bf7a66cc74c6","protect A from B","保护 A 免受 B 的侵害"],"5f96602a-1fff-4bcf-bdbe-cbf0a27705b0":["It was evening before...","59f0895c-b959-4613-8e05-1f4454b6fd21","It was + 时间段 + before...","到了傍晚才……"],"248ec272-2376-494b-9220-ac40ee977a29":["It was evening when...","91274278-0cd8-4687-9205-b7223c69017f","It was + 时间点 + when...","当……时，已经是傍晚"],"743f9d39-de91-4db6-a53d-59c08c6933e1":["It will be three years before...","9c522e62-0b70-4159-9faf-129f7a680f10","It will be + 时间段 + before...","还要过三年才……"],"ff28ab44-782c-4b05-9591-5ada1dd40035":["as far as I can remember","1e6844f8-d7fd-447e-8ea3-7d301cec5ff9","as far as I know","据我记忆"],"52e56d0d-3787-4e7e-ade0-f7975286f0b7":["It will be long before...","9c522e62-0b70-4159-9faf-129f7a680f10","It will be + 时间段 + before...","还要很久才……"],"513d20d1-7a3a-41ab-a48e-68b008c1188a":["It was long before...","59f0895c-b959-4613-8e05-1f4454b6fd21","It was + 时间段 + before...","过了很久才……"],"85f7a8ca-d7cf-4ced-ba1e-6208893b5a74":["to one's astonishment","linked-word-1mjsxa9","to one's surprise","令某人惊讶的是"],"a0c4808e-e0d4-4d5f-b26d-acf9f99006e8":["hit sb. in the face","ed301352-1094-4307-9971-d34ea6612590","hit sb. on the head","打某人的脸"],"06dc972f-3915-49e3-ac84-9c3284bd692f":["as far as I can see","1e6844f8-d7fd-447e-8ea3-7d301cec5ff9","as far as I know","在我看来"],"95486a42-a16f-4365-ac61-dff60daffd5b":["name A as B","f24419f5-7ab7-4f61-a083-a14a0b20e18e","name A after B","指定 A 为 B；认定 A 为 B"],"a5c898b0-e9b0-470a-817a-1d1b942f9abb":["agree to sth.","76af1fd8-a3ca-4e22-856e-88fa7e87af6d","agree to do sth.","同意某项建议、计划或安排；同意计划、建议或请求"],"e1b1abdb-2e0e-4f9c-81c7-8b5537a6f4ad":["hope to be done","c24f541b-4795-4043-94cc-4d2bb2301f77","hope to do sth.","希望被……"],"2e9e3cd7-1fe8-4c86-b191-2fadc8388226":["in my view","45fa6b62-6999-4dd8-8a2d-06995d2a9659","in my opinion","在我看来；在某人看来"],"e5bda7e9-6985-417c-869f-8bd07600b157":["so + adj. + that","bff67c13-308b-4612-885b-39ecc86274d1","so + adj./adv. + that","如此……以至于……"],"70f7e01f-563b-45a3-9dc4-a7b608ececa0":["so + adv. + that","bff67c13-308b-4612-885b-39ecc86274d1","so + adj./adv. + that","如此……以至于……"],"c5f01049-8ac1-485d-808c-d8f72d0f2b37":["have no idea how to do sth.","r14-7b8bb714211c48a5","have no idea","不知道如何做某事"],"49a4e311-d7b1-444f-a372-a7c57890e05d":["on a bus","","","乘坐公共汽车"],"68423363-10b4-454b-9845-0a9a8cdcd4f6":["be known to","linked-word-h2z274","be known for","为……所熟知；为某人所知"],"4e89a7a2-ea55-433d-a5fb-d53c99422fe8":["the key to success","fd263818-63d2-4d2c-adb2-904c6aa86a43","the key to","成功的关键"],"de588f78-2f0f-4569-bf06-b67f5a89f641":["the key to solving the problem","fd263818-63d2-4d2c-adb2-904c6aa86a43","the key to","解决问题的关键"],"f7bcd0a3-a7b2-417f-b4d0-40184720cb11":["the key to the door","","","门的钥匙"],"ae49663a-9733-4cf7-80f6-f9f2e20cc38c":["at a price of","31fe1f30-4934-4b48-9b4c-c8e3646a7968","at a high/low/reasonable price","以……的价格"],"04315890-89d1-48e7-8961-69fd7d33738a":["be thankful for sth.","9e99591e-266b-42e9-a233-edd941c9cef4","be thankful to sb.","因某事而感谢"],"3cee4e95-22d3-47d3-a5f1-cf5be3d7379d":["have trouble with sth.","5b48a82c-01ab-49ec-835d-da7983963eb8","have trouble (in) doing sth.","在某事上有困难；在……方面有困难"],"6619b8d0-d8ec-4299-a4a1-7aac76e8a431":["have problems with sth.","f3f8db55-3c60-4f7c-8e61-a4a28aac1ca8","have problems (in) doing","在某事上遇到问题"],"5cf7844b-7d48-4ae3-a5f1-d9f342a4889e":["be of great help","fa491e4d-94fb-4d8a-a1fc-cbb44951ef5d","be of great value","非常有帮助"],"ad0f1fd7-6040-4d18-8a7e-6a89ae4c0e4e":["be of no use","2414d70f-7077-4a3a-93f8-7684eb26b139","be of little use","毫无用处"],"34c29e41-517c-4833-bd3b-122bf7c591e3":["be of no value","fa491e4d-94fb-4d8a-a1fc-cbb44951ef5d","be of great value","毫无价值"],"17e7b234-089c-4996-8173-60397555450d":["at a low price","31fe1f30-4934-4b48-9b4c-c8e3646a7968","at a high/low/reasonable price","以低价"],"71864026-a606-4256-a129-a1fd4ff20ae7":["to one's amazement","linked-word-1mjsxa9","to one's surprise","令某人惊讶的是"],"2984d897-abda-4a4d-a8c1-8334482c7387":["to one's satisfaction","linked-word-1mjsxa9","to one's surprise","令某人满意的是"],"13856377-4e02-4df9-8ee9-70542658be6d":["to one's disappointment","linked-word-1mjsxa9","to one's surprise","令某人失望的是"],"b89bedef-2a37-4e50-a270-23854c749641":["to one's sorrow","linked-word-1mjsxa9","to one's surprise","令某人悲伤的是"],"939afdd6-7de8-4274-ba93-1d9dd824d2fd":["be confident of","bda9bd8a-81a2-4483-b981-13045c2f83f4","be confident in","对……有把握"],"d94b2ab8-8439-427c-8483-b319dde6e7ed":["be confident that + 从句","bda9bd8a-81a2-4483-b981-13045c2f83f4","be confident in","确信……"],"5d1b41fb-4b4c-477d-959b-74e7d7d083f8":["apologize for doing sth.","8dc34a9c-71c7-47dc-bc77-399c11ca3d7e","apologize for sth.","因做了某事而道歉"],"9a8597a2-a00a-4b92-8a6d-a8840f1cb775":["against the rules","94350326-f2d7-41ef-b5b3-724939240078","against the law","违反；违反规则"],"29202a6d-1d96-4ebd-b6a8-64641b9681b2":["the key to doing sth.","fd263818-63d2-4d2c-adb2-904c6aa86a43","the key to","做某事的关键"],"linked-word-m0bvvx":["stop to watch","","","停下来观看"],"linked-word-1j97o2a":["a way for sb to do sth","linked-word-1xm5n1u","a way of doing sth","供某人做某事的一种方法"],"linked-word-1q1ls3i":["to one's embarrassment","linked-word-1mjsxa9","to one's surprise","令某人尴尬的是"],"linked-word-1a1j5yn":["two pieces of advice","linked-word-9avi0j","a piece of","两条建议"],"linked-word-1bjs4bz":["a friend of hers","linked-word-1tzgelh","a friend of","双重所有格\n她的一位朋友"],"linked-word-ekdawj":["to one's delight","linked-word-1mjsxa9","to one's surprise","令某人高兴的是"],"linked-word-1bhjq5v":["in one's sixties","linked-word-zu07iw","in one's thirties","在某人六十多岁时\n六十多岁"],"linked-word-1mmj1of":["two pieces of bread","linked-word-9avi0j","a piece of","两片面包"],"linked-word-1j3o327":["a bad situation","","","糟糕的处境"],"linked-word-u1465o":["at my aunt's","linked-word-13n8lg7","at my uncle's","可以表示在姑姑或姨妈家"],"linked-word-1mvmkni":["the top of the hill","","","山顶"],"linked-word-h2r6pi":["the top of the mountain","","","山顶"],"linked-word-1n4q1yl":["a piece of advice","linked-word-9avi0j","a piece of","一条建议"],"linked-word-1p40x4k":["a friend of mine","linked-word-1tzgelh","a friend of","双重所有格\n我的朋友中的一位"],"linked-word-1up3x72":["be of great value to","fa491e4d-94fb-4d8a-a1fc-cbb44951ef5d","be of great value","对……很有价值"],"linked-word-jmty79":["play the piano","linked-word-pggtqi","play the guitar","弹钢琴"],"linked-word-5w2tys":["be connected to","41a72383-15af-4531-be94-2e0aa9302977","be connected with","与……相关联"],"linked-word-19oag8t":["tell one's own story","","","讲述自己的故事"],"linked-word-54pwrh":["be confident about","bda9bd8a-81a2-4483-b981-13045c2f83f4","be confident in","对……有信心"],"r14-63cfbfa2b8370560":["waste time on sth","ea092989-b5b2-49e7-ba6a-3e1ea2b926b5","waste time doing sth.","在某事上浪费时间"],"e96d95f9-922e-4760-914e-f50e3598931c":["there is nothing wrong with","150a3944-c601-421d-96fe-c9adcc395a64","There is something wrong with...","……没有问题；……没有毛病"],"4c7f5876-306e-4e65-9aad-1cac89e8532a":["put sth. to good use","94fd0ce8-72ba-4718-8f59-866a7fa54a8e","put sth. to use","充分利用某物"],"e357807d-2e48-4009-b7b5-8bc3efd2bf00":["pat sb. on the back","e19a6302-b0a4-4504-ae18-fa44749c308c","pat sb. on the shoulder","拍某人的背"],"f90d6cd5-3472-4169-8d52-d5a7a89b1d64":["be surrounded with","7b7919f0-51c5-4905-ab2e-ecbb38515354","be surrounded by/with","被……包围"]}));
}

function b239QueueProjection(words = state.words) {
  if (b239QueueProjection.words === words && b239QueueProjection.wordCount === words.length) return b239QueueProjection.result;
  const byId = new Map(words.map(word => [word.id,word]));
  const archived = new Set();
  const collocations = new Map();
  for (const [id,[term,targetId,targetTerm,meaning]] of b239QueueRules()) {
    const word = byId.get(id);
    if (!word || /^dictation-(?:[1-4]|15)-/.test(id) || bulkTermKey(word.term) !== bulkTermKey(term)
        || bulkMeaningKey(word.meaning) !== bulkMeaningKey(meaning)) continue;
    let target = byId.get(targetId);
    // A legacy practice merge can absorb difficulty under its original group ID.
    if (!target && (
        (id === "3cee4e95-22d3-47d3-a5f1-cf5be3d7379d" && targetId === "5b48a82c-01ab-49ec-835d-da7983963eb8") ||
        (id === "6619b8d0-d8ec-4299-a4a1-7aac76e8a431" && targetId === "f3f8db55-3c60-4f7c-8e61-a4a28aac1ca8") ||
        (targetId === "f3a03862-5bb2-4c04-a601-861940cd5ec8" && targetTerm === "difficulty" && id === "eeff67ce-8d04-4da1-a875-6b2610cd42e0"))) {
      const group = byId.get("bf-docx-phrase-20261027-068");
      if (group?.term === "have difficulty / trouble / problems (in) doing sth." && !b239QueueRules().has(group.id)) {
        archived.add(id);
        collocations.set(group.id, [...(collocations.get(group.id) || []), word]);
        continue;
      }
    }
    if (targetId && (!target || bulkTermKey(target.term) !== bulkTermKey(targetTerm))) continue;
    archived.add(id);
    if (target) {
      const related = collocations.get(target.id) || [];
      related.push(word);
      collocations.set(target.id,related);
    }
  }
  b239QueueProjection.words = words;
  b239QueueProjection.wordCount = words.length;
  return b239QueueProjection.result = {archived,collocations};
}

function b239CollocationText(word) {
  const lines = new Set(String(word.phrase || "").split(/\r?\n/).filter(Boolean));
  const related = b239QueueProjection().collocations.get(word.id) || [];
  for (const item of related) {
    const detail = [item.term,item.meaning].filter(Boolean).join(" · ");
    lines.add(detail);
  }
  return [...lines].join("\n");
}

function isArchivedVocabulary(word) {
  return b239QueueProjection().archived.has(word.id) || (!/^dictation-(?:[1-4]|15)-/.test(word.id) && optionalReviewPhrases.has(routinePhraseKey(word.term)));
}

function visibleStudyVocabulary(words) {
  const keys = new Set();
  return words.filter(word => {
    if (/^dictation-(?:[1-4]|15)-/.test(word.id)) return true;
    if (isArchivedVocabulary(word)) return false;
    const key = routinePhraseKey(word.term) || word.id;
    if (keys.has(key)) return false;
    keys.add(key);
    return true;
  });
}

function filteredWords() {
  const query = state.query.toLowerCase();
  const archived = state.filter === "archived";
  const active = archived ? state.words.filter(isArchivedVocabulary) : query ? state.words : visibleStudyVocabulary(state.words);
  return active
    .filter((word) => {
      const forms = verbForms(word);
      const text = [word.term, word.meaning, word.phrase, word.note, word.tag, ...wordSources(word), forms.third, forms.past, forms.participle, window.review14?.search(word)].join(" ").toLowerCase();
      const matchesQuery = !query || text.includes(query);
      const status = statusOf(word);
      const matchesFilter = archived || state.filter === "all" || status === state.filter || (state.filter === "important" && word.important);
      const matchesSource = state.librarySourceFilter === "all" || wordSources(word).includes(state.librarySourceFilter);
      return matchesQuery && matchesFilter && matchesSource && wordMatchesActiveGroup(word);
    })
    .sort((a, b) => {
      if (isCet4CoreFamilyScope()) return cet4CoreFamilyCompare(a, b);
      const statusDiff = Number(isDue(b)) - Number(isDue(a));
      if (statusDiff) {
        return statusDiff;
      }
      return (activeModeProgress(a).nextReviewAt || "9999").localeCompare(activeModeProgress(b).nextReviewAt || "9999");
    });
}

function renderWordList() {
  const words = filteredWords();
  if (!words.length) {
    els.wordList.innerHTML = `<div class="empty-card"><div><h3>没有匹配的单词</h3><p>换一个分组、状态或搜索词再看</p></div></div>`;
    return;
  }

  const limit = Math.max(20, state.wordListLimit || 40);
  const visibleWords = words.slice(0, limit);
  const hiddenCount = Math.max(0, words.length - visibleWords.length);

  const summary = `
    <div class="light-list-summary">
      <strong>当前只显示 ${visibleWords.length} / ${words.length} 个</strong>
      <span>为了手机不卡，列表不会一次性渲染全部单词。想找具体单词请用搜索。</span>
    </div>`;

  const rows = visibleWords.map((word) => {
    const status = statusOf(word);
    const progress = activeModeProgress(word);
    return `
      <article class="word-row" data-id="${escapeHTML(word.id)}">
        <div>
          <strong>${maskedText(word.term, "english")}</strong>
          ${wordSources(word).map((source) => `<span class="source-pill">${escapeHTML(source)}</span>`).join("")}
          ${isArchivedVocabulary(word) ? '<span class="source-pill">已归档</span>' : ""}
          <p>${escapeHTML(word.tag || "未标记")}</p>
        </div>
        <div>
          <p>${maskedText(word.meaning || "未填中文", "chinese")}</p>
          <p>${escapeHTML(word.phrase || "")}</p>${window.review14?.detail(word)||""}
        </div>
        <div>
          <span class="status-pill status-${status}">${statusLabel(status)}</span>
          ${word.important ? `<span class="status-pill status-important">重点</span>` : ""}
          <p>${formatDateTime(progress.nextReviewAt)}</p>
        </div>
        <div class="mini-actions">
          <button class="secondary-button" data-row-action="study">打开</button>
          <button class="secondary-button" data-row-action="important">${word.important ? "取消重点" : "重点"}</button>
          <button class="danger-button" data-row-action="delete">删</button>
        </div>
      </article>`;
  }).join("");

  const more = hiddenCount ? `
    <div class="light-load-more">
      <button class="secondary-button" data-row-action="load-more" type="button">再显示 40 个</button>
      <p>还有 ${hiddenCount} 个未显示。搜索结果仍然会从全部词库里找，不会漏。</p>
    </div>` : "";

  els.wordList.innerHTML = summary + rows + more;
}

function clearForm() {
  els.wordForm.reset();
  els.termInput.focus();
}

function wordFromForm() {
  const now = new Date().toISOString();
  return normalizeWord({
    id: createId(),
    term: normalizeText(els.termInput.value),
    meaning: normalizeText(els.meaningInput.value),
    phrase: normalizeText(els.phraseInput.value),
    tag: normalizeText(els.tagInput.value),
    source: els.sourceInput.value,
    note: normalizeText(els.noteInput.value),
    forms: {
      third: normalizeText(els.thirdPersonInput.value),
      past: normalizeText(els.pastTenseInput.value),
      participle: normalizeText(els.pastParticipleInput.value),
    },
    status: "new",
    stage: -1,
    createdAt: now,
    updatedAt: now,
  });
}

function addWord(event) {
  event.preventDefault();
  if (!guardEditable()) {
    return;
  }
  const word = wordFromForm();
  if (!word.term) {
    return;
  }
  state.words.unshift(word);
  saveWords();
  clearForm();
  setStudyMode("new");
  setActiveId(word.id);
  state.answerVisible = false;
  render();
  showToast("已加入词库");
}

function splitImportLine(line, columns = null) {
  const text = line.trim().replace(/^[-*•]\s+/, "");
  if (!text || /^\s*(?:[-:]+\s*\|)+[-:|\s]+$/.test(text)) return null;
  let parts;
  if (line.includes("\t")) {
    parts = line.split("\t");
  } else if (text.includes("|")) {
    parts = text.replace(/^\|/, "").replace(/\|$/, "").split("|");
  } else {
    const compact = text.match(/^([^:：]+?)\s*[:：]\s*(.+)$/u)
      || text.match(/^([A-Za-z][^\p{Script=Han}]*?)\s*([\p{Script=Han}].*)$/u)
      || text.match(/^(.+?)\s+[-—]\s+(.+)$/u);
    parts = compact ? compact.slice(1) : [text];
  }
  parts = parts.map(value => normalizeText(value).replace(/^\*\*(.+)\*\*$/, "$1"));
  const field = (value) => {
    if (/^(英文|英语|单词|短语|词条|选项|选项\s*\/\s*单词|english|term|word)$/i.test(value)) return "term";
    if (/^(中文|中文释义|释义|含义|意思|翻译|meaning)$/i.test(value)) return "meaning";
    if (/^(用法|备注|说明|考点|用法\s*[\/／]\s*例句)$/i.test(value)) return "note";
    if (/^(例句|英文例句|搭配|示例|example)$/i.test(value)) return "phrase";
    if (["third", "past", "participle"].includes(value)) return value;
    return "";
  };
  const header = parts.map(field);
  if (header.includes("term") && header.some(value => value === "meaning" || value === "note" || value === "phrase")) return {header};
  const mapped = columns && parts.length > 1 ? Object.fromEntries(columns.flatMap((key,i) => key ? [[key,parts[i] || ""]] : [])) : null;
  const term = mapped?.term ?? parts[0];
  if (!/^[A-Za-z]/.test(term || "") || /\p{Script=Han}/u.test(term)) return null;
  const forms = mapped ? {third:mapped.third || "",past:mapped.past || "",participle:mapped.participle || ""} : parts.length >= 6 ? {third:parts[3],past:parts[4],participle:parts[5]} : emptyVerbForms();
  return {
    term,
    meaning: mapped?.meaning ?? (mapped ? "" : parts[1] || ""),
    phrase: mapped?.phrase ?? (mapped ? "" : parts[2] || ""),
    forms,
    note: mapped?.note ?? (mapped ? "" : parts.slice(parts.length >= 6 ? 6 : 3).filter(Boolean).join("；")),
  };
}

function modalComparisonCells(line) {
  const text = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  const cells = (text.includes("|") ? text.split("|")
    : text.includes("\t") ? text.split("\t") : text.split(/ {2,}/u)).map(cell => cell.trim().replace(/^\*\*(.+)\*\*$/, "$1"));
  return cells.length === 3 ? cells : [];
}

function parseBulkVocabulary(text, invalid=[]) {
  const rows = [];
  let columns = null;
  let modalColumns = null;
  for (const line of text.split(/\r?\n/)) {
    const cells = modalComparisonCells(line);
    const header = {
      degree: cells.findIndex(cell => /推测程度|推测语气|把握程度/.test(cell)),
      present: cells.findIndex(cell => /现在|当前/.test(cell)),
      past: cells.findIndex(cell => /过去|已发生/.test(cell)),
    };
    if (new Set(Object.values(header)).size === 3 && Object.values(header).every(index => index >= 0)) {
      modalColumns = header;
      columns = null;
      continue;
    }
    if (modalColumns && (!line.trim() || /^\s*[| :\-]+$/.test(line))) continue;
    const degree = modalColumns ? cells[modalColumns.degree] : "";
    if (modalColumns && /^(一定|很可能|可能|也许|不一定|不可能)$/u.test(degree || "")) {
      for (const [time,index] of [["现在",modalColumns.present],["过去",modalColumns.past]]) {
        const term = cells[index];
        if (!term || !/^[a-z]+(?:['’][a-z]+)? +(?:have +)?do(?:ne)?$/i.test(term)) continue;
        rows.push({term,meaning:`对${time}的推测：${degree}`,phrase:"",forms:emptyVerbForms(),
          note:time === "过去" ? "情态动词 + have + 过去分词" : "情态动词 + 动词原形"});
      }
      continue;
    }
    modalColumns = null;
    const row = splitImportLine(line, columns);
    if (row?.header) columns = row.header;
    else if (row) rows.push(row);
    else if(line.trim() && !/^[|:\s-]+$/.test(line)) invalid.push(line);
  }
  return rows;
}

function bulkTermKey(value) {
  return normalizeText(value).normalize("NFKC").toLowerCase().replace(/[‘’]/g, "'")
    .replace(/\b(?:somebody|someone|smb)\b/g,"sb").replace(/\b(?:something|smth)\b/g,"sth")
    .replace(/\b(sb|sth)\./g, "$1").replace(/[.?!。？！]+$/, "").replace(/\s+/g, " ");
}

function bulkRules() {
  if (!bulkRules.byTerm) {
    const rows = [{"id":"bf-docx-20261012-phrase-011","term":"physical condition","meaning":"身体状况","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-20261012-phrase-018","term":"living condition","meaning":"生活条件","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-20261012-phrase-010","term":"human well-being","meaning":"人类福祉；民生安康；民生安康\n人类福祉","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-20261013-phrase-019","term":"natural resources","meaning":"自然资源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-041","term":"local community","meaning":"当地社区","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-048","term":"traditional energy","meaning":"传统能源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-049","term":"renewable energy","meaning":"可再生能源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-051","term":"racial equality","meaning":"种族平等","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-052","term":"racial discrimination","meaning":"种族歧视","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-053","term":"gender equality","meaning":"性别平等","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-075","term":"living creature","meaning":"生物","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261025-080","term":"physical and mental health","meaning":"身心健康","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-20261027-054","term":"personal information","meaning":"个人信息","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-aebddcedab0ee5","term":"high school students","meaning":"高中生","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-e66c6275202813","term":"go to the beach","meaning":"去海边","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-bf526304858f1b","term":"for vacation","meaning":"去度假；度假时","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-4c14ade56a149f","term":"travel around Europe","meaning":"周游欧洲","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-9b3ed88ae8752a","term":"meet global challenges","meaning":"应对全球性挑战","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-1c40cc251c130e","term":"quantify the impact","meaning":"量化影响","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"study-phrases-20261123-372b6f4695c6d4","term":"global food security","meaning":"全球粮食安全","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-2","term":"tight timetables","meaning":"紧张的日程","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-5","term":"rich flavors","meaning":"丰富的口味","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-6","term":"immediate desires","meaning":"即时需求","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-8","term":"time pressure","meaning":"时间压力","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-10","term":"processed food","meaning":"加工食品","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-12","term":"eating patterns","meaning":"饮食模式","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-27","term":"stable power supply","meaning":"稳定供电","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-28","term":"mineral resources","meaning":"矿产资源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-29","term":"pollution risks","meaning":"污染风险","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-31","term":"technical conditions","meaning":"技术条件","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-40","term":"physical reactions","meaning":"生理反应","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-41","term":"sweaty palms","meaning":"手心出汗","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-42","term":"logical thinking","meaning":"逻辑思维","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-47","term":"decorative objects","meaning":"装饰品","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-52","term":"prison cell","meaning":"牢房","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-57","term":"consumer society","meaning":"消费社会","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-58","term":"reduce possessions","meaning":"减少个人物品","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-65","term":"the latest trends","meaning":"最新潮流","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261129-67","term":"loved ones","meaning":"亲友","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-minimalism-e-6","term":"memorable items","meaning":"有纪念意义的物品","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-minimalism-e-9","term":"domestic happiness","meaning":"居家生活的幸福","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-1","term":"family education","meaning":"家庭教育","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-2","term":"personality development","meaning":"个性发展","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-4","term":"growth path","meaning":"成长历程","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-6","term":"proper guidance","meaning":"恰当引导","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-8","term":"material rewards","meaning":"物质奖励","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-10","term":"patient understanding","meaning":"耐心的理解","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-11","term":"sincere support","meaning":"真诚的支持","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-13","term":"academic performance","meaning":"学业表现","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-14","term":"inner feelings","meaning":"内心感受","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-15","term":"mental needs","meaning":"心理需求","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-16","term":"family workshops","meaning":"家庭专题交流会","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-18","term":"parenting skills","meaning":"育儿技能","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-22","term":"practical information","meaning":"实用信息","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-29","term":"printed materials","meaning":"印刷材料","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-30","term":"outside news","meaning":"外界新闻","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-32","term":"information sources","meaning":"信息来源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-36","term":"misleading remarks","meaning":"误导性言论","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-39","term":"trustworthy materials","meaning":"可信的资料","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-41","term":"professional knowledge","meaning":"专业知识","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-43","term":"various industries","meaning":"各行各业","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-48","term":"extra cost","meaning":"额外支出","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-61","term":"practical experience","meaning":"实践经验","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-68","term":"household objects","meaning":"家居物品","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-74","term":"unavoidable risks","meaning":"难以避免的风险","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-79","term":"trust problems","meaning":"信任问题","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-81","term":"individual sellers","meaning":"个人卖家","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-82","term":"hidden barriers","meaning":"隐性障碍","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-85","term":"consumer markets","meaning":"消费市场","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-88","term":"writing competence","meaning":"写作能力","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-100","term":"repeat passages","meaning":"反复演奏的乐段","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-116","term":"wedding ceremonies","meaning":"婚礼仪式","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-126","term":"social platforms","meaning":"社交平台","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-study-20261130-131","term":"learning resources","meaning":"学习资源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-2","term":"long-lasting influence","meaning":"持久影响","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-3","term":"emotional confusion","meaning":"情绪困惑","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-7","term":"change greatly","meaning":"变化很大","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-8","term":"ordinary people","meaning":"普通人","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-12","term":"diverse information sources","meaning":"多样的信息来源","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-15","term":"constant updates","meaning":"不断更新","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-16","term":"enterprise management","meaning":"企业管理","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-18","term":"practical courses","meaning":"实用课程","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-19","term":"working skills","meaning":"工作技能","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-21","term":"training projects","meaning":"培训项目","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-26","term":"young consumers","meaning":"年轻消费者","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-27","term":"used books","meaning":"用过的书籍","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-29","term":"quality defects","meaning":"质量缺陷","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-36","term":"overall effects","meaning":"总体影响","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-41","term":"modern designs","meaning":"现代设计","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-52","term":"onstage communication","meaning":"台上交流","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-63","term":"mental stability","meaning":"情绪稳定","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-68","term":"potential victims","meaning":"潜在受害者","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-71","term":"social well-being","meaning":"社会福祉","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-77","term":"younger generations","meaning":"年轻一代","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-83","term":"traditional crafts","meaning":"传统工艺","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-review-20261130-84","term":"modern transformation","meaning":"现代转型","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-1","term":"words and gestures","meaning":"语言和手势","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-15","term":"show feelings","meaning":"表现情感","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-33","term":"suggest anger","meaning":"表现愤怒","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-35","term":"mean surprise","meaning":"表示惊讶","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-41","term":"express strong dislike","meaning":"表示强烈反感","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-47","term":"recognize emotions","meaning":"辨认情绪","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-50","term":"older people","meaning":"年长者","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-51","term":"younger people","meaning":"年轻人","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-67","term":"different cultures","meaning":"不同文化","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-63","term":"facial expressions","meaning":"面部表情","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-71","term":"speak different languages","meaning":"说不同的语言","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-75","term":"understand each other","meaning":"互相理解","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-82","term":"express feelings","meaning":"表达感情","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-84","term":"the best title for this passage","meaning":"本文最恰当的标题","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-55","term":"according to the passage","meaning":"根据文章","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"prov-gestures-20261130-77","term":"from this passage","meaning":"从本文来看","action":"exclude_required","reason":"普通组合或阅读语境，保留原记录"},{"id":"bf-docx-phrase-010","term":"put forward some suggestions/advice","meaning":"提出建议","action":"merge_card","target_id":"bf-docx-phrase-004","target_term":"put forward","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-study-20261130-114","term":"focus on","meaning":"关注；专注于","action":"merge_card","target_id":"bf-docx-phrase-20261027-020","target_term":"focus on (doing) sth.","reason":"同核心搭配，保留原释义和变式"},{"id":"study-phrases-20261123-eece8bb9e95e17","term":"relate to each other","meaning":"彼此关联","action":"merge_card","target_id":"bf-docx-20261013-phrase-013","target_term":"relate to","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-study-20261130-12","term":"pay too much attention to","meaning":"过于关注","action":"merge_card","target_id":"bf-review-20261130-4","target_term":"pay attention to","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-docx-20261016-phrase-012","term":"prefer doing A to doing B","meaning":"相比做B更喜欢做A","action":"merge_card","target_id":"bf-docx-20261016-phrase-020","target_term":"prefer A to B","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-docx-20261013-phrase-020","term":"play an important role in doing sth.","meaning":"在……中扮演重要角色","action":"merge_card","target_id":"bf-review-20261130-24","target_term":"play a role in","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-study-20261129-33","term":"play a decisive role in","meaning":"在……中起决定性作用","action":"merge_card","target_id":"bf-review-20261130-24","target_term":"play a role in","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-study-20261130-63","term":"play an irreplaceable role in","meaning":"在……中起不可替代的作用","action":"merge_card","target_id":"bf-review-20261130-24","target_term":"play a role in","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-study-20261130-69","term":"instead of doing sth.","meaning":"而非做某事；而不是做……","action":"merge_card","target_id":"bf-docx-phrase-20261025-031","target_term":"instead of","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-docx-phrase-20261025-013","term":"tell from","meaning":"区分；辨别","action":"merge_card","target_id":"bf-study-20261130-35","target_term":"tell A from B","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-docx-20261013-phrase-010","term":"belong to/with","meaning":"属于","action":"merge_card","target_id":"study-phrases-20261123-36b5ac4e2e79a6","target_term":"belong to","reason":"同核心搭配，保留原释义和变式"},{"id":"prov-gestures-20261130-74","term":"never fail to do sth.","meaning":"总能做某事","action":"merge_card","target_id":"bf-docx-20261011-phrase-014","target_term":"fail to do sth.","reason":"同核心搭配，保留原释义和变式"},{"id":"prov-gestures-20261130-38","term":"stretch out one’s tongue","meaning":"伸出舌头","action":"merge_card","target_id":"prov-gestures-20261130-37","target_term":"stretch out","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-review-20261130-85","term":"a small but growing number of","meaning":"数量不多但不断增加的","action":"merge_card","target_id":"bf-study-20261130-19","target_term":"a growing number of","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-study-20261130-76","term":"second-hand items","meaning":"二手物品","action":"merge_card","target_id":"bf-review-20261130-25","target_term":"second-hand goods","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-review-20261130-73","term":"in everyday life","meaning":"在日常生活中","action":"merge_card","target_id":"bf-study-20261130-9","target_term":"in daily life","reason":"同核心搭配，保留原释义和变式"},{"id":"bf-docx-phrase-015","term":"press conference","meaning":"新闻招待会；新闻发布会","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-017","term":"spoken/oral English","meaning":"英语口语","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261012-phrase-003","term":"raw material(s)","meaning":"原材料","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261012-phrase-006","term":"the cost of living","meaning":"生活成本；生活成本\n生活费用","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261015-phrase-008","term":"at an early age","meaning":"在年纪很小时","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261015b-phrase-008","term":"rural area(s)","meaning":"农村地区","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261016-phrase-009","term":"economic development","meaning":"经济发展","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261016-phrase-015","term":"national economy","meaning":"国民经济","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-20261016-phrase-016","term":"economic growth","meaning":"经济增长","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-20261025-042","term":"renewable resources","meaning":"可再生资源","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-20261025-071","term":"living standard","meaning":"生活水平","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-20261025-072","term":"social media","meaning":"社交媒体","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-20261025-074","term":"health care","meaning":"医疗保健","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-20261027-046","term":"cry with joy","meaning":"喜极而泣","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-20261027-053","term":"the public","meaning":"大众；公众","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-816b10811c6b64","term":"attend the international conference","meaning":"出席国际会议","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-05992462937d5e","term":"a great success","meaning":"一件大获成功的事","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-ff1f0084209050","term":"catch the early train","meaning":"赶早班火车","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-1cb17163e0a023","term":"boarding school","meaning":"寄宿学校","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-242623638a42bc","term":"exchange student","meaning":"交换生","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-04ea34f4cc1e92","term":"on the Internet","meaning":"在网上","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-9163435e52cb22","term":"for breakfast","meaning":"作为早餐；早餐吃……","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-80c0345df4fb06","term":"a second-hand car","meaning":"一辆二手车","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-13192c4987bec7","term":"offer help","meaning":"提供帮助","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-f93b0b6620032d","term":"gain a scholarship","meaning":"获得奖学金","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-921d3ea2b97e9a","term":"make one’s first television appearance","meaning":"首次在电视上亮相","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-774eb8a8fdea1e","term":"rate sth highly","meaning":"对某事物评价很高","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-f491a8bfbc349e","term":"the vast majority","meaning":"绝大多数","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"study-phrases-20261123-bffdab2272c50a","term":"redress a power imbalance","meaning":"纠正权力失衡","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-9","term":"overstate the function of","meaning":"夸大……的功效","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-11","term":"large intake of","meaning":"大量摄入","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-15","term":"in the early stage of","meaning":"在……的早期阶段","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-17","term":"win wide praise","meaning":"广受赞誉","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-18","term":"ease energy shortages","meaning":"缓解能源短缺","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-20","term":"large-scale promotion","meaning":"大规模推广","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-23","term":"relieve pressure","meaning":"缓解压力","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-25","term":"cannot be ignored","meaning":"不可忽视","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-32","term":"public-speaking anxiety","meaning":"公开演讲焦虑","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-37","term":"leave deep impressions","meaning":"留下深刻印象","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-43","term":"smooth flow of expressions","meaning":"表达的流畅性","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-46","term":"a piece of furniture","meaning":"一件家具","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-49","term":"the essentials","meaning":"必需品","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-55","term":"limit the number of","meaning":"限制……的数量","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-62","term":"a fulfilling life","meaning":"充实的生活","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-68","term":"a mild form of","meaning":"一种温和的形式","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261129-71","term":"best-selling book","meaning":"畅销书","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-minimalism-e-4","term":"by category","meaning":"按类别","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-minimalism-e-8","term":"spark joy","meaning":"带来喜悦","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-20","term":"parent-child relationships","meaning":"亲子关系","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-21","term":"ways of doing sth.","meaning":"做某事的方式","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-23","term":"over recent decades","meaning":"近几十年来","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-24","term":"forms of information media","meaning":"信息媒介形式","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-25","term":"information technology","meaning":"信息技术","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-38","term":"official information platforms","meaning":"官方信息平台","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-44","term":"on-the-job training","meaning":"在职培训","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-49","term":"a worthy investment","meaning":"值得投入的项目","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-50","term":"long-term team development","meaning":"团队长期发展","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-51","term":"polish working skills","meaning":"磨炼工作技能","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-52","term":"strengthen self-confidence","meaning":"增强自信","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-53","term":"competitive job markets","meaning":"竞争激烈的就业市场","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-57","term":"real-world job demands","meaning":"实际工作需求","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-58","term":"vocational competence","meaning":"职业能力","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-60","term":"short-term lectures","meaning":"短期讲座","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-62","term":"in real work situations","meaning":"在实际工作场景中","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-64","term":"circulation of second-hand goods","meaning":"二手商品的流转","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-70","term":"consumption pattern","meaning":"消费模式","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-71","term":"waste of resources","meaning":"资源浪费","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-75","term":"in real transactions","meaning":"在实际交易中","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-77","term":"hidden quality defects","meaning":"隐蔽的质量缺陷","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-84","term":"second-hand trade","meaning":"二手交易","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-86","term":"extracurricular reading","meaning":"课外阅读","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-87","term":"improve one’s vocabulary","meaning":"扩大词汇量","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-91","term":"page turner","meaning":"乐谱翻页员","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-92","term":"read music","meaning":"读乐谱","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-93","term":"turn the pages of the score","meaning":"翻乐谱","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-94","term":"break the flow of sound","meaning":"打断音乐的连贯性","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-97","term":"go back to the right spot","meaning":"回到正确的位置","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-107","term":"a set of skills","meaning":"一套技能","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-112","term":"in coming decades","meaning":"在未来几十年","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-113","term":"offer new perspectives","meaning":"提供新的视角","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-117","term":"good-luck wishes","meaning":"对好运的祝愿","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-119","term":"within families","meaning":"在家族内部","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-122","term":"in recent years","meaning":"近年来","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-124","term":"hands-on lessons","meaning":"动手实践课","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-127","term":"attract millions of views","meaning":"吸引数百万次观看","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-129","term":"lasting vitality","meaning":"持久的生命力","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-130","term":"public library systems","meaning":"公共图书馆系统","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-study-20261130-150","term":"ease suffering","meaning":"减轻痛苦","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-1","term":"shape children’s personality development","meaning":"影响孩子的个性发展","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-5","term":"acquire parenting skills","meaning":"掌握育儿技能","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-6","term":"build closer relationships","meaning":"建立更亲密的关系","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-9","term":"in earlier times","meaning":"在过去","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-11","term":"understanding of the world","meaning":"对世界的认识","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-14","term":"judging habits","meaning":"判断习惯","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-20","term":"meet job demands","meaning":"满足工作需求","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-22","term":"improve vocational competence","meaning":"提高职业能力","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-23","term":"staff-ability improvement","meaning":"员工能力提升","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-28","term":"carry hidden defects","meaning":"存在隐蔽缺陷","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-30","term":"the development of","meaning":"……的发展","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-31","term":"long-term extracurricular reading","meaning":"长期课外阅读","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-33","term":"sit beside","meaning":"坐在……旁边","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-34","term":"the original meaning of","meaning":"……的原义","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-37","term":"advances in science","meaning":"科学进步","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-39","term":"be widely used","meaning":"被广泛使用","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-40","term":"for a long time","meaning":"长期以来","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-48","term":"for the past four years","meaning":"在过去四年里","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-50","term":"play an instrument","meaning":"演奏乐器","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-51","term":"plenty of practice","meaning":"大量练习","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-53","term":"indicate a page turn","meaning":"示意翻页","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-60","term":"live piano performance","meaning":"现场钢琴演出","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-64","term":"people skills","meaning":"人际交往能力","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-70","term":"promote social well-being","meaning":"促进社会福祉","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-74","term":"traditional folk art","meaning":"传统民间艺术","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-78","term":"hand-by-hand demonstration","meaning":"手把手示范（截图原文）","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-79","term":"cultural creative goods","meaning":"文创商品","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-81","term":"shoot short-video clips","meaning":"拍摄短视频","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-82","term":"paper-cutting procedures","meaning":"剪纸步骤","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-86","term":"practice medicine","meaning":"行医","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-review-20261130-88","term":"traditional Western treatments","meaning":"传统西方疗法","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-2","term":"express one’s feelings","meaning":"表达自己的感情","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-9","term":"mean the same thing","meaning":"意思一样","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-10","term":"in any language","meaning":"在任何语言中","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-12","term":"laughter or crying","meaning":"笑或哭","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-17","term":"show one’s teeth","meaning":"露出牙齿","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-21","term":"behavior patterns","meaning":"行为模式","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-24","term":"Chinese and English literature","meaning":"中英文文学作品","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-27","term":"begin to tremble","meaning":"开始颤抖","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-29","term":"be deeply shocked","meaning":"深感震惊","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-31","term":"open one’s eyes wide","meaning":"睁大双眼","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-36","term":"be described in a phrase","meaning":"用短语来描写","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-39","term":"stick out one’s tongue","meaning":"伸舌头","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-40","term":"an insulting gesture","meaning":"冒犯性的动作","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-42","term":"in the same culture","meaning":"在同一种文化中","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-44","term":"understand and express feelings","meaning":"理解和表达感情","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-45","term":"experiments have shown that","meaning":"实验已表明","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-48","term":"on people’s faces","meaning":"在人的脸上","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-49","term":"studies show that","meaning":"研究表明","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-54","term":"understand body language","meaning":"理解肢体语言","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-57","term":"what people’s gestures mean","meaning":"人们手势的含义","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-59","term":"describe one’s feelings","meaning":"描述自己的感情","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-60","term":"in words or gestures","meaning":"用语言或手势","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-61","term":"be better understood","meaning":"被更好地理解","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-64","term":"be misunderstood","meaning":"被误解","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-65","term":"people of different ages","meaning":"不同年龄的人","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-68","term":"people of different sexes","meaning":"不同性别的人","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-70","term":"people of different countries","meaning":"不同国家的人","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-66","term":"have different understanding","meaning":"有不同的理解（截图措辞）","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-72","term":"have different abilities to do sth.","meaning":"做某事的能力各不相同","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-73","term":"have the same understanding of","meaning":"对……有相同的理解","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-76","term":"equally intelligent","meaning":"同样聪明","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-80","term":"difficult to understand","meaning":"难以理解","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"prov-gestures-20261130-83","term":"more efficiently than","meaning":"比……更高效","action":"exclude_required","reason":"普通语境组合或低优先级阅读词组，保留查询与历史"},{"id":"bf-docx-phrase-005","term":"promise sb. sth.","meaning":"允诺某人某物","action":"merge_card","target_id":"bf-docx-phrase-001","target_term":"promise sth. to sb.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-phrase-013","term":"buy sb. sth.","meaning":"给某人买某物","action":"merge_card","target_id":"bf-docx-phrase-008","target_term":"buy sth. for sb.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261011-phrase-002","term":"talk with sb.","meaning":"和某人交谈；与……交谈","action":"merge_card","target_id":"bf-docx-20261011-phrase-004","target_term":"talk to sb.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261015b-phrase-015","term":"have nothing in common","meaning":"毫无共同之处","action":"merge_card","target_id":"bf-docx-20261015b-phrase-013","target_term":"in common","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261015b-phrase-016","term":"have sth. in common","meaning":"有共同之处","action":"merge_card","target_id":"bf-docx-20261015b-phrase-013","target_term":"in common","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261015b-phrase-020","term":"have much in common","meaning":"有不少共同点","action":"merge_card","target_id":"bf-docx-20261015b-phrase-013","target_term":"in common","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261016-phrase-013","term":"offer sth. to sb.","meaning":"给某人提供某物；v. 主动为某人提供某物；向某人提供某物","action":"merge_card","target_id":"bf-docx-20261016-phrase-007","target_term":"offer sb. sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261016-phrase-004","term":"provide sth. for sb.","meaning":"给某人提供某物；为某人提供某物","action":"merge_card","target_id":"bf-docx-20261016-phrase-001","target_term":"provide sb. with sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261016-phrase-017","term":"supply sth. to sb.","meaning":"给某人提供某物","action":"merge_card","target_id":"bf-docx-20261016-phrase-006","target_term":"supply sb. with sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-study-20261129-63","term":"spend time doing sth.","meaning":"花时间做某事","action":"merge_card","target_id":"bf-docx-20261015b-phrase-006","target_term":"sb. spends time/money (in) doing sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-study-20261130-28","term":"rely heavily on","meaning":"高度依赖","action":"merge_card","target_id":"bf-docx-phrase-20261027-036","target_term":"rely on/upon (doing) sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-study-20261130-141","term":"become interested in","meaning":"对……产生兴趣","action":"merge_card","target_id":"bf-docx-20261013-phrase-014","target_term":"be interested in (doing) sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-review-20261130-67","term":"the ability to do sth.","meaning":"做某事的能力","action":"merge_card","target_id":"bf-docx-20261013-phrase-012","target_term":"have the ability to do sth.","reason":"同核心结构变式，原释义及搭配保留"},{"id":"bf-docx-20261011-phrase-020","term":"fly away","meaning":"飞走","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-docx-20261013-phrase-009","term":"have a rest","meaning":"休息","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-docx-20261015-phrase-018","term":"get a ride","meaning":"搭便车；顺路乘车","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-docx-20261015b-phrase-007","term":"give sb. a ride","meaning":"载某人一程","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-docx-20261015b-phrase-019","term":"raise money","meaning":"筹款","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"study-phrases-20261123-e26ae45532e43a","term":"take a walk","meaning":"散步","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"study-phrases-20261123-e72b8dbfc4ffe3","term":"by bus","meaning":"乘公交车","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"study-phrases-20261123-61d5c0d1046360","term":"make a career in sth","meaning":"在某领域发展事业","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"study-phrases-20261123-cfaf2a2b983af9","term":"land a role","meaning":"成功获得一个角色","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-3","term":"leave little time for","meaning":"几乎不给……留时间","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-4","term":"gain great popularity","meaning":"广受欢迎","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-19","term":"hold mixed attitudes toward","meaning":"对……持不同态度","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-21","term":"reduce dependence on","meaning":"减少对……的依赖","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-36","term":"worries over","meaning":"对……的担忧","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-50","term":"count on one hand","meaning":"一只手就数得过来","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-66","term":"free up time for","meaning":"为……腾出时间","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261129-69","term":"gain in popularity","meaning":"日渐流行","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-3","term":"exert long-lasting influence on","meaning":"对……产生持久影响","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-7","term":"count far more than","meaning":"远比……重要","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-27","term":"massive amounts of","meaning":"海量的","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-31","term":"be limited by","meaning":"受……限制","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-34","term":"face the challenge of","meaning":"面临……的挑战","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-40","term":"develop habits","meaning":"养成习惯","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-42","term":"set requirements for","meaning":"对……提出要求","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-45","term":"an essential part of","meaning":"……不可或缺的一部分","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-56","term":"fail to meet","meaning":"未能满足","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-59","term":"merely by","meaning":"仅凭","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-65","term":"become increasingly popular among","meaning":"越来越受……欢迎","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-72","term":"ease the pressure of","meaning":"缓解……的压力","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-90","term":"go on stage","meaning":"登台","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-104","term":"in some cases","meaning":"在某些情况下","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-110","term":"run far ahead of","meaning":"远远超出","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-111","term":"more beneficial than harmful","meaning":"利大于弊","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-121","term":"face the danger of","meaning":"面临……的危险","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-132","term":"shortly after","meaning":"在……之后不久","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-144","term":"find little relief","meaning":"几乎没有得到缓解","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-study-20261130-153","term":"with time","meaning":"随着时间推移","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-17","term":"for sb.","meaning":"对某人而言","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-42","term":"spread across","meaning":"在……传播","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-44","term":"a graduate of","meaning":"……的毕业生","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-46","term":"grow more popular","meaning":"越来越受欢迎","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-47","term":"chairman of","meaning":"……的主席","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-54","term":"practice with","meaning":"与……一起练习","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-59","term":"a vital part of","meaning":"……至关重要的一部分","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-62","term":"be measured by","meaning":"通过……衡量","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-66","term":"move far beyond","meaning":"远远超出","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-75","term":"with a history of","meaning":"已有……的历史","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-80","term":"draw interest from","meaning":"吸引……的关注","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"bf-review-20261130-91","term":"grow from A to B","meaning":"从A增长至B","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-3","term":"the problem is that","meaning":"问题在于","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-4","term":"be understood in different ways","meaning":"被以不同方式理解","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-5","term":"in different ways","meaning":"以不同的方式","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-8","term":"it is true that","meaning":"的确","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-13","term":"striking similarities","meaning":"n. 惊人的相似之处；显著的共同点；明显的相似性","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-19","term":"this is probably because","meaning":"这可能是因为","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-25","term":"a phrase like","meaning":"n. 像……这样的短语；类似于……的表达；诸如……的词组","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-56","term":"can hardly do sth.","meaning":"几乎无法做某事","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-58","term":"be sure what sb. means","meaning":"确定某人的意思","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-62","term":"most of the people","meaning":"大多数人","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-69","term":"in a different way","meaning":"以不同方式","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"prov-gestures-20261130-79","term":"as frequently as","meaning":"和……一样频繁","action":"exclude_required","reason":"普通语境组合或可由单词义直接理解，不独立必背"},{"id":"4aa7aa37-295a-42f8-85b0-6dd52b9cbb88","term":"defects","meaning":"n. 缺点；缺陷；瑕疵；故障；v. 叛逃","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-g2v65g","target_term":"defect"},{"id":"linked-word-1m1ske","term":"lies","meaning":"n. 谎言, 假象, 位置\nvi. 躺着, 说谎, 位于, 展现, 存在, 停泊\nvt. 谎骗","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"c9f2a944-0f67-4782-8531-ea906635001d","target_term":"lie"},{"id":"linked-word-1lezi3f","term":"regarded","meaning":"n. 关心, 注意, 尊敬, 关系, 问候\nvt. 视为, 注意, 考虑, 和...有关, 看待\nvi. 注视, 注意","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-19la6kq","target_term":"regard"},{"id":"linked-word-j0u8ae","term":"changing","meaning":"v. 交换；兑换；改变（change的ing形式）","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"d0d2bed4-994e-4956-a512-b2b134dfd927","target_term":"change"},{"id":"linked-word-1uxasbl","term":"saves","meaning":"n. 救球\nvt. 解救, 挽救, 储蓄, 保存, 节省, 保留\nvi. 挽救, 节省, 救球\nprep. 除...之外\n[计] 保存","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"1f005762-96b7-427f-8257-b038740e2499","target_term":"save"},{"id":"linked-word-1u8mb2k","term":"debated","meaning":"n. 辩论, 讨论\nv. 争论, 辩论","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-vkujs0","target_term":"debate"},{"id":"linked-word-139o5uk","term":"fears","meaning":"n. 恐惧；担心","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-1ky4oav","target_term":"fear"},{"id":"linked-word-ptxkps","term":"scenes","meaning":"场面；景象","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"b7104301-f318-40b2-931b-d62e01bd9d70","target_term":"scene"},{"id":"linked-word-1mhrhwb","term":"directions","meaning":"n. 指示；方向；用法说明书（direction的复数形式）","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-1pzrnmy","target_term":"direction"},{"id":"linked-word-1iibvy5","term":"affairs","meaning":"事务；私事","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"3025a76a-8055-4dca-8069-5f6f1e35b837","target_term":"affair"},{"id":"linked-word-4yhj30","term":"properties","meaning":"性质；属性","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"045b652b-edec-4d62-abae-6d924ce26157","target_term":"property"},{"id":"linked-word-q6mp8k","term":"instructions","meaning":"使用说明；操作指示","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-10ve6an","target_term":"instruction"},{"id":"linked-word-tqq1ob","term":"tips","meaning":"n. 秘诀, 技巧；小贴士, 小窍门","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"55e7b9cc-bfcf-4425-91a3-f408a6c1343c","target_term":"tip"},{"id":"linked-word-1oduhwd","term":"elected","meaning":"vt. 选举, 推选","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"165dc1a2-c4e1-468b-956b-7b91f59e97a7","target_term":"elect"},{"id":"linked-word-d1whx9","term":"overwhelmed","meaning":"v. 淹没( overwhelm的过去式和过去分词 ); 压倒; 覆盖; 压垮","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"ead71fe5-2eb9-449a-a36b-c53282a7636f","target_term":"overwhelm"},{"id":"linked-word-6zg928","term":"interests","meaning":"n. 兴趣( interest的名词复数 ); 利益; 利息; 关注","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"61f1f178-5619-42da-baa6-3f379ed7f040","target_term":"interest"},{"id":"linked-word-ibmitl","term":"migrating","meaning":"v. 迁徙；迁移；移居（migrate的ing形式）","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"cd6c3b01-a1df-46da-b97f-2fd0d52f788e","target_term":"migrate"},{"id":"linked-word-xqtbd2","term":"posted","meaning":"v. 贴出；布置；通告（post的过去分词）","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"128f6344-5bce-4ccf-88fe-6561e6c301ed","target_term":"post"},{"id":"linked-word-o5iwsq","term":"declining","meaning":"v. 下降；减少；衰退；婉拒；adj. 日益衰落的","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-1mcitnd","target_term":"decline"},{"id":"linked-word-10s8vr3","term":"expanding","meaning":"v. 扩大；扩展；膨胀；扩充；adj. 不断扩大的","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-1v1k15i","target_term":"expand"},{"id":"linked-word-1ja1w6r","term":"remembered","meaning":"v. 记得, 牢记( remember的过去式和过去分词 ); 纪念; 记着; 回想起","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-1jkozj6","target_term":"remember"},{"id":"linked-word-oheuqt","term":"parts","meaning":"n. 部分；零件；部件；角色；v. 分离","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"97001d1a-ca8b-4f9b-86af-6a3bec7edec6","target_term":"part"},{"id":"linked-word-9pi473","term":"attracted","meaning":"吸引\n的兴趣\n被吸引的","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"linked-word-7gq9q6","target_term":"attract"},{"id":"linked-word-gf2amg","term":"corrected","meaning":"a. 修正的；校正的；折算的","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"fd65a110-0388-48a7-88f5-0b8c58708637","target_term":"correct"},{"id":"linked-word-i3l6oo","term":"listed","meaning":"a. 列出的\n[经] 上市的, 已登录的, 表列的","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"745c8bec-a8e8-4564-bbe4-a0737f5845b3","target_term":"list"},{"id":"7aa442ee-2d22-4b08-bc60-1b00a56cc502","term":"The wind is picking up.","meaning":"风正在变大。","action":"exclude_required","reason":"完整语法例句移出独立单词必背，保留原记录"},{"id":"bf-docx-20261012-phrase-014","term":"lack of","meaning":"欠缺","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"c854383b-a6b3-45c4-b751-d61d39174dad","target_term":"lack"},{"id":"bf-docx-20261013-phrase-002","term":"receive from","meaning":"从……收到（物品、信件、钱款）","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"dbec3417-1ff7-4604-8300-b4bfaf0df5dc","target_term":"receive"},{"id":"bf-docx-20261015b-phrase-018","term":"graduate from","meaning":"从……毕业；毕业于","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-z7wjmk","target_term":"graduate"},{"id":"bf-docx-phrase-20261025-018","term":"originate from","meaning":"起源于","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-wyhbwt","target_term":"originate"},{"id":"bf-docx-phrase-20261025-044","term":"serve as","meaning":"充当；担任","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"9b8dd8a2-2c13-445a-999b-ac314550a649","target_term":"serve"},{"id":"bf-docx-phrase-20261027-037","term":"rest on/upon (doing) sth.","meaning":"基于；依托；有赖于","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"f52fbd7f-cae1-4021-9d79-14e836ce3b8a","target_term":"rest"},{"id":"study-phrases-20261123-b339b4527a2aa8","term":"be crucial to doing sth","meaning":"对做某事至关重要","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"0e76a81a-f305-4680-985e-d53e03577fab","target_term":"crucial"},{"id":"bf-study-20261129-1","term":"struggle to do","meaning":"努力做……；艰难地做……","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"b1f5f22b-49cc-4e18-96e4-479e184b41ba","target_term":"struggle"},{"id":"bf-study-20261129-24","term":"point out","meaning":"指出","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"bf-minimalism-e-7","term":"instruct sb. to do sth.","meaning":"指导某人做某事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"fcf7e7e5-6f5a-4561-954a-ac20cd6d518e","target_term":"instruct"},{"id":"bf-study-20261130-46","term":"regard A as B","meaning":"把A视为B；把 A 看作 B","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-19la6kq","target_term":"regard"},{"id":"bf-study-20261130-106","term":"describe A as B","meaning":"将A描述为B","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"648f3022-3bf6-4521-a487-47c87851901f","target_term":"describe"},{"id":"bf-study-20261130-115","term":"point sb. in the right direction","meaning":"为某人指明正确方向","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"bf-review-20261130-38","term":"serve to do sth.","meaning":"起到……的作用","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"9b8dd8a2-2c13-445a-999b-ac314550a649","target_term":"serve"},{"id":"bf-review-20261130-61","term":"misunderstand A as B","meaning":"误把A理解成B","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"ab4f4a49-b800-46a1-bb8b-eae14ffef65a","target_term":"misunderstand"},{"id":"bf-review-20261130-65","term":"contribute to","meaning":"促进；促成；为……作贡献","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-83gxay","target_term":"contribute"},{"id":"prov-gestures-20261130-43","term":"differ in","meaning":"在……方面不同","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hmc499","target_term":"differ"},{"id":"prov-gestures-20261130-78","term":"conclude that","meaning":"得出……结论","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"64526368-1702-4d18-8e43-3e56921f6f6d","target_term":"conclude"},{"id":"7e2a70fe-4877-4ee0-878a-64ffc80adaa3","term":"8. 专升本速记","meaning":"","action":"exclude_required","reason":"非词汇标题"},{"id":"8de685a6-0298-4c53-9708-3bb993e90bff","term":"draw up an agreement","meaning":"起草协议","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"d2efeda3-e9c3-4e1c-9b0e-e7ee4be6201d","term":"draw up a contract","meaning":"起草合同","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"1c1671c3-0a8e-4e6b-bf4b-1cb2305beda1","term":"draw up a plan","meaning":"制定计划","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"ec2136e0-4861-4d1c-a1da-534644687fa3","term":"draw up a list","meaning":"拟订清单","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"25e5c3cc-48b2-421f-a64c-e2324ceecb55","term":"draw up","meaning":"起草；制定","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"388fd3a4-4808-47c3-8431-092a7a83ba79","term":"draw back","meaning":"后退；退缩","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"76d3a2a4-ec19-4f97-b180-18159c2ab77d","term":"draw out","meaning":"拉出；延长","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"46d6ed25-1bf7-413a-ae7b-405a499ede71","term":"draw in","meaning":"吸引；进入","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"0918675e-df53-44a6-854c-e9f7d487b31d","term":"draw near","meaning":"临近；接近","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"13d441a5-37ba-4538-ab6f-c046d3d21614","term":"draw one's attention to","meaning":"引起某人对……的注意","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"1f28a6f6-36ef-44ce-b193-53e875b929e6","term":"a decline in","meaning":"……的下降","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1mcitnd","target_term":"decline"},{"id":"43e53a02-6aee-4950-9599-228e46c863f8","term":"attitude to/towards","meaning":"对……的态度","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"20cb3471-ef85-405c-b4e2-639e7db3819e","target_term":"attitude"},{"id":"0156f6b1-77cc-4d9d-8a3c-9f488e73d919","term":"seek a job","meaning":"寻找工作","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-o7qoxd","target_term":"seek"},{"id":"bbaa08f8-4d0f-4798-be29-08810d7c495c","term":"be certain about","meaning":"对……有把握；确信","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","target_term":"certain"},{"id":"de8d2d9d-0664-43a8-bfae-8bd970fee833","term":"be certain of","meaning":"对……确信","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","target_term":"certain"},{"id":"52c6a069-2efb-4105-bdcb-99a4d1872cbc","term":"be certain to do sth.","meaning":"一定会做某事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","target_term":"certain"},{"id":"c11187f4-e48a-4f85-9f7d-c32b44c80307","term":"be qualified for","meaning":"有资格胜任……；有资格胜任某事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"7d17a8a4-89e1-40ba-b0dd-822179cdbad0","target_term":"qualified"},{"id":"8fef273c-713e-4935-bccd-b9b4c031f2ae","term":"accompany sb. to sp.","meaning":"陪伴某人去某地","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-wkzrj8","target_term":"accompany"},{"id":"c9f1b9a9-b446-405a-9da1-ddd67b3f8641","term":"accompany sb. on the piano","meaning":"用钢琴为某人伴奏","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-wkzrj8","target_term":"accompany"},{"id":"95e51213-622f-4e37-9205-5a556eab799d","term":"point to","meaning":"指向；表明","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"9741b1ae-a9db-45e7-9f18-011531e779da","term":"point at","meaning":"指着","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"b97f925d-96f0-45ea-8221-abbcec99c577","term":"point of view","meaning":"观点；看法","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"4726c6a4-b917-4904-979c-908e46adaa22","term":"realize one's dream","meaning":"实现某人的梦想","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"ce739545-ee2f-4de8-bba8-ab7f336fddf2","target_term":"realize"},{"id":"b2fd8d6e-13c3-479f-b23c-0f08d17ebee2","term":"be impatient with","meaning":"对……不耐烦","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"2987400e-3c2e-4885-9a1b-428196fec3dc","target_term":"impatient"},{"id":"1c3cf708-ac06-4ac8-a893-29d838e39d6f","term":"be content with","meaning":"对……感到满足","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-145thoi","target_term":"content"},{"id":"c702d154-164a-4f2d-be43-2264af421e20","term":"4. 意群划分","meaning":"","action":"exclude_required","reason":"非词汇标题"},{"id":"dcd07805-6305-4346-bf23-673335b96e20","term":"be strict in sth.","meaning":"对某事严格；对某事要求严格","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-a7elx0","target_term":"strict"},{"id":"6d54c057-1ef3-48fa-a7d8-69bef8aca471","term":"differ from","meaning":"与……不同","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hmc499","target_term":"differ"},{"id":"b0fc68b2-17e8-437a-828c-9fbedc75ff17","term":"draw on","meaning":"利用；借鉴","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"6e56b99f-111d-4cff-b261-e5501b4529a2","term":"attitude towards life","meaning":"对生活的态度","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"20cb3471-ef85-405c-b4e2-639e7db3819e","target_term":"attitude"},{"id":"b136d0da-475a-450d-9b7b-f1392843a4e8","term":"attitude towards work","meaning":"对工作的态度","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"20cb3471-ef85-405c-b4e2-639e7db3819e","target_term":"attitude"},{"id":"c993a064-8058-4863-b742-d8d5d63ab099","term":"lack sth.","meaning":"缺乏某物（动词）","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"c854383b-a6b3-45c4-b751-d61d39174dad","target_term":"lack"},{"id":"d8a970ea-294a-4a49-8117-c94a912f1ccf","term":"a lack of sth.","meaning":"缺乏某物（名词）","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"c854383b-a6b3-45c4-b751-d61d39174dad","target_term":"lack"},{"id":"8648e6b5-7d1f-4088-b97c-03caa7cf2882","term":"be qualified to do sth.","meaning":"有资格做某事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"7d17a8a4-89e1-40ba-b0dd-822179cdbad0","target_term":"qualified"},{"id":"0225e05f-03ad-4892-a622-d6ce1c770b3b","term":"contribute to doing","meaning":"有助于做某事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-83gxay","target_term":"contribute"},{"id":"5badb5f7-752c-4283-8c03-7d87cd4b42dd","term":"be qualified for=be competent for","meaning":"胜任（求职信、招聘广告）","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"7d17a8a4-89e1-40ba-b0dd-822179cdbad0","target_term":"qualified"},{"id":"c5f93173-2d97-4074-b510-28c362f2beaa","term":"distinguish A from B","meaning":"区分A 和B；区分 A 与 B","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"1d626b74-c1b5-4df3-8e3c-2eb230534520","target_term":"distinguish"},{"id":"7adf6908-1f3e-4a1f-a73e-a2f0acc63300","term":"differ from =be different from","meaning":"与...不同","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hmc499","target_term":"differ"},{"id":"f421bcf8-d287-4b45-a0b7-b0c8c1b7760c","term":"importance /significance","meaning":"n. 重要性","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"eb955837-0d7b-4236-b75e-511f4111f603","target_term":"importance"},{"id":"5a435d75-f739-4ffe-81d7-a52c8c2a3301","term":"afford to do","meaning":"v. 负担得起做某事；有能力做某事；有足够的时间或金钱做某事；承担得起做某事的后果；有能力做……；承担得起做……","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"8ca7f5fd-9ee4-401c-a468-50f4c2326eb4","target_term":"afford"},{"id":"linked-word-d6jubd","term":"a certain level of","meaning":"一定程度的……","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"fd3acce7-d65b-4ae4-a0be-33b9f1f9f1ed","target_term":"certain"},{"id":"linked-word-f4944m","term":"be crucial for","meaning":"对……至关重要","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"0e76a81a-f305-4680-985e-d53e03577fab","target_term":"crucial"},{"id":"linked-word-z9mnt2","term":"attitude towards sth","meaning":"对某事的态度","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"20cb3471-ef85-405c-b4e2-639e7db3819e","target_term":"attitude"},{"id":"linked-word-1jtsx2u","term":"offer ways for sb to do sth","meaning":"为某人提供做某事的方法","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hsbjz1","target_term":"offer"},{"id":"linked-word-6f34vh","term":"struggle for","meaning":"为……奋斗；为……而奋斗","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"b1f5f22b-49cc-4e18-96e4-479e184b41ba","target_term":"struggle"},{"id":"linked-word-1d21hnf","term":"a struggle","meaning":"一件艰难的事\n一件困难的事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"b1f5f22b-49cc-4e18-96e4-479e184b41ba","target_term":"struggle"},{"id":"linked-word-x4ezhj","term":"draw a conclusion","meaning":"得出结论","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"linked-word-nq5wxy","term":"lack of time","meaning":"缺少时间","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"c854383b-a6b3-45c4-b751-d61d39174dad","target_term":"lack"},{"id":"linked-word-1ylefu9","term":"a habit of doing sth","meaning":"做某事的习惯","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"linked-word-1e4monc","term":"offer a guarantee","meaning":"作出保证","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hsbjz1","target_term":"offer"},{"id":"linked-word-369hx6","term":"regard as","meaning":"把……视为","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-19la6kq","target_term":"regard"},{"id":"linked-word-1w4zbl8","term":"offer to do sth.","meaning":"主动提出做某事","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hsbjz1","target_term":"offer"},{"id":"linked-word-1x420yd","term":"offer walking tours","meaning":"v. 提供徒步游览服务；提供步行观光活动；组织徒步导览","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1hsbjz1","target_term":"offer"},{"id":"linked-word-1hknh71","term":"draw attention","meaning":"引起关注","action":"merge_card","reason":"原库搭配归入现有核心单词，保留完整搭配和释义","target_id":"linked-word-1arkdg3","target_term":"draw"},{"id":"linked-word-1e3bt0x","term":"courses","meaning":"[医] 月经","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"3f56450e-e17f-44a5-a9c6-96822eae5d7c","target_term":"course"},{"id":"linked-word-1wgnfw4","term":"chips","meaning":"n. 炸土豆条；小木片；（作赌注用的）圆形筹码；缺口（chip的复数形式）","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"03b2391a-9cf2-4439-a926-df37c977ee78","target_term":"chip"},{"id":"linked-word-ssvjw7","term":"searching","meaning":"a. 搜索的, 遍寻的, 彻底的, 敏锐的\nn. 搜索, 检查","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-zkjvzd","target_term":"search"},{"id":"linked-word-w6tp77","term":"exposed","meaning":"a. 暴露的, 无掩蔽的, 易受攻击的","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-120lcrm","target_term":"expose"},{"id":"linked-word-1pyez2p","term":"disturbed","meaning":"a. 混乱的","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-cw49hs","target_term":"disturb"},{"id":"linked-word-1ufra2b","term":"divorced","meaning":"a. 离婚的","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-zckhl1","target_term":"divorce"},{"id":"84297e76-eb40-4722-a735-91d7319dbd49","term":"injured","meaning":"adj. 受伤的","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"3133468f-59cd-4253-92e5-cf2636560457","target_term":"injure"},{"id":"linked-word-1v6irof","term":"warmly","meaning":"adv. 亲切地, 温暖地, 热心地","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-102bcjc","target_term":"warm"},{"id":"linked-word-ho2upi","term":"permanently","meaning":"adv. 永久, 不变, 持久\n[计] 永久性的","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-1vunqdh","target_term":"permanent"},{"id":"linked-word-1rgwi0n","term":"impressively","meaning":"adv. 令人难忘地；感人地","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-1xpvtow","target_term":"impressive"},{"id":"linked-word-nmfwuq","term":"dramatically","meaning":"adv. 戏剧地, 引人注目地, 突然地","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"54f54a46-d58e-4fe4-a7ab-27b6852600a7","target_term":"dramatic"},{"id":"a1dd5fea-a060-403d-8aa5-f82c412814dc","term":"enthusiastically","meaning":"adv. 热情地；积极地","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"3ce2590d-001a-4781-ace3-be2f0fd09a06","target_term":"enthusiastic"},{"id":"linked-word-17j7bsx","term":"passionately","meaning":"adv. 热情地, 激昂地","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"linked-word-s4ojzu","target_term":"passionate"},{"id":"linked-word-rbp1e3","term":"medically","meaning":"adv. 医学, 医疗, 医术, 内科, 医药","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"22e9143e-54ce-47aa-8794-2d6983fb940a","target_term":"medical"},{"id":"cd9846c2-6bc5-4851-97b4-22877e38c981","term":"no matter who","meaning":"无论谁","action":"merge_card","target_id":"a6bb45f7-d06c-49b5-bcb0-a91439149c26","target_term":"no matter what","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"5ea09490-977c-40d6-9642-46d3787a1d6d","term":"no matter which","meaning":"无论哪一个","action":"merge_card","target_id":"a6bb45f7-d06c-49b5-bcb0-a91439149c26","target_term":"no matter what","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"1c2eaf3e-1044-4d40-b2e8-57720024114d","term":"no matter when","meaning":"无论何时","action":"merge_card","target_id":"a6bb45f7-d06c-49b5-bcb0-a91439149c26","target_term":"no matter what","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"197d8241-dbd9-46e7-9a52-70aeb4b0d913","term":"no matter where","meaning":"无论何地","action":"merge_card","target_id":"a6bb45f7-d06c-49b5-bcb0-a91439149c26","target_term":"no matter what","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"5dadca70-d11e-4f4d-bb51-65282009e956","term":"no matter how","meaning":"无论怎样","action":"merge_card","target_id":"a6bb45f7-d06c-49b5-bcb0-a91439149c26","target_term":"no matter what","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"e2d565a2-d781-4145-ae3e-4f4ab9fa9b14","term":"as early as possible","meaning":"尽早","action":"merge_card","target_id":"1601c83e-ba5b-4817-94de-ef0a6f1c7670","target_term":"as quickly as possible","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"bef361aa-6572-40c4-becc-6effa211ba61","term":"as much as possible","meaning":"尽可能多地","action":"merge_card","target_id":"1601c83e-ba5b-4817-94de-ef0a6f1c7670","target_term":"as quickly as possible","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"c3432d9e-c87c-4954-91f7-14ae705fa378","term":"as far as possible","meaning":"尽可能地","action":"merge_card","target_id":"1601c83e-ba5b-4817-94de-ef0a6f1c7670","target_term":"as quickly as possible","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"b1a30660-7949-4f36-ba89-1154437c70ca","term":"as carefully as possible","meaning":"尽可能仔细地","action":"merge_card","target_id":"1601c83e-ba5b-4817-94de-ef0a6f1c7670","target_term":"as quickly as possible","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"bdc67d83-fe2b-491a-a5ca-3b6ce6bc3e3f","term":"pick up a pen","meaning":"捡起一支笔","action":"merge_card","target_id":"linked-word-1fk1u6t","target_term":"pick up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"b31da159-4e51-4b83-92cc-f8d89273ba13","term":"pick up a friend","meaning":"开车接朋友","action":"merge_card","target_id":"linked-word-1fk1u6t","target_term":"pick up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"7341e674-b213-4e74-a4eb-fd013e50075b","term":"pick up English","meaning":"（无意中）学会英语","action":"merge_card","target_id":"linked-word-1fk1u6t","target_term":"pick up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"10562dc7-9356-4eff-aae8-d1101dc80c39","term":"pick up a signal","meaning":"接收信号","action":"merge_card","target_id":"linked-word-1fk1u6t","target_term":"pick up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"7e08417e-7bee-4612-8819-2576d0164cdd","term":"pick up a habit","meaning":"养成某种习惯","action":"merge_card","target_id":"linked-word-1fk1u6t","target_term":"pick up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"23b6f5f6-7e4a-4e4a-b590-3e12793bad6e","term":"on hearing the news","meaning":"一听到消息","action":"merge_card","target_id":"0741ad7c-bc9f-4c8e-a140-f375864b2d8a","target_term":"on/upon doing sth.","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"526ccbff-67c9-4606-bda1-7f59f7335b57","term":"on seeing him","meaning":"一见到他","action":"merge_card","target_id":"0741ad7c-bc9f-4c8e-a140-f375864b2d8a","target_term":"on/upon doing sth.","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"8e84cc93-a3d8-44ca-91d9-9bcab84f5606","term":"on arriving home","meaning":"一到家","action":"merge_card","target_id":"0741ad7c-bc9f-4c8e-a140-f375864b2d8a","target_term":"on/upon doing sth.","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"2d88e0ca-2447-4abb-82fd-35992755016b","term":"on receiving the letter","meaning":"一收到信","action":"merge_card","target_id":"0741ad7c-bc9f-4c8e-a140-f375864b2d8a","target_term":"on/upon doing sth.","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"5c3da25e-81bd-4246-9e58-13171d575565","term":"give up doing sth.","meaning":"放弃做某事","action":"merge_card","target_id":"bf-docx-20261011-phrase-006","target_term":"give up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"41e913e0-9d90-477e-9ca5-7ef8fd151d48","term":"give up smoking","meaning":"戒烟","action":"merge_card","target_id":"bf-docx-20261011-phrase-006","target_term":"give up","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"70f8a047-8c3e-4c64-94fc-50fa803f1293","term":"as if","meaning":"好像；仿佛","action":"merge_card","target_id":"aad6af36-b78a-47a5-a46b-b9e7da886ce5","target_term":"as if / as though","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"d6bd33b2-a8a8-40ca-84fe-e1affc326ba7","term":"as though","meaning":"好像；仿佛","action":"merge_card","target_id":"aad6af36-b78a-47a5-a46b-b9e7da886ce5","target_term":"as if / as though","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"a03ef120-9184-4d7b-8dad-b8c4ac6295bd","term":"name after","meaning":"命名","action":"merge_card","target_id":"f24419f5-7ab7-4f61-a083-a14a0b20e18e","target_term":"name A after B","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"f62a9ae7-2897-4fb7-8fb2-0f5377ab65a5","term":"be named after","meaning":"以……的名字命名","action":"merge_card","target_id":"f24419f5-7ab7-4f61-a083-a14a0b20e18e","target_term":"name A after B","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"c5507548-b738-4a80-8020-7f1c3a6ed0a9","term":"on your left","meaning":"在你的左边","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"283acdca-8a12-4d5a-a46a-0ef9d2d3420e","term":"on your right","meaning":"在你的右边","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"ab9a54ea-8e8f-459a-aa64-be16fd983678","term":"go to a concert","meaning":"去听音乐会","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"2533e32b-1910-452a-8649-2a9723f1300f","term":"in newspapers","meaning":"在报纸上","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"be895df7-775d-411d-936c-2ee611b889dd","term":"I know","meaning":"我知道","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"2f57d94e-9be7-49e1-b125-c0e4ebb9fab5","term":"we should","meaning":"我们应该","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"bf-docx-20261015-phrase-014","term":"in the bed","meaning":"在床上","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"study-phrases-20261123-addc0400253fb3","term":"a great honor","meaning":"莫大的荣幸","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d7a1d78e-d2b5-4f67-a940-241f10cfef68","term":"post an advertisement","meaning":"发布广告","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"1795abc5-c116-41ca-8dcc-4e70555bd2d2","term":"become a reality","meaning":"成为现实","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"3e5785e8-3891-4607-9158-d6f74fd50568","term":"speak fluent English","meaning":"说流利的英语","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"253e67cc-70a6-40de-a73b-2ee8d3612102","term":"speak English fluently","meaning":"流利地说英语","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"eb807e22-2526-4ca8-ae24-f2a9551ac304","term":"traffic lights","meaning":"交通信号灯","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"afb90f6d-9539-4904-9213-a40b43c98d9d","term":"turn left/right","meaning":"向左／右转","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"bc61a323-c292-402e-bcb6-6d837c25f1d7","term":"go straight ahead","meaning":"一直向前走","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"b36e513c-1ceb-42e1-9289-42ab234ae887","term":"physical health","meaning":"身体健康","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d50f57c2-d1db-408e-877e-4cc62d59b8c7","term":"mental work","meaning":"脑力劳动","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"94b4a5be-4695-4afe-b9f6-dcc5b0cc6f7a","term":"manual work","meaning":"体力劳动","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"2af9e12b-e95e-4157-84ff-67f08c29e2ee","term":"production line","meaning":"生产线","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"1c230479-c3f6-4192-8dfb-1b3beaba300c","term":"social status","meaning":"社会地位","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"b7f6f10b-e501-4e09-be3f-cb178cd9ce68","term":"be in a delicate situation","meaning":"处于微妙的境地","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"2bf9034f-80b6-41e6-8137-daab050900f4","term":"go to bed early","meaning":"早睡","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"247931d5-0107-45cb-a4b3-35485d35a86b","term":"across the desert","meaning":"横穿沙漠","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d5793cfc-f60a-462c-ab91-92d257357f09","term":"across the street","meaning":"横穿街道；在街对面","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"f3a45af1-a395-42bf-959b-f04fa3a68b50","term":"across the river","meaning":"横渡河流","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"603b2255-0bf7-42a8-b6bc-ae1261d4607c","term":"across the bridge","meaning":"横过桥梁","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"6e63ca35-8898-4b82-bb9a-788c40c707cc","term":"through the forest","meaning":"穿过森林","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"be4fa96f-7828-498f-85df-15ee6fa49e3a","term":"through the tunnel","meaning":"穿过隧道","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"b8bb8a49-ebdd-43ec-8084-b5aa90a973d9","term":"through the window","meaning":"穿过窗户","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"59616c2a-5081-4746-a640-358737dfa21d","term":"through the crowd","meaning":"穿过人群","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"fba9922b-e7e0-4530-ac3d-bf945d978ca4","term":"branch office","meaning":"分公司；办事处","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"949bc495-c914-4374-8bf7-17b657bc5f18","term":"busy schedule","meaning":"繁忙的日程","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"830f94e1-a9e9-4ed1-be9c-93e284033d43","term":"once a month","meaning":"每月一次","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"76bc4454-a046-49f2-b9a1-d3b4611ac41f","term":"arrive at the airport","meaning":"到达机场","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"59511ef5-98c1-4016-b32b-fdf0a46892db","term":"stay at home","meaning":"待在家里","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"78215f3d-ce34-468b-941d-e553778cee3f","term":"for several hours","meaning":"持续几个小时","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d518773f-1665-45a9-8720-3bede7b75d97","term":"drive to work","meaning":"开车去上班","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"74dad52f-6eea-417f-aa6d-16309fff0bd3","term":"get a driver's license","meaning":"取得驾驶执照","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"2459fd54-ad3b-4695-9b9b-f93511e794c9","term":"write with a pen","meaning":"用钢笔写字","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"32a9effa-1055-4883-807a-704db3d96cf2","term":"write with a pencil","meaning":"用铅笔写字","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"4c5e7235-afaf-4251-a382-4fcfa7571750","term":"write in ink","meaning":"用墨水写字","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"4a692e98-0069-4a38-95ce-89f0c1e2b443","term":"write in English","meaning":"用英语写作","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d21d8ba4-e37e-4999-b594-bcefb85c1729","term":"write in pencil","meaning":"用铅笔写字（强调书写材料）","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"ac1c9f9e-1513-4584-8e81-a2b213a31de0","term":"write by hand","meaning":"手写","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"fc197839-2d7d-4610-8779-96a6614b27c7","term":"write on paper","meaning":"在纸上写字","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"7859f23a-34cb-4b1e-8607-cab7d7c58da4","term":"transfer money","meaning":"转账；汇款","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"72e09ea4-8ea5-463a-b0f8-9d75333e8baf","term":"Valentine's Day","meaning":"情人节","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"90833873-52cc-46d6-a413-b10104bcc912","term":"carry out a plan","meaning":"执行计划","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d53de0cc-127e-45ae-bc77-764b8b4e9915","term":"carry out a task","meaning":"执行任务","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"b8f14a0f-0350-4e52-9bd9-8e6ef61f62bf","term":"carry out an experiment","meaning":"进行实验","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"db29a34f-f2a7-434e-a92e-ba1dbc02cdb3","term":"carry out research","meaning":"开展研究","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"333c681a-cc0e-4546-af2c-ee966cc5ad02","term":"carry out an investigation","meaning":"开展调查","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"3e8190e6-f4a6-47cb-a4de-b950b6106793","term":"carry out an order","meaning":"执行命令","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"dcedd419-226b-43d9-a98d-69445838605f","term":"know a lot about sth.","meaning":"对某事了解很多","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"8d29bf46-5df3-47a2-a227-2d6bdccef56b","term":"know little about sth.","meaning":"对某事了解很少","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"13eb6df2-551d-4818-8ed6-439fbba5ae92","term":"know nothing about sth.","meaning":"对某事一无所知","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"f76945ac-a9ad-4745-a7d1-00b9646aeb53","term":"a book on history","meaning":"一本关于历史的书","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"2a011456-3d01-487d-9a9b-03575f47d643","term":"a speech on education","meaning":"关于教育的演讲","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"498a54f8-b600-4804-96e3-4bdc1587b12d","term":"a report on the environment","meaning":"关于环境的报告","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"3d18a65e-9f17-4f5c-85ff-a3b3bdb2365e","term":"an article on science","meaning":"一篇关于科学的文章","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"ac7671f2-b98b-46c8-b617-fd24e03e95c1","term":"via satellite","meaning":"通过卫星","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"158eb3f5-4e2f-44e0-b250-cc19b14b23d7","term":"via email","meaning":"通过电子邮件","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"8c21a75a-6a4f-4fcc-a539-7d94945b6258","term":"via the Internet","meaning":"通过互联网","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"17664703-c711-4d19-9d1b-cf6da46560d4","term":"via WeChat","meaning":"通过微信","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"69272c6e-6073-426c-9c9e-ba1d5fd20284","term":"via Beijing","meaning":"经由北京","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"d3423960-bcc2-405c-aaaf-16e4ef916f49","term":"in a dress","meaning":"穿着连衣裙","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"0707bb51-1fc2-4b48-a733-f9d5e25f5a45","term":"in uniform","meaning":"穿着制服","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"c43d0645-2b6b-4b32-94b8-5cf82b2d50a4","term":"in black","meaning":"穿着黑色衣服","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"a504f6f5-f937-48e7-acf0-8742488c66ae","term":"in white","meaning":"穿着白色衣服","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"4da474bd-0dff-4dec-8921-0797c6352252","term":"beneath the trees","meaning":"在树下","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"4327c2f6-cbb5-4eda-921f-da2eced5ba7f","term":"above zero","meaning":"零度以上","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"ac23a628-b83e-4e50-a627-4e106d5a9ab4","term":"below zero","meaning":"零度以下","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"b339a2a5-6f60-4bde-ad55-a109bfb67285","term":"be absent from school","meaning":"缺课；没去上学","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"40f5d3d8-c197-4af1-89e3-259badbb9254","term":"books for children","meaning":"表示适用对象；儿童读物","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"17b7b688-7da2-4e5e-a5bc-d5d5512d909c","term":"thank you for your help","meaning":"表示原因；感谢你的帮助","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"76f82a8b-221d-4b39-aa95-a5f12815799c","term":"for three years","meaning":"表示时间段；持续三年","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"a9c8ec78-165b-4307-ac9d-342d94e61f46","term":"leave for Beijing","meaning":"表示目的地；动身前往北京","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"8855b2f9-88ad-4123-b4a9-f309417e00e9","term":"buy it for $10","meaning":"表示价格；花10美元购买它","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"023a9fbc-b76a-440f-971c-e0e3adb053aa","term":"over 100 people","meaning":"超过；超过100人","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"ba9caeda-c8fd-4db6-a080-6df316041580","term":"over a cup of tea","meaning":"一边……一边……；一边喝茶，一边做某事","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"20cbf2ba-656a-48c0-a0e0-5a5ff9816eae","term":"talk over dinner","meaning":"边吃晚饭边交谈","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"081b4336-daf7-485d-b6ef-cfc801b39f13","term":"pass the exam","meaning":"通过考试","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"9ae6d253-1f1d-4722-bf72-ae107e25075c","term":"the right option","meaning":"合适的选择","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"f56fad98-7d5f-4b6c-815b-22f37beb461c","term":"straight line","meaning":"直线","action":"exclude_required","reason":"普通语境组合或语法示例，非独立必背；保留原记录"},{"id":"linked-word-1r7k705","term":"signs","meaning":"标志；指示牌","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"bd24af56-ed12-4ee6-8295-1cb3874137fb","target_term":"sign"},{"id":"linked-word-p0h2fl","term":"holds","meaning":"v. 保存；把握（hold的第三人称单数）","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"linked-word-1t26vv6","term":"pulling","meaning":"v. 拉；拖；拔；牵引；吸引","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"fb9786b1-0151-4caf-bae0-6099bd2f2390","target_term":"pull"},{"id":"linked-word-krzdqk","term":"destroyed","meaning":"a. 被毁, 毁坏；遭破坏的","action":"merge_card","reason":"规则词形归入原形，保留原释义","target_id":"a11204d6-9bd5-49ec-a156-3c70ebe85758","target_term":"destroy"},{"id":"linked-word-1kbqy4b","term":"reflected","meaning":"a. 反射的；得自他人的","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"1c02d732-0bd9-49ac-b680-7e338fcee777","target_term":"reflect"},{"id":"5d915b17-f33a-478a-97ff-79f8c7a163b1","term":"deliberately","meaning":"adv. 故意地；蓄意地；有意地","action":"merge_card","reason":"透明词形或规则派生，原义保留在核心词卡","target_id":"59391e95-1057-45d3-8c91-cad4eae4e76f","target_term":"deliberate"},{"id":"fb45663e-dfb2-4aec-888a-b0c1d399ca81","term":"be strict with sb.","meaning":"对某人要求严格；对某人严格；对某人严格要求；对....严格（短语）","action":"merge_card","target_id":"linked-word-a7elx0","target_term":"strict","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"fe727bc6-4042-473d-9cc1-bacf809fc672","term":"be strict about sth.","meaning":"对某事要求严格","action":"merge_card","target_id":"linked-word-a7elx0","target_term":"strict","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"bf-docx-phrase-20261025-077","term":"prefer (sb.) to do sth.","meaning":"宁愿（某人）做某事","action":"merge_card","target_id":"04a00811-3e4b-4828-bb59-ecc7b2459b88","target_term":"prefer","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"bf-docx-phrase-20261025-078","term":"prefer to do A rather than do B","meaning":"宁愿做A也不愿做B","action":"merge_card","target_id":"04a00811-3e4b-4828-bb59-ecc7b2459b88","target_term":"prefer","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"6399a1c5-0dc5-4917-8476-78724b65eefc","term":"prefer to do sth.","meaning":"更喜欢做某事","action":"merge_card","target_id":"04a00811-3e4b-4828-bb59-ecc7b2459b88","target_term":"prefer","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"c315b0c6-f3ed-43ef-a52f-21a49a492cdc","term":"prefer doing sth.","meaning":"更喜欢做某事","action":"merge_card","target_id":"04a00811-3e4b-4828-bb59-ecc7b2459b88","target_term":"prefer","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"85b676ff-84a3-4329-a41d-bcf9496b32cf","term":"promise to do sth.","meaning":"承诺做某事","action":"merge_card","target_id":"f3188e57-ffa2-4cb4-b953-63a04d016b90","target_term":"promise","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"6889b937-838b-4327-8b82-0b45467430ba","term":"make a promise","meaning":"作出承诺","action":"merge_card","target_id":"f3188e57-ffa2-4cb4-b953-63a04d016b90","target_term":"promise","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"2256a1de-c0f3-495d-b8d8-250e0f9fbb56","term":"keep one's promise","meaning":"遵守承诺","action":"merge_card","target_id":"f3188e57-ffa2-4cb4-b953-63a04d016b90","target_term":"promise","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"2919cef7-42bd-422c-9963-415cbcb2b147","term":"break one's promise","meaning":"违背承诺","action":"merge_card","target_id":"f3188e57-ffa2-4cb4-b953-63a04d016b90","target_term":"promise","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"2e952293-d4d3-4d26-a588-ae0564ea4c4d","term":"be in demand","meaning":"有需求；受欢迎","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"4fff7668-2134-4ce1-87d4-c41b34e1edee","term":"be in great demand","meaning":"需求量很大","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"91477504-0881-4c9c-9d43-95e7f0e75785","term":"meet the demand for","meaning":"满足对……的需求","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"f8047366-b168-4414-83a4-fb313ecb19d8","term":"on demand","meaning":"按需；一经要求","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"1f2bcf4a-e924-4fa3-b181-632942bca75d","term":"in demand","meaning":"需求量大；受欢迎","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"ef09977f-deee-4313-b71a-74efba673802","term":"meet the demand","meaning":"满足需求","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"fcefa900-452f-415c-a54d-cc4d5ae820f8","term":"demand to do sth.","meaning":"要求做某事","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"4c9d8de3-6ad6-4477-8ce4-8cc2b6f3692a","term":"demand that sb. (should) do sth.","meaning":"要求某人做某事","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"c06ed7f0-89e0-4827-bf58-84d3a85a6053","term":"remember to do sth.","meaning":"记得去做某事；记得要做某事（未做）","action":"merge_card","target_id":"linked-word-1jkozj6","target_term":"remember","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"e56d802e-edd4-4945-8502-a1c5bbe01678","term":"remember doing sth.","meaning":"记得做过某事；记得做过某事（已做）","action":"merge_card","target_id":"linked-word-1jkozj6","target_term":"remember","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"ebf7ddc9-0ec7-457e-b18d-b80a0330fc24","term":"The chair is made of wood.","meaning":"椅子由木头制成。","action":"merge_card","target_id":"bf-docx-phrase-20261025-006","target_term":"be made of","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"4bd0513f-8988-4701-9ba8-33264a657450","term":"Paper is made from wood.","meaning":"纸由木头制成。","action":"merge_card","target_id":"bf-docx-phrase-20261025-008","target_term":"be made from","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"0b03348f-7f8f-4728-b430-94ab8ebb780a","term":"The chair is made by workers.","meaning":"椅子由工人制造。","action":"merge_card","target_id":"fb675ef4-d2d0-4039-8ca9-f4e4bc74bbde","target_term":"be made by","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"5363dd67-7d2e-45c8-be62-3ae4e2491223","term":"as far as we are concerned","meaning":"就我们而言","action":"merge_card","target_id":"cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","target_term":"as far as sb. is concerned","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"c97a4241-4d70-4060-8bba-3bbc84243eea","term":"as far as he is concerned","meaning":"就他而言","action":"merge_card","target_id":"cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","target_term":"as far as sb. is concerned","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"75ec470f-3074-4031-ad54-2ad829b3dcf3","term":"as far as the problem is concerned","meaning":"就这个问题而言","action":"merge_card","target_id":"cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","target_term":"as far as sb. is concerned","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"9c8c9a5a-fbca-40b4-a75a-98590bf70758","term":"focus on doing sth.","meaning":"专注于做某事","action":"merge_card","target_id":"bf-docx-phrase-20261027-020","target_term":"focus on (doing) sth.","reason":"同核心词或语法结构，保留原搭配及释义"},{"id":"58b0866b-7741-41e4-ba94-1d07cb047b92","term":"seats for a film","meaning":"观看某部电影的座位","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"20498272-3258-4194-8408-58f890b5bbb9","term":"tickets for a concert","meaning":"音乐会的门票","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"e43000e7-e9ac-424b-951b-fd889fdad321","term":"a room for two people","meaning":"供两人入住的房间","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"831137f0-c983-48d1-b0a6-7f82dc9686e1","term":"a gift for sb.","meaning":"给某人的礼物","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"f9666e86-a27d-417b-a479-ace571637eb0","term":"the weather","meaning":"天气","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"2f6e3017-544c-41f8-bbc8-805f35837e3f","term":"got worse","meaning":"变得更糟","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"3b931cc1-004d-4b38-bcad-1dab3282df02","term":"work together","meaning":"共同工作；合作","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"7da37814-11f7-4ff5-9d1d-9d3200bcc29f","term":"work hard","meaning":"努力工作","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"07190379-9a38-4664-99b1-348fa39b397b","term":"take the train","meaning":"乘坐火车","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"357f9e97-9318-435d-96d3-edec90a7dd50","term":"follow the road","meaning":"沿着道路走","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"ef663be2-b4b2-4a7c-a5ce-bf748307252e","term":"reach a place","meaning":"到达某地","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"0d30857e-3239-4227-873e-3e735ab11056","term":"attend a meeting","meaning":"参加会议","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"9f884cc4-a4ba-47e2-85a6-4c60265bdf97","term":"attend an interview","meaning":"参加面试","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"a0137742-5155-46a1-8cd9-34df95676ffd","term":"attend a training class","meaning":"参加培训课程","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"3ad1cda3-14c8-4e21-8805-b9612537b909","term":"save money","meaning":"存钱；省钱","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"24c1b4e5-4988-49eb-b4a0-39ea0993f81c","term":"save time","meaning":"节省时间","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"049d02b3-85c2-4c2c-a656-2d3245d219dc","term":"The PLA man","meaning":"那名解放军战士","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"a1f1a4eb-f24b-4543-a82c-0dd2ad9b9092","term":"I like A and B.","meaning":"A 和 B 都喜欢。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"a4d2cea8-39e4-4066-b31d-467c90cb73f8","term":"I don't like A or B.","meaning":"A 和 B 都不喜欢。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"3ac3c326-3481-47c2-afb1-ab7130ef9bd5","term":"I like A or B.","meaning":"喜欢 A 或 B。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"7c88d8c3-54b4-4f0b-a624-1da21157f6c8","term":"I don't like A, but I like B.","meaning":"不喜欢 A，但喜欢 B。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"6ac46c27-e185-44a7-a8d6-fb15d44669fa","term":"They must be at home.","meaning":"他们一定在家。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"c0779c3f-b951-4ffa-802c-d7428c71b383","term":"They may be at home.","meaning":"他们可能在家。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"faa107d3-8c1c-4905-83b1-4fc24822ccab","term":"They can't be at home.","meaning":"他们不可能在家。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"5ff53703-288d-4bce-9eb7-11ca222b39e7","term":"They mustn't go home.","meaning":"他们不准回家。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"3dfdae3d-fa02-4a47-be54-3e286556ef00","term":"You can't study too hard.","meaning":"你再怎么努力学习也不为过。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"dd5e8b8d-555e-4c23-bb1f-2913e2d5458d","term":"We can't emphasize it too much.","meaning":"我们再怎么强调它也不为过。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"bb31f979-4d9f-44c4-9990-3dd514269596","term":"You can't be too careful.","meaning":"你再怎么小心也不为过。","action":"exclude_required","reason":"普通组合或完整语法例句，不独立背诵"},{"id":"bf-docx-20261013-phrase-001","term":"be concerned with","meaning":"与……有关","action":"merge_card","target_id":"23090523-d798-4dac-827f-2e9c183a595a","target_term":"concerned","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"bf-docx-20261013-phrase-003","term":"be concerned about","meaning":"担心；关心；担忧某事","action":"merge_card","target_id":"23090523-d798-4dac-827f-2e9c183a595a","target_term":"concerned","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"bf-docx-20261013-phrase-006","term":"be likely to do sth.","meaning":"可能做某事","action":"merge_card","target_id":"9ad3079b-91c4-4f5e-b4ac-a678d57d0f68","target_term":"likely","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"bf-study-20261129-75","term":"strike a balance between ... and ...","meaning":"在……之间取得平衡","action":"merge_card","target_id":"d8a568e7-3fde-462b-a782-b3f8b5db8c70","target_term":"strike","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"31886997-0e6c-41aa-8e95-282fa4300099","term":"be pleased with","meaning":"对……感到高兴、满意；对某事满意；对……感到满意","action":"merge_card","target_id":"4ea0a043-f7c4-4a57-92a0-9e33be1b5a07","target_term":"pleased","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"b756bac5-775b-4cec-bd7a-0dfd7044d66f","term":"blame sb. for sth.","meaning":"因某事责备某人；因……责备某人","action":"merge_card","target_id":"linked-word-ojlm90","target_term":"blame","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"4341fe38-8b94-4fd9-ae49-feed1ebf65d8","term":"criticize sb. for sth.","meaning":"因某事批评某人；因……批评某人","action":"merge_card","target_id":"4ce0327d-84fc-4d77-8023-d65ff307b093","target_term":"criticize","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"48375a6b-abec-413c-9906-edfe331fd1f2","term":"be occupied with sth.","meaning":"忙于某事","action":"merge_card","target_id":"linked-word-9slrk9","target_term":"occupied","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"863c8df7-7bb5-446f-9e51-1840abaa0eb4","term":"be occupied in doing sth.","meaning":"忙于做某事","action":"merge_card","target_id":"linked-word-9slrk9","target_term":"occupied","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"bab7fbd8-de02-41ab-8bce-f311c42ea6ae","term":"be rude to sb.","meaning":"对某人粗鲁；adj. 对……粗鲁的；对……无礼的；对……不客气的","action":"merge_card","target_id":"linked-word-3cwswb","target_term":"rude","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"3eb2834a-ed08-4def-814a-665091f335c2","term":"strike sb.","meaning":"使某人突然想到；打击某人","action":"merge_card","target_id":"d8a568e7-3fde-462b-a782-b3f8b5db8c70","target_term":"strike","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"8cb3b1e0-6700-4794-bcd4-046327a0f2b4","term":"strike a balance","meaning":"达到平衡","action":"merge_card","target_id":"d8a568e7-3fde-462b-a782-b3f8b5db8c70","target_term":"strike","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"9506a2ea-5e18-43b9-9a57-f1f001bc80b1","term":"save sb. from sth.","meaning":"使某人免于某种危险；拯救某人，使其免于……","action":"merge_card","target_id":"1f005762-96b7-427f-8257-b038740e2499","target_term":"save","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"72d8a592-63fe-4727-b8cc-8c1b6b92c0f4","term":"save one's life","meaning":"挽救某人的生命","action":"merge_card","target_id":"1f005762-96b7-427f-8257-b038740e2499","target_term":"save","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"4a21bc5d-5a20-4940-bb75-606906ad95c3","term":"save up","meaning":"储蓄；攒钱","action":"merge_card","target_id":"1f005762-96b7-427f-8257-b038740e2499","target_term":"save","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"b1a1fd8d-c8cd-4f4b-9aa0-5fbab494df8e","term":"save money for sth.","meaning":"为某事攒钱","action":"merge_card","target_id":"1f005762-96b7-427f-8257-b038740e2499","target_term":"save","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"01b23388-b54f-4092-9169-bf5fb15a72d7","term":"a ticket for a concert","meaning":"音乐会的门票","action":"merge_card","target_id":"linked-word-s1sa91","target_term":"ticket","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"d71fd069-01e6-4a8d-80f4-76b361ba3abf","term":"a ticket to a concert","meaning":"音乐会的门票","action":"merge_card","target_id":"linked-word-s1sa91","target_term":"ticket","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"c63ca549-7864-42a6-9011-61f0b9fd984b","term":"a ticket to Beijing","meaning":"去北京的车票或机票","action":"merge_card","target_id":"linked-word-s1sa91","target_term":"ticket","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"3520f51d-cbcc-4f11-a156-b70d991f33c5","term":"a seat on a train","meaning":"火车上的座位","action":"merge_card","target_id":"e51c1337-d7bd-476b-a9f8-17de59b35def","target_term":"seat","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"50ac6abc-7e92-40de-a475-4f44a2d12094","term":"a seat for","meaning":"为……预留的座位","action":"merge_card","target_id":"e51c1337-d7bd-476b-a9f8-17de59b35def","target_term":"seat","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"0952dc39-c82b-4a79-b21b-7ee789791323","term":"a request for","meaning":"对……的请求","action":"merge_card","target_id":"53125cd3-8654-47ca-ba82-9baed2ccc650","target_term":"request","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"795395cd-8255-4a4b-bf5b-b6faf075bd98","term":"a demand for","meaning":"对……的需求","action":"merge_card","target_id":"34e27ca5-2ce6-45e7-a29a-b2c984ab344d","target_term":"demand","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"affca555-9563-4e49-aea1-849d83dc5d6b","term":"a reason for","meaning":"……的原因","action":"merge_card","target_id":"1b0d52de-44c0-441e-9df8-f9ffe39adc8b","target_term":"reason","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"0603e86e-302d-4052-909d-707ec8103fd3","term":"an approach to","meaning":"……的方法","action":"merge_card","target_id":"linked-word-1jb5d4p","target_term":"approach","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"76feaacd-da82-421b-98dc-bf43ae80d5aa","term":"seat oneself","meaning":"坐下","action":"merge_card","target_id":"e51c1337-d7bd-476b-a9f8-17de59b35def","target_term":"seat","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"1c62318c-9586-4098-bd8f-a8e6e80d9d75","term":"request for sth.（名词搭配）","meaning":"对某物的请求","action":"merge_card","target_id":"53125cd3-8654-47ca-ba82-9baed2ccc650","target_term":"request","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"58addb89-496e-4edd-9b41-742dd999caad","term":"request sb. to do sth.","meaning":"请求某人做某事","action":"merge_card","target_id":"53125cd3-8654-47ca-ba82-9baed2ccc650","target_term":"request","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"linked-word-1to6kbo","term":"strike sb. as ...","meaning":"给某人以……的印象；使某人觉得……","action":"merge_card","target_id":"d8a568e7-3fde-462b-a782-b3f8b5db8c70","target_term":"strike","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"linked-word-1b9fxp2","term":"approach to","meaning":"处理……的方法","action":"merge_card","target_id":"linked-word-1jb5d4p","target_term":"approach","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"linked-word-snynoh","term":"an approach to doing sth.","meaning":"做某事的方法","action":"merge_card","target_id":"linked-word-1jb5d4p","target_term":"approach","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"linked-word-op8808","term":"strike against","meaning":"撞上","action":"merge_card","target_id":"d8a568e7-3fde-462b-a782-b3f8b5db8c70","target_term":"strike","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"linked-word-1nbxtwb","term":"be occupied in","meaning":"忙于做……","action":"merge_card","target_id":"linked-word-9slrk9","target_term":"occupied","reason":"核心词已有独立卡片，原搭配及释义归入同卡，不单独背诵"},{"id":"bf-docx-20261015-phrase-005","term":"at the same time","meaning":"同时；与此同时","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"bf-review-20261130-13","term":"more and more","meaning":"越来越多的","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"prov-gestures-20261130-23","term":"all over the world","meaning":"世界各地","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"prov-gestures-20261130-53","term":"body language","meaning":"肢体语言","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"7448d478-8d51-4a1d-b7be-113a7e6f0c45","term":"security check","meaning":"安全检查","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"37b221ba-9b04-4fe9-8f50-faf92eb276c8","term":"high-speed train","meaning":"高速列车；高铁","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"bfa373b8-b599-4039-8a9a-f0a163fba86d","term":"keep fit","meaning":"保持健康","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"24cf95c0-e031-4ab0-bcbb-fba616d15baa","term":"keep healthy","meaning":"保持健康","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"1afebb7f-a156-49f7-a554-77968f51475e","term":"with a pen","meaning":"用钢笔","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"34d1723e-dde1-4568-b6a9-766ee44bef58","term":"in English","meaning":"用英语","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"393ed9ae-99a1-46f2-bbf7-b4e6b582814d","term":"saved the boy","meaning":"救了那个男孩","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"fd70a76f-5fde-4777-a279-57cf71a1b514","term":"from death","meaning":"使其免于死亡","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"d362c04b-eeea-4aec-b78d-02ba358ad99c","term":"Arrive by five.","meaning":"最迟五点到达。","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"a31a86ee-69b7-4f9e-b7e8-d674c5d8fc94","term":"Arrive before five.","meaning":"五点之前到达。","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"8a008952-335d-49ce-859e-bf729c2fc1f6","term":"Stay until five.","meaning":"一直待到五点。","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"a2da5163-146e-453d-a17c-7efbfa5a408b","term":"Arrive at five.","meaning":"五点到达。","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"2cbece75-4c27-4f53-a4b1-e5d60e9891fe","term":"Arrive around five.","meaning":"五点左右到达。","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"965843bb-6f0c-4249-8835-674b7bda185c","term":"in public places","meaning":"在公共场所","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"6e2e7682-714c-4da9-8647-5ef794d95e2d","term":"in a few days","meaning":"几天后","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"eff4735d-b5dc-498b-8961-7a0df219c5e5","term":"at school","meaning":"在学校","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"65d44882-7746-4404-b13e-209054af74f3","term":"at the bus stop","meaning":"在公交车站","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"5ccd9e92-a7ab-4125-af4a-968975614036","term":"at the entrance","meaning":"在入口处","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"9d92c259-dd3c-46dc-86c5-5ef81c70a6e2","term":"at the crossroads","meaning":"在十字路口","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"ae1373ad-71d6-44c4-b3ad-b67f5dbd75e0","term":"on the floor","meaning":"在地板上","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"946dc753-8554-4680-801a-871d3c5c017a","term":"on the wall","meaning":"在墙上","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"954784fb-5423-46dc-8db6-b922b2577da4","term":"on the left","meaning":"在左边","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"a54ce977-ce45-4214-9d3e-d58beb538ad3","term":"on the right","meaning":"在右边","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"56424eb9-a0f2-4e4a-bb4b-94cd75af77c0","term":"in the wall","meaning":"在墙体内部","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"5df09523-c482-406d-bb3e-59187ced4601","term":"in the countryside","meaning":"在乡村","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"8d0cae5d-d826-4c06-8f57-d9039c460044","term":"miss by an inch","meaning":"以一英寸之差错过","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"ef336b6c-24a1-4ea0-a5f3-8f815fc04e59","term":"win by two points","meaning":"以两分的优势获胜","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"c22b8a03-c4f7-46e0-9b7d-dd1214d606ec","term":"be taller by 5 cm","meaning":"高出5厘米","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"db9f063d-dfcb-4c7d-829c-72b8962a37a1","term":"operate a machine","meaning":"操作机器","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"f6db1672-e1b2-41e6-95ba-f3854139e075","term":"operate a business","meaning":"经营企业","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"b7d5c2b5-a041-4b29-be74-66e2bb2c70ca","term":"have sth. to do","meaning":"有某事要做","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"3fcce196-c3e6-471c-af9c-226ce755564f","term":"get on a bus","meaning":"上公交车","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"5d573963-0e72-4552-977f-f7cfcd50366f","term":"get off a bus","meaning":"下公交车","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"2dccf7cc-1535-4033-8fd3-3a855853d936","term":"get on a train","meaning":"上火车","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"0cf67cdd-8988-45b9-90ac-28cd9039c6c2","term":"get off a train","meaning":"下火车","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"b09d40fe-65d6-44c4-b13f-063cb8907cde","term":"get into a car","meaning":"上小汽车","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"770ca0b7-9909-4399-a0a8-b295edc3c066","term":"get out of a car","meaning":"下小汽车","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"4b5ad5f3-abd2-4d00-a194-bc5a3d691228","term":"whenever you like","meaning":"随时","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"47a48a11-3956-45e6-a470-7978111e77a8","term":"whatever you like","meaning":"任何你喜欢的东西","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"0a8ce0ad-d1b4-4982-ae68-e4275cfbcec7","term":"wherever you go","meaning":"无论你去哪里","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"2402a8fd-ec79-491a-9bb6-bce69f60f2b5","term":"do whatever you can","meaning":"尽你所能","action":"exclude_required","reason":"普通语境组合或例句，保留查询及原记录"},{"id":"bf-docx-20261013-phrase-005","term":"be related to","meaning":"与……有关","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1u3obaw","target_term":"related"},{"id":"bf-docx-20261015b-phrase-002","term":"meet with","meaning":"遭遇；经受","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-11yptue","target_term":"meet"},{"id":"bf-docx-phrase-20261025-046","term":"reflect on/upon","meaning":"反省；回想；回顾","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1c02d732-0bd9-49ac-b680-7e338fcee777","target_term":"reflect"},{"id":"bf-docx-phrase-20261025-055","term":"look forward to doing sth.","meaning":"期待做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-056","term":"look out","meaning":"当心","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-057","term":"look down upon/on sth.","meaning":"看不起；蔑视","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-058","term":"look down","meaning":"俯视","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-059","term":"look through","meaning":"浏览；看穿","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-062","term":"look after","meaning":"照顾；照顾某人；照顾\n照顾；照料","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-063","term":"look up","meaning":"查阅","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-065","term":"look at","meaning":"看","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-067","term":"look into","meaning":"调查","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261025-070","term":"look for","meaning":"寻找","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-docx-phrase-20261027-006","term":"be necessary for","meaning":"对……必不可少","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"41101544-72d2-4ae5-8358-f304457c8b92","target_term":"necessary"},{"id":"study-phrases-20261123-278efac2484cfe","term":"look beyond","meaning":"把眼光放到……以外","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"bf-study-20261129-48","term":"lie around","meaning":"随处摆放","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c9f2a944-0f67-4782-8531-ea906635001d","target_term":"lie"},{"id":"bf-minimalism-e-1","term":"part with","meaning":"舍弃、割舍（物品）","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"97001d1a-ca8b-4f9b-86af-6a3bec7edec6","target_term":"part"},{"id":"bf-study-20261130-47","term":"see A as B","meaning":"把A视为B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c44795eb-559d-4330-8398-82453869a235","target_term":"see"},{"id":"bf-review-20261130-89","term":"be amazed that","meaning":"对……感到惊讶","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-2czyc5","target_term":"amazed"},{"id":"0363978a-ada8-48cd-a19a-6a86e950c3d6","term":"leave sb. alone","meaning":"不打扰某人；让某人独处；别打扰某人；不干涉","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"99ce7875-6abf-46cd-9205-e59ba0d40f9f","term":"might as well do sth.","meaning":"不妨做某事；倒不如做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0285fd30-c81b-4821-8f53-314128160f86","target_term":"might"},{"id":"1ae478fd-a4a0-47ac-8732-6fa5e7bbad46","term":"may as well do sth.","meaning":"不妨做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","target_term":"may"},{"id":"c57917c9-29f1-43e6-b383-c80288247939","term":"must do","meaning":"必须做；对现在情况的肯定推测","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"aa3b9993-5afc-4c59-804d-2743c1fcc36d","target_term":"must"},{"id":"95f961e3-7ba4-4bf4-833d-00e736921744","term":"can't do","meaning":"不能做","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1fab11c5-2324-4f9a-a51c-1f0034fe5920","target_term":"can't"},{"id":"8310a3ec-ed40-4baa-9b8a-0fd53695f2a6","term":"can't have done","meaning":"过去不可能做过","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1fab11c5-2324-4f9a-a51c-1f0034fe5920","target_term":"can't"},{"id":"43798420-7795-470c-86f3-d509a5031633","term":"may have done","meaning":"过去可能做过","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","target_term":"may"},{"id":"05b63e11-1916-4903-a231-69728a169906","term":"could have done","meaning":"本来能够做却没做；也可表示过去可能做过；过去可能做了；本可以做","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b253d737-c371-4838-b565-9c1988316cf0","target_term":"could"},{"id":"293bae2c-7f01-4373-9a54-3a023d3bd1a6","term":"must be done","meaning":"必须被做","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"aa3b9993-5afc-4c59-804d-2743c1fcc36d","target_term":"must"},{"id":"16469f4b-4ab3-4ead-bc5d-8e9a97c13a46","term":"may be done","meaning":"可能被做","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","target_term":"may"},{"id":"3810d218-01d3-4598-aabb-be6efdd51603","term":"may not","meaning":"可能不","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fcc2ae56-6f3a-4e28-8fb6-26b005a334cf","target_term":"may"},{"id":"4f53fc18-cd55-495c-9c03-92a8f1d933e2","term":"remind sb. that...","meaning":"提醒某人……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b15ddc73-9a93-49ed-b205-30e571b55633","target_term":"remind"},{"id":"909b3c33-b563-4c02-ad0f-75f664f13d4e","term":"look over","meaning":"检查；审阅","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"0fcc4969-3807-4291-826b-fb3b7588a660","term":"be amazed at/by","meaning":"对……感到惊奇","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-2czyc5","target_term":"amazed"},{"id":"466ea6c8-12d0-48ed-bf18-659d69640eb2","term":"leave sth. unfinished","meaning":"使某事处于未完成状态","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"76ab493a-6cc6-4d7d-892c-3e0ffa83b0ff","term":"leave sth. undone","meaning":"某事没有做完","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"636628c0-f606-4322-b7b2-92265ca843c0","term":"move to","meaning":"搬到；迁往","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"08674214-4786-4c1c-ac56-94aec8b8af01","target_term":"move"},{"id":"a2792fb1-a9b7-4471-ad74-a8b95780122c","term":"move into","meaning":"搬进","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"08674214-4786-4c1c-ac56-94aec8b8af01","target_term":"move"},{"id":"84c80867-b243-407b-b8a5-06a9eca8d68e","term":"move out of","meaning":"搬出","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"08674214-4786-4c1c-ac56-94aec8b8af01","target_term":"move"},{"id":"f45769d5-e6a5-4de1-a0e7-b2af64c6c203","term":"feel free to do sth.","meaning":"请随意做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d66ac3be-437b-4c8a-ab11-98522c0c4bd0","target_term":"feel"},{"id":"29976058-657d-4507-b980-675f2d2034ee","term":"protection from","meaning":"免受……的保护","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"742933e9-e21b-40fd-bbb4-d36bb5a3d359","target_term":"protection"},{"id":"acbf530d-fd87-4c47-8adf-d8acab935aed","term":"protection against","meaning":"对……的防护","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"742933e9-e21b-40fd-bbb4-d36bb5a3d359","target_term":"protection"},{"id":"c24d606d-bb06-43ca-9d85-148ffc0e787d","term":"change into","meaning":"换上；变成","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d0d2bed4-994e-4956-a512-b2b134dfd927","target_term":"change"},{"id":"08a5cdad-adee-4b9b-b112-f6f25e831a81","term":"change A into B","meaning":"把 A 变成 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d0d2bed4-994e-4956-a512-b2b134dfd927","target_term":"change"},{"id":"4f25b9bb-1e5e-4cb0-8b59-a6b88824e931","term":"change from A to B","meaning":"从 A 转变为 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d0d2bed4-994e-4956-a512-b2b134dfd927","target_term":"change"},{"id":"0ad09172-43ac-4ee2-b55c-49e6571a8b70","term":"be unfair to sb.","meaning":"对某人不公平","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"cd3f65a6-a062-4b22-ba22-0f9ca8d3715b","target_term":"unfair"},{"id":"95dcf44c-1727-4c88-9df3-36a0603b6b5e","term":"forgive sb. for","meaning":"因……原谅某人；因某事原谅某人","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-n5qg3d","target_term":"forgive"},{"id":"af566834-4a71-4ee5-810f-394ff5fb66e9","term":"seem like","meaning":"似乎像……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9d3fecd3-bf2f-433b-8baf-564ee5aec6c7","target_term":"seem"},{"id":"fbcc2378-068f-4f2a-a56b-d154be7bb704","term":"at the meeting","meaning":"在会议上","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"ed3f922e-6867-4c25-9dbf-0cca4128ac8f","term":"look upon A as B","meaning":"把 A 视为 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"d1f373c1-c759-49f1-9dd8-b90e15bfeddb","term":"refer to A as B","meaning":"把 A 称为 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b11d87f1-cce1-4523-96eb-bbc67e676725","target_term":"refer"},{"id":"01d56a9f-6919-46d3-b425-1aa950bd522c","term":"be scared of","meaning":"害怕……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-hj9qvx","target_term":"scared"},{"id":"cc38d30a-cc21-49dd-ab0c-fe258ec2b6ff","term":"in one's car","meaning":"乘坐某人的汽车","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"0d64d840-a625-4f9f-8084-53e621d74517","term":"on the bus","meaning":"在公交车上","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9ca0ff17-7b9f-4f68-8fec-e89ed4720906","term":"on the train","meaning":"在火车上","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"d74d97ce-1623-43a2-802a-16e6d4ed6220","term":"remain unchanged","meaning":"保持不变","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"2fb495cf-d130-41f5-82d8-bd0a23096b1a","term":"remain silent","meaning":"保持沉默","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"fa900b84-e381-40b0-ac90-ac8035e1a0e5","term":"do the housework","meaning":"做家务","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"a51c75ae-57cc-46f1-a50e-9e0e42ebc7f1","term":"do the dishes","meaning":"洗餐具","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"d9af5635-c3e2-4fd2-a968-0fa6cee48dbf","term":"once in a while","meaning":"偶尔；间或","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"eeac7c9c-fe83-4241-a1e9-da6756c08d3b","target_term":"once"},{"id":"2ad15759-e320-472d-99ce-a5cdcacd2cc2","term":"look sb. in the eye","meaning":"直视某人的眼睛","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"45266b99-9d2b-4655-a48b-0c942bcf4556","term":"have a dream","meaning":"有一个梦想","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"135aca54-1911-4202-9340-174c6f250006","term":"in the near future","meaning":"在不久的将来","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"8770606d-ecf2-4fe4-a7a5-912b515db20d","term":"if necessary","meaning":"如果有必要","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1a949d9e-3a5d-4937-8829-bdc04d94aa02","target_term":"if"},{"id":"1a1400b3-ed4e-4cbe-a48d-d1a1a56e74fd","term":"if possible","meaning":"如果可能","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1a949d9e-3a5d-4937-8829-bdc04d94aa02","target_term":"if"},{"id":"4b824a88-fb4f-4e8b-82b5-a03a09310910","term":"unless otherwise stated","meaning":"除非另有说明","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3006d4c5-04ee-4d9e-ad73-9133cdae7f7c","target_term":"unless"},{"id":"5064719c-f0c6-420d-bca4-077eae38c8c1","term":"job seeker","meaning":"求职者","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"d93a852a-ec79-475b-960a-4e68cfddda8c","term":"corporate culture","meaning":"企业文化","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"3535cab9-3659-4b1e-a9a6-6f265938403e","term":"on one's left/right","meaning":"在某人的左边／右边","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"0df1e731-621d-4214-9e2e-7e4689b7313e","term":"in one's own words","meaning":"用某人自己的话","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"2a7cab17-aa2e-4492-a3a5-a10c66078c2f","term":"job opportunity","meaning":"工作机会","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"a7fdf602-e21b-4e61-9e0b-34efdf1d84ff","term":"except that","meaning":"除了……这一点之外","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c0f74556-78f5-4683-9a4f-93295e28b46f","target_term":"except"},{"id":"966cd6d7-63d9-4fb1-a6f0-0e09cdc3e363","term":"in darkness","meaning":"在黑暗中","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"17915008-226c-4599-a455-05bb9718d207","term":"on both sides of","meaning":"在……的两侧","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"fc8493a3-661a-431c-8c80-df78f2bba13b","term":"be friendly with","meaning":"与……关系友好；与某人友好相处","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ecd19773-e340-409d-be58-801bd9b9f35e","target_term":"friendly"},{"id":"5666fbdc-51ee-4763-9ce0-0bb81264d1ba","term":"beyond one's ability","meaning":"超出某人的能力","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"8292e1e4-b30f-4920-a2a1-8a76a7ed74dc","term":"beyond one's control","meaning":"超出某人的控制范围","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"f6c161cc-c813-43b5-b4ba-9e048490b213","term":"beyond one's imagination","meaning":"超出某人的想象","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"afcee7da-235f-47e6-a62c-2f6eb5efeab0","term":"beyond one's expectations","meaning":"超出某人的预期","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"576492e3-1674-4d17-a302-71dcf0d600db","term":"beyond repair","meaning":"无法修复","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"902a9b7b-05f9-43f2-9ff5-610f1eff121b","term":"beyond recognition","meaning":"无法辨认","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"3deda7d4-7a49-4c05-8c84-31b1a4750b2e","term":"beyond doubt","meaning":"毫无疑问","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"41a59702-12e5-408a-a6a9-743ef5429a56","term":"beyond belief","meaning":"难以置信","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e680b9b2-f552-4115-a7e6-478d9f2758dc","target_term":"beyond"},{"id":"1d64e1cc-680c-4d6a-90a7-d4c84b316213","term":"after doing","meaning":"在做……之后；做完某事后","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f401644a-6044-4bbb-ae1a-563775b1a914","target_term":"after"},{"id":"4b2525c3-1bdd-4728-9050-467a98973b73","term":"without doing","meaning":"没有做……；没有做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2b94f94b-b403-4175-9c08-5010db7df80b","target_term":"without"},{"id":"507066da-2c76-4e49-80e2-69488b8229c1","term":"be pale with fear","meaning":"吓得脸色苍白","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"8205290c-6ee0-4b9b-bc63-b6e376f16256","term":"delay doing sth.","meaning":"推迟做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"091b0185-bd49-4653-841a-c8262084dcc0","target_term":"delay"},{"id":"14752f7f-f300-4934-aa58-7893c886d344","term":"see sb. do sth.","meaning":"看到某人做某事，强调完整过程","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c44795eb-559d-4330-8398-82453869a235","target_term":"see"},{"id":"7759d9d2-e7dc-4edf-aecb-c1a56e2a2fec","term":"see sb. doing sth.","meaning":"看到某人正在做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c44795eb-559d-4330-8398-82453869a235","target_term":"see"},{"id":"0673c10c-7b44-44a5-9ce2-488f93e9f0d0","term":"occur to sb.","meaning":"某人突然想到","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f7d3ce29-6341-4871-ae20-456afbc13800","target_term":"occur"},{"id":"c3486cc6-0687-4fc5-b488-b8afb9870cc9","term":"be friendly to sb.","meaning":"对某人友好；adj. 对……友好的；对……友善的；对……有益的；对……无害的","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ecd19773-e340-409d-be58-801bd9b9f35e","target_term":"friendly"},{"id":"06e5f1d0-6902-4299-9d59-16e8c2c54bb3","term":"know about sth.","meaning":"了解某事；知道有关……的情况","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"05c3de9e-4d45-4955-9d24-0c15fb07423f","target_term":"know"},{"id":"ab6942c1-8c43-4417-ae8a-38e7fb9c6c96","term":"know of","meaning":"听说过；知道……的存在","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"05c3de9e-4d45-4955-9d24-0c15fb07423f","target_term":"know"},{"id":"a731c641-7706-4a10-b15b-5ad7c61b7107","term":"contrast A with B","meaning":"将 A 与 B 进行对比","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","target_term":"contrast"},{"id":"9e2c28e2-cf5e-4e34-9d86-7cd27a5c0e64","term":"attribute A to B","meaning":"将 A 归因于 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d3fad280-48ad-408c-af4b-b6077008e9fc","target_term":"attribute"},{"id":"c2e7d3c7-8f67-4d4c-a311-f764dd04621e","term":"under one's leadership","meaning":"在某人的领导下","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"8d6ee0d1-44c5-48e6-848e-25b43eb0e17a","term":"impress sb. with sth.","meaning":"以某事给某人留下深刻印象","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"92e9a478-d5d9-4f14-ae2e-239392254107","target_term":"impress"},{"id":"561a49dc-e2d6-4a23-9e7b-4faba9eb244c","term":"lie to sb.","meaning":"对某人撒谎","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c9f2a944-0f67-4782-8531-ea906635001d","target_term":"lie"},{"id":"9f1cf9f1-11df-4a05-a1f3-820598b9019e","term":"disagree with sb.","meaning":"不同意某人的意见","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1sq449l","target_term":"disagree"},{"id":"3c651bc4-d023-4e9d-91a9-4db44874f0c1","term":"suspect sb. of doing sth.","meaning":"怀疑某人做了某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8c308041-9863-40b6-a4e6-c2f8b0a1ef43","target_term":"suspect"},{"id":"cc4d2368-3aa2-4465-bfec-c17830b064b4","term":"reward sb. for sth.","meaning":"因某事奖励某人","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"31bb2026-1ed7-494d-b05a-8257d10d4a75","target_term":"reward"},{"id":"1e24a73e-2cd9-4060-8065-00e9b19bfe62","term":"without one's help","meaning":"没有某人的帮助","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"1de4f6c9-3c14-4416-b1a2-3835f3e46f46","term":"without doubt","meaning":"毫无疑问","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2b94f94b-b403-4175-9c08-5010db7df80b","target_term":"without"},{"id":"e11f41af-9590-46fb-b1a9-7fbd86db1aa3","term":"without hesitation","meaning":"毫不犹豫","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2b94f94b-b403-4175-9c08-5010db7df80b","target_term":"without"},{"id":"beb9e35f-9429-4bef-b79f-4636f614e483","term":"without permission","meaning":"未经允许","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2b94f94b-b403-4175-9c08-5010db7df80b","target_term":"without"},{"id":"e2dd7901-b759-403a-8156-0afebc6d8539","term":"search A for B","meaning":"搜查A以寻找B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-zkjvzd","target_term":"search"},{"id":"dc8e20b5-0c9f-4497-ac41-ef66e5ca800c","term":"be allergic to","meaning":"对……过敏","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"5fe36a46-b547-45ef-ac06-7722dd070de5","target_term":"allergic"},{"id":"1d3b6198-9fab-4154-9c93-185dabc329dc","term":"qualify for","meaning":"获得……的资格","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ad12b0d-52b1-4632-93ec-49d7f0cce8e0","target_term":"qualify"},{"id":"d4cdf36a-c97e-4a4a-af01-28c53d6c2f92","term":"suspect sb. of sth.","meaning":"怀疑某人做了某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8c308041-9863-40b6-a4e6-c2f8b0a1ef43","target_term":"suspect"},{"id":"38898419-e5ab-49e1-9e37-afadf4bb58bf","term":"insure against","meaning":"投保以防范……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"adf0f1fd-9768-4362-a6e6-32ea4c1e122f","target_term":"insure"},{"id":"16079f6e-903e-46a8-8a18-72955e3f400c","term":"link between A and B","meaning":"A与B之间的联系","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"90066fbe-85c4-46c8-9445-9c19da3b3870","target_term":"link"},{"id":"fdf99f79-6919-4c8d-aec1-13a99054173a","term":"stick to doing","meaning":"坚持做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9e939dd9-26f2-4919-9cd9-b9c59d656f09","target_term":"stick"},{"id":"42c08b14-7ddd-411e-8b7d-9a990f6111f5","term":"seem to do sth.","meaning":"似乎做某事；v. 似乎做某事；好像做某事；看起来……；显得……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9d3fecd3-bf2f-433b-8baf-564ee5aec6c7","target_term":"seem"},{"id":"ce031257-e822-40b8-bfbe-5b57320475f1","term":"except for","meaning":"除了……以外","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c0f74556-78f5-4683-9a4f-93295e28b46f","target_term":"except"},{"id":"97b55a0a-a900-4b04-a44a-395de42f2705","term":"lie down","meaning":"躺下","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c9f2a944-0f67-4782-8531-ea906635001d","target_term":"lie"},{"id":"2363f896-31f1-490b-9821-e59dd1213f62","term":"be curious about","meaning":"对……感到好奇；对某事感到好奇","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"cdab6661-0de2-475b-87eb-d9a7e430108e","target_term":"curious"},{"id":"c055c875-2754-418a-a74b-c4aaefa10b3e","term":"be curious to do sth.","meaning":"很想做某事；好奇地想做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"cdab6661-0de2-475b-87eb-d9a7e430108e","target_term":"curious"},{"id":"9ca8d3d1-9fe9-4567-b5c7-6c465f50944c","term":"rush out of","meaning":"冲出……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-cgvyr","target_term":"rush"},{"id":"a065a6fa-35c2-48d4-af54-f23bd04b6742","term":"rush into","meaning":"冲进……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-cgvyr","target_term":"rush"},{"id":"e9955e43-7da5-483a-b00a-cce2f21f8a60","term":"rush to do sth.","meaning":"急忙做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-cgvyr","target_term":"rush"},{"id":"721ea16f-37c9-4fcf-a09f-a8cafff00932","term":"be serious about","meaning":"认真对待","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"efe7ab69-503a-48b9-bad0-c6ab28f24d51","target_term":"serious"},{"id":"f93df788-b823-42ef-b3c5-15128afac703","term":"be enthusiastic about","meaning":"热衷于……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3ce2590d-001a-4781-ace3-be2f0fd09a06","target_term":"enthusiastic"},{"id":"7e33f15b-742e-4d8c-b1ac-1668a67985de","term":"be passionate about","meaning":"对……充满热情","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-s4ojzu","target_term":"passionate"},{"id":"f098ee1b-156e-4116-94ca-b09f8b0ef08e","term":"be particular about","meaning":"对……挑剔；讲究；对某事挑剔","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-aojbai","target_term":"particular"},{"id":"577f2dc4-10c1-4442-99d4-df112e854f1a","term":"be critical of","meaning":"对……持批评态度","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d33f3fe7-da81-4583-bc3b-ed2099807f13","target_term":"critical"},{"id":"dee95a74-cf7a-4d95-a8ad-d5b65ac03e3d","term":"comment on","meaning":"对……发表评论","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-srcfha","target_term":"comment"},{"id":"e2951082-d83d-44be-b7d1-7399364606c7","term":"be junior to","meaning":"比……年轻；资历更低","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"50f08ddf-11e1-4ff6-8c87-d787ff821f61","target_term":"junior"},{"id":"866ba4c4-5aa5-450d-b4b3-f1a4a1e18ee1","term":"be senior to","meaning":"比……年长；资历更高","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8c0151bb-defa-49d7-af08-cd7c7491a6bf","target_term":"senior"},{"id":"4a2ab513-ef65-4f17-a4af-a75b72a88308","term":"be superior to","meaning":"优于……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-txjeym","target_term":"superior"},{"id":"e38e0753-5988-4fb5-9d1d-d785fa0d6967","term":"be picky about","meaning":"对……挑剔","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f83ab4c1-2fe2-4b84-98c5-f100b9d2dd29","target_term":"picky"},{"id":"4b6fb0ff-f34f-452b-8c5a-d2a387a66c50","term":"be relevant to","meaning":"与....相关","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a1f149f1-5e2d-492e-8919-dd44866c5e59","target_term":"relevant"},{"id":"4490b3da-ac0e-4a31-9760-0069238b3855","term":"be distinct from","meaning":"与....截然不同","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"342fcf0a-5140-4072-9ef6-7c869e809ad6","target_term":"distinct"},{"id":"a3bb365e-2823-49f2-82b0-7d26e3bc8204","term":"be vital to","meaning":"对....重大；对……至关重要","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"37ec4852-d8c0-4d07-9bc4-b761fd0d0c79","target_term":"vital"},{"id":"c45e5e4e-7943-4eb4-9f9a-8303599f3574","term":"be dedicated to","meaning":"v. 致力于；献身于；投身于；专注于；全身心投入（to 为介词，后接名词或动名词）","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1c1wlaa","target_term":"dedicated"},{"id":"5eaa6bf5-a30f-499a-8730-75ff3dbcf821","term":"be suitable for","meaning":"适合....；适合于","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9e5b2e2f-bc0a-478e-850f-014613f0e528","target_term":"suitable"},{"id":"8984e670-8562-4048-9866-d2cab9cf22c7","term":"be amazed at=be surprised at","meaning":"对…感到惊讶","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-2czyc5","target_term":"amazed"},{"id":"linked-word-14gk12k","term":"be delighted with","meaning":"对……感到高兴","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-xipplz","target_term":"delighted"},{"id":"linked-word-96ccf6","term":"be delighted to do","meaning":"很高兴做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-xipplz","target_term":"delighted"},{"id":"linked-word-42a5qm","term":"be required to do sth","meaning":"被要求做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-10rzsio","target_term":"required"},{"id":"linked-word-rf79jl","term":"be sensitive to","meaning":"对……敏感","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-195jyof","target_term":"sensitive"},{"id":"linked-word-16suaeq","term":"be motivated to do sth.","meaning":"被激励做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-cpxg9g","target_term":"motivated"},{"id":"linked-word-1fed4a2","term":"be associated with","meaning":"与……有关","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1j8bdir","target_term":"associated"},{"id":"linked-word-1l68vp","term":"be accused of","meaning":"被指责……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1ppjzob","target_term":"accused"},{"id":"r14-59f8aaee360cea0f","term":"be designed for","meaning":"专为……设计","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1qyvoge","target_term":"designed"},{"id":"r14-56172a5182f0272e","term":"be designed to","meaning":"旨在；被设计用来","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1qyvoge","target_term":"designed"},{"id":"r14-90e08ba3f3e92afd","term":"be intended to","meaning":"旨在","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1clx2ii","target_term":"intended"},{"id":"558bca6a-213d-4275-9c57-c9bfc5e1cc46","term":"develop a habit of doing","meaning":"养成做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"cf228a3e-ab05-43e9-890e-2764108fac81","target_term":"develop"},{"id":"0bb2bd50-2c4e-45f2-8545-b3cb832776df","term":"hold one's attention","meaning":"吸引并保持某人的注意力","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"3bf9bd8a-d4e6-44b9-91ac-8d8cd9b8623e","term":"correct a mistake","meaning":"纠正错误","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fd65a110-0388-48a7-88f5-0b8c58708637","target_term":"correct"},{"id":"a4fe359c-9c1d-4137-b7c8-5fb33445d642","term":"solve a problem","meaning":"解决问题","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"5de40012-372a-460c-adaa-dcece7fde931","target_term":"solve"},{"id":"5c6bcb50-b6fc-4ff3-b9ee-1518e6e67857","term":"relieve stress","meaning":"缓解压力","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2d1681b5-4f38-4a2a-ad54-f140c53c4132","target_term":"relieve"},{"id":"405c14e0-de1f-4fd8-a962-bde59763ee1d","term":"sign an agreement","meaning":"签署协议","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bd24af56-ed12-4ee6-8295-1cb3874137fb","target_term":"sign"},{"id":"1f3cca49-b7a4-4c07-b2dc-0c76c0f3ad9c","term":"reach a decision","meaning":"作出决定","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2bf56f2c-28a3-48ca-99d3-0214603d534f","target_term":"reach"},{"id":"b7b5cbe8-9b4d-48b1-aa1a-1026614d04cf","term":"achieve one's goal","meaning":"实现某人的目标","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f3069f05-afaf-49c2-9b08-eb8ccad1b7ec","target_term":"achieve"},{"id":"313551f8-948d-414f-a530-02a2599cff97","term":"leave an impression on","meaning":"给……留下印象；给某人留下印象","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"4fdc920e-2340-42b4-984a-55b9f4fc0197","term":"hold a position","meaning":"担任职务","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"bf48cf3f-a2e9-44ec-9c29-872ca67f42c5","term":"develop an interest in","meaning":"培养对……的兴趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"cf228a3e-ab05-43e9-890e-2764108fac81","target_term":"develop"},{"id":"e289749c-75b5-4dfd-9b5a-958f0ca4386f","term":"lay the foundation for","meaning":"为……奠定基础","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2480f915-c54b-462f-a863-e188d1b5c89d","target_term":"lay"},{"id":"0f55fd2c-f2c5-4714-bbaf-c7cf26843ea7","term":"watch over","meaning":"看护；守护","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1165e1f3-2234-4f1d-a2c7-f0cd32a14029","target_term":"watch"},{"id":"ff895371-33f4-4b81-b503-e0dd57f684c3","term":"remind sb. of sth.","meaning":"使某人想起某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b15ddc73-9a93-49ed-b205-30e571b55633","target_term":"remind"},{"id":"b108b38b-fcdf-4b2f-8481-47b7351991d3","term":"rid sb. of sth.","meaning":"使某人摆脱某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"af845ade-7ef0-4f4e-b612-43a896559e53","target_term":"rid"},{"id":"a05cba0e-25ee-476c-af38-d3911ed7513a","term":"remind sb. to do sth.","meaning":"提醒某人做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b15ddc73-9a93-49ed-b205-30e571b55633","target_term":"remind"},{"id":"4f2295a4-b0cb-402a-a9f4-dc0e5719a6cd","term":"congratulate sb. on sth.","meaning":"因某事祝贺某人","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e6bbcf81-5056-4e80-94d1-ce14e3a46ca9","target_term":"congratulate"},{"id":"7d6994dc-011a-486f-b23d-6fe32297fe46","term":"congratulate sb. on doing sth.","meaning":"祝贺某人做成某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e6bbcf81-5056-4e80-94d1-ce14e3a46ca9","target_term":"congratulate"},{"id":"89f88042-3533-4139-bfe1-09f440b2110f","term":"lay emphasis on","meaning":"强调；重视……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2480f915-c54b-462f-a863-e188d1b5c89d","target_term":"lay"},{"id":"3ed1bb27-3101-4aec-854d-d98d674d2a23","term":"attempt to do sth.","meaning":"试图做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-15ips8e","target_term":"attempt"},{"id":"d6a89bb8-7265-4b67-8c6f-0c5f31bb4706","term":"bridge the gap","meaning":"消除隔阂，缩小差距","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ec2baf1d-7b67-4f95-af44-df0b3f04dc9d","target_term":"bridge"},{"id":"768c6caf-47d2-4552-a953-bb2d58d8a8ea","term":"modern society","meaning":"现代社会","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"03784053-c25c-43e1-8e83-6a43dd4d99a4","term":"fatal disease","meaning":"绝症","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f8e3996e-7011-4b3f-87bd-79ded7fc5625","term":"medical reform","meaning":"医疗改革","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9e0d563e-6e8d-4535-becf-90cc4d258fcd","term":"education reform","meaning":"教育改革","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"361a9571-abe6-4f66-be58-9664715207c9","term":"invade one’s privacy","meaning":"侵犯某人的隐私","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"225416c7-1885-42a3-8471-1148468bba79","target_term":"invade"},{"id":"675d0713-403c-4e1a-95ac-d0b7048a66d9","term":"TV program","meaning":"电视节目","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"78069277-0939-4b2d-86a5-bb16f669b6f4","term":"computer program","meaning":"电脑程序","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"cdd23537-fa2e-4f1f-a223-91a39fc5ec63","term":"fund a project","meaning":"为一个项目提供资金","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c6bf194e-81fe-4fef-9d9a-365e3396f1e9","target_term":"fund"},{"id":"6066d77b-0a29-4404-8ede-362e9bdb9ce8","term":"relevant work experience","meaning":"相关的工作经验；相关工作经验（写作）","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"926aed94-1641-4d5a-b1dc-129239ab2b84","term":"confess to doing sth.","meaning":"v. 承认做过某事；坦白做过某事；供认做过某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ef4b6086-bf08-4e3d-a466-5ca449e5a05c","target_term":"confess"},{"id":"db24bec5-656c-4399-97a9-7a913b21566e","term":"natural scenery","meaning":"自然风景","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5bdee602-79cc-4bca-a7ef-179a5bc75ffe","term":"criminal act","meaning":"犯罪行为.","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"81b820e8-887e-4d7c-a1de-984b384e6876","term":"extra money","meaning":"n. 额外的钱；多余的钱；额外收入","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"614a9e5d-18d0-475b-9487-2f5ae9f92a45","term":"extra time","meaning":"n. 额外的时间；富余时间；加时赛","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"1861af55-9d60-4d44-99cd-e85f00e33fbd","term":"feasible plan/solution","meaning":"n. 可行的计划／可行的解决方案","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"50b2324f-307e-4937-9c3c-4e64cad10cb9","term":"aspire to do sth.","meaning":"渴望做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a67da437-0aca-4302-bec1-0f568cd0a913","target_term":"aspire"},{"id":"e7512f0e-3065-4293-8857-5eed7e05eaef","term":"deliver babies","meaning":"接生","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"82b23d86-5cb4-4fb2-a6bb-805e910768c9","target_term":"deliver"},{"id":"ce775ec9-63fd-4512-b2f2-493af5810dd6","term":"deliver a speech","meaning":"发表演说","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"82b23d86-5cb4-4fb2-a6bb-805e910768c9","target_term":"deliver"},{"id":"08c07068-b60a-4399-842a-89e5becc4368","term":"deliver goods","meaning":"送货","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"82b23d86-5cb4-4fb2-a6bb-805e910768c9","target_term":"deliver"},{"id":"579f0e37-d565-4b21-b3e1-7f1b686c1960","term":"slight cold","meaning":"n. 轻微的感冒；轻度感冒","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"36d375fe-70fa-45fa-bd6f-5423a12293a1","term":"slight difference","meaning":"n. 细微的差异；微小的区别；些许不同","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"37c247a7-33af-4922-9149-2971beffa8c9","term":"international standard","meaning":"国际标准","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"68134886-11ed-414c-9246-153227436d04","term":"national standard","meaning":"国家标准","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"92a86c2c-c780-4c4a-931e-af5317594f49","term":"excessive drinking","meaning":"酗酒","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"8fcbce59-a6d2-440c-b88a-6e065cdfb721","term":"adequate preparation","meaning":"充分的准备","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"c2ad51fe-bf3b-4fce-831b-0f18a1553cf0","term":"grammar rules","meaning":"语法规则","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"06472714-1209-4fb3-ac95-b0b66d9c4be9","term":"major factor","meaning":"主要的因素","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f98794f2-1862-4521-b7d6-6b87043a149e","term":"bare hills","meaning":"n. 光秃秃的山丘；没有植被的山丘","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"84923e8f-e9fa-426e-a0b7-b784c58a9bf7","term":"hold one’s breath","meaning":"屏住呼吸","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"8136fb69-8dfb-4dba-82c3-a78d7c20ed47","term":"modern architecture","meaning":"现代建筑","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"b894392e-1092-42c4-ab7e-d380e394fd5c","term":"traditional architecture","meaning":"传统建筑","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"59692093-1138-480b-b6c2-231a624c21d7","term":"visual effect","meaning":"视觉效果","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9fcbd59e-5380-4871-adcc-0412fc6fc942","term":"virtual meeting","meaning":"虚拟会议","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"0cd38bfb-e190-4905-bf9d-870020796b01","term":"release pressure","meaning":"释放压力","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ffc8faaf-1286-46c9-936a-4117569d379a","target_term":"release"},{"id":"7501c82c-8bae-4d3a-897c-8e1eaa7ab54a","term":"severe pain","meaning":"剧痛","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"655f3eee-275c-4499-a9ad-a4ba1bfc128d","term":"severe weather","meaning":"恶劣的天气","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"6158837e-6b4e-40e5-b242-e1d6f3990cf3","term":"severe punishment","meaning":"严厉的惩罚","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"ad3aa3ac-e51b-4eb2-aeee-cfc3127d09e8","term":"online platform","meaning":"线上平台","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f7013964-a734-4258-914c-4d832583082d","term":"speech platform","meaning":"演讲台","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9659b060-e65e-471b-abe3-79c1cc41d4da","term":"separate A from B","meaning":"把A 和B 分开","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a4fccccd-7ae9-410b-b09f-142013655171","target_term":"separate"},{"id":"80595ce1-8739-4d28-a890-97104630e252","term":"rank among","meaning":"位列....当中","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"5bd08966-0e94-450e-a65d-d7f77666ef86","target_term":"rank"},{"id":"51f6c9cd-b227-4725-8ac0-b1a082ddbafd","term":"commercial value","meaning":"商业价值","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"7c61420b-b650-410f-9fe2-431e737c8e85","term":"range from...to...","meaning":"从....到....变化、（在……到……内）变动","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1xlrl5e","target_term":"range"},{"id":"30ef44a4-dcf6-42e2-a721-5acbe3eb0c0b","term":"current situation","meaning":"现状","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"2f1765ee-6d0b-4310-af00-9a46e2323c5b","term":"expose to","meaning":"接触....","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-120lcrm","target_term":"expose"},{"id":"0cc4ae6b-40a8-4031-9b86-e19e794a111c","term":"impose a tax","meaning":"征税","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-albp16","target_term":"impose"},{"id":"e09f75d6-1a78-4a71-9aa5-7a5bd350a45f","term":"impose a fine","meaning":"罚款","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-albp16","target_term":"impose"},{"id":"fb00cb32-1af4-4b9a-8436-bc7a95690991","term":"impose sth. on sb.","meaning":"把....强加于某人","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-albp16","target_term":"impose"},{"id":"283bf979-d3ad-4284-93d0-44cb095cfe1e","term":"professional certification","meaning":"职业认证","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"d0adb015-6b32-4df6-9498-e13b8ed1608c","term":"negative opinion","meaning":"消极观点","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"56ae85de-6360-4b5a-a933-a1d5c080bdf7","term":"positive attitude","meaning":"积极态度","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"2254bb7e-b392-480c-ad22-a7940d03400a","term":"replace A with B","meaning":"用B 代替A","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1b7ea7f4-adfc-4219-aa5f-d65577f2f2a4","target_term":"replace"},{"id":"91020d65-2c23-4421-a9ab-e1c28248cece","term":"medical expenses","meaning":"医疗费","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"dcecb784-6c02-401d-8308-7068b46cdf94","term":"urban development","meaning":"城市发展","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"6fd77e83-aa06-4a7b-9fc4-0e2e6e5a9245","term":"leave behind","meaning":"留下；留下，遗留，遗弃；忘带；把……抛在后面","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"c335f3d9-728d-4896-9d89-04c9090934ee","term":"light blue","meaning":"浅蓝色","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5ee1964e-4303-4694-b3d6-e8321763ccd7","term":"model plane","meaning":"模型飞机","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"d0f171da-323d-43a8-8263-b11ddcc2bff1","term":"overall cost","meaning":"总成本","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"8aeb1ce9-fbfa-4b45-950e-be7de1939cb6","term":"drop out","meaning":"退出，辍学","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1b2jxcc","target_term":"drop"},{"id":"a6369281-1871-41d4-9de1-45398ffaa0cc","term":"drop in","meaning":"顺便拜访","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1b2jxcc","target_term":"drop"},{"id":"dda33001-ebbb-4e1e-bf5c-531a95c97a8c","term":"dim light","meaning":"n. 昏暗的光线；微弱的光线；暗淡的灯光","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"a4deb31c-b6f9-4371-be07-21d8502b17f5","term":"quite rich / quite big","meaning":"adj. 相当富有的／相当大的；十分富裕的／非常大的","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"c9f23934-b327-49ec-8e70-7a45abc4e6c0","term":"quit smoking","meaning":"戒烟","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"06084c44-60e5-45fc-a4c8-277ce245313f","target_term":"quit"},{"id":"4c8ad965-b66d-4ee5-8603-bbc7f0a34439","term":"search the room","meaning":"搜查某地","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"51318c73-8d25-40c2-a9bc-9d47c3fadc2f","term":"research papers","meaning":"研究论文","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"017e33a6-5488-43d0-b6b8-6898a6e4ad98","term":"sign a contract","meaning":"签署一份合同；签订合同","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bd24af56-ed12-4ee6-8295-1cb3874137fb","target_term":"sign"},{"id":"7895484e-4974-4976-8eb3-067f52fbaeb6","term":"online course","meaning":"线上课程","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"ca67615c-dc73-41b6-9ec5-124d3ac35073","term":"burn out","meaning":"燃尽，精疲力尽","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3182ede7-7f2c-4979-aa13-7df55b754514","target_term":"burn"},{"id":"3800288d-69dc-416d-9fe4-cf9335c8cf1c","term":"lay off","meaning":"解雇","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2480f915-c54b-462f-a863-e188d1b5c89d","target_term":"lay"},{"id":"29c21fb7-ae7c-41df-81ae-77b2d86c4ed8","term":"lay aside","meaning":"把...放到一边","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2480f915-c54b-462f-a863-e188d1b5c89d","target_term":"lay"},{"id":"0dbb4414-f0c1-4402-ab47-3b6bf2cb02a4","term":"match up to","meaning":"与....相匹配","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"6ce72d29-89ef-433a-9572-5691faa9cb98","target_term":"match"},{"id":"e4ea234d-6f93-4409-8f8b-1455dd636119","term":"bank clerk","meaning":"银行职员","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"a6e9edf8-35a7-4f2c-9500-b82e9a61c08a","term":"hunt for","meaning":"寻找","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-rd4tr8","target_term":"hunt"},{"id":"5bae5952-1382-4263-bdec-89ef8c71b0ca","term":"severe drought","meaning":"严重的干旱","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"110734f2-070b-4266-bdb2-7e75a6c58164","term":"dry land","meaning":"旱地","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"832ae11b-765b-405e-a7fe-a46591ad2fea","term":"hold back","meaning":"抑制，妨碍","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"58214db7-b25b-4f8c-b393-6c69188bec69","term":"hold on","meaning":"坚持，别挂断","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"fd15bc90-162b-494e-bdf6-afc12954cb88","term":"reasoning ability","meaning":"推理能力","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9fa37520-3011-46ec-b300-1d99748fe266","term":"leave for","meaning":"动身去，前往；动身前往","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"60bc956e-893e-44be-835e-14249973cb25","term":"stay up","meaning":"熬夜","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"853f5f30-294d-41fd-86ad-5c2bf62bf588","target_term":"stay"},{"id":"8f691a60-aa86-46c6-8971-1c2117d0cd1f","term":"see sb. off","meaning":"为某人送别","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c44795eb-559d-4330-8398-82453869a235","target_term":"see"},{"id":"linked-word-zuktzp","term":"warm up","meaning":"暖和起来","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-102bcjc","target_term":"warm"},{"id":"linked-word-179i8a0","term":"lie in","meaning":"在于","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c9f2a944-0f67-4782-8531-ea906635001d","target_term":"lie"},{"id":"linked-word-px0bnb","term":"tie ... together","meaning":"把……绑在一起","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-lqaz9b","target_term":"tie"},{"id":"linked-word-1a18owv","term":"freedom from","meaning":"免于……；不受……影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-pnhjyp","target_term":"freedom"},{"id":"linked-word-6rm3pi","term":"after work","meaning":"下班后","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-13of4r9","term":"state of mind","meaning":"心境；精神状态","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f527bedd-948e-4207-a11d-db79243c6fc6","target_term":"state"},{"id":"linked-word-10uxtt0","term":"household waste","meaning":"生活垃圾","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1dfwity","term":"indulge in","meaning":"沉迷于","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-gcshan","target_term":"indulge"},{"id":"linked-word-8tzjjf","term":"overall human well-being","meaning":"人的整体身心健康与幸福状态","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-m0d284","term":"reliable source","meaning":"可靠的来源","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1hqz5bg","term":"favorite pastime","meaning":"最喜欢的消遣","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-qtqat0","term":"negative impact","meaning":"负面影响","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1k3xocf","term":"natural environment","meaning":"自然环境\n自然环境的常用搭配","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-13v6pgw","term":"interfere in","meaning":"干涉；介入","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b0c7b03a-2cf4-40fc-afdf-a2e85d90e8dd","target_term":"interfere"},{"id":"linked-word-14ev3la","term":"pay for","meaning":"为……付款；为……付出代价","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7669dfcd-683d-40b0-8031-6dddd3044eb3","target_term":"pay"},{"id":"linked-word-sgy8me","term":"share sth. with sb.","meaning":"与某人分享某物","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3b7d8de0-f310-4af4-a03f-cd6dd24f6b52","target_term":"share"},{"id":"linked-word-1bkndxf","term":"possession of a passport","meaning":"持有护照","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-x6f31m","term":"energy source","meaning":"能源来源","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"fb517276-61e1-41f9-a1cb-0984ae0ef2e8","term":"by contrast","meaning":"相比之下","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","target_term":"contrast"},{"id":"4f1aa9f2-0cb5-459a-8cbb-cc39c959d6be","term":"beyond suspicion","meaning":"无可怀疑","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-13x5ixg","target_term":"suspicion"},{"id":"d4abfc6d-69f7-419c-a25e-f9367f518846","term":"under suspicion","meaning":"受到怀疑","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-13x5ixg","target_term":"suspicion"},{"id":"1ead544f-320b-438a-86a8-a256576d5e2b","term":"with curiosity","meaning":"好奇地","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7c6b9da0-da3d-4d4c-a3af-c43ed50de44d","target_term":"curiosity"},{"id":"12da99a4-e275-4686-946c-5ce08697c389","term":"under repair","meaning":"正在维修中","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-bgqlkk","target_term":"repair"},{"id":"c227faed-d5ce-4626-aae1-acb9a349223b","term":"in particular","meaning":"尤其；特别","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-aojbai","target_term":"particular"},{"id":"b089a768-e1dd-46bd-bf7d-c81311665f84","term":"in essence","meaning":"本质上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a700a50e-1134-431d-abaf-6d60d4685b52","target_term":"essence"},{"id":"1f4202c2-9269-44d5-9c12-6be50ad15c56","term":"under arrest","meaning":"被逮捕","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fd29afef-f1bf-4e76-9585-9ccea7a9e93b","target_term":"arrest"},{"id":"5394bd32-f7a1-4c31-be2a-c3bc390f3e96","term":"under attack","meaning":"受到攻击","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"09feb2cc-9c80-4961-b146-f825e1a1d080","target_term":"attack"},{"id":"15b61129-0bbc-4520-8b27-82d246f68a7b","term":"state of emergency","meaning":"紧急状况","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f527bedd-948e-4207-a11d-db79243c6fc6","target_term":"state"},{"id":"62752c74-966e-4dc2-9a41-0db27ff2cded","term":"state of health","meaning":"健康状况","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f527bedd-948e-4207-a11d-db79243c6fc6","target_term":"state"},{"id":"c9d115f2-5b0e-4671-b825-f290daba6b58","term":"English major","meaning":"英语专业","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"3a07a681-cf4f-45a8-b79f-770559147544","term":"public property","meaning":"公共财产","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"4962020e-c260-4486-a0a5-2c7fd915d21f","term":"private property","meaning":"个人资产","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f2c1b28a-d6db-449e-826c-1edfe59f61bd","term":"sincere invitation","meaning":"诚挚的邀请","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9bedb918-9bb4-449f-a1e0-123dbbceb4b1","term":"instant noodles","meaning":"方便面","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"758a657c-a8bc-4e30-b9b5-7112cd8a5804","term":"instant coffee","meaning":"速溶咖啡","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f07ec234-56b6-404f-8741-21c2e532b554","term":"train platform","meaning":"火车站台","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"03a251f0-5316-4dd3-950a-2f2494d07934","term":"by accident","meaning":"偶然地","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"31d92d53-0128-4a5e-b1a8-67c7f7826cb1","target_term":"accident"},{"id":"158f989c-2a00-40fa-93ab-957bab296e20","term":"English department","meaning":"英语系","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"573a39e7-d4f8-4efa-81fd-6d3ac548e1f2","term":"product certification","meaning":"产品认证","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"99a67149-010e-406f-8491-4d75ea59d4e7","term":"text file","meaning":"文本文件","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"b277d10d-bc5e-4b0c-ba5f-1aaa127a77a6","term":"audio book","meaning":"有声书","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"b82c3299-1362-4d08-8e84-b4b6a324df16","term":"water source","meaning":"水源","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"b6223272-069d-46b4-bf0a-ad16f2697e02","term":"look forward to","meaning":"期待，盼望","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"8eaa4eb2-6d2c-499f-af65-c27ef795310a","term":"world war","meaning":"世界大战","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"301eafda-5054-45fe-832f-b94e2e659fab","term":"traffic safety","meaning":"交通安全","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"0b5a5029-0e8b-445f-be44-9954cf78886a","term":"business partner","meaning":"生意伙伴","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"3695832f-1276-446a-983d-91db3333b47a","term":"study partner","meaning":"学习搭档","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"3c8320a3-340f-41e1-9b75-60a499a01d8b","term":"fitness facility","meaning":"健身设备","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"85ffa69e-f974-4b15-a87f-c31ab405f995","term":"sudden death","meaning":"猝死","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"30e1e748-2390-4714-92e9-3e1b564fc5fd","term":"shopping list","meaning":"购物清单","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5fc59b3d-17cc-4716-80cb-c1482b1e1e0b","term":"pay the bill","meaning":"结账","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7669dfcd-683d-40b0-8031-6dddd3044eb3","target_term":"pay"},{"id":"linked-word-1uapq1k","term":"rush by","meaning":"飞快经过","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-cgvyr","target_term":"rush"},{"id":"linked-word-13y1rp5","term":"lift one's mood","meaning":"改善某人的心情","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1wh0518","target_term":"lift"},{"id":"linked-word-rlop1i","term":"change one's mood","meaning":"改变某人的心情","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-5wuilr","term":"reflect the spirit of","meaning":"体现……的精神","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1c02d732-0bd9-49ac-b680-7e338fcee777","target_term":"reflect"},{"id":"linked-word-ovknek","term":"regardless of","meaning":"不管；不论","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1fxua43","target_term":"regardless"},{"id":"linked-word-1ect92q","term":"behind schedule","meaning":"落后于计划\n晚于预定安排","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1pasc21","target_term":"behind"},{"id":"linked-word-1m6g926","term":"car accident","meaning":"车祸；交通事故","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1hftv15","term":"drop a case","meaning":"撤销案件；不再追究案件","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1b2jxcc","target_term":"drop"},{"id":"linked-word-1l6247u","term":"mental tension","meaning":"精神紧张","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-jmq5dy","term":"in disorder","meaning":"杂乱；无序","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-92wvcp","target_term":"disorder"},{"id":"linked-word-14vcmcp","term":"loss of confidence","meaning":"信心丧失","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"866303b7-2cce-453f-9d76-faf725d2aec4","target_term":"loss"},{"id":"linked-word-8fay9f","term":"pay particular attention to","meaning":"特别留意……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7669dfcd-683d-40b0-8031-6dddd3044eb3","target_term":"pay"},{"id":"linked-word-1c6oqs6","term":"achieve a goal","meaning":"实现目标","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f3069f05-afaf-49c2-9b08-eb8ccad1b7ec","target_term":"achieve"},{"id":"linked-word-zzwf8u","term":"of importance","meaning":"重要的","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"eb955837-0d7b-4236-b75e-511f4111f603","target_term":"importance"},{"id":"linked-word-4kmbka","term":"hold a reception","meaning":"举办招待会；举行接待活动","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"linked-word-79ojlu","term":"welcome reception","meaning":"欢迎招待会","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-13bt5hg","term":"industry benchmark","meaning":"行业标杆","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1naum7e","term":"leave a good impression on","meaning":"给……留下好印象","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"linked-word-p4pf3s","term":"watch one's diet","meaning":"留意饮食；控制饮食","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1165e1f3-2234-4f1d-a2c7-f0cd32a14029","target_term":"watch"},{"id":"linked-word-1gy9iio","term":"leave a message","meaning":"留言；留口信","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"linked-word-8s50ax","term":"stick with","meaning":"继续使用；坚持","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9e939dd9-26f2-4919-9cd9-b9c59d656f09","target_term":"stick"},{"id":"linked-word-1vilsbg","term":"resist the temptation of","meaning":"抵制……的诱惑","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1gu1lsn","target_term":"resist"},{"id":"linked-word-1kdifxf","term":"feel ashamed of","meaning":"因……感到羞愧","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d66ac3be-437b-4c8a-ab11-98522c0c4bd0","target_term":"feel"},{"id":"linked-word-v8h42t","term":"outlook on life","meaning":"人生观；对生活的看法","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d81fac73-c4c1-490b-bf8a-537895c0cbed","target_term":"outlook"},{"id":"linked-word-1op9ymi","term":"refer to","meaning":"指的是；提及；参考","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b11d87f1-cce1-4523-96eb-bbc67e676725","target_term":"refer"},{"id":"linked-word-if0une","term":"stay away","meaning":"避开；不靠近","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"853f5f30-294d-41fd-86ad-5c2bf62bf588","target_term":"stay"},{"id":"linked-word-1x7nqf3","term":"urban residential areas","meaning":"城市住宅区","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-j1xzci","term":"within a year","meaning":"在一年之内","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1a6mr2s","term":"bright artificial lights","meaning":"明亮的人造灯光","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-19sd9ge","term":"endless unimportant tasks","meaning":"没完没了的琐事","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1p0sev6","term":"urgent matters","meaning":"紧急事务","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1022w9m","term":"lasting tiredness","meaning":"持久的疲惫","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-18xx66u","term":"without applying for a visa","meaning":"无须申请签证","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1lm7gnc","term":"pay off","meaning":"取得回报；奏效；还清","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7669dfcd-683d-40b0-8031-6dddd3044eb3","target_term":"pay"},{"id":"linked-word-ma3zyq","term":"can't wait to do sth.","meaning":"迫不及待做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1fab11c5-2324-4f9a-a51c-1f0034fe5920","target_term":"can't"},{"id":"linked-word-1jr5s46","term":"improvement in","meaning":"在……方面的进步","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e8bc405a-9e4b-4aaf-9b67-4472b56c08a1","target_term":"improvement"},{"id":"linked-word-1i4k9np","term":"confess that","meaning":"坦白承认……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ef4b6086-bf08-4e3d-a466-5ca449e5a05c","target_term":"confess"},{"id":"linked-word-z9rtm3","term":"cheat sb. of sth.","meaning":"骗取某人的某物","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"36577e95-eae7-4b15-9093-5094c95e092f","target_term":"cheat"},{"id":"linked-word-xd6219","term":"departure from","meaning":"偏离","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-194lx0v","target_term":"departure"},{"id":"linked-word-c5q191","term":"long-term investment","meaning":"长期投资","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-89tvdk","term":"move someone to tears","meaning":"把某人感动得落泪","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"08674214-4786-4c1c-ac56-94aec8b8af01","target_term":"move"},{"id":"linked-word-y7vem0","term":"literary style","meaning":"文学风格","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-11uubif","term":"feel detached from","meaning":"感觉与……疏离","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d66ac3be-437b-4c8a-ab11-98522c0c4bd0","target_term":"feel"},{"id":"linked-word-wc5g78","term":"cheap disposable goods","meaning":"廉价的一次性商品","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-18yquc9","term":"play a key role","meaning":"发挥关键作用","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"4ecba8f3-23f0-4861-80c1-7f1bcd34a905","target_term":"play"},{"id":"r14-80176958c0a10193","term":"feel it one's duty to do sth","meaning":"认为做某事是自己的责任","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d66ac3be-437b-4c8a-ab11-98522c0c4bd0","target_term":"feel"},{"id":"r14-cf5d5991a7234372","term":"feel like doing sth","meaning":"想要做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d66ac3be-437b-4c8a-ab11-98522c0c4bd0","target_term":"feel"},{"id":"r14-2b30614115847ba7","term":"look like","meaning":"看起来像……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3081cc2f-ec24-4a0e-a455-5da15323766f","target_term":"look"},{"id":"r14-5ab7dcbeb751e47b","term":"might as well","meaning":"不妨","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0285fd30-c81b-4821-8f53-314128160f86","target_term":"might"},{"id":"r14-63e5c913c7d38f2a","term":"must have done","meaning":"想必已经……（对过去的肯定推测）；过去一定做了","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"aa3b9993-5afc-4c59-804d-2743c1fcc36d","target_term":"must"},{"id":"r14-c7b44ccb41ffafea","term":"play tricks on","meaning":"捉弄……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"4ecba8f3-23f0-4861-80c1-7f1bcd34a905","target_term":"play"},{"id":"r14-2463589f8ff55c44","term":"can't agree more","meaning":"完全赞同","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1fab11c5-2324-4f9a-a51c-1f0034fe5920","target_term":"can't"},{"id":"r14-8502c95214848710","term":"hurt one's feelings","meaning":"伤害某人的感情","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"07eb5778-c782-492a-99f9-a43fcb8f2a54","target_term":"hurt"},{"id":"r14-4b04c26ab7e69714","term":"leave sb with sth","meaning":"使某人剩下……；给某人留下……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"r14-57283b3324936aa9","term":"light up","meaning":"照亮；点亮","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"170defa7-1153-4e28-81e6-33dda636616e","target_term":"light"},{"id":"r14-99511c9e1e80ce16","term":"meet the challenge","meaning":"迎接挑战","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-11yptue","target_term":"meet"},{"id":"r14-21701cf02ddb1eec","term":"reach a consensus on","meaning":"就……达成共识","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2bf56f2c-28a3-48ca-99d3-0214603d534f","target_term":"reach"},{"id":"r14-a0359ce6c8dd50e3","term":"reach an agreement","meaning":"达成协议","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2bf56f2c-28a3-48ca-99d3-0214603d534f","target_term":"reach"},{"id":"r14-6b71d1946d029480","term":"research on","meaning":"关于……的研究","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-rfgyq4","target_term":"research"},{"id":"r14-0d51fddf3da4be67","term":"similarity between","meaning":"……之间的相似之处","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-v49h4m","target_term":"similarity"},{"id":"r14-02d0bc6de8cd7840","term":"stick sth on sth","meaning":"把某物贴在某物上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9e939dd9-26f2-4919-9cd9-b9c59d656f09","target_term":"stick"},{"id":"linked-word-2ou6yl","term":"on schedule","meaning":"按计划；如期","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"095bb832-e559-4c19-b0f4-b3b67e821220","target_term":"schedule"},{"id":"7bc90c3c-e1de-4b71-b2c7-aec0ed969f3a","term":"must be doing","meaning":"现在一定正在做","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"aa3b9993-5afc-4c59-804d-2743c1fcc36d","target_term":"must"},{"id":"6127595e-f118-4ccb-9e38-aedd83cad195","term":"must have been done","meaning":"过去一定被做了","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"aa3b9993-5afc-4c59-804d-2743c1fcc36d","target_term":"must"},{"id":"1c40fb43-c561-40c6-83f0-8fded85cd668","term":"disturb one's sleep","meaning":"打扰某人睡眠","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"9afb8fa4-8d3a-4514-a7d5-826e20c621f6","term":"disturb one's rest","meaning":"打扰某人休息","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"799f60a8-edc0-4e15-aef0-6c1fa707419d","term":"interrupt a conversation","meaning":"打断谈话","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"13555088-5769-4f0d-b9d8-18abe18f18b9","term":"interrupt a meeting","meaning":"打断会议","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"93640949-9d33-46f2-8e40-a58894837822","term":"interrupt a speech","meaning":"打断演讲","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f962f7ff-6e13-4de4-b9e7-1851aa28b973","term":"interfere with","meaning":"干扰；妨碍","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b0c7b03a-2cf4-40fc-afdf-a2e85d90e8dd","target_term":"interfere"},{"id":"a9ace5f3-03da-4319-92a1-6e6c1cc49cab","term":"release sth. into...","meaning":"将某物释放、排放到……中","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ffc8faaf-1286-46c9-936a-4117569d379a","target_term":"release"},{"id":"d56b0b37-db59-44cd-a344-28053757711d","term":"relieve sb. of sth.","meaning":"解除某人的负担、责任等","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2d1681b5-4f38-4a2a-ad54-f140c53c4132","target_term":"relieve"},{"id":"b0052a16-30fd-4f5e-9742-035af852ff42","term":"confirm that...","meaning":"确认；证实……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d56dc2e0-b3f8-40b5-9ac5-d2a314af0567","target_term":"confirm"},{"id":"9e34c252-0f50-43d4-9a12-0843d4194e1c","term":"inquire about","meaning":"询问；打听","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ffcb414-c0f7-4ce6-a064-82c4df578148","target_term":"inquire"},{"id":"2ce013ca-31cb-4210-93d5-ea72830f00c6","term":"inquire into","meaning":"调查；查究","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ffcb414-c0f7-4ce6-a064-82c4df578148","target_term":"inquire"},{"id":"7bd2d07a-deae-4290-ba62-a2e8552c5ba8","term":"remove A from B","meaning":"将 A 从 B 中移除","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"82b2e1a8-efd1-44b6-b51d-0d4f19155ec7","target_term":"remove"},{"id":"462d03a2-ba86-41d5-8b23-ad831e626781","term":"hold one's position","meaning":"坚持自己的立场","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"557fa23a-897c-44fb-aad5-763db0d4ed98","target_term":"hold"},{"id":"6aa6876b-1e7c-4380-bbed-ce80aa751ec0","term":"identify A as B","meaning":"确认 A 为 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7f8b9933-0170-402d-8a57-0e8d6fde2fa2","target_term":"identify"},{"id":"7e459f2b-166c-4fa0-b5ee-8843127497b5","term":"identify with","meaning":"认同；产生共鸣；与……产生共鸣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7f8b9933-0170-402d-8a57-0e8d6fde2fa2","target_term":"identify"},{"id":"738f7756-2511-4ab4-9862-68b73ce1503f","term":"grab sb. by the arm","meaning":"抓住某人的胳膊","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7320d7be-9952-48cd-a353-62d98b7b97ed","target_term":"grab"},{"id":"e8cba629-5ec5-44ea-9083-5b795cf1c00b","term":"pull sb. out of","meaning":"把某人从……拉出来","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fb9786b1-0151-4caf-bae0-6099bd2f2390","target_term":"pull"},{"id":"263f3e02-e8a8-4df8-81df-01e57ad23755","term":"leave out","meaning":"遗漏；省略","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"7f805794-3104-448c-9054-824e0d1f4694","term":"leave off","meaning":"停止；中断","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"b18fed55-44f3-4d05-aa35-047efb8efdc4","term":"leave sth. to sb.","meaning":"把某事交给某人处理","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ffc6493-047a-470a-bd0f-874d2cd0d1e4","target_term":"leave"},{"id":"e19d0d97-2b56-4804-b874-859eadcf9d2b","term":"compel sb. to do sth.","meaning":"强迫某人做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-calnfn","target_term":"compel"},{"id":"cb96e5cc-25b9-42d3-b593-48c1959787d5","term":"realize that...","meaning":"意识到……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"ce739545-ee2f-4de8-bba8-ab7f336fddf2","target_term":"realize"},{"id":"f6f55861-ac92-4d18-9e09-f2d888c02986","term":"justify doing sth.","meaning":"证明做某事是合理的","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1br4p3j","target_term":"justify"},{"id":"ab8ff142-f98f-4194-8cf6-39129fe51051","term":"struggle against","meaning":"与……作斗争","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b1f5f22b-49cc-4e18-96e4-479e184b41ba","target_term":"struggle"},{"id":"ae5db5ba-ce3f-485f-9878-81ec1233f74f","term":"resolve to do sth.","meaning":"下定决心做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1cjiu77","target_term":"resolve"},{"id":"4058542e-7f53-4b74-9791-59d3cca66e34","term":"recall doing sth.","meaning":"回忆起做过某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-p41p68","target_term":"recall"},{"id":"650264ec-567c-4a92-be25-1b7bda0e1fe5","term":"contract a disease","meaning":"患病；染上疾病","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"5d8bb174-893b-44f4-8248-4e083cffe65c","target_term":"contract"},{"id":"bf-docx-phrase-018","term":"adjust to (doing) sth.","meaning":"调整以适应","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-nq9ym7","target_term":"adjust to"},{"id":"bf-docx-20261012-phrase-015","term":"have an effect on","meaning":"对……有影响；对……产生影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"bf-docx-20261012-phrase-017","term":"side effect","meaning":"副作用","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"bf-docx-20261012-phrase-019","term":"take effect","meaning":"生效；起作用","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"bf-docx-20261012-phrase-020","term":"cut down (on)","meaning":"砍倒；削减","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1p404p5","target_term":"cut down"},{"id":"bf-docx-20261013-phrase-011","term":"be able to do sth.","meaning":"能够做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-xntwkx","target_term":"be able to"},{"id":"bf-docx-20261015-phrase-010","term":"get out of the habit of doing sth.","meaning":"改掉……的习惯；戒掉做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"bf-docx-20261015-phrase-013","term":"form/develop a/the habit of doing sth.","meaning":"养成……的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"bf-docx-20261015-phrase-015","term":"keep the habit of doing sth.","meaning":"保持……的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"bf-docx-20261016-phrase-018","term":"make a difference (to sth.)","meaning":"对……产生影响；有作用","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-c6097b","target_term":"make a difference"},{"id":"bf-docx-phrase-20261025-023","term":"out of curiosity","meaning":"出于好奇","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7c6b9da0-da3d-4d4c-a3af-c43ed50de44d","target_term":"curiosity"},{"id":"bf-docx-phrase-20261025-024","term":"out of stock","meaning":"缺货","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"693cbb54-8648-4d1c-8017-ed2f0cafae50","target_term":"stock"},{"id":"bf-docx-phrase-20261025-026","term":"out of reach","meaning":"够不到","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2bf56f2c-28a3-48ca-99d3-0214603d534f","target_term":"reach"},{"id":"bf-docx-phrase-20261027-009","term":"it's necessary to do sth.","meaning":"有必要做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"41101544-72d2-4ae5-8358-f304457c8b92","target_term":"necessary"},{"id":"bf-docx-phrase-20261027-014","term":"concentrate on (doing) sth.","meaning":"专心于（做）某事；集中精力做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-oqzf6w","target_term":"concentrate on"},{"id":"bf-docx-phrase-20261027-015","term":"do well in doing sth.","meaning":"擅长做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-zjb3ir","target_term":"do well in"},{"id":"bf-docx-phrase-20261027-016","term":"be good at doing sth.","meaning":"擅长做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-c5mpca","target_term":"be good at"},{"id":"bf-docx-phrase-20261027-058","term":"in need of sth.","meaning":"需要某物","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-phrase-20261027-062","target_term":"in need"},{"id":"bf-study-20261129-45","term":"pass on ... to ...","meaning":"把……传递给……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-study-20261130-67","target_term":"pass on"},{"id":"bf-review-20261130-10","term":"rely on A for B","meaning":"依靠A获取B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-11l4agw","target_term":"rely on"},{"id":"402587b6-75c4-4ad7-9559-7c00142b4201","term":"had better do sth.","meaning":"最好做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-996oko","target_term":"had better"},{"id":"4dbeed50-1e1b-4722-9457-8fb9bf9f36e2","term":"would rather do sth.","meaning":"宁愿做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-t86cpc","target_term":"would rather"},{"id":"6cc8babb-94e2-49c0-a306-de266cf6d262","term":"wait for sb./sth.","meaning":"等待某人或某物","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"6eeae16f-ae80-4b5f-ba0a-5ccb65ccc192","target_term":"wait for"},{"id":"0069a553-6ff5-4e34-9fbd-0e441f067cf6","term":"care about sb./sth.","meaning":"关心某人或某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c2a35660-7fd7-43ea-a9ff-aa346635f224","target_term":"care about"},{"id":"46664808-5e90-4f5c-a245-835076d56843","term":"be angry at sb.","meaning":"生某人的气；因某事生气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-18","target_term":"be angry"},{"id":"bf007fbc-1849-47ac-9061-64dc335dc70b","term":"be angry about sth.","meaning":"因某事生气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-18","target_term":"be angry"},{"id":"3fcefde3-53cc-49bb-a55d-99243a48cbf8","term":"be angry with sb. for doing sth.","meaning":"因某人做了某事而生气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-18","target_term":"be angry"},{"id":"ab76a3ac-184a-40f7-b69b-03bd1e2fae8e","term":"be angry with sb. about sth.","meaning":"因某事而生某人的气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-18","target_term":"be angry"},{"id":"4902ab73-3184-4b4b-beb5-c0b69f0e2de6","term":"be engaged in doing sth.","meaning":"从事某事；忙于做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"r14-0fe7189f03738d96","target_term":"be engaged in"},{"id":"3c8a33a2-3f12-4c48-8002-0fc38787c43c","term":"be absorbed in doing sth.","meaning":"专心于做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9197ad3a-00c3-4e79-bf1d-54efcb25d429","target_term":"be absorbed in"},{"id":"b402463c-cced-4e2a-87ff-64d6893f72fa","term":"be angry with sb.","meaning":"生某人的气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-18","target_term":"be angry"},{"id":"b4493660-2ff2-4c46-b737-4b1f9e8189a2","term":"be angry at/about sth.","meaning":"因某事生气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-18","target_term":"be angry"},{"id":"46539096-ffb4-4cc4-abd8-3dd617f8c74b","term":"get into the habit of doing","meaning":"逐渐养成做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"a5f57c21-7401-4afa-951d-9ab1df7e04c7","term":"fall into the habit of doing","meaning":"逐渐形成做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"51ee0b58-d70c-4658-9d52-eb1def3cbf84","term":"out of habit","meaning":"出于习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"ddf5d68e-33bd-4df8-b00e-e5ebfbb7a1af","term":"be accustomed to doing sth.","meaning":"习惯于做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"36be8037-c7bd-447c-9e40-ba3b519c078d","target_term":"be accustomed to"},{"id":"e73bfbdc-fb78-4bbb-b6b8-739a5fad9ad0","term":"operate on a patient","meaning":"给病人做手术","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"49ac7a6b-89a7-45da-8e39-6d0435fa0210","term":"a pair of trousers","meaning":"一条长裤","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f903e47a-454b-46c9-bed1-358772d5d56e","term":"end up with","meaning":"最终得到；以……告终","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-6o2dv7","target_term":"end up"},{"id":"b614d7fd-649f-4440-ab71-d5c47bba8f2b","term":"think of A as B","meaning":"把 A 看作 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"r14-81eb50c177ac7271","target_term":"think of"},{"id":"4ddb8b20-ea32-4139-8015-ba3ac39559fd","term":"live up to one's name","meaning":"名副其实","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e360dbc9-1561-42ec-ade0-3b2f65d90146","target_term":"live up to"},{"id":"4aa61e4d-d2b7-4f46-a7c0-aadf94630dfb","term":"live up to one's expectations","meaning":"不辜负某人的期望","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e360dbc9-1561-42ec-ade0-3b2f65d90146","target_term":"live up to"},{"id":"eae949d5-d72e-47fa-92a6-30dd461a9223","term":"learn from one's mistakes","meaning":"从错误中吸取教训","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-phrase-20261027-018","target_term":"learn from"},{"id":"843336b3-4f74-4ea2-909a-ded0d471b70c","term":"would rather do A than do B","meaning":"宁愿做 A 而不愿做 B","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-t86cpc","target_term":"would rather"},{"id":"07cbd094-9685-446e-8379-868645a05767","term":"a rise in prices","meaning":"价格上涨","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"6eba960e-9d09-4f9f-8c68-a3dd904ba560","term":"rise by 20%","meaning":"上涨了20%","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"1405b48c-4bff-4683-9f3b-19c33eacf3eb","term":"rise to 200","meaning":"上涨到200","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"350eedd5-c30b-4057-9da3-b558fd2c508d","term":"a rise of 20%","meaning":"20%的涨幅","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"7094fadc-08b2-4014-9756-d90dd740700a","term":"be about to do...when...","meaning":"正要做……这时突然……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1krmap6","target_term":"be about to"},{"id":"09564e39-a018-4a76-bba8-2dacf874a4bb","term":"be about to do sth.","meaning":"即将做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1krmap6","target_term":"be about to"},{"id":"63252b49-ad6e-44ce-a5c7-91555136e5fd","term":"have patience with sb.","meaning":"对某人有耐心","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1o7jqhu","target_term":"have patience"},{"id":"01adc452-1534-42b4-acab-0bc918755200","term":"be bad at doing sth.","meaning":"不擅长做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"fa167999-47c5-4f14-ba06-519934963427","target_term":"be bad at"},{"id":"35a83e02-7b52-4a5d-99c1-f394184d4323","term":"can't stand doing sth.","meaning":"无法忍受做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9d679626-3c4b-46a2-8c77-755b0c28e451","target_term":"can't stand"},{"id":"943f9771-25b5-4736-a2e3-4c443a49a4a9","term":"suggest that sb. (should) do sth.","meaning":"建议某人做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"prov-gestures-20261130-28","target_term":"suggest that"},{"id":"753db129-db7a-4856-bc87-5e221246b622","term":"make a living by doing","meaning":"靠做某事谋生","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f7d7d0f2-cf97-40d4-a795-5a233ab7977b","target_term":"make a living"},{"id":"8e5644e3-e643-4f1e-a768-a329b82b00e5","term":"lead to doing","meaning":"导致做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-study-20261129-61","target_term":"lead to"},{"id":"2d95e95a-79a5-4732-a4aa-f5e9f1961029","term":"keep on doing","meaning":"继续做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"55fe17c3-4a5f-46a6-962f-a541d16b5c00","target_term":"keep on"},{"id":"3b977ff0-b00a-405f-ad3d-8039ed7e43f1","term":"insist on doing sth.","meaning":"坚持做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1fad94f2-f4f7-47fa-930e-055ffbbbbd21","target_term":"insist on"},{"id":"29cf0034-014b-4d38-be4f-162aa09260da","term":"be against one's opinion","meaning":"反对某人的观点","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"edac8d11-fbcb-493f-b27c-f7ba9ba614a1","term":"agree with one's opinion","meaning":"同意某人的观点","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"154fd59b-ffb4-4785-be70-9f7259002e0b","target_term":"agree with"},{"id":"69ad7f0f-3a15-4528-a151-ad46f08e0556","term":"praise sb. for doing sth.","meaning":"因某人做了某事而表扬他","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0e87c912-9cc6-45cb-8832-664eaf29096c","target_term":"praise sb. for"},{"id":"5cf29b6c-79ec-4f1a-83be-ed1ffa021b62","term":"lose confidence in","meaning":"对……失去信心","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1n7rcv4","target_term":"lose confidence"},{"id":"b815acfc-ceeb-4df0-8636-d43a2a9330f8","term":"apologize to sb. for sth.","meaning":"因某事向某人道歉","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1426e0ba-c66e-4db2-a2e4-3af62fefe6bd","target_term":"apologize to sb."},{"id":"ec1e74ac-a196-4745-8b01-18aae627b971","term":"lean against the wall","meaning":"倚靠；靠着墙","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"6294f899-9984-408a-9856-e63a18a4462e","term":"protect against disease","meaning":"防御；预防疾病","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"d4d44cac-b4fa-469a-b2a1-b51303028d80","term":"in return for","meaning":"作为对……的回报","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"516e1008-bb44-456c-9cbc-89d63d86f217","target_term":"in return"},{"id":"c02bd844-1a16-41b7-a952-80e8dbd2e83a","term":"social media platform","meaning":"社交媒体平台","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"7022ca35-3de3-4c40-97dd-012cadc606be","term":"turn on the light","meaning":"开灯","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"c7fe2898-83b7-4246-bab2-144dbafb2918","term":"put up a poster","meaning":"张贴海报","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"89b1bf27-e222-4e9a-80d7-fd4d93e462d4","term":"a couple of days","meaning":"一两天，两三天，几天","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"c8f6047d-7c94-469b-bee1-e8b5c10a4ba3","term":"beyond reach","meaning":"够不着","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2bf56f2c-28a3-48ca-99d3-0214603d534f","target_term":"reach"},{"id":"512812ba-0312-41ae-af2a-7ef55ed5379e","term":"within reach","meaning":"够得着，力所能及","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2bf56f2c-28a3-48ca-99d3-0214603d534f","target_term":"reach"},{"id":"650c4adf-af96-46ba-9e7b-3be1d239365d","term":"get up early","meaning":"早起","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1b43k9","term":"apart from doing sth","meaning":"除了做某事之外","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-study-20261129-7","target_term":"apart from"},{"id":"linked-word-1mps6hy","term":"cut down on","meaning":"减少；削减","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1p404p5","target_term":"cut down"},{"id":"linked-word-outtzq","term":"make an appointment with sb","meaning":"与某人预约","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-dxcllr","target_term":"make an appointment"},{"id":"linked-word-xajiec","term":"too much bread","meaning":"过多面包","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-2oy1gx","term":"a piece of bread","meaning":"一片面包","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-11rvx1a","term":"be full of energy","meaning":"精力充沛","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"11614277-cbba-4abc-905f-a352ed209745","target_term":"be full of"},{"id":"linked-word-rqmxyh","term":"take a chance to do","meaning":"利用机会做……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"07b7de4a-bea6-4793-93a6-546ed9623108","target_term":"take a chance"},{"id":"linked-word-l8fku9","term":"the rest of the work","meaning":"剩下的工作","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-ylf7en","term":"give up the habit of doing sth.","meaning":"改掉做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"linked-word-132n6h9","term":"a piece of paper","meaning":"一张纸","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-18wdvli","term":"in case of emergencies","meaning":"以备紧急情况","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"31c5b8a5-4b5b-4e32-ac07-a639c8e52eb8","target_term":"in case of"},{"id":"linked-word-10r097w","term":"learn from mistakes","meaning":"从错误中学习","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-phrase-20261027-018","target_term":"learn from"},{"id":"linked-word-n95w1r","term":"get in touch with","meaning":"接触；与……取得联系","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7e26f442-4d69-4d21-967f-3cfa72682658","target_term":"get in touch"},{"id":"linked-word-1tjv4or","term":"make an effort to do sth.","meaning":"努力做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1t4aho0","target_term":"make an effort"},{"id":"linked-word-b9f7di","term":"take turns doing sth.","meaning":"轮流做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-jmwow6","target_term":"take turns"},{"id":"linked-word-19roxyu","term":"set limits for","meaning":"为……设定限度","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1ib7kyp","target_term":"set limits"},{"id":"linked-word-1jkskhd","term":"come to china","meaning":"来到中国","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1cwgj0a","term":"a few greetings","meaning":"几句问候语","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1ymnlts","term":"end up doing","meaning":"最终做了……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-6o2dv7","target_term":"end up"},{"id":"linked-word-tx5tuc","term":"adapt to new circumstances","meaning":"适应新情况","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-lsl4jo","term":"at risk of","meaning":"面临……的风险","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8943c01f-5635-4db7-94f0-ed58d9023c84","target_term":"at risk"},{"id":"linked-word-63drsk","term":"be experienced in doing","meaning":"有做……的经验","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"01b05f2b-aeac-4805-a2f1-1a02136d82ab","target_term":"be experienced in"},{"id":"8feb93e1-7f94-4273-8379-b69b0720d702","term":"punish sb. for doing sth.","meaning":"因某人做某事而惩罚某人","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0bf98344-0890-4ade-9cfc-39e030ab017b","target_term":"punish sb. for"},{"id":"88a191c1-c4d9-4643-8251-b53e045df9df","term":"be punished for doing sth.","meaning":"因做某事而受到惩罚","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"r14-142e40e160a1a391","target_term":"be punished for"},{"id":"5dcebb6d-8b9a-4fea-bda5-d270e13b26e4","term":"give in to","meaning":"向……屈服；让步；向……让步","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-20261011-phrase-019","target_term":"give in"},{"id":"27027bb1-dd37-4a21-bc05-6223d63deaa8","term":"tend to do sth.","meaning":"倾向于做某事；往往会做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1tsj9a1","target_term":"tend to"},{"id":"8f80e3a4-98f4-4540-a7a4-171b4ee99f2f","term":"break away from","meaning":"脱离；摆脱","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"5c90a01e-5fc0-4b22-8173-16b4c5962fe2","target_term":"break away"},{"id":"a2ac32c6-787d-4cf6-b2a6-155a924b9b5a","term":"had better not do sth.","meaning":"最好不要做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-996oko","target_term":"had better"},{"id":"04645983-8497-4113-9e2d-538cbaf2528e","term":"bring down prices","meaning":"降低价格","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"e42af860-1d7c-4a7a-aaa1-389b581b17e3","term":"be bathed in sunlight","meaning":"沐浴在阳光中","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5b555dae-8355-4f33-bd0b-1918669fb279","term":"be bathed in a festive atmosphere","meaning":"沉浸在节日氛围中","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-fyx566","term":"set limits on","meaning":"限制","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1ib7kyp","target_term":"set limits"},{"id":"bf-docx-20261012-phrase-001","term":"come into effect","meaning":"生效；开始实施","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"bf-docx-20261012-phrase-013","term":"bring/put into effect","meaning":"实施","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"bf-docx-phrase-20261025-020","term":"from one's perspective","meaning":"从某人的角度看","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-40sk2a","target_term":"perspective"},{"id":"bf-docx-phrase-20261025-038","term":"out of order","meaning":"出故障；秩序混乱","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2fd8e9cd-7e95-4abb-b53e-a9a1ea660ada","target_term":"order"},{"id":"bf-docx-phrase-20261027-013","term":"learn a lesson","meaning":"吸取教训","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e51ed522-0a1b-454e-bd89-1222ee828468","target_term":"lesson"},{"id":"bf-docx-phrase-20261027-050","term":"give/deliver a lecture (on)","meaning":"作（关于……的）讲座","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"34d6c0dd-7846-49fb-90e0-73f9d345360a","target_term":"lecture"},{"id":"study-phrases-20261123-9bf379f4c367db","term":"a wide range of","meaning":"多种多样的；各种各样的","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1xlrl5e","target_term":"range"},{"id":"bf-study-20261129-53","term":"cannot afford to do","meaning":"负担不起做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8ca7f5fd-9ee4-401c-a468-50f4c2326eb4","target_term":"afford"},{"id":"d946e88c-0170-4da7-ad10-bd7888b6976f","term":"in order to do","meaning":"为了做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2fd8e9cd-7e95-4abb-b53e-a9a1ea660ada","target_term":"order"},{"id":"4aadb790-bd56-4077-93dd-486f4a89af8e","term":"It is worthwhile to do / doing sth.","meaning":"做某事是值得的","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-d1evdc","target_term":"worthwhile"},{"id":"9ab65c6d-ba9c-4884-8470-f93840e98249","term":"an invitation to a party","meaning":"参加聚会的邀请","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"6e5eac61-6a82-4bda-bc49-298e4aa409e2","term":"a preparation for","meaning":"为……做的准备","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1owt3a2","target_term":"preparation"},{"id":"2d6d60df-37c4-4334-af08-299c08bc1a28","term":"book a ticket","meaning":"订票","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5bb68f48-ae17-4cf7-a606-64a550bb08d0","term":"be in the habit of doing","meaning":"有做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"fb2706f6-ed5f-4ebc-81f6-584242521197","term":"form a habit of doing","meaning":"形成做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"226d8444-8cb8-4e88-ada9-ec3b24b0e66b","term":"break a bad habit","meaning":"改掉坏习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"cdaae1b4-c2bc-42ce-9a0b-73227b1d7b7e","term":"in the distance","meaning":"在远处","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8e121c12-fbba-484c-97a3-ffc72f1402a4","target_term":"distance"},{"id":"16b82387-7ab2-4bc8-81c9-d427f8a034fc","term":"at a distance","meaning":"在一定距离外","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8e121c12-fbba-484c-97a3-ffc72f1402a4","target_term":"distance"},{"id":"149d1e8a-9f58-4ed7-a8c1-0229551d73d8","term":"from a distance","meaning":"从远处","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8e121c12-fbba-484c-97a3-ffc72f1402a4","target_term":"distance"},{"id":"ba4e19be-8e4c-4607-9fbc-b092b3977adc","term":"keep one's distance from","meaning":"与……保持距离","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"8e121c12-fbba-484c-97a3-ffc72f1402a4","target_term":"distance"},{"id":"6476cfb8-795c-47db-9f2a-ecd388c9ad0f","term":"at one's request","meaning":"应某人的请求","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"53125cd3-8654-47ca-ba82-9baed2ccc650","target_term":"request"},{"id":"82256439-8995-4178-a7fd-b7da96934a9c","term":"take sth. seriously","meaning":"认真对待某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1fbb9bf2-c0da-41d0-ab2c-a432c557b4d9","target_term":"seriously"},{"id":"b0751658-4a5f-4364-8b5f-33873fee48dd","term":"It is necessary for sb. to do sth.","meaning":"某人有必要做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"41101544-72d2-4ae5-8358-f304457c8b92","target_term":"necessary"},{"id":"57a9f030-3ca6-4992-96bf-1d7dc12e1af3","term":"for a change","meaning":"换换花样","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d0d2bed4-994e-4956-a512-b2b134dfd927","target_term":"change"},{"id":"7eb763ef-30ae-4004-b116-a5b6840b6b2f","term":"satisfy one's curiosity","meaning":"满足某人的好奇心","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7c6b9da0-da3d-4d4c-a3af-c43ed50de44d","target_term":"curiosity"},{"id":"d1997c50-c01f-4dcf-815f-0ee59a820cba","term":"for the moment","meaning":"暂时","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-3fg2vx","target_term":"moment"},{"id":"5aeed496-d8fc-47d0-b41b-71f0fee92f1a","term":"in a moment","meaning":"马上；一会儿","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-3fg2vx","target_term":"moment"},{"id":"e65eeed0-fbc3-467b-bbc4-61f12feebb51","term":"show concern for","meaning":"对……表示关心","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"11556360-d333-48b0-9caf-96aa2e9cbb60","target_term":"concern"},{"id":"b6acda1a-de99-42ef-b584-d77270c1b414","term":"have an advantage over","meaning":"比……有优势","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"29bee65c-3a20-41bf-bd81-4b10d7c1ff2c","target_term":"advantage"},{"id":"e293e4a7-6308-420d-9eab-c644c600beb7","term":"be at an advantage","meaning":"处于有利地位","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"29bee65c-3a20-41bf-bd81-4b10d7c1ff2c","target_term":"advantage"},{"id":"96381782-f123-4a4e-a957-1f1e75248e56","term":"put into effect","meaning":"实施；使生效；实施某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"9097287f-f3dc-42d3-8bf7-e7dc4e45aa26","term":"There is no doubt that...","meaning":"毫无疑问……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b1fb4811-d986-474b-b1fa-138e56694ef3","target_term":"doubt"},{"id":"56228114-d93e-4364-ae1e-0fcb87fc0718","term":"take advantage of","meaning":"利用……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"29bee65c-3a20-41bf-bd81-4b10d7c1ff2c","target_term":"advantage"},{"id":"82006fec-785d-4701-881c-f94d90a8684c","term":"in order that","meaning":"为了；以便","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2fd8e9cd-7e95-4abb-b53e-a9a1ea660ada","target_term":"order"},{"id":"6ec3c89b-98dc-47ac-a751-352af9cb16bf","term":"be on the point of doing...when...","meaning":"正要做……这时突然……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"d65f0f58-4fd6-4254-a330-898642049c5f","term":"be on the point of doing sth.","meaning":"正要做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"27b524f9-8bab-4c03-881c-8b3517b1de1b","term":"on the point of","meaning":"正要；即将","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"dcca565f-6a82-4260-8795-5d1579d95b02","term":"to the point","meaning":"切题；中肯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"924603dc-38d4-4f4e-8105-a0dd5a7318d9","term":"beside the point","meaning":"离题；不相关","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"59669123-eab6-49f5-a4f2-cf8086dca88e","term":"attach importance to","meaning":"重视……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"eb955837-0d7b-4236-b75e-511f4111f603","target_term":"importance"},{"id":"4fc67bdc-ef41-44ca-b19e-c5d9d8e96817","term":"stand out from the crowd","meaning":"脱颖而出","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"f122cf02-c697-4b37-ada9-c379033cde58","term":"make a fortune","meaning":"发财；赚大钱","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"4c70fafb-1968-435a-96f5-3ec5da6a47be","target_term":"fortune"},{"id":"0ee14fa9-222a-49f9-954a-73aa08ed0167","term":"give a lecture on","meaning":"就……作讲座","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"34d6c0dd-7846-49fb-90e0-73f9d345360a","target_term":"lecture"},{"id":"2dc4b382-a24b-4bcf-9e1c-bd08ecdfa1f4","term":"give a speech on","meaning":"就……发表演讲","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7d3218f5-88f6-4c83-a16c-6a3c231f45f2","target_term":"speech"},{"id":"a1e10068-ad41-46f1-af50-4228cb149b2e","term":"do research on sth.","meaning":"对某事进行研究","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-rfgyq4","target_term":"research"},{"id":"63c90321-c376-4bcb-aeed-c9527ff009f8","term":"have a positive effect on","meaning":"对……有积极影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"f6422b18-d0a9-4f09-8773-2cdcb8d24843","term":"have a negative effect on","meaning":"对……有消极影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"d0b21414-6816-4cda-a5d0-c1a6f25633aa","term":"have no effect on","meaning":"对……没有影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"988f2e76-8fe0-4664-9a15-0d88abf0f65a","target_term":"effect"},{"id":"a79d2589-98a1-4680-8031-6ba6d89bf20b","term":"keep to the point","meaning":"紧扣主题；不离题","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"a88bee82-4763-4505-8f15-8e3f4557f952","term":"come to the point","meaning":"切入正题；直奔主题","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"db409b12-549f-438b-8f70-e3cd14dd4518","term":"in contrast with","meaning":"与……形成对比；与……相比","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","target_term":"contrast"},{"id":"76159618-925e-4fee-8f14-db5db6e3c5fa","term":"in contrast to","meaning":"与……相比；与……形成对比","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","target_term":"contrast"},{"id":"bade98e1-aee6-41d5-b116-be496c23f4bd","term":"in agreement with","meaning":"与……一致","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"39df585a-4a6b-4787-9e0e-ec6f579469ea","target_term":"agreement"},{"id":"6e4a327c-259d-4bb3-8d78-fefba0e88a6c","term":"to some extent","meaning":"在某种程度上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"83e15dbb-afcd-4dac-86b7-0df09d8a8e74","target_term":"extent"},{"id":"8d7a335c-4204-44a1-af53-edcace9498df","term":"to a certain extent","meaning":"在一定程度上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"83e15dbb-afcd-4dac-86b7-0df09d8a8e74","target_term":"extent"},{"id":"dda2212a-4987-477a-8c3b-504fa590cdb4","term":"to a great extent","meaning":"在很大程度上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"83e15dbb-afcd-4dac-86b7-0df09d8a8e74","target_term":"extent"},{"id":"1eed04c5-a031-4e4d-a9bb-4af276f8a714","term":"to a large extent","meaning":"在很大程度上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"83e15dbb-afcd-4dac-86b7-0df09d8a8e74","target_term":"extent"},{"id":"8940663f-aec0-4693-95ad-d768e42e9e62","term":"to what extent","meaning":"在何种程度上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"83e15dbb-afcd-4dac-86b7-0df09d8a8e74","target_term":"extent"},{"id":"09fdba76-4d5b-4a21-8ea8-4142a7cfefd6","term":"have an influence on","meaning":"对……有影响；对某人产生影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"340aa65e-1530-4043-82ba-5a480f1e0420","target_term":"influence"},{"id":"73348fe3-98ba-4d70-bcaa-4bf2b5fab557","term":"have an impact on","meaning":"对……产生影响；对某人产生影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-8g3ixj","target_term":"impact"},{"id":"db0a7d87-b278-4ff9-a9bc-2108c685dd6f","term":"have an influence over","meaning":"对……有支配力或影响力","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"340aa65e-1530-4043-82ba-5a480f1e0420","target_term":"influence"},{"id":"6899712b-5e1a-42dc-98a5-ae5b1dd12565","term":"make an impression on sb.","meaning":"给某人留下印象","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"84bf186a-2756-4c9e-b600-532eddc03749","target_term":"impression"},{"id":"f3042495-7ad9-4c63-86d8-a3678d71779a","term":"have an impression of sb.","meaning":"对某人有某种印象","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"84bf186a-2756-4c9e-b600-532eddc03749","target_term":"impression"},{"id":"e44611a1-3056-42c6-bf28-03a4fe442917","term":"a positive attitude towards","meaning":"对……持积极态度","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"20cb3471-ef85-405c-b4e2-639e7db3819e","target_term":"attitude"},{"id":"a78dc85d-4be9-4ad5-b417-53860cd9264f","term":"a negative attitude towards","meaning":"对……持消极态度","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"20cb3471-ef85-405c-b4e2-639e7db3819e","target_term":"attitude"},{"id":"2de87bef-da27-4345-914e-d6a3ef5f750c","term":"the entrance to","meaning":"……的入口","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1et5ngz","target_term":"entrance"},{"id":"718a9cbd-707e-41e4-b73b-0341667910ca","term":"in search of","meaning":"寻找；寻求","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-zkjvzd","target_term":"search"},{"id":"4397d27d-0304-4710-b503-13e78f950e9a","term":"have difficulty (in) doing sth.","meaning":"做某事有困难","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f3a03862-5bb2-4c04-a601-861940cd5ec8","target_term":"difficulty"},{"id":"38fc1148-8b3a-4a0d-88c8-d56326faaed7","term":"be of great importance","meaning":"非常重要","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"eb955837-0d7b-4236-b75e-511f4111f603","target_term":"importance"},{"id":"eeff67ce-8d04-4da1-a875-6b2610cd42e0","term":"have difficulty with sth.","meaning":"在某方面有困难","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f3a03862-5bb2-4c04-a601-861940cd5ec8","target_term":"difficulty"},{"id":"ff142f97-7899-48f0-a824-b60b79792708","term":"to one's regret","meaning":"令某人遗憾的是","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-6odjvg","target_term":"regret"},{"id":"b849f6d2-5326-4e0a-a55d-01fc12b5df19","term":"show interest in","meaning":"对……表现出兴趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"61f1f178-5619-42da-baa6-3f379ed7f040","target_term":"interest"},{"id":"7e4fe8bd-d48d-4e36-9aad-37b3509eb469","term":"take an interest in","meaning":"对……产生兴趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"61f1f178-5619-42da-baa6-3f379ed7f040","target_term":"interest"},{"id":"6d538677-7624-4fd7-8d92-ecdecd16ce2e","term":"lose interest in","meaning":"对……失去兴趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"61f1f178-5619-42da-baa6-3f379ed7f040","target_term":"interest"},{"id":"11f261db-a7b4-4b3c-bc2a-79fe02604694","term":"commit a crime","meaning":"犯罪（动词短语）","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"5d270701-ac29-4197-af22-dbb70b85b6e4","target_term":"crime"},{"id":"32f1979d-015c-4fc3-9ea5-abf300217e06","term":"in harmony with","meaning":"与....和谐共处","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"685d38c5-0467-4690-90e0-f84630517db5","target_term":"harmony"},{"id":"bace27aa-d346-4a44-8bdc-789922b585f3","term":"abundant natural resources","meaning":"丰富的自然资源","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"b6698fa1-be28-45b2-a68e-de6017fc957f","term":"a hollow tree","meaning":"n. 一棵空心的树；一棵中空的树","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5d1a4e22-75d4-42f8-94a8-d01cb56a0157","term":"an empty box","meaning":"n. 一个空盒子；一个空箱子","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"e10c3fe4-4239-4575-b27e-a3e1b43b234e","term":"in an instant","meaning":"立刻","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"93260ca0-54b9-4dc6-b372-e1b310cda36d","target_term":"instant"},{"id":"a7dae2ba-acd6-49ab-ace7-5738c1162bd7","term":"launch a campaign","meaning":"发起运动","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1gxz7w3","target_term":"campaign"},{"id":"7b0ff636-a0bd-47c2-a5eb-02bd67c40101","term":"make a decision","meaning":"作出决定","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e8e20543-5cd7-43de-84f5-6888a22cb447","target_term":"decision"},{"id":"d726f4aa-1ec1-4f0a-a435-6dca843a2157","term":"as a whole","meaning":"总体上","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"982e1522-bc8e-404e-a8fe-74c8b3b7f7a2","target_term":"whole"},{"id":"74e0c110-23dc-49ac-9f6d-e965cdff402d","term":"at the moment","meaning":"现在","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-3fg2vx","target_term":"moment"},{"id":"0983883a-d5ae-486b-bc9d-0e72a2ea66f0","term":"accept an invitation","meaning":"接受邀请","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-w1mbry","target_term":"invitation"},{"id":"13ce6dc5-2f5e-43ef-9413-db15c8c7f442","term":"place of interest","meaning":"名胜古迹","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"61f1f178-5619-42da-baa6-3f379ed7f040","target_term":"interest"},{"id":"6e975ac8-399f-486f-b661-c740a081b2ff","term":"have a meeting","meaning":"开会","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-gledug","term":"have no doubt","meaning":"毫不怀疑；确信","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b1fb4811-d986-474b-b1fa-138e56694ef3","target_term":"doubt"},{"id":"linked-word-1d0cs55","term":"have the right to do sth.","meaning":"有权做某事","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"438e2f0c-490f-48ff-aa8b-35b776aa153d","target_term":"right"},{"id":"linked-word-ca0tia","term":"in memory of","meaning":"为了纪念","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"60806eb6-75a2-4d4d-846f-388070b07516","target_term":"memory"},{"id":"linked-word-1suc6w7","term":"in modern society","meaning":"在现代社会","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-17m60kx","term":"in the process of","meaning":"在……的过程中","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-17jcdbu","target_term":"process"},{"id":"linked-word-n1isjg","term":"it is a struggle to do","meaning":"做某事很艰难","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b1f5f22b-49cc-4e18-96e4-479e184b41ba","target_term":"struggle"},{"id":"linked-word-uzuc54","term":"sharp contrast to","meaning":"与……形成鲜明对比","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","target_term":"contrast"},{"id":"linked-word-1xoocc7","term":"the natives' hospitality","meaning":"当地人的好客","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-ru9kkp","term":"have a good appetite","meaning":"胃口好","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-90q9w7","target_term":"appetite"},{"id":"linked-word-zk6tfk","term":"lose one's appetite","meaning":"失去食欲","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-90q9w7","target_term":"appetite"},{"id":"linked-word-p6zei0","term":"live in harmony with","meaning":"与……和谐相处","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"685d38c5-0467-4690-90e0-f84630517db5","target_term":"harmony"},{"id":"505cb024-cc5f-4d39-9856-7a7509e369b7","term":"go on strike","meaning":"举行罢工","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"d8a568e7-3fde-462b-a782-b3f8b5db8c70","target_term":"strike"},{"id":"9b59da6d-621a-4344-9988-595b77884f64","term":"get out of trouble","meaning":"摆脱困境","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-phrase-20261027-059","target_term":"get into trouble"},{"id":"8f4d90fd-c715-46b8-a439-63978d4edbb2","term":"make good use of","meaning":"好好利用","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c5be021f-b80d-4816-b423-c426b1735897","target_term":"make use of"},{"id":"f85ddfa1-e5c5-44ff-ace9-c9e2e9c6bb6f","term":"take responsibility for doing sth.","meaning":"为做某事承担责任","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9dfd4c0b-a5f1-4ba0-b2c1-702d6bf5f8d8","target_term":"take responsibility for"},{"id":"211ed0f4-a87c-40e5-8909-67912d6d7273","term":"since the beginning of","meaning":"自从……开始以来","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ce9b3c7-75a1-43d8-b44c-4957e844eace","target_term":"beginning"},{"id":"d1a1c803-ddd7-44db-8529-dc560e4056f3","term":"from the beginning","meaning":"从一开始","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ce9b3c7-75a1-43d8-b44c-4957e844eace","target_term":"beginning"},{"id":"788dc1cc-2c06-446a-bd37-7f0ca68763cf","term":"in the beginning","meaning":"起初；最初","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ce9b3c7-75a1-43d8-b44c-4957e844eace","target_term":"beginning"},{"id":"f3796e51-993c-4a51-94d7-4889f368d59e","term":"make good progress","meaning":"取得不错的进展","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-20261011-phrase-008","target_term":"make (great) progress"},{"id":"6b40d849-af00-480c-843c-c7eae068dfcb","term":"make progress in","meaning":"在……方面取得进步","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-docx-20261011-phrase-008","target_term":"make (great) progress"},{"id":"eb8b58fa-9130-4f9b-a2b7-d30302dec664","term":"keep a close eye on","meaning":"密切关注；密切监视","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"e82cd5f0-1174-4c19-b4ab-7d5e327dc97a","target_term":"keep an eye on"},{"id":"d4c67a9b-8d5d-4514-a4e6-d2c62b916a9d","term":"be in one's infancy","meaning":"处于起步阶段","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1t5jsmv","target_term":"infancy"},{"id":"e2599d5a-ca1c-4205-86c2-010a5b8e7f3e","term":"with regard to","meaning":"关于","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-19la6kq","target_term":"regard"},{"id":"29d90480-caae-44c4-9c48-fac8ad8382f5","term":"traditional moral values","meaning":"传统道德价值观","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"ecb9f74e-7fec-4bd9-b665-a4edeee70f97","term":"a horrible experience","meaning":"一次可怕的经历","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-w9ajdp","term":"at the beginning of","meaning":"在……之初","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ce9b3c7-75a1-43d8-b44c-4957e844eace","target_term":"beginning"},{"id":"linked-word-ywbd4c","term":"make an observation","meaning":"提出观察所得的看法；作观察","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-106mmzx","target_term":"observation"},{"id":"linked-word-azdlxt","term":"a delay of two hours","meaning":"晚点两小时\n两小时的延误\n两小时延误","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1r68lqo","term":"have a taste for","meaning":"喜欢；欣赏；对……有鉴赏兴趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-11kj898","target_term":"taste"},{"id":"linked-word-1g97zl7","term":"have an interest in","meaning":"对……感兴趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"61f1f178-5619-42da-baa6-3f379ed7f040","target_term":"interest"},{"id":"linked-word-1lwp4xw","term":"take pleasure in","meaning":"以……为乐；从……中获得乐趣","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"75079008-5e40-4db1-9093-d156acc6f71d","target_term":"pleasure"},{"id":"linked-word-ta3aen","term":"a career as a lawyer","meaning":"律师生涯","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-9jlxov","term":"lose one's temper","meaning":"发脾气","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a0360082-e6c2-4825-b012-1bd32169f174","target_term":"temper"},{"id":"linked-word-1qzog30","term":"growing popularity among consumers","meaning":"消费者越来越喜欢","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-161k3q7","term":"make a promise to sb","meaning":"向某人作出承诺","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f3188e57-ffa2-4cb4-b953-63a04d016b90","target_term":"promise"},{"id":"linked-word-bd8e1q","term":"keep a promise","meaning":"遵守承诺","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f3188e57-ffa2-4cb4-b953-63a04d016b90","target_term":"promise"},{"id":"linked-word-1mqlhxa","term":"do an experiment","meaning":"做实验","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-19vz4nm","target_term":"experiment"},{"id":"linked-word-z3lgeg","term":"the cause of the accident","meaning":"事故的原因","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1fu3a34","term":"a sense of achievement","meaning":"成就感","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"6d18b22d-43d3-4d6e-9fc8-038fc3835c10","target_term":"achievement"},{"id":"linked-word-9s2ot4","term":"bring pleasure to sb","meaning":"给某人带来快乐","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"75079008-5e40-4db1-9093-d156acc6f71d","target_term":"pleasure"},{"id":"linked-word-119x7wz","term":"the right size","meaning":"合适的尺码","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1rgcx6m","term":"high-speed railway technology","meaning":"高速铁路技术","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-18g3bl1","term":"from the perspective of","meaning":"从……的角度来看","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-40sk2a","target_term":"perspective"},{"id":"linked-word-1gazgif","term":"set a benchmark","meaning":"设立基准","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-7ep97w","target_term":"benchmark"},{"id":"linked-word-1cijeuc","term":"set a precedent","meaning":"开先例","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1d8fevf","target_term":"precedent"},{"id":"linked-word-12l34v6","term":"in the aftermath of","meaning":"在……过后；在……余波中","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-o7zb2b","target_term":"aftermath"},{"id":"linked-word-93u6xq","term":"have a passion for","meaning":"对……有热情；酷爱……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-17cyj7i","target_term":"passion"},{"id":"linked-word-1184tdk","term":"there is little doubt that","meaning":"几乎可以肯定……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"b1fb4811-d986-474b-b1fa-138e56694ef3","target_term":"doubt"},{"id":"linked-word-fuse6q","term":"science and technology","meaning":"科学技术","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-nuyu6d","term":"every aspect of","meaning":"……的各个方面","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1lde8y2","term":"an alternative to","meaning":"……的替代选择","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1iy0x9k","target_term":"alternative"},{"id":"linked-word-1linpam","term":"give a vivid description of","meaning":"生动地描述……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-ejr4o9","target_term":"description"},{"id":"linked-word-11qggdl","term":"there is no point in doing sth.","meaning":"做某事没有意义","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a524cb75-fc30-4e70-850c-c66b90cf3dba","target_term":"point"},{"id":"linked-word-18qu3b3","term":"forms of entertainment","meaning":"娱乐形式","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-ghy9tb","term":"to one's relief","meaning":"令某人松一口气的是","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"bf-study-20261130-145","target_term":"relief"},{"id":"linked-word-1isb0et","term":"show a sharp contrast with","meaning":"与……形成鲜明对照","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"2cc7d4a2-860f-4a2a-993d-ce5a2f4f1d99","target_term":"contrast"},{"id":"linked-word-1evvmmp","term":"from a different perspective","meaning":"从不同的角度","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-40sk2a","target_term":"perspective"},{"id":"linked-word-1ge7ayw","term":"have a negative impact on","meaning":"对……有负面影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-8g3ixj","target_term":"impact"},{"id":"linked-word-1n6jsyn","term":"suffer serious injuries","meaning":"身受重伤","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-103rdj1","term":"form the habit of doing sth.","meaning":"养成做某事的习惯","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a7f22097-3b2e-4749-848b-dc9bfa51a1a5","target_term":"habit"},{"id":"linked-word-1r1n2rn","term":"during long-distance journeys","meaning":"在长途旅程中","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-ho2bx9","term":"double within a year","meaning":"v. 在一年内翻倍；在一年内增加到两倍","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1shljbq","term":"at the very beginning","meaning":"一开始","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"0ce9b3c7-75a1-43d8-b44c-4957e844eace","target_term":"beginning"},{"id":"linked-word-mvr4nk","term":"the main reason for","meaning":"……的主要原因","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1b0d52de-44c0-441e-9df8-f9ffe39adc8b","target_term":"reason"},{"id":"linked-word-8eghn8","term":"be more likely to","meaning":"更有可能……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9ad3079b-91c4-4f5e-b4ac-a678d57d0f68","target_term":"likely"},{"id":"linked-word-x2wqmr","term":"reduce the likelihood of","meaning":"降低……的可能性","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1sn1gj7","target_term":"likelihood"},{"id":"linked-word-7hl807","term":"a tendency to","meaning":"做……的倾向","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-9o9hl7","target_term":"tendency"},{"id":"linked-word-lkgclo","term":"contrary to popular belief","meaning":"与普遍看法相反","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-dqkd7l","target_term":"contrary"},{"id":"linked-word-1pm9zv0","term":"be less likely to","meaning":"不太可能……","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"9ad3079b-91c4-4f5e-b4ac-a678d57d0f68","target_term":"likely"},{"id":"linked-word-1vbokvo","term":"have a reputation for","meaning":"以……出名","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-1ayboq","target_term":"reputation"},{"id":"linked-word-1gsmaop","term":"fall victim to","meaning":"受到……的伤害","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"1a35550e-ac96-459d-b748-b0007e083066","target_term":"victim"},{"id":"linked-word-1b3qmce","term":"be under attack from","meaning":"受到……的冲击","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"09feb2cc-9c80-4961-b146-f825e1a1d080","target_term":"attack"},{"id":"linked-word-5u8z8q","term":"arouse one's appetite","meaning":"激起某人的食欲","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-90q9w7","target_term":"appetite"},{"id":"r14-aa42f4274ad5b954","term":"at the first attempt","meaning":"第一次尝试时","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-15ips8e","target_term":"attempt"},{"id":"r14-6cfb8e5d56cc92bb","term":"be found guilty","meaning":"被判有罪","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"3205089d-28b0-4119-bcf2-3a0fa493de15","target_term":"guilty"},{"id":"r14-3132a24f86a6a370","term":"make a speech","meaning":"发表演讲","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"7d3218f5-88f6-4c83-a16c-6a3c231f45f2","target_term":"speech"},{"id":"linked-word-1tz026o","term":"ahead of schedule","meaning":"提前；早于预定时间","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"095bb832-e559-4c19-b0f4-b3b67e821220","target_term":"schedule"},{"id":"linked-word-tnrwx1","term":"on the contrary","meaning":"正相反；恰恰相反","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-dqkd7l","target_term":"contrary"},{"id":"93350931-0e1f-4597-a6c8-00b695da51a1","term":"pursue a hobby","meaning":"从事业余爱好","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"78725c51-93b8-4dd1-8ead-b8ac4a70d4b2","term":"keep one's temper","meaning":"控制脾气；保持冷静","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a0360082-e6c2-4825-b012-1bd32169f174","target_term":"temper"},{"id":"3dfac2bc-959d-4d09-9908-d0711e89c125","term":"have a tendency to do sth.","meaning":"有做某事的倾向","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-9o9hl7","target_term":"tendency"},{"id":"98db100b-d48a-4ead-a952-0895425c28a8","term":"a collection of","meaning":"一批；一系列；一组收藏品","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"c2d29044-0d75-46eb-bec7-4080938783b0","target_term":"collection"},{"id":"45160386-a979-4701-a972-2849c860a528","term":"minimize the impact of","meaning":"尽量减少……的影响","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"linked-word-8g3ixj","target_term":"impact"},{"id":"ca04e16a-743b-43d5-947c-88e2c2f08fb2","term":"keep in contact with","meaning":"与……保持联系","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"a25d2126-8f56-451e-87c1-a6abb3de2972","target_term":"contact"},{"id":"62136cc9-8dc8-4030-a2a6-e84c8c0265dd","term":"to one's horror","meaning":"令某人惊恐的是","action":"merge_card","reason":"原库固定结构归入核心词，保留原义与用法","target_id":"f44fa7fa-552a-425e-90cf-2aa67edc4d8a","target_term":"horror"},{"id":"bf-docx-phrase-003","term":"be afraid of (doing) sth.","meaning":"害怕会发生某事（担心后果）；害怕做某事或担心发生某事","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-002","target_term":"be afraid to do sth."},{"id":"bf-docx-phrase-20261027-003","term":"be bad for","meaning":"对……有害；不利于","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"fa167999-47c5-4f14-ba06-519934963427","target_term":"be bad at"},{"id":"bf-docx-phrase-20261027-010","term":"be good for","meaning":"对……有益；有利于","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"linked-word-c5mpca","target_term":"be good at"},{"id":"study-phrases-20261123-efc0174ffe265f","term":"be made for","meaning":"v. 为……而制造；专为……设计；适合……；天生适合……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-20261025-006","target_term":"be made of"},{"id":"prov-gestures-20261130-81","term":"be used in doing sth.","meaning":"用于做某事","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-study-20261130-108","target_term":"be used for"},{"id":"73d89de8-49c8-41ca-a8ef-7b3579e68f58","term":"be worthy of being done","meaning":"值得被做","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"95680b75-bfd0-4588-a11d-3b4773db76f7","target_term":"be worthy of sth."},{"id":"9754dde5-da4a-45ab-9e90-b859e9f3d4f2","term":"be worthy to be done","meaning":"值得被做","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"95680b75-bfd0-4588-a11d-3b4773db76f7","target_term":"be worthy of sth."},{"id":"8e08c17f-1aff-49b1-a3c2-fe2f97bdd4b8","term":"be busy doing sth.","meaning":"忙于做某事","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"4a260ba1-b758-4762-86fd-794a6820ed9d","target_term":"be busy with sth."},{"id":"ae08e3ca-8e25-449b-acac-8f9d601711f7","term":"be familiar to sb.","meaning":"为某人所熟悉；为……所熟悉","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"f076c295-9c62-42f5-814a-05f676c07b69","target_term":"be familiar with"},{"id":"71fe32f4-2403-4ca3-9197-086376719894","term":"be dying to do sth.","meaning":"非常渴望做某事","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"f7551998-8930-4447-9574-b29ddc48bbe4","target_term":"be dying for sth."},{"id":"ab5fd53e-2ed3-417c-bed6-d83d3682f4e7","term":"be made into","meaning":"被制成……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-20261025-006","target_term":"be made of"},{"id":"00ae9bb9-2314-47b3-b9c3-c7976d666c18","term":"be made in","meaning":"在……制造","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-20261025-006","target_term":"be made of"},{"id":"892ed94a-346c-4931-b999-1cad74fe29c4","term":"be ready for sth.","meaning":"为某事做好准备；为……做好准备","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-study-20261129-76","target_term":"be ready to do"},{"id":"4f1b0835-e220-462b-8a5b-83856526f533","term":"be wrong about sth.","meaning":"对某事的判断有误","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"2f6ab281-cfd7-4d1a-9c85-421c933adc9e","target_term":"be wrong with sth."},{"id":"5d11082e-b607-4bac-8880-5368dfc91aff","term":"be wrong to do sth.","meaning":"做某事是不对的","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"2f6ab281-cfd7-4d1a-9c85-421c933adc9e","target_term":"be wrong with sth."},{"id":"d7909467-b778-40dd-8b54-a839d787bf22","term":"be astonished to do","meaning":"做某事时感到惊讶","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"68eb02af-4066-4aed-a922-fb5f73699a9b","target_term":"be astonished at"},{"id":"07f88402-a0a1-4461-b95f-3a1f8c05e535","term":"be afraid of sth.","meaning":"害怕某事物；害怕……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-002","target_term":"be afraid to do sth."},{"id":"e586fd39-ab03-4288-a184-02445c94a156","term":"be afraid that...","meaning":"恐怕……；担心……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-002","target_term":"be afraid to do sth."},{"id":"eb323d8e-3b52-4b74-ad66-82d247577280","term":"be surprised to do","meaning":"做某事时感到惊讶","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-20261025-068","target_term":"be surprised at"},{"id":"030f8afa-cf48-4d2b-ad14-d51357df36d4","term":"be surprised that...","meaning":"对……感到惊讶","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-docx-phrase-20261025-068","target_term":"be surprised at"},{"id":"1d4ca387-a77e-4eb5-9b87-c305bf2b9f4d","term":"be good with","meaning":"善于与……相处或处理……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"linked-word-c5mpca","target_term":"be good at"},{"id":"3dc12b1f-5113-4df6-814d-14af828a347e","term":"be bad to","meaning":"对……不好","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"fa167999-47c5-4f14-ba06-519934963427","target_term":"be bad at"},{"id":"ad145154-bd9a-4623-9282-574ad40b89c7","term":"be bad with","meaning":"不善于应对或处理……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"fa167999-47c5-4f14-ba06-519934963427","target_term":"be bad at"},{"id":"9ca108b1-5800-4c67-bc1f-21345ae33ab6","term":"be responsible to sb.","meaning":"对某人负责","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"c4a40fba-002b-417f-9c7b-442398f6d968","target_term":"be responsible for"},{"id":"1be10a0c-aac1-41ca-84c0-9541ba301791","term":"be good to","meaning":"对……友善","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"linked-word-c5mpca","target_term":"be good at"},{"id":"2542834d-03e5-41f4-99b0-cb3636f391a5","term":"be busy with sth. =be busy (in) doing sth.","meaning":"忙于做某事","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"4a260ba1-b758-4762-86fd-794a6820ed9d","target_term":"be busy with sth."},{"id":"linked-word-vxxvp7","term":"be worth the effort","meaning":"值得付出努力","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"42d12331-9843-412e-9025-a6166de81099","target_term":"be worth doing"},{"id":"r14-4a56eaa85959d266","term":"be used as","meaning":"被用作……","action":"merge_card","reason":"同一形容词或被动结构按介词和补语对比，保留各自用法","target_id":"bf-study-20261130-108","target_term":"be used for"},{"id":"bf-docx-20261013-phrase-018","term":"as far as...be concerned","meaning":"就……而言","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","target_term":"as far as sb. is concerned"},{"id":"bf-docx-20261016-phrase-014","term":"be famous/known as","meaning":"作为……出名","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-20261016-phrase-008","target_term":"be famous/known for"},{"id":"bf-docx-phrase-20261025-054","term":"be similar in","meaning":"在某方面相像","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261025-060","target_term":"be similar to"},{"id":"bf-docx-phrase-20261025-066","term":"be equipped for","meaning":"为……做好准备；配备","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"5a847361-6912-40f2-9b62-42e60c441c75","target_term":"be equipped with"},{"id":"bf-docx-phrase-20261027-065","term":"convince sb. of sth.","meaning":"使某人信服某事；使某人相信某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261027-063","target_term":"convince sb. to do sth."},{"id":"study-phrases-20261123-7499c86d86bebf","term":"find it hard to do sth","meaning":"觉得做某事很难","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"r14-7357c64df5b4eb56","target_term":"find it difficult to do sth"},{"id":"bf-review-20261130-45","term":"be prepared to do sth.","meaning":"准备做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"356d5155-dc3f-4ef4-8979-640355d4d019","target_term":"be prepared for"},{"id":"prov-gestures-20261130-52","term":"find it easier to do sth.","meaning":"觉得做某事更容易","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"r14-7357c64df5b4eb56","target_term":"find it difficult to do sth"},{"id":"5ddb429f-e682-4680-a08d-051457b988d9","term":"as time goes by conj.","meaning":"随着","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"c8e695ae-48f4-4fc3-86e0-1a16bbc278a8","target_term":"as time goes by"},{"id":"0e516612-ae1a-43c9-9475-c231fde88f9f","term":"as good as adv.","meaning":"同样地","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"ad66735d-ede0-400e-9f20-d7dcee603132","target_term":"as good as"},{"id":"e8ad12b9-58ce-4b7f-b7ce-5d92458b16ba","term":"increase from 100","meaning":"从100开始增长","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"d0cac990-fbd9-4394-b3d6-79591e10c3c1","target_term":"increase from A to B"},{"id":"4c8e455f-bb01-4c6e-80eb-82c594077d65","term":"increase from 100 to 160","meaning":"从100增长到160","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"fb76f618-34bf-4fab-b7da-7a555860b879","term":"at the earliest","meaning":"最早","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"72115be5-656d-439f-b05d-7234c8944ec0","target_term":"at the latest"},{"id":"c2d0a44d-0dba-4bc8-adba-7931666b94d4","term":"warn sb. not to do sth.","meaning":"警告某人不要做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"73c0b43c-2531-4112-b887-9212ee3d201d","target_term":"warn sb. against doing sth."},{"id":"245a2c93-5d6c-4532-8348-74de2a245b85","term":"warn sb. to do sth.","meaning":"告诫某人做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"73c0b43c-2531-4112-b887-9212ee3d201d","target_term":"warn sb. against doing sth."},{"id":"6edad85a-3abd-4f86-b11f-3a65060d4632","term":"warn sb. about sth.","meaning":"提醒某人注意某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"73c0b43c-2531-4112-b887-9212ee3d201d","target_term":"warn sb. against doing sth."},{"id":"50cd541f-3818-4ff7-bd48-01110f5abf96","term":"warn sb. that...","meaning":"警告某人……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"73c0b43c-2531-4112-b887-9212ee3d201d","target_term":"warn sb. against doing sth."},{"id":"231cbe06-f2af-417b-b3c9-30a1c3ee8660","term":"advise sb. against doing","meaning":"建议某人不要做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-uux0k3","target_term":"advise sb. to do sth."},{"id":"64f7cdc1-b96b-45f1-b997-1c72a5a38d78","term":"on one's lap","meaning":"在某人的腿上","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"727d2b84-b72a-4303-8914-ba59596ec2fa","term":"It is possible to do sth.","meaning":"有可能做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e973b358-2083-4604-b8e4-f54935a5c108","target_term":"It is + adj. + to do sth."},{"id":"0219d898-edd0-47a1-875f-57546f50ac47","term":"be free of","meaning":"没有；摆脱","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"a0c15f58-c384-4ee3-a332-69255d5a55db","target_term":"be free from"},{"id":"38aaed9f-a384-4f08-9a1b-7acf9621d912","term":"in the evening","meaning":"在傍晚；在晚上","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"36ff02ca-f586-40c1-a7fe-efb4c2816308","term":"talk sb. out of doing sth.","meaning":"说服某人不做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"1bcd1991-2b18-46de-b46b-4af0b3260d9e","target_term":"talk sb. into doing sth."},{"id":"cc2a7df6-cbe4-4707-b09b-8263e1bd8065","term":"in the short run","meaning":"从短期来看","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-ykj2zc","target_term":"in the long run"},{"id":"8f70503e-535d-4b72-87e2-dde4e2bae567","term":"in the short term","meaning":"从短期来看","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"67ab53e8-a599-4685-8461-c617b77c73a4","target_term":"in the long term"},{"id":"02162357-4644-442f-b78f-a41f5be3d784","term":"as far as I am concerned","meaning":"就我而言","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"cfb4fd7f-383b-4897-b7dc-c11b52c9f6c1","target_term":"as far as sb. is concerned"},{"id":"6bf7ae4f-c23b-4ae4-94d1-8e161c6c245f","term":"have no idea about sth.","meaning":"不了解某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"41036d51-88c9-4f93-bf13-f7341c7734e4","target_term":"have no idea of sth."},{"id":"75d7d73c-c6fe-47bf-9c9e-7e63d3a59e90","term":"It is difficult for sb. to do sth.","meaning":"对某人来说做某事很困难","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"d9fe45aa-321f-4121-8e3b-1816d0194111","target_term":"It is + adj. + for sb. + to do sth."},{"id":"18b26b22-1de7-4c26-b3f9-37c0f3d833d3","term":"be convinced that...","meaning":"坚信……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261027-057","target_term":"be convinced of"},{"id":"96c99a81-15c5-4a07-bc8d-4ea53c53ebac","term":"convince sb. that...","meaning":"使某人相信……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261027-063","target_term":"convince sb. to do sth."},{"id":"841462a8-f360-46c2-8e44-b81a76e4761c","term":"help sb. with sth.","meaning":"在某方面帮助某人","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-study-20261130-17","target_term":"help sb. do sth."},{"id":"e0dcc4cd-b15e-4bd8-bb3f-afa60b161f01","term":"in a car","meaning":"乘坐汽车","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"5ebbc8a9-504b-4897-9e04-a1923adb1074","term":"be dependent on","meaning":"依赖于","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261027-042","target_term":"be dependent on/upon (doing) sth."},{"id":"02cf66c8-9b5f-4d1a-8168-9cc4fa15af6d","term":"be different in","meaning":"在……方面不同","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-20261016-phrase-010","target_term":"be different from"},{"id":"e6ccb786-ce57-4b22-9659-10a554f62ef1","term":"ask sb. if...","meaning":"询问某人是否……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"56a6748d-eb1d-48e3-9e65-07271e6546b6","target_term":"ask sb. to do sth."},{"id":"38833b74-b3b9-4e16-a59a-3144f76f307b","term":"by the kilogram","meaning":"按公斤","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e56c02d6-f160-4795-a950-fc5faef5e8b0","target_term":"by the hour"},{"id":"494f8237-d562-47cd-a854-fc1703da8589","term":"by the pound","meaning":"按磅","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e56c02d6-f160-4795-a950-fc5faef5e8b0","target_term":"by the hour"},{"id":"31c178ff-7310-48df-a2c8-8948b5510dd2","term":"by the day","meaning":"按天","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e56c02d6-f160-4795-a950-fc5faef5e8b0","target_term":"by the hour"},{"id":"8958238b-e5da-4743-88fe-c0c0885bd070","term":"by the dozen","meaning":"按打（12个）","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e56c02d6-f160-4795-a950-fc5faef5e8b0","target_term":"by the hour"},{"id":"ab28b2f8-99e6-4932-9e64-08c200f73755","term":"by the meter","meaning":"按米","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e56c02d6-f160-4795-a950-fc5faef5e8b0","target_term":"by the hour"},{"id":"b40303b2-f7a5-44db-8503-8883a9248b37","term":"by the ton","meaning":"按吨","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e56c02d6-f160-4795-a950-fc5faef5e8b0","target_term":"by the hour"},{"id":"5a0217dd-6bb3-4c40-bf2a-1b17b660f17b","term":"charge sb. with sth.","meaning":"指控某人某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"f5554806-e2f9-4273-96fc-2147eeb59fa3","target_term":"charge sb. for sth."},{"id":"07c5a368-a868-4861-aed3-a4b2b0264029","term":"connect A with B","meaning":"将A与B联系起来","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261025-033","target_term":"connect A with/to B"},{"id":"790b921a-ec9b-46d1-9709-8c469442e29d","term":"connect A to B","meaning":"将A连接到B","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-docx-phrase-20261025-033","target_term":"connect A with/to B"},{"id":"0e764b8c-e054-4ac5-b772-0d00f7cc4389","term":"at the same age","meaning":"在相同的年龄","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"3ac39582-80eb-4394-a63e-39f3a6c933b9","term":"ask sb. not to do sth.","meaning":"要求某人不要做某事。","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"56a6748d-eb1d-48e3-9e65-07271e6546b6","target_term":"ask sb. to do sth."},{"id":"97e668f1-d734-4654-9995-53067cb3b472","term":"warn sb. of sth.","meaning":"警告某人注意某事；警告某人某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"73c0b43c-2531-4112-b887-9212ee3d201d","target_term":"warn sb. against doing sth."},{"id":"d1edaa01-be8f-4094-ad4d-3ac01403a911","term":"at the same level","meaning":"介词短语：在同一水平上；处于相同等级；达到相同程度","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"6ac131ac-f194-424a-a372-762f9973dad7","term":"for fear that","meaning":"唯恐，以防（引导 目的状语）","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"0ec57e19-2b88-4338-b548-79c4856c45f0","target_term":"for fear of"},{"id":"64286791-a25f-473f-a265-24bfcc776b7b","term":"With the rapid development of","meaning":"..... 随着....的快速发展","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"75aa75c5-80a2-4b93-8000-5f55afc0587f","target_term":"with the development of"},{"id":"0244ea8e-7923-4fab-9587-cde5dc752cac","term":"help sb. to do sth=help sb do sth=help sb with sth","meaning":"帮助某人做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bf-study-20261130-17","target_term":"help sb. do sth."},{"id":"linked-word-1voswe8","term":"be born at","meaning":"出生于……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"prov-gestures-20261130-20","target_term":"be born with"},{"id":"linked-word-1hordfg","term":"allow sb. sth.","meaning":"允许某人获得／拥有某事物","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"9934913f-f888-4ee4-bea2-9475057bd6e0","target_term":"allow sb. to do sth."},{"id":"linked-word-e7emhe","term":"it is hard to do sth","meaning":"做某事很难","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e973b358-2083-4604-b8e4-f54935a5c108","target_term":"It is + adj. + to do sth."},{"id":"linked-word-blghv8","term":"a good business idea","meaning":"一个好商业点子","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1gwxggc","term":"apply for a job","meaning":"申请工作","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-9vdn2y","term":"a sense of belonging","meaning":"归属感","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"5ce66f11-c85d-4082-8d13-fe901e750f45","target_term":"a sense of responsibility"},{"id":"linked-word-1vk4fc8","term":"apply for a visa","meaning":"申请签证","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"r14-8e426c71b8e4bf2b","term":"find it impossible to do sth","meaning":"发现做某事是不可能的","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"r14-7357c64df5b4eb56","target_term":"find it difficult to do sth"},{"id":"4edaba22-8449-4ec3-a370-9d1f19a11e0d","term":"It is kind of sb. to do sth.","meaning":"某人做某事真是太好了","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"88d62ee5-f4c0-46ca-9cd0-d2537c5a8df1","target_term":"It is + adj. + of sb. + to do sth."},{"id":"a8f55726-6157-4b40-9c42-a736ab5df035","term":"be involved in doing sth.","meaning":"参与做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"a1cbe421-9b44-4dd4-aa8b-8e1081d21b23","target_term":"be involved in sth."},{"id":"89a81c4d-9312-4cfa-9036-848a718c4cf3","term":"protect A against B","meaning":"保护 A 免受 B 的侵害","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"4521b8d5-eb4f-4140-b4f0-bf7a66cc74c6","target_term":"protect A from B"},{"id":"5f96602a-1fff-4bcf-bdbe-cbf0a27705b0","term":"It was evening before...","meaning":"到了傍晚才……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"59f0895c-b959-4613-8e05-1f4454b6fd21","target_term":"It was + 时间段 + before..."},{"id":"248ec272-2376-494b-9220-ac40ee977a29","term":"It was evening when...","meaning":"当……时，已经是傍晚","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"91274278-0cd8-4687-9205-b7223c69017f","target_term":"It was + 时间点 + when..."},{"id":"743f9d39-de91-4db6-a53d-59c08c6933e1","term":"It will be three years before...","meaning":"还要过三年才……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"9c522e62-0b70-4159-9faf-129f7a680f10","target_term":"It will be + 时间段 + before..."},{"id":"ff28ab44-782c-4b05-9591-5ada1dd40035","term":"as far as I can remember","meaning":"据我记忆","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"1e6844f8-d7fd-447e-8ea3-7d301cec5ff9","target_term":"as far as I know"},{"id":"52e56d0d-3787-4e7e-ade0-f7975286f0b7","term":"It will be long before...","meaning":"还要很久才……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"9c522e62-0b70-4159-9faf-129f7a680f10","target_term":"It will be + 时间段 + before..."},{"id":"513d20d1-7a3a-41ab-a48e-68b008c1188a","term":"It was long before...","meaning":"过了很久才……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"59f0895c-b959-4613-8e05-1f4454b6fd21","target_term":"It was + 时间段 + before..."},{"id":"85f7a8ca-d7cf-4ced-ba1e-6208893b5a74","term":"to one's astonishment","meaning":"令某人惊讶的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"a0c4808e-e0d4-4d5f-b26d-acf9f99006e8","term":"hit sb. in the face","meaning":"打某人的脸","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"ed301352-1094-4307-9971-d34ea6612590","target_term":"hit sb. on the head"},{"id":"06dc972f-3915-49e3-ac84-9c3284bd692f","term":"as far as I can see","meaning":"在我看来","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"1e6844f8-d7fd-447e-8ea3-7d301cec5ff9","target_term":"as far as I know"},{"id":"95486a42-a16f-4365-ac61-dff60daffd5b","term":"name A as B","meaning":"指定 A 为 B；认定 A 为 B","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"f24419f5-7ab7-4f61-a083-a14a0b20e18e","target_term":"name A after B"},{"id":"a5c898b0-e9b0-470a-817a-1d1b942f9abb","term":"agree to sth.","meaning":"同意某项建议、计划或安排；同意计划、建议或请求","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"76af1fd8-a3ca-4e22-856e-88fa7e87af6d","target_term":"agree to do sth."},{"id":"e1b1abdb-2e0e-4f9c-81c7-8b5537a6f4ad","term":"hope to be done","meaning":"希望被……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"c24f541b-4795-4043-94cc-4d2bb2301f77","target_term":"hope to do sth."},{"id":"2e9e3cd7-1fe8-4c86-b191-2fadc8388226","term":"in my view","meaning":"在我看来；在某人看来","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"45fa6b62-6999-4dd8-8a2d-06995d2a9659","target_term":"in my opinion"},{"id":"e5bda7e9-6985-417c-869f-8bd07600b157","term":"so + adj. + that","meaning":"如此……以至于……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bff67c13-308b-4612-885b-39ecc86274d1","target_term":"so + adj./adv. + that"},{"id":"70f7e01f-563b-45a3-9dc4-a7b608ececa0","term":"so + adv. + that","meaning":"如此……以至于……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bff67c13-308b-4612-885b-39ecc86274d1","target_term":"so + adj./adv. + that"},{"id":"c5f01049-8ac1-485d-808c-d8f72d0f2b37","term":"have no idea how to do sth.","meaning":"不知道如何做某事","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"r14-7b8bb714211c48a5","target_term":"have no idea"},{"id":"49a4e311-d7b1-444f-a372-a7c57890e05d","term":"on a bus","meaning":"乘坐公共汽车","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"68423363-10b4-454b-9845-0a9a8cdcd4f6","term":"be known to","meaning":"为……所熟知；为某人所知","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-h2z274","target_term":"be known for"},{"id":"4e89a7a2-ea55-433d-a5fb-d53c99422fe8","term":"the key to success","meaning":"成功的关键","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"fd263818-63d2-4d2c-adb2-904c6aa86a43","target_term":"the key to"},{"id":"de588f78-2f0f-4569-bf06-b67f5a89f641","term":"the key to solving the problem","meaning":"解决问题的关键","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"fd263818-63d2-4d2c-adb2-904c6aa86a43","target_term":"the key to"},{"id":"f7bcd0a3-a7b2-417f-b4d0-40184720cb11","term":"the key to the door","meaning":"门的钥匙","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"ae49663a-9733-4cf7-80f6-f9f2e20cc38c","term":"at a price of","meaning":"以……的价格","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"31fe1f30-4934-4b48-9b4c-c8e3646a7968","target_term":"at a high/low/reasonable price"},{"id":"04315890-89d1-48e7-8961-69fd7d33738a","term":"be thankful for sth.","meaning":"因某事而感谢","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"9e99591e-266b-42e9-a233-edd941c9cef4","target_term":"be thankful to sb."},{"id":"3cee4e95-22d3-47d3-a5f1-cf5be3d7379d","term":"have trouble with sth.","meaning":"在某事上有困难；在……方面有困难","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"5b48a82c-01ab-49ec-835d-da7983963eb8","target_term":"have trouble (in) doing sth."},{"id":"6619b8d0-d8ec-4299-a4a1-7aac76e8a431","term":"have problems with sth.","meaning":"在某事上遇到问题","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"f3f8db55-3c60-4f7c-8e61-a4a28aac1ca8","target_term":"have problems (in) doing"},{"id":"5cf7844b-7d48-4ae3-a5f1-d9f342a4889e","term":"be of great help","meaning":"非常有帮助","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"fa491e4d-94fb-4d8a-a1fc-cbb44951ef5d","target_term":"be of great value"},{"id":"ad0f1fd7-6040-4d18-8a7e-6a89ae4c0e4e","term":"be of no use","meaning":"毫无用处","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"2414d70f-7077-4a3a-93f8-7684eb26b139","target_term":"be of little use"},{"id":"34c29e41-517c-4833-bd3b-122bf7c591e3","term":"be of no value","meaning":"毫无价值","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"fa491e4d-94fb-4d8a-a1fc-cbb44951ef5d","target_term":"be of great value"},{"id":"17e7b234-089c-4996-8173-60397555450d","term":"at a low price","meaning":"以低价","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"31fe1f30-4934-4b48-9b4c-c8e3646a7968","target_term":"at a high/low/reasonable price"},{"id":"71864026-a606-4256-a129-a1fd4ff20ae7","term":"to one's amazement","meaning":"令某人惊讶的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"2984d897-abda-4a4d-a8c1-8334482c7387","term":"to one's satisfaction","meaning":"令某人满意的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"13856377-4e02-4df9-8ee9-70542658be6d","term":"to one's disappointment","meaning":"令某人失望的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"b89bedef-2a37-4e50-a270-23854c749641","term":"to one's sorrow","meaning":"令某人悲伤的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"939afdd6-7de8-4274-ba93-1d9dd824d2fd","term":"be confident of","meaning":"对……有把握","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bda9bd8a-81a2-4483-b981-13045c2f83f4","target_term":"be confident in"},{"id":"d94b2ab8-8439-427c-8483-b319dde6e7ed","term":"be confident that + 从句","meaning":"确信……","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bda9bd8a-81a2-4483-b981-13045c2f83f4","target_term":"be confident in"},{"id":"5d1b41fb-4b4c-477d-959b-74e7d7d083f8","term":"apologize for doing sth.","meaning":"因做了某事而道歉","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"8dc34a9c-71c7-47dc-bc77-399c11ca3d7e","target_term":"apologize for sth."},{"id":"9a8597a2-a00a-4b92-8a6d-a8840f1cb775","term":"against the rules","meaning":"违反；违反规则","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"94350326-f2d7-41ef-b5b3-724939240078","target_term":"against the law"},{"id":"29202a6d-1d96-4ebd-b6a8-64641b9681b2","term":"the key to doing sth.","meaning":"做某事的关键","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"fd263818-63d2-4d2c-adb2-904c6aa86a43","target_term":"the key to"},{"id":"linked-word-m0bvvx","term":"stop to watch","meaning":"停下来观看","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1j97o2a","term":"a way for sb to do sth","meaning":"供某人做某事的一种方法","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1xm5n1u","target_term":"a way of doing sth"},{"id":"linked-word-1q1ls3i","term":"to one's embarrassment","meaning":"令某人尴尬的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"linked-word-1a1j5yn","term":"two pieces of advice","meaning":"两条建议","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-9avi0j","target_term":"a piece of"},{"id":"linked-word-1bjs4bz","term":"a friend of hers","meaning":"双重所有格\n她的一位朋友","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1tzgelh","target_term":"a friend of"},{"id":"linked-word-ekdawj","term":"to one's delight","meaning":"令某人高兴的是","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1mjsxa9","target_term":"to one's surprise"},{"id":"linked-word-1bhjq5v","term":"in one's sixties","meaning":"在某人六十多岁时\n六十多岁","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-zu07iw","target_term":"in one's thirties"},{"id":"linked-word-1mmj1of","term":"two pieces of bread","meaning":"两片面包","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-9avi0j","target_term":"a piece of"},{"id":"linked-word-1j3o327","term":"a bad situation","meaning":"糟糕的处境","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-u1465o","term":"at my aunt's","meaning":"可以表示在姑姑或姨妈家","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-13n8lg7","target_term":"at my uncle's"},{"id":"linked-word-1mvmkni","term":"the top of the hill","meaning":"山顶","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-h2r6pi","term":"the top of the mountain","meaning":"山顶","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-1n4q1yl","term":"a piece of advice","meaning":"一条建议","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-9avi0j","target_term":"a piece of"},{"id":"linked-word-1p40x4k","term":"a friend of mine","meaning":"双重所有格\n我的朋友中的一位","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-1tzgelh","target_term":"a friend of"},{"id":"linked-word-1up3x72","term":"be of great value to","meaning":"对……很有价值","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"fa491e4d-94fb-4d8a-a1fc-cbb44951ef5d","target_term":"be of great value"},{"id":"linked-word-jmty79","term":"play the piano","meaning":"弹钢琴","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"linked-word-pggtqi","target_term":"play the guitar"},{"id":"linked-word-5w2tys","term":"be connected to","meaning":"与……相关联","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"41a72383-15af-4531-be94-2e0aa9302977","target_term":"be connected with"},{"id":"linked-word-19oag8t","term":"tell one's own story","meaning":"讲述自己的故事","action":"exclude_required","reason":"字面可解的场景或具体名词组合，退出独立复习"},{"id":"linked-word-54pwrh","term":"be confident about","meaning":"对……有信心","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"bda9bd8a-81a2-4483-b981-13045c2f83f4","target_term":"be confident in"},{"id":"r14-63cfbfa2b8370560","term":"waste time on sth","meaning":"在某事上浪费时间","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"ea092989-b5b2-49e7-ba6a-3e1ea2b926b5","target_term":"waste time doing sth."},{"id":"e96d95f9-922e-4760-914e-f50e3598931c","term":"there is nothing wrong with","meaning":"……没有问题；……没有毛病","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"150a3944-c601-421d-96fe-c9adcc395a64","target_term":"There is something wrong with..."},{"id":"4c7f5876-306e-4e65-9aad-1cac89e8532a","term":"put sth. to good use","meaning":"充分利用某物","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"94fd0ce8-72ba-4718-8f59-866a7fa54a8e","target_term":"put sth. to use"},{"id":"e357807d-2e48-4009-b7b5-8bc3efd2bf00","term":"pat sb. on the back","meaning":"拍某人的背","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"e19a6302-b0a4-4504-ae18-fa44749c308c","target_term":"pat sb. on the shoulder"},{"id":"f90d6cd5-3472-4169-8d52-d5a7a89b1d64","term":"be surrounded with","meaning":"被……包围","action":"merge_card","reason":"同一结构的用法或变式集中对比，保留各自用法","target_id":"7b7919f0-51c5-4905-ab2e-ecbb38515354","target_term":"be surrounded by/with"}];
    bulkRules.byTerm = new Map();
    for (const rule of rows) {
      const key = bulkTermKey(rule.term);
      const sameTerm = bulkRules.byTerm.get(key) || [];
      sameTerm.push(rule);
      bulkRules.byTerm.set(key, sameTerm);
    }
  }
  return bulkRules.byTerm;
}

function bulkMeaningKey(value) {
  return normalizeText(value).normalize("NFKC").replace(/\s+/g, "")
    .replace(/[。；;，,！!]+$/, "").toLowerCase();
}

function bulkGlossMatches(input, original) {
  const key = bulkMeaningKey(input);
  if (!key) return false;
  if (key === bulkMeaningKey(original)) return true;
  return String(original || "").split(/[，,；;、\n]/u).some(part =>
    key === bulkMeaningKey(part.trim().replace(/^(?:adj|adv|prep|pron|conj|vi|vt|v|n|a)\.\s*/i, "")));
}

function bulkFormCandidates(key) {
  if (!/^[a-z]+$/.test(key) || /^(customs|besides)$/.test(key)) return [];
  const suffixes = [[/ies$/, "y"], [/ied$/, "y"], [/es$/, ""], [/s$/, ""],
    [/ed$/, ""], [/d$/, ""], [/ing$/, ""], [/ing$/, "e"], [/([bdfgklmnprt])\1(?:ed|ing|er|est)$/, "$1"],
    [/ier$/, "y"], [/iest$/, "y"], [/er$/, ""], [/r$/, ""], [/est$/, ""], [/st$/, ""],
    [/ily$/, "y"], [/ly$/, ""]];
  return [...new Set(suffixes.filter(([pattern]) => pattern.test(key)).map(([pattern, replacement]) =>
    key.replace(pattern, replacement)).filter(term => term.length >= 3))];
}

// Only reviewed structures can be attached without matching an archived example.
function bulkCore(key,byTerm) {
  const base=key.replace(/^be /,"");
  const head=base.split(" ")[0];
  const patterns={
    busy:/^(with|doing)( sth)?$/,strict:/^(with|about|in)( sb| sth)?$/,
    certain:/^(of|about|to do)( sth)?$/,prefer:/^(a to b|doing a to doing b|to do( sth)?|doing( sth)?)$/,
    result:/^(in|from)( sth)?$/,worthy:/^(of( sth| being done)?|to be done)$/,worth:/^doing( sth)?$/,
    afraid:/^(of|to do|that)( sth)?$/,interested:/^in( doing)?( sth)?$/,responsible:/^(for|to)( sb| sth)?$/,
    familiar:/^(with|to)( sb| sth)?$/,good:/^(at|for|with|to)( sb| sth| doing sth)?$/,
    different:/^(in|from)( sth)?$/,similar:/^(in|to)( sth)?$/,confident:/^(in|of|about|that)( sth)?$/,
    thankful:/^(to|for)( sb| sth)?$/,equipped:/^(for|with)( sth)?$/,dependent:/^(on|upon)( sth)?$/,
    ready:/^(for|to do)( sth)?$/,surprised:/^(at|by|to do|that)( sth)?$/,
    warn:/^sb (of|about|against doing|not to do|to do|that)( sth)?$/,advise:/^sb (against doing|to do)( sth)?$/,
    convince:/^sb (of|to do|that)( sth)?$/,protect:/^sb (from|against)( doing)?( sth)?$/,
    apologize:/^(to sb|for|for doing)( sth)?$/,remind:/^sb (of|to do|that)( sth)?$/,
    rely:/^(on|upon)( sb| sth)?$/,agree:/^(with|to|on|to do)( sb| sth)?$/,apply:/^(for|to)( sb| sth)?$/
  };
  if(Object.hasOwn(patterns,head)&&patterns[head].test(base.slice(head.length+1)))return byTerm.get(head);
}
function ordinaryImportCore(key,byTerm){
  const tokens=key.split(" ");
  if(tokens.length<2||tokens.length>7||!/^[a-z' -]+$/.test(key))return;
  for(let i=tokens.length-1;i>=2;i--){
    const core=byTerm.get(tokens.slice(0,i).join(" "));
    if(core)return core;
  }
  for(const token of tokens)if(!ordinaryStop.has(token)&&byTerm.has(token))return byTerm.get(token);
}
function bulkImportDecision(item, existing, byTerm, byId) {
  const key = bulkTermKey(item.term);
  const direct = byTerm.get(key);
  if (!item.meaning && !direct) return {hold:"请补充中文释义"};
  if (/_{2,}/.test(key) || key.split(" ").length>15) return {hold:"疑似题干或长段落，请提取词条"};
  const rules = bulkRules().get(key) || [];
  if (rules.length) {
    const gloss = bulkMeaningKey(item.meaning);
    const matching = rules.filter(rule => bulkGlossMatches(item.meaning, rule.meaning));
    const applicable = matching.length ? matching : rules;
    const rule = applicable[0];
    if (applicable.some(other => other.action !== rule.action || other.target_id !== rule.target_id) ||
        (!matching.length && gloss)) return {hold:"与 B239 释义或处理规则有差异，需核对"};
    if (rule.action === "exclude_required") {
      const target=ordinaryImportCore(key,byTerm);
      if (!target || /标题|完整语法例句/.test(rule.reason)) return {hold:rule.reason+"（没有可归入的有效核心词或属于非词条内容）"};
      return {target,rule:{...rule,ordinaryExample:true}};
    }
    const core=bulkCore(key,byTerm);
    if(core && !direct) return {target:core,rule:{...rule,fixedExample:true}};
    const resolved = byId.get(rule.target_id) || byTerm.get(bulkTermKey(rule.target_term));
    const compatible = resolved && bulkTermKey(resolved.term) === bulkTermKey(rule.target_term);
    const blockedTarget = !resolved || !byTerm.has(bulkTermKey(rule.target_term));
    if (!compatible || blockedTarget) return {hold:"核心词条未找到或归并规则有冲突"};
    return {target:resolved, rule:{...rule,fixedExample:key.includes(" ")}};
  }
  if (direct) return {target:direct};
  const core=bulkCore(key,byTerm);
  if(core) return {target:core,rule:{reason:"固定搭配归入核心词",fixedExample:true}};
  const known=existing.get(routinePhraseKey(item.term));
  if(known) return {target:known,rule:{reason:"同一结构的已审定变式",fixedExample:key.includes(" ")}};
  if(optionalReviewPhrases.has(routinePhraseKey(item.term)))return {hold:"已退出独立复习，待核对归属"};
  if (/^(?:carry out (?:a|the) (?:plan|task)|rely heavily on)$/.test(key)){
    const base=byTerm.get(key.startsWith("carry")?"carry out":"rely on");
    return base?{target:base,rule:{reason:"普通变式",ordinaryExample:true}}:{hold:"未找到对应核心搭配"};
  }

  const candidates = bulkFormCandidates(key).map(term => byTerm.get(term)).filter(Boolean);
  const matching = candidates.filter(word => bulkMeaningKey(item.meaning) &&
    bulkMeaningKey(item.meaning) === bulkMeaningKey(word.meaning));
  if (matching.length === 1) return {target:matching[0], rule:{reason:"规则词形或透明派生，释义一致"}};
  if (matching.length > 1 || (candidates.length && !normalizeText(item.meaning))) {
    return {hold:"可能是已有词的词形，需核对原形和释义"};
  }
  return {};
}

function archiveBulkMerge(target, word, original, rule) {
  const archive = {...target.mergedPracticeHistory};
  const repeated = Object.values(archive).some(entry => entry.imported &&
    ["term","meaning","phrase","note","source"].every(key => entry[key] === word[key]) &&
    JSON.stringify(entry.forms) === JSON.stringify(word.forms));
  if (repeated) return false;
  archive[word.id] = {...word, original, imported:true, ordinaryExample:!!rule.ordinaryExample, fixedExample:!!rule.fixedExample, reason:rule.reason, targetId:target.id};
  target.mergedPracticeHistory = archive;
  target.mergedIds = [...new Set([...(target.mergedIds || []), word.id])];
  const isPattern = !rule.ordinaryExample && (rule.fixedExample || /搭配|结构/.test(rule.reason));
  if (isPattern) {
    const detail = [word.term, word.meaning].filter(Boolean).join(" · ");
    if (!String(target.phrase || "").split(/\r?\n/).includes(detail)) {
      target.phrase = [target.phrase, detail].filter(Boolean).join("\n");
    }
  }
  target.sources = mergeWordSources(target, word);
  target.source = target.sources[0];
  return true;
}


function bulkAdd() {
  if (!guardEditable()) {
    return;
  }
  const invalid=[];
  const lines = parseBulkVocabulary(els.bulkInput.value,invalid);
  if (!lines.length && !invalid.length) {
    showToast("没有识别到单词。可粘贴带表头的三列表格。");
    return;
  }
  const now = new Date().toISOString();
  const existing = new Map();
  const byTerm = new Map();
  const byId = new Map();
  function index(word) {
    if (/^dictation-(?:[1-4]|15)-/.test(word.id)) return;
    existing.set(routinePhraseKey(word.term), word);
    byTerm.set(bulkTermKey(word.term), word);
    for (const id of [word.id, ...(word.mergedIds || [])]) byId.set(id, word);
  }
  visibleStudyVocabulary(state.words).forEach(index);
  const pending = invalid.map(term=>({item:{term},reason:"无法识别，请检查格式"}));
  const created = [];
  let merged = 0;
  let reused = 0;
  const order=new Map(lines.map((item,i)=>[item,i]));
  function process(item, decision) {
    if (decision.hold) {
      pending.push({item, reason:decision.hold});
      return;
    }
    const old = decision.target;
    const word = normalizeWord({...item, id:createId(), source:els.bulkSourceInput.value,
      tag:"导入", status:"new", stage:-1, createdAt:now, updatedAt:now});
    if (old) {
      if (archiveBulkMerge(old, word, item, decision.rule || {reason:"同一词条"})) {
        if (decision.rule) merged++;
        else {
          const archive = old.mergedPracticeHistory;
          mergeRuntimeWord(old, word);
          old.mergedPracticeHistory = {...old.mergedPracticeHistory, ...archive};
          reused++;
        }
      } else reused++;
    } else {
      word.bulkOrder=order.get(item);
      created.push(word);
      index(word);
    }
  }
  // Index new core words before processing other rows, regardless of paste order.
  const lookup = bulkRules();
  const incomingKeys = new Set(lines.map(item => bulkTermKey(item.term)));
  const deferred = [], phrases=[];
  for (const item of lines) {
    const key = bulkTermKey(item.term);
    if(key.includes(" ") && !lookup.has(key)) phrases.push(item);
    else if (lookup.has(key) || bulkFormCandidates(key).some(candidate => incomingKeys.has(candidate))) deferred.push(item);
    else process(item, bulkImportDecision(item, existing, byTerm, byId));
  }
  for(const item of [...phrases,...deferred]) process(item,bulkImportDecision(item,existing,byTerm,byId));
  created.sort((a,b)=>a.bulkOrder-b.bulkOrder);
  for(const x of created)delete x.bulkOrder;
  if (created.length || merged || reused) {
    state.words = dedupeRuntimeWords([...state.words,...created]);
    saveWords();
    setStudyMode("new");
    setActiveId(created[0]?.id || state.activeId);
    state.answerVisible = false;
    render();
  }
  if (pending.length) {
    pending.sort((a,b)=>(order.get(a.item)??Infinity)-(order.get(b.item)??Infinity));
    const fields = value => String(value || "").replace(/[\t\r\n]+/g, " ");
    els.bulkInput.value = [
      "英文\t中文\t搭配\t用法\tthird\tpast\tparticiple",
      ...pending.map(({item}) => [item.term,item.meaning,item.phrase,item.note,item.forms?.third,item.forms?.past,item.forms?.participle].map(fields).join("\t"))
    ].join("\n");
    els.bulkInput.title = pending.map(({item, reason}) => `${item.term} — ${reason}`).join("\n");
  } else {
    els.bulkInput.value = "";
    els.bulkInput.removeAttribute("title");
  }
  let report=document.getElementById("bulk-review-report");
  if(!report){
    report=document.createElement("div");
    report.id="bulk-review-report";
    report.setAttribute("role","status");
    report.style.cssText="white-space:pre-wrap;overflow-wrap:anywhere;max-height:160px;overflow:auto;margin:8px 0;line-height:1.6";
    els.bulkInput.after(report);
  }
  report.textContent=`新增 ${created.length} · 归并 ${merged} · 复用 ${reused} · 待核 ${pending.length}`+
    (pending.length?"\n"+els.bulkInput.title:"");
  const details = pending.length ? `，留待核 ${pending.length} 条（${pending[0].item.term}：${pending[0].reason}）` : "";
  showToast(`新增 ${created.length} 条，归并 ${merged} 条，同词复用 ${reused} 条${details}`);
}

function finishPosQuiz(word, correct, answerLabel, kind, selected) {
  if (correct && translationSpellingInfo(word) && translationSpellingApproval !== word.id) {
    return withTranslationSpelling(word, () => finishPosQuiz(word, correct, answerLabel, kind, selected));
  }
  const completedAt = new Date();
  const mode = state.practiceMode;
  if (!correct) {
    word.important = true;
    word.errorReason = {
      pos: "词性混淆",
      noun: "可数性不清楚",
      verb: "动词及物性不清楚",
      family: "词形变化混淆",
      context: "语境判断错误",
    }[kind] || "语法判断错误";
  }
  rememberReviewUndo(word, correct ? "remember" : "forgot");
  if (scheduleNext(word, modeProgress(word, mode).stage < 0 && correct ? "new" : (correct ? "remember" : "forgot"), { silent: true }) === false) return false;
  recordModeHistory(word, {
    time: completedAt.toISOString(),
    result: correct ? `${kind}-correct` : `${kind}-wrong`,
    nextReviewAt: modeProgress(word, mode).nextReviewAt || "",
    detail: `${kind}:${selected}`,
  }, mode);
  word.updatedAt = completedAt.toISOString();
  state.posQuizResult = { step: "done", kind, selected, correct, answerLabel, wordId: word.id };
  saveWords();
  renderActiveCard();
  showToast(correct ? "回答正确" : `回答错误：${answerLabel}`);
  window.setTimeout(() => {
    if (!GRAMMAR_PRACTICE_MODES.has(state.practiceMode) || state.posQuizResult?.wordId !== word.id) return;
    state.posQuizResult = null;
    state.answerVisible = false;
    chooseActiveWord(true);
    render();
  }, correct ? 700 : 1800);
}

function answerPosClassification(word, selected) {
  if (!guardEditable() || state.posQuizResult) return;
  const correctPos = primaryTargetPos(word);
  finishPosQuiz(word, selected === correctPos, POS_CLASSIFY_LABELS[correctPos] || "词性未标注", "pos", selected);
}

function answerNounCountability(word, selected) {
  if (!guardEditable() || state.posQuizResult) return;
  const correctValue = nounCountability(word);
  finishPosQuiz(word, selected === correctValue, NOUN_COUNT_LABELS[correctValue], "noun", selected);
}

function answerVerbTransitivity(word, selected) {
  if (!guardEditable() || state.posQuizResult) return;
  const correctValue = verbTransitivity(word);
  finishPosQuiz(word, selected === correctValue, VERB_TRANSITIVITY_LABELS[correctValue] || "动词类型未标注", "verb", selected);
}

function answerWordFamily(word, selectedId) {
  if (!guardEditable() || state.posQuizResult) return;
  finishPosQuiz(word, selectedId === word.id, word.term, "family", selectedId);
}

function answerPosContext(word, selected) {
  if (!guardEditable() || state.posQuizResult) return;
  const correctPos = primaryTargetPos(word);
  finishPosQuiz(word, selected === correctPos, POS_CLASSIFY_LABELS[correctPos] || "词性未标注", "context", selected);
}

function skipPosQuiz(word) {
  const queue = getQueue();
  const currentIndex = queue.findIndex((item) => item.id === word.id);
  const next = queue.length > 1 ? queue[(currentIndex + 1) % queue.length] : null;
  state.posQuizResult = null;
  state.answerVisible = false;
  state.contextIndex = 0;
  if (next && next.id !== word.id) setActiveId(next.id);
  render();
}

function maybeAutoSpeakNextBritish(result, previousWordId = "") {
  // 十词专注模式只有用户点喇叭才发音，不能继承主卡片的“下一词自动英音”。
  if (els.mobileFocusMode && !els.mobileFocusMode.hidden) return;
  if (!state.settings?.autoBritishNext || !["remember", "forgot"].includes(result)) return;
  // 听写模式已有自动美音，避免双重朗读互相打架。
  if (["dictation", "dictationWeak"].includes(state.practiceMode)) return;
  if (["spell", "spellingWeak", "forms"].includes(state.practiceMode)) return;
  const nextWord = activeWord();
  if (!nextWord || nextWord.id === previousWordId) return;
  // Do not pronounce a concealed answer when entering a cloze card.
  if (inlineClozeFor(nextWord)) return;
  // 这里保持在用户点击“记完/忘了”的同一个事件链里立即 play，移动端更不容易被自动播放策略拦截。
  speakTerm(nextWord.term, { accent: "uk", silent: true });
}

function rememberSpellingHint(word) {
  state.spellingHintUsed = true;
  recordModeHistory(word, {time:nowDate().toISOString(), result:"spell-hint", nextReviewAt:modeProgress(word).nextReviewAt || ""});
  saveWords();
}

function editCardMeaning() {
  const word = activeWord();
  const trigger = els.activeCard.querySelector('[data-card-action="edit-meaning"]');
  if (!word || !trigger || !guardEditable()) return;
  const form = document.createElement("form");
  form.className = "card-meaning-editor";
  form.innerHTML = '<label>中文意思 <input name="meaning" type="text" required></label> <button class="primary-button" type="submit">保存</button> <button class="secondary-button" type="button">取消</button>';
  const input = form.elements.namedItem("meaning");
  input.value = word.meaning || "";
  trigger.hidden = true;
  trigger.after(form);
  const close = () => {
    form.remove();
    trigger.hidden = false;
    trigger.focus();
  };
  form.querySelector('button[type="button"]').onclick = close;
  form.onsubmit = async (event) => {
    event.preventDefault();
    const meaning = normalizeText(input.value);
    if (!meaning) {
      input.setCustomValidity("请输入中文意思");
      input.reportValidity();
      return;
    }
    if (activeWord()?.id !== word.id || !guardEditable()) return;
    if (meaning === word.meaning) { close(); return; }
    const previous = {meaning:word.meaning,meaningEditedAt:word.meaningEditedAt,updatedAt:word.updatedAt};
    const now = new Date().toISOString();
    Object.assign(word,{meaning,meaningEditedAt:now,updatedAt:now});
    form.querySelectorAll("input,button").forEach(control => control.disabled = true);
    if (!await saveWordsDurably()) {
      if (word.meaningEditedAt === now) Object.assign(word,previous);
      form.querySelectorAll("input,button").forEach(control => control.disabled = false);
      showToast("未能保存中文意思，请重试");
      input.focus();
      return;
    }
    if (activeWord()?.id === word.id && form.isConnected) render();
    showToast("中文意思已保存");
  };
  input.oninput = () => input.setCustomValidity("");
  input.focus();
  input.select();
}

function handleCardAction(action) {
  if (window.TranslationSpelling?.isOpen()) return false;
  if (action === "new-mode") {
    setMode("new");
    return;
  }
  if (action === "edit-meaning") {
    editCardMeaning();
    return;
  }
  if (action === "remove-word") {
    void removeCardWord();
    return;
  }
  if (action === "undo-review") {
    undoLastReview();
    return;
  }
  if (action.startsWith("studyword:")) {
    if (!guardEditable()) return;
    const [, id, result] = action.split(":");
    const targetWord = state.words.find((item) => item.id === id);
    if (!targetWord || !["remember", "fuzzy", "forgot"].includes(result)) return;
    if (result === "remember" && translationSpellingInfo(targetWord) && translationSpellingApproval !== targetWord.id) {
      return withTranslationSpelling(targetWord, () => handleCardAction(action));
    }
    state.activeId = targetWord.id;
    rememberReviewUndo(targetWord, result);
    if (scheduleNext(targetWord, modeProgress(targetWord).stage < 0 && result === "remember" ? "new" : result, { silent: true, deferStoreWrites: true }) === false) return false;
    markManualInspection(targetWord);
    saveWords();
    state.answerVisible = false;
    resetTypingState();
    render();
    maybeAutoSpeakNextBritish(result, targetWord.id);
    showToast(result === "remember" ? "已记完" : (result === "fuzzy" ? "已加入模糊复习" : "已加入重点复习"));
    return;
  }
  const word = activeWord();
  if (!word) {
    return;
  }
  if (action === "remember" && translationSpellingInfo(word) && translationSpellingApproval !== word.id) {
    return withTranslationSpelling(word, () => handleCardAction(action));
  }
  if (action === "toggle-auto-uk") {
    state.settings.autoBritishNext = !state.settings.autoBritishNext;
    saveSettings();
    if (state.settings.autoBritishNext) warmCurrentAndNextPronunciation(word);
    renderActiveCard();
    showToast(state.settings.autoBritishNext ? "已开启：拼写答对后播放当前词；普通卡片切词后播放" : "已关闭下一个词自动英音");
    return;
  }
  if (action === "context-toggle") {
    const current = currentContextView(word);
    if (!current?.policy?.showSentence) {
      showToast("完成当前答题后再展开语境");
      return;
    }
    state.contextExpanded = !state.contextExpanded;
    if (state.contextExpanded) recordContextReview(word, current.view);
    renderActiveCard();
    return;
  }
  if (action === "context-mark") {
    const current = currentContextView(word);
    if (current) {
      const marked = toggleContextSentenceMark(word, current.view);
      showToast(marked ? "句子已标记，后续可重点复习" : "已取消句子标记");
      renderActiveCard();
    }
    return;
  }
  if (action === "context-prev" || action === "context-next") {
    const presenter = window.WordContextPresenter;
    const count = presenter?.contextsFor(word)?.records?.length || 0;
    if (count > 1) {
      const offset = action === "context-next" ? 1 : -1;
      state.contextIndex = presenter.normalizeIndex(state.contextIndex + offset, count);
      const current = currentContextView(word);
      if (current) recordContextReview(word, current.view);
      renderActiveCard();
    }
    return;
  }
  if (action.startsWith("pos-choice:")) {
    answerPosClassification(word, action.slice("pos-choice:".length));
    return;
  }
  if (action.startsWith("noun-choice:")) {
    answerNounCountability(word, action.slice("noun-choice:".length));
    return;
  }
  if (action.startsWith("verb-choice:")) {
    answerVerbTransitivity(word, action.slice("verb-choice:".length));
    return;
  }
  if (action.startsWith("family-choice:")) {
    answerWordFamily(word, action.slice("family-choice:".length));
    return;
  }
  if (action.startsWith("context-choice:")) {
    answerPosContext(word, action.slice("context-choice:".length));
    return;
  }
  if (action === "pos-skip") {
    skipPosQuiz(word);
    return;
  }
  if (action === "pos-speak") {
    speakTerm(word.term, { accent: "us" });
    return;
  }
  if (action === "speak-system-us" || action === "speak-system-uk") {
    speakTerm(word.term, { accent: action.endsWith("uk") ? "uk" : "us", preferSystem: true });
    return;
  }
  if (action === "speak") {
    speakTerm(word.term, { accent: "us" });
    return;
  }
  if (action === "next-reveal") {
    state.revealStep = Math.min(2, Number(state.revealStep || 0) + 1);
    renderActiveCard();
    return;
  }
  if (action === "reset-reveal") {
    state.revealStep = 0;
    state.answerVisible = false;
    renderActiveCard();
    return;
  }
  if (action.startsWith("set-error-reason:")) {
    if (!guardEditable()) return;
    word.errorReason = action.slice("set-error-reason:".length);
    word.important = true;
    word.updatedAt = new Date().toISOString();
    saveWords();
    renderActiveCard();
    showToast(`已标记原因：${word.errorReason}`);
    return;
  }
  if (action.startsWith("set-mastery:")) {
    if (!guardEditable()) {
      return;
    }
    setMastery(word, action.slice("set-mastery:".length));
    return;
  }
  if (action.startsWith("choice:")) {
    if (!guardEditable()) {
      return;
    }
    answerChoice(word, decodeURIComponent(action.slice("choice:".length)));
    return;
  }
  if (action === "speak-uk") {
    speakTerm(word.term, { accent: "uk" });
    return;
  }
  if (["check-spelling", "check-forms", "toggle-important", "remember", "fuzzy", "forgot"].includes(action) && !guardEditable()) {
    return;
  }
  if (action === "check-spelling") {
    if (state.practiceMode === "spell" && window.WordMemoryLearningPolicy.spellingEvidence(modeProgress(word), nowDate().getTime())) state.spellingHintUsed = true;
    const correct = isSpellingCorrect(state.spellingDraft, word);
    if (!correct) state.spellingHadError = true;
    const completedAt = new Date().toISOString();
    const firstCorrect = correct && !state.spellingResult?.correct;
    state.spellingResult = { correct };
    if (firstCorrect && state.settings.autoBritishNext) speakTerm(word.term, {accent: "uk", silent: true});
    state.answerVisible = true;
    if (state.practiceMode !== "spell" || !state.spellingAttemptRecorded) {
      recordMemoryMetric(word, "spelling", state.practiceMode === "spell" ? correct && !state.spellingHadError && !state.spellingHintUsed : correct);
      state.spellingAttemptRecorded = true;
    }
    state.pendingRatingMeta = { wordId: word.id, skipMetric: true, mode: "spelling" };
    recordModeHistory(word, {
      time: completedAt,
      result: state.practiceMode === "spell" && correct && (state.spellingHadError || state.spellingHintUsed) ? "spell-assisted" : (correct ? (["dictation", "dictationWeak"].includes(state.practiceMode) ? "dictation-correct" : "spell-correct") : (["dictation", "dictationWeak"].includes(state.practiceMode) ? "dictation-wrong" : "spell-wrong")),
      nextReviewAt: modeProgress(word).nextReviewAt || "",
    });
    if (!correct) {
      word.important = true;
    }
    word.updatedAt = completedAt;
    saveWords();
    if (state.practiceMode === "spell" && window.WordMemoryLearningPolicy.spellingOutcome(correct, state.spellingHadError, state.spellingHintUsed) === "remember") {
      handleCardAction("remember");
      showToast("独立拼对，已记录并进入下一词");
      return;
    }
    renderActiveCard();
    focusTypingInputSoon();
    scheduleBackgroundRender();
    showToast(state.practiceMode === "spell" ? "先看正确答案；按 Enter 记入稍后重测，看答案后改对不会算独立记住。" : (correct ? "拼对了，再按 Enter 直接记住" : "拼错了，再按 Enter 记为忘了"));
    return;
  }
  if (action === "check-forms") {
    const correct = isVerbFormsCorrect(state.formDrafts, word);
    const completedAt = new Date().toISOString();
    state.formResult = { correct };
    state.answerVisible = true;
    recordMemoryMetric(word, "spelling", correct);
    state.pendingRatingMeta = { wordId: word.id, skipMetric: true, mode: "spelling" };
    recordModeHistory(word, {
      time: completedAt,
      result: correct ? "forms-correct" : "forms-wrong",
      nextReviewAt: modeProgress(word).nextReviewAt || "",
    });
    if (!correct) {
      word.important = true;
    }
    word.updatedAt = completedAt;
    saveWords();
    renderActiveCard();
    focusTypingInputSoon();
    scheduleBackgroundRender();
    showToast(correct ? "变形拼对了，再按 Enter 直接记住" : "变形有错，再按 Enter 记为忘了");
    return;
  }
  if (action === "clear-spelling") {
    const evidence = {hadError:state.spellingHadError, hintUsed:state.spellingHintUsed, attempted:state.spellingAttemptRecorded};
    resetTypingState();
    state.spellingHadError = evidence.hadError;
    state.spellingHintUsed = evidence.hintUsed;
    state.spellingAttemptRecorded = evidence.attempted;
    state.answerVisible = false;
    renderActiveCard();
    return;
  }
  if (action === "show") {
    if (state.practiceMode === "spell" && !state.answerVisible) rememberSpellingHint(word);
    state.answerVisible = !state.answerVisible;
    renderActiveCard();
    if (state.answerVisible && inlineClozeFor(word) && state.settings.autoBritishNext) speakTerm(word.term, {accent: "uk", silent: true});
    return;
  }
  if (action === "toggle-important") {
    word.important = !word.important;
    word.updatedAt = new Date().toISOString();
    saveWords();
    render();
    showToast(word.important ? "已加入重点词" : "已取消重点");
    return;
  }
  if (["remember", "fuzzy", "forgot"].includes(action)) {
    if (state.practiceMode === "card" && action === "remember" && !state.answerVisible) {
      state.answerVisible = true;
      renderActiveCard();
      if (inlineClozeFor(word) && state.settings.autoBritishNext) speakTerm(word.term, {accent: "uk", silent: true});
      showToast(inlineClozeFor(word) ? "先核对挖空答案，再按回想是否正确评分。" : "先核对词义，再按回想是否正确评分；看答案后才想起，请选模糊或忘了。");
      return;
    }
    if (state.practiceMode === "spell" && action === "remember") {
      if (!state.spellingResult) return handleCardAction("check-spelling");
      action = window.WordMemoryLearningPolicy.spellingOutcome(state.spellingResult.correct, state.spellingHadError, state.spellingHintUsed);
    }
    if (state.practiceMode === "spell" && action === "forgot" && !state.answerVisible) {
      rememberSpellingHint(word);
      state.answerVisible = true;
      renderActiveCard();
      showToast("先看正确拼写，再点忘了；10分钟后重测。");
      return;
    }
    const progress = activeModeProgress(word);
    // B100：必须在评分前记录下一词。评分会改变当前词的排序/筛选状态，
    // 评分后才找下一词会出现“点了会了却仍停在原词”的视觉故障。
    const preferredNextId = nextWordIdBeforeRating(word.id);
    rememberReviewUndo(word, action);
    if (scheduleNext(word, progress.stage < 0 && action === "remember" ? "new" : action, { deferStoreWrites: true }) === false) return false;
    markManualInspection(word);
    if (state.sprint.active) {
      state.sprint.completed += 1;
    }
    state.answerVisible = false;
    resetTypingState();
    advanceAfterRating(word.id, preferredNextId);
    // 先写入新的 activeId，再保存；这样主存档/手机大容量存档也会记住“已经前进”的位置。
    saveWords({ immediate: true });
    renderStudyTransition({ preserveActive: true });
    maybeAutoSpeakNextBritish(action, word.id);
    focusTypingInputSoon();
  }
}

function setMode(mode) {
  setStudyMode(mode);
  state.answerVisible = false;
  resetTypingState();
  state.lastAutoSpokenId = null;
  render();
}

function startSprint() {
  if (state.sprint.active) {
    endSprint();
    render();
    return;
  }
  const now = nowDate();
  if (["spell", "dictation", "forms", "spellingWeak", "dictationWeak"].includes(state.practiceMode)) switchPracticeMode("card");
  state.sprint = {
    active: true,
    startedAt: now.toISOString(),
    endsAt: new Date(now.getTime() + 15 * 60 * 1000).toISOString(),
    completed: 0,
  };
  setStudyMode("all");
  state.answerVisible = false;
  resetTypingState();
  state.lastAutoSpokenId = null;
  render();
  showToast("15分钟冲刺开始：到期 → 重点 → 新词");
}

function startNewWords() {
  const newWords = state.words.filter((word) => statusOf(word) === "new" && wordMatchesActiveGroup(word));
  if (!newWords.length) {
    showToast("没有新词了");
    return;
  }
  setMode("new");
}

async function batchLearnNewWords() {
  if (!guardEditable()) {
    return;
  }
  const visibleNew = filteredWords().filter((word) => statusOf(word) === "new");
  const words = visibleNew.length ? visibleNew : state.words.filter((word) => statusOf(word) === "new" && wordMatchesActiveGroup(word));
  if (!words.length) {
    showToast("没有新词需要安排");
    return;
  }

  const scope = visibleNew.length === words.length && (state.query || state.filter !== "all") ? "当前筛选的新词" : "所有新词";
  const spellingCount = words.filter(word => translationSpellingInfo(word)).length;
  if (!confirm(`处理${scope}（${words.length} 个），其中 ${spellingCount} 个四级翻译词需要逐词拼写；可中途暂停。通过后安排第一次复习，是否开始？`)) {
    return;
  }

  let completedCount = 0;
  for (const word of words) {
    const completed = await withTranslationSpelling(word, () => scheduleNext(word, "new", { completedAt: nowDate(), silent: true }));
    if (completed === false) break;
    completedCount += 1;
    // Persist each success so reload/cancel cannot erase completed batch items.
    saveWords();
  }
  if (!completedCount) { showToast("已暂停，没有词被标为记完。"); return; }
  saveWords();
  setStudyMode("due");
  state.answerVisible = false;
  render();
  showToast(`已完成 ${completedCount} 个新词；其余 ${words.length - completedCount} 个保持原进度。`);
}

function deleteWord(id) {
  if (!guardEditable()) {
    return;
  }
  const word = state.words.find((item) => item.id === id);
  if (!word) {
    return;
  }
  if (!confirm(`删除「${word.term}」？`)) {
    return;
  }
  void permanentlyRemoveWord(word).catch(error => showToast(error.message));
}

function exportWords() {
  let speedReview = null;
  try {
    speedReview = window.SpeedReviewApp?.exportState?.() || JSON.parse(localStorage.getItem("wordPhrases220B225SpeedReviewV1") || "null");
  } catch {}
  const payload = {
    app: "专升本单词记忆",
    version: 1,
    reviewSteps: REVIEW_STEPS.map((step) => step.label),
    exportedAt: new Date().toISOString(),
    studyTime: state.studyTime,
    studySession: captureStudySessionSnapshot(),
    studyTime: normalizeStudyTime(state.studyTime || {}),
    dailyCompleted: normalizeDailyCompletedStore(dailyCompletedStore),
    checkIn: normalizeCheckInStore(checkInStore),
    reviewActions: normalizeReviewActionStore(reviewActionStore),
    contextStudy: normalizeContextStudyStore(contextStudyStore),
    memoryLab: normalizeMemoryLabStore(memoryLabStore),
    browsePractice: normalizeBrowsePracticeSnapshot(state.browsePractice || {}),
    peppaZone: window.PeppaZone?.exportState?.() || null,
    spellingLab: window.SpellingHubApp?.exportState?.() || (() => { try { return JSON.parse(localStorage.getItem("wordPhrases220B225SpellingLabV2") || "null"); } catch { return null; } })(),
    speedReview,
    words: state.words,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `专升本单词本机备份-${todayKey()}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function isDictationWordRecord(word) {
  const id = normalizeText(word?.id || "");
  const groups = Array.isArray(word?.groups) ? word.groups : [];
  return /^dictation-(?:[1-4]|15)-/.test(id) || groups.some((group) => /^第[一二三四]次听写内容$/.test(normalizeText(group)));
}

function dictationImportKey(word) {
  const group = (Array.isArray(word?.groups) ? word.groups : [])
    .map(normalizeText)
    .find((item) => /^第[一二三四]次听写内容$/.test(item)) || "听写内容";
  return `${group}|${normalizeText(word?.term || "").toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ")}`;
}

function mergeImportedProgressOnly(target, incoming) {
  if (!target || !incoming) return target;
  mergeEditedMeaning(target, incoming);
  target.important = Boolean(target.important || incoming.important);
  if ((incoming.mastery || "未学") !== "未学") target.mastery = incoming.mastery;
  target.progress = normalizeModeProgress(target);
  const incomingProgress = normalizeModeProgress(incoming);
  PROGRESS_MODES.forEach((mode) => {
    target.progress[mode] = mergeProgressRecord(target.progress[mode] || {}, incomingProgress[mode] || {});
  });
  const legacy = mergeProgressRecord(
    { status: target.status, stage: target.stage, nextReviewAt: target.nextReviewAt, lastStudiedAt: target.lastStudiedAt, history: target.history || [] },
    { status: incoming.status, stage: incoming.stage, nextReviewAt: incoming.nextReviewAt, lastStudiedAt: incoming.lastStudiedAt, history: incoming.history || [] }
  );
  // 备份中的顶层状态和 card 进度可能不一致。card 才是卡片学习的真实进度，
  // 导入后必须同步回顶层，否则听写分组会显示成未学。
  const mergedCard = target.progress.card || legacy;
  const finalCard = mergeProgressRecord(legacy, mergedCard);
  target.progress.card = finalCard;
  target.status = finalCard.status;
  target.stage = finalCard.stage;
  target.nextReviewAt = finalCard.nextReviewAt;
  target.lastStudiedAt = finalCard.lastStudiedAt;
  target.history = finalCard.history;
  if (incoming.updatedAt && (!target.updatedAt || incoming.updatedAt > target.updatedAt)) target.updatedAt = incoming.updatedAt;
  return target;
}

async function importWords(event) {
  if (!guardEditable()) {
    event.target.value = "";
    return;
  }
  const file = event.target.files[0];
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const incoming = Array.isArray(parsed) ? parsed : parsed.words;
    if (!Array.isArray(incoming)) throw new Error("Invalid file");

    const replaceProfile = !Array.isArray(parsed) && parsed.profileImportMode === "replace";
    if (!replaceProfile) {
      state.studyTime = mergeStudyTimeForCloud(state.studyTime, loadStudyTime());
      saveStudyTime();
    }
    if (replaceProfile) {
      const approved = window.confirm("这是独立档案替换导入：将清除本浏览器现有学习进度，再写入该档案。确定继续吗？");
      if (!approved) return;
      await b186ClearProfilePersistenceForReplacement();
      state.words = cloneBuiltinWords();
      state.studyTime = normalizeStudyTime(parsed.studyTime || {});
      dailyCompletedStore = normalizeDailyCompletedStore(parsed.dailyCompleted || {});
      checkInStore = normalizeCheckInStore(parsed.checkIn || {});
      reviewActionStore = normalizeReviewActionStore(parsed.reviewActions || {});
      contextStudyStore = normalizeContextStudyStore(parsed.contextStudy || {});
      memoryLabStore = normalizeMemoryLabStore(parsed.memoryLab || {});
      setBrowsePracticeSnapshot(parsed.browsePractice || {}, { merge: false, save: false, notify: true });
    }

    const records = incoming.map(word=>typeof validExerciseIncoming==="function"?validExerciseIncoming(word):word).filter(Boolean).map(normalizeWord).filter((word) => word.term);
    const byId = new Map(state.words.map((word) => [normalizeText(word.id), word]));
    const byTerm = new Map();
    const byDictation = new Map();
    state.words.forEach((word) => {
      if (isDictationWordRecord(word)) byDictation.set(dictationImportKey(word), word);
      else {
        const key = normalizeText(word.term).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ");
        if (key && !byTerm.has(key)) byTerm.set(key, word);
      }
    });

    let restored = 0;
    let added = 0;
    const seenIds = new Set();
    const seenTerms = new Set();
    records.forEach((word) => {
      const id = normalizeText(word.id);
      const termKey = normalizeText(word.term).toLowerCase().replace(/[’‘`]/g, "'").replace(/\s+/g, " ");
      const dictation = isDictationWordRecord(word);
      const uniqueKey = dictation ? `id:${id || dictationImportKey(word)}` : `term:${termKey}`;
      const seenSet = dictation ? seenIds : seenTerms;
      if (seenSet.has(uniqueKey)) return;
      seenSet.add(uniqueKey);

      let target = id ? byId.get(id) : null;
      if (!target && dictation) target = byDictation.get(dictationImportKey(word));
      if (!target && !dictation) target = byTerm.get(termKey);

      if (target) {
        if (dictation || isDictationWordRecord(target)) {
          mergeImportedProgressOnly(target, word);
        } else {
          mergeRuntimeWord(target, word);
        }
        restored += 1;
      } else {
        state.words.push(word);
        byId.set(id, word);
        if (dictation) byDictation.set(dictationImportKey(word), word);
        else byTerm.set(termKey, word);
        added += 1;
      }
    });

    if (parsed.studyTime) {
      // B068：导入较旧备份时只补全时长，绝不把本机或恢复基线中的累计时长降回去。
      state.studyTime = replaceProfile ? normalizeStudyTime(parsed.studyTime) : mergeStudyTimeForCloud(state.studyTime, parsed.studyTime);
      saveStudyTime();
    }
    if (parsed.dailyCompleted) {
      dailyCompletedStore = replaceProfile ? normalizeDailyCompletedStore(parsed.dailyCompleted) : mergeDailyCompletedStores(dailyCompletedStore, parsed.dailyCompleted);
      saveDailyCompletedStore();
    }
    if (parsed.checkIn) {
      checkInStore = replaceProfile ? normalizeCheckInStore(parsed.checkIn) : mergeCheckInStores(checkInStore, parsed.checkIn);
      saveCheckInStore();
    }
    if (parsed.reviewActions) {
      reviewActionStore = replaceProfile ? normalizeReviewActionStore(parsed.reviewActions) : mergeReviewActionStores(reviewActionStore, parsed.reviewActions);
      saveReviewActionStore();
    }
    if (parsed.contextStudy) {
      contextStudyStore = replaceProfile ? normalizeContextStudyStore(parsed.contextStudy) : mergeContextStudyStores(contextStudyStore, parsed.contextStudy);
      saveContextStudyStore();
    }
    if (parsed.memoryLab) {
      memoryLabStore = replaceProfile ? normalizeMemoryLabStore(parsed.memoryLab) : mergeMemoryLabStores(memoryLabStore, parsed.memoryLab);
      saveMemoryLabStore();
    }
    if (parsed.browsePractice) {
      setBrowsePracticeSnapshot(parsed.browsePractice, { merge: !replaceProfile, save: false, notify: true });
    }
    if (parsed.peppaZone && window.PeppaZone?.importState) {
      window.PeppaZone.importState(parsed.peppaZone, { merge: true });
    }
    if (parsed.spellingLab) {
      try {
        if (window.SpellingHubApp?.importState) window.SpellingHubApp.importState(parsed.spellingLab, { merge: !replaceProfile });
        else localStorage.setItem("wordPhrases220B225SpellingLabPendingV2", JSON.stringify(parsed.spellingLab));
      } catch {}
    }
    if (parsed.speedReview) {
      try { window.SpeedReviewApp?.importState?.(parsed.speedReview, { replace: replaceProfile || parsed.speedReviewRecoveryMode === "replace" }); } catch {}
      // SpeedReviewApp.importState above restores the snapshot exactly once.
    }
    syncTodayCompletedFromHistories();
    backfillCheckInFromExistingRecords();
    backfillReviewActionsFromExistingRecords();
    if (parsed.studySession) applyStudySessionSnapshot(parsed.studySession);
    else setActiveId(null);
    const persisted = await saveWordsDurably({ skipCloud: true, allowRegression: replaceProfile });
    render();
    showToast(persisted ? `${replaceProfile ? "独立档案替换" : "备份恢复"}并保存完成：恢复进度 ${restored} 条，新增 ${added} 条` : '备份已读入但保存失败，请立即导出，不要刷新页面');
  } catch (error) {
    console.error("Import failed", error);
    showToast("导入失败，请选择正确的词库备份文件");
  } finally {
    event.target.value = "";
  }
}

function planText() {
  const items = state.words
    .filter(wordMatchesActiveGroup)
    .filter(isTodayReview)
    .sort((a, b) => activeModeProgress(a).nextReviewAt.localeCompare(activeModeProgress(b).nextReviewAt));
  if (!items.length) {
    return "今天暂无单词复习安排。";
  }
  return items.map((word) => `${formatTime(activeModeProgress(word).nextReviewAt)}  ${word.term}  ${word.meaning || word.phrase || ""}`).join("\n");
}

async function copyPlan() {
  const text = planText();
  try {
    await navigator.clipboard.writeText(text);
    showToast("今日计划已复制");
  } catch {
    showToast(text);
  }
}


function fingerActionLabel(action) {
  const labels = {
    remember: "记完",
    fuzzy: "模糊",
    forgot: "忘了",
    "undo-review": "撤回上一个",
    show: state.answerVisible ? "隐藏释义" : "显示释义",
  };
  return labels[action] || action;
}

function setFingerStatus(message, tone = "") {
  if (els.gazeStatus) els.gazeStatus.textContent = message;
  if (els.gazePanel) els.gazePanel.dataset.tone = tone;
}

function startFingerControl() {
  showToast("手指翻词已关闭：当前版本优先保证按钮稳定和显示词义。");
  return;
  const control = state.fingerControl;
  if (control.enabled) {
    stopFingerControl();
    return;
  }
  try { stopGazeControl(""); } catch (error) {}
  control.enabled = true;
  control.pointerId = null;
  control.pendingAction = "";
  control.pendingLabel = "";
  control.pendingUntil = 0;
  if (els.gazePanel) els.gazePanel.hidden = false;
  if (els.gazeGuide) els.gazeGuide.hidden = true;
  setFingerStatus("手指翻词已开启：轻点卡片空白处显示释义；右滑两次记完，左滑两次忘了，上滑两次模糊，下滑两次撤回。", "ok");
  updateGazeButton();
  showToast("手指翻词已开启，不需要摄像头");
}

function stopFingerControl(message = "已关闭手指翻词") {
  const control = state.fingerControl;
  if (!control) return;
  control.enabled = false;
  control.pointerId = null;
  control.pendingAction = "";
  control.pendingLabel = "";
  control.pendingUntil = 0;
  document.querySelectorAll(".finger-armed").forEach((node) => node.classList.remove("finger-armed"));
  if (els.gazePanel) els.gazePanel.hidden = true;
  updateGazeButton();
  if (message) showToast(message);
}

function isFingerIgnoredTarget(target) {
  return Boolean(target?.closest?.("button, input, textarea, select, a, [contenteditable='true'], [data-card-action], [data-row-action]"));
}

function clearFingerArmed() {
  document.querySelectorAll(".finger-armed").forEach((node) => node.classList.remove("finger-armed"));
}

function armFingerAction(action, label, directionText) {
  const control = state.fingerControl;
  const now = Date.now();
  const samePending = control.pendingAction === action && now < control.pendingUntil;
  const button = els.activeCard?.querySelector(`[data-card-action="${action}"]`);
  clearFingerArmed();
  if (samePending) {
    control.pendingAction = "";
    control.pendingLabel = "";
    control.pendingUntil = 0;
    handleCardAction(action);
    setFingerStatus(`已执行：${label}`, "ok");
    return;
  }
  control.pendingAction = action;
  control.pendingLabel = label;
  control.pendingUntil = now + 3800;
  button?.classList.add("finger-armed");
  setFingerStatus(`${directionText}已锁定：${label}。3.8 秒内再滑一次同方向才执行。`, "warn");
  showToast(`再${directionText}一次确认：${label}`);
}

function handleFingerGesture(action, directionText) {
  if (!action) return;
  if (action === "show") {
    handleCardAction("show");
    setFingerStatus(`${fingerActionLabel("show")}已执行。`, "ok");
    return;
  }
  armFingerAction(action, fingerActionLabel(action), directionText);
}

function onFingerPointerDown(event) {
  const control = state.fingerControl;
  if (!control?.enabled || !els.activeCard?.contains(event.target)) return;
  if (event.pointerType === "mouse" && event.button !== 0) return;
  if (isFingerIgnoredTarget(event.target)) return;
  control.pointerId = event.pointerId;
  control.startX = event.clientX;
  control.startY = event.clientY;
  control.startedAt = Date.now();
}

function onFingerPointerUp(event) {
  const control = state.fingerControl;
  if (!control?.enabled || control.pointerId !== event.pointerId) return;
  const dx = event.clientX - control.startX;
  const dy = event.clientY - control.startY;
  const elapsed = Date.now() - control.startedAt;
  control.pointerId = null;
  if (elapsed > 1600) return;
  const absX = Math.abs(dx);
  const absY = Math.abs(dy);
  const minSwipe = 72;
  if (Math.max(absX, absY) < 28) {
    handleFingerGesture("show", "轻点");
    return;
  }
  if (Math.max(absX, absY) < minSwipe) return;
  if (absX > absY * 1.25) {
    if (dx > 0) handleFingerGesture("remember", "右滑");
    else handleFingerGesture("forgot", "左滑");
    return;
  }
  if (absY > absX * 1.25) {
    if (dy < 0) handleFingerGesture("fuzzy", "上滑");
    else handleFingerGesture("undo-review", "下滑");
  }
}

function onFingerPointerCancel(event) {
  const control = state.fingerControl;
  if (!control?.enabled) return;
  if (control.pointerId === event.pointerId) control.pointerId = null;
}

function wireEvents() {
  els.wordForm.addEventListener("submit", addWord);
  els.clearFormButton.addEventListener("click", clearForm);
  els.bulkAddButton.addEventListener("click", bulkAdd);
  els.clearBulkButton.addEventListener("click", () => {
    els.bulkInput.value = "";
    els.bulkInput.focus();
  });
  els.gazeControlButton?.addEventListener("click", startFingerControl);
  els.gazeStopButton?.addEventListener("click", () => stopFingerControl());
  window.addEventListener("resize", () => updateGazeGuidePosition());
  window.addEventListener("scroll", () => {
    if (state.gazeControl?.enabled || state.gazeControl?.starting) updateGazeGuidePosition();
  }, { passive: true });
  els.activeCard.addEventListener("pointerdown", onFingerPointerDown, { passive: true });
  els.activeCard.addEventListener("pointerup", onFingerPointerUp, { passive: true });
  els.activeCard.addEventListener("pointercancel", onFingerPointerCancel, { passive: true });
  els.activeCard.addEventListener("pointerleave", onFingerPointerCancel, { passive: true });
  els.activeCard.addEventListener("click", (event) => {
    if (togglePhraseBlank(event)) return;
    const button = event.target.closest("[data-card-action]");
    if (!button || button.disabled) return;
    try {
      handleCardAction(button.dataset.cardAction);
    } catch (error) {
      console.error("主卡片按钮执行失败", button.dataset.cardAction, error);
      showToast("按钮执行失败，请刷新后重试");
    }
  });
  els.activeCard.addEventListener("input", (event) => {
    if (event.target.matches("[data-spell-input]")) {
      state.spellingDraft = event.target.value;
      state.spellingResult = null;
    }
    if (event.target.matches("[data-form-input]")) {
      state.formDrafts[event.target.dataset.formInput] = event.target.value;
      state.formResult = null;
    }
  });
  els.activeCard.addEventListener("keydown", (event) => {
    if (event.target.matches("[data-spell-input]") && event.key === "Enter") {
      event.preventDefault();
      if (state.spellingResult) {
        handleCardAction(state.spellingResult.correct ? "remember" : "forgot");
      } else {
        handleCardAction("check-spelling");
      }
    }
    if (event.target.matches("[data-form-input]") && event.key === "Enter") {
      event.preventDefault();
      if (state.formResult) {
        handleCardAction(state.formResult.correct ? "remember" : "forgot");
      } else {
        handleCardAction("check-forms");
      }
    }
  });
  els.wordList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-row-action]");
    if (!button) {
      return;
    }
    if (button.dataset.rowAction === "load-more") {
      state.wordListLimit = Math.min((state.wordListLimit || 40) + 40, filteredWords().length);
      renderWordList();
      return;
    }
    const row = button.closest("[data-id]");
    if (!row) {
      return;
    }
    if (button.dataset.rowAction === "study") {
      setStudyMode("all");
      setActiveId(row.dataset.id);
      state.answerVisible = false;
      resetTypingState();
      state.lastAutoSpokenId = null;
      render();
    }
    if (button.dataset.rowAction === "important") {
      if (!guardEditable()) {
        return;
      }
      const word = state.words.find((item) => item.id === row.dataset.id);
      if (word) {
        word.important = !word.important;
        word.updatedAt = new Date().toISOString();
        saveWords();
        render();
      }
    }
    if (button.dataset.rowAction === "delete") {
      deleteWord(row.dataset.id);
    }
  });
  els.groupProgress.addEventListener("click", (event) => {
    const filterBtn = event.target.closest('[data-progress-filter]');
    if (filterBtn) {
      progressGroupFilter = filterBtn.dataset.progressFilter || "全部";
      renderGroupProgress();
      return;
    }
    const cet4FilterBtn = event.target.closest('[data-progress-cet4-filter]');
    if (cet4FilterBtn) {
      progressCet4Filter = cet4FilterBtn.dataset.progressCet4Filter || "四级核心";
      renderGroupProgress();
      return;
    }
    const card = event.target.closest('[data-group-action="study"]');
    if (!card) {
      return;
    }
    const picked = canonicalProgressGroupName(card.dataset.group || "all");
    state.activeGroup = picked.startsWith("__root__") ? (card.dataset.group || picked) : picked;
    state.wordListLimit = 40;
    state.mode = "all";
    // B103：从“学习进度”点某一组时，保留用户当前训练方式。
    // 例如用户正在看“拼写”进度，点“蓝色森林 42”就必须继续进入拼写，
    // 不能像旧版一样强制改回卡片，导致“我点的是拼写却变成其他的”。
    const currentPracticeMode = PROGRESS_MODES.includes(state.practiceMode) ? state.practiceMode : "card";
    state.practiceMode = currentPracticeMode;
    const session = ensurePracticeSession(currentPracticeMode);
    session.mode = "all";
    session.activeId = null;
    setActiveId(null);
    state.answerVisible = false;
    resetTypingState();
    state.lastAutoSpokenId = null;
    chooseActiveWord(true);
    render();
    activateModuleFromApp("study");
    const groupLabel = activeGroupDisplayName(state.activeGroup);
    const practiceLabel = PROGRESS_MODE_LABELS[state.practiceMode] || "当前模式";
    showToast(state.activeGroup === "all" ? `已切回全部词库 · ${practiceLabel}` : `只背 ${groupLabel} · ${practiceLabel}`);
  });
  els.searchInput.addEventListener("input", (event) => {
    state.query = event.target.value.trim();
    state.wordListLimit = 40;
    renderWordList();
  });
  els.statusFilter.addEventListener("change", (event) => {
    state.filter = event.target.value;
    state.wordListLimit = 40;
    renderWordList();
  });
  els.librarySourceFilter.addEventListener("change", (event) => {
    state.librarySourceFilter = event.target.value;
    state.wordListLimit = 40;
    renderWordList();
  });
  els.listMaskMode.addEventListener("change", (event) => {
    state.listMaskMode = LIST_MASK_MODES.includes(event.target.value) ? event.target.value : "show";
    renderWordList();
  });
  els.cloudSyncButton?.addEventListener("click", openCloudDialog);
  els.closeCloudButton?.addEventListener("click", closeCloudDialog);
  els.cancelCloudButton?.addEventListener("click", closeCloudDialog);
  els.cloudSlugInput?.addEventListener("blur", () => {
    els.cloudSlugInput.value = normalizeCloudSlug(els.cloudSlugInput.value);
  });
  els.supabaseUrlInput?.addEventListener("blur", () => {
    const normalized = normalizeSupabaseUrl(els.supabaseUrlInput.value);
    if (normalized) {
      els.supabaseUrlInput.value = normalized;
    }
    saveSupabaseSettingsFromDialog();
  });
  els.supabaseKeyInput?.addEventListener("blur", () => {
    els.supabaseKeyInput.value = normalizeText(els.supabaseKeyInput.value);
    saveSupabaseSettingsFromDialog();
  });
  els.shareBaseUrlInput?.addEventListener("blur", () => {
    els.shareBaseUrlInput.value = normalizeShareBaseUrl(els.shareBaseUrlInput.value);
    try {
      localStorage.setItem(SHARE_BASE_URL_KEY, els.shareBaseUrlInput.value);
    } catch {
      // The link can still be copied even if the browser refuses storage.
    }
  });
  els.cloudForm?.addEventListener("submit", async (event) => {
    event.preventDefault();
    const config = readCloudFormConfig();
    if (EDITOR_VIEW_SLUG && !state.cloud.canEdit) {
      await connectSharedEditCloud();
      return;
    }
    const localOk = await saveLocalCloudSettingsOnly(config, { silent: true, closeDialog: false });
    if (!localOk) return;
    setCloudStatus("正在保存到云端……本机记录已先保存。", "");
    const ok = await saveCloudNow({ config: { ...config, autoSync: true } });
    if (ok) {
      closeCloudDialog();
    }
  });
  els.localSaveButton?.addEventListener("click", async () => {
    const config = readCloudFormConfig();
    await saveLocalCloudSettingsOnly(config);
  });
  els.tryCloudSaveButton?.addEventListener("click", async () => {
    const config = readCloudFormConfig();
    const localOk = await saveLocalCloudSettingsOnly(config, { silent: true, closeDialog: false });
    if (!localOk) return;
    setCloudStatus("正在检查并保存到云端……本机记录已先保存。", "");
    const ok = await saveCloudNow({ config: { ...config, autoSync: true } });
    if (ok) {
      closeCloudDialog();
    }
  });
  els.loadCloudButton?.addEventListener("click", async () => {
    const config = readCloudFormConfig();
    await loadCloudToLocal({ slug: config.slug, pin: config.pin });
  });
  els.copyPublicLinkButton?.addEventListener("click", copyPublicLink);
  els.copyEditLinkButton?.addEventListener("click", copyEditLink);
  els.importButton.addEventListener("click", () => els.importInput.click());
  els.importInput.addEventListener("change", importWords);
  els.exportButton.addEventListener("click", exportWords);
  els.copyPlanButton.addEventListener("click", copyPlan);
  els.examDateInput.addEventListener("change", (event) => {
    state.settings.examDate = event.target.value || defaultExamDate();
    saveSettings();
    renderDashboard();
  });
  els.dictationOrderSelect?.addEventListener("change", (event) => {
    state.dictationOrder = event.target.value;
    setActiveId(null);
    state.answerVisible = false;
    resetTypingState();
    state.lastAutoSpokenId = null;
    render();
  });
  document.querySelectorAll("[data-practice-mode]").forEach((button) => {
    button.addEventListener("click", () => {
      switchPracticeMode(button.dataset.practiceMode);
    });
  });
  els.startNewButton.addEventListener("click", startNewWords);
  els.batchLearnButton.addEventListener("click", batchLearnNewWords);
  els.sprintButton.addEventListener("click", startSprint);
  els.weakOnlyButton?.addEventListener("click", () => setMode("weak"));
  els.focusDueButton.addEventListener("click", () => {
    switchPracticeMode("card");
    setMode("due");
  });
  els.dueModeButton.addEventListener("click", () => setMode("due"));
  els.newModeButton.addEventListener("click", () => setMode("new"));
  els.allModeButton.addEventListener("click", () => setMode("all"));
  els.checkInPrev?.addEventListener("click", () => {
    checkInMonthOffset -= 1;
    renderCheckInCalendar();
  });
  els.checkInNext?.addEventListener("click", () => {
    checkInMonthOffset = Math.min(0, checkInMonthOffset + 1);
    renderCheckInCalendar();
  });
  els.checkInToday?.addEventListener("click", () => {
    checkInMonthOffset = 0;
    renderCheckInCalendar();
  });
}

function registerServiceWorker() {
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(() => {
        // Offline support is progressive; a registration failure must not block study.
      });
    }, { once: true });
  }
}

function resetWordLearningProgressForBrowseQuiz(id, options = {}) {
  const canonicalId = canonicalBuiltinAliasId(id);
  const word = state.words.find((item) => String(item.id) === String(canonicalId));
  if (!word) return { ok: false, reason: "not-found" };
  if (!guardEditable()) return { ok: false, reason: "read-only" };
  const resetAt = new Date().toISOString();
  word.mastery = "未学";
  word.status = "new";
  word.stage = -1;
  word.nextReviewAt = "";
  word.lastStudiedAt = resetAt;
  word.updatedAt = resetAt;
  word.history = [];
  word.progress = normalizeModeProgress(word);
  PROGRESS_MODES.forEach((mode) => {
    word.progress[mode] = {
      status: "new",
      stage: -1,
      nextReviewAt: "",
      lastStudiedAt: resetAt,
      resetAt,
      history: [],
    };
  });
  memoryLabStore.metrics[word.id] = {
    recognition: normalizeAbilityStat(),
    spelling: normalizeAbilityStat(),
    confusedWith: {},
    resetAt,
    updatedAt: resetAt,
  };
  if (Array.isArray(memoryLabStore.flow?.recentIds)) {
    memoryLabStore.flow.recentIds = memoryLabStore.flow.recentIds.filter((wordId) => String(wordId) !== String(word.id));
  }
  saveMemoryLabStore();
  reconcileDailyCompletedWord(word);
  saveDailyCompletedStore();
  saveWords({ immediate: true });
  return { ok: true, id: word.id, resetAt, reason: normalizeText(options.reason || "browse-quiz-wrong") };
}

window.WordMemoryApp = {
  showToast,
  getWords: () => state.words,
  getRequiredWords: () => state.words.filter(word => !b239QueueProjection().archived.has(word.id)),
  getWord: (id) => { const canonicalId = canonicalBuiltinAliasId(id); return state.words.find((word) => String(word.id) === String(canonicalId)) || null; },
  getMemoryLab: () => normalizeMemoryLabStore(memoryLabStore),
  getAbility: (id) => { const canonicalId = canonicalBuiltinAliasId(id); return wordAbilitySummary(state.words.find((word) => String(word.id) === String(canonicalId)) || { id: canonicalId }); },
  getQuickSession: quickSessionSnapshot,
  getTodayWrongIds: todayWrongWordIds,
  startQuickSession,
  stopQuickSession: () => finishQuickSession("manual"),
  tickQuickSession,
  openMobileFocus: (mode = "recall") => {
    if (!mobileFocusController) initializeMobileFocus();
    mobileFocusController?.open?.();
    mobileFocusController?.setMode?.(["recall", "choice", "spelling"].includes(mode) ? mode : "recall");
  },
  setMiniRecapEnabled: (enabled) => {
    memoryLabStore.flow.autoMiniRecap = Boolean(enabled);
    if (!enabled) {
      memoryLabStore.flow.completedSinceRecap = 0;
      memoryLabStore.flow.recentIds = [];
      memoryLabStore.flow.recentMiniRecapIds = [];
      if (state.quickSession?.active && state.quickSession.type === "mini-recap") finishQuickSession("disabled", { immediate: true });
    }
    saveMemoryLabStore();
    saveWords();
    notifyMemoryLab();
  },
  openWord: (id) => {
    const canonicalId = canonicalBuiltinAliasId(id);
    const word = state.words.find((item) => String(item.id) === String(canonicalId));
    if (!word) return false;
    state.quickSession.active = false;
    state.practiceMode = "card";
    state.mode = "all";
    state.activeGroup = "all";
    setActiveId(canonicalId);
    state.answerVisible = false;
    resetTypingState();
    render();
    try { history.replaceState(null, "", "#study"); } catch { location.hash = "study"; }
    document.querySelector('[data-module-target="study"]')?.click?.();
    return true;
  },
  openMainSpelling: (groupName = 'all') => {
    const requestedRaw = normalizeText(groupName || 'all');
    const requestedGroup = requestedRaw.startsWith('__root__') ? requestedRaw : canonicalProgressGroupName(requestedRaw);
    const requestedRoot = activeRootGroupName(requestedGroup);
    const hasGroup = requestedGroup === 'all' || (requestedRoot
      ? state.words.some((word) => wordGroupNames(word).some((name) => progressRootName(name) === requestedRoot))
      : state.words.some((word) => wordGroupNames(word).some((name) => canonicalProgressGroupName(name) === requestedGroup)));
    savePracticeSession();
    state.quickSession.active = false;
    state.practiceMode = 'spell';
    state.mode = 'all';
    state.activeGroup = hasGroup ? requestedGroup : 'all';
    state.practiceSessions.spell = { mode: 'all', activeId: null };
    setActiveId(null);
    state.answerVisible = false;
    resetTypingState();
    state.lastAutoSpokenId = null;
    chooseActiveWord(true);
    render();
    activateModuleFromApp('study');
    showToast(state.activeGroup === 'all' ? '已进入主要记单词的拼写模式' : `已进入 ${activeGroupDisplayName(state.activeGroup)} 的主要拼写模式`);
    return true;
  },
  speakWord: (id, options = {}) => {
    const canonicalId = canonicalBuiltinAliasId(id);
    const word = state.words.find((item) => String(item.id) === String(canonicalId));
    if (!word) return false;
    return speakTerm(word.term, { ...options, accent: options.accent === "uk" ? "uk" : "us" });
  },
  warmWordPronunciation: (id, accent = "uk") => {
    const canonicalId = canonicalBuiltinAliasId(id);
    const word = state.words.find((item) => String(item.id) === String(canonicalId));
    if (!word) return false;
    warmPronunciation(word.term, accent === "us" ? "us" : "uk");
    return true;
  },
  isPhraseWord,
  wordSources,
  wordGroupNames,
  wordFamilyStem,
  statusOf,
  weakScore,
  priorityOf,
  meaningSegments,
  escapeHTML,
  getBrowsePractice: () => cloneBrowsePracticeValue(state.browsePractice || {}),
  setBrowsePractice: (snapshot, options = {}) => setBrowsePracticeSnapshot(snapshot, { merge: options.merge !== false, save: options.save !== false, notify: options.notify !== false }),
  save: () => saveWords({ immediate: true }),
  saveBuffered: () => saveWords(),
  getProgressSafety: () => ({
    version: "B170",
    goldenLabel: B168_GOLDEN_LABEL,
    goldenMergedCount: b168GoldenMergedCount,
    blocked: b168GuardBlocked,
    current: b168SafetySummaryFromState(),
    floor: b168EffectiveGuardMeta(),
  }),
  recordCheckIn: (payload = {}) => recordStudyCheckIn(payload),
  resetWordLearningProgress: (id, options = {}) => resetWordLearningProgressForBrowseQuiz(id, options),
};

// 打开页面默认使用卡片模式；同时恢复上次保存的卡片筛选、分组和当前位置。
state.practiceMode = "card";
ensurePracticeSession("card").mode = state.mode;
ensurePracticeSession("card").activeId = state.activeId;

registerServiceWorker();
installStudyTimeTracker();
hydrateFocusTracks().then(() => {
  wireEvents();
  initializeMobileFocus();
  renderStats();
  hydrateWordsFromMobileDatabase().then(() => {
    if (mobileDbHydrated) initializeCloudFromUrl();
  });
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden") {
    flushDeferredLearningStoreSave();
    if (mobileDbHydrated) saveWords({ skipCloud: true, immediate: true });
  }
});
window.addEventListener("pagehide", () => {
  flushDeferredLearningStoreSave();
  if (mobileDbHydrated) saveWords({ skipCloud: true, immediate: true });
});
window.addEventListener("beforeunload", () => {
  flushDeferredLearningStoreSave();
  if (mobileDbHydrated) flushBufferedWordSave({ skipCloud: true, force: true });
});
let periodicHeavyRefreshTicks = 0;
setInterval(() => {
  tickStudyTime();
  tickQuickSession();
  renderClock();
  renderSprintStatus();
  periodicHeavyRefreshTicks += 1;
  // 长列表和分组统计不再每30秒强制重绘；每2分钟在空闲时刷新一次。
  if (periodicHeavyRefreshTicks >= 4) {
    periodicHeavyRefreshTicks = 0;
    scheduleBackgroundRender();
  }
}, 30 * 1000);

