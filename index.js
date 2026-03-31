const STORAGE_KEY = "textbook-slide-maker";

const defaultSlides = [
  {
    id: 1,
    section: "イントロダクション",
    title: "タイトルを入力",
    headline: "ヘッドラインを入力",
    body: "本文を入力してください。",
    script: "タイトルを入力\nヘッドラインを入力\n本文を入力してください。",
    notes: "",
    titleSize: null,
    headlineSize: null,
    bodySize: null,
    titleColor: "",
    headlineColor: "",
    bodyColor: "",
    accentColor: "",
    effect: "",
    textEffect: "",
    titleEffect: "",
    headlineEffect: "",
    bodyEffect: "",
    bgEffect: "",
    moodEffect: ""
  }
];

let slides = [];
let currentIndex = 0;
let currentPageSize = "a4";
let currentEffect = "fade";
let currentTextEffect = "fade";
let currentBgEffect = "none";
let currentMoodEffect = "none";
let currentSlideTheme = "light";
let isPresenting = false;
let isAutoPlaying = false;
let autoPlayTimer = null;
let ttsEnabled = true;
let ttsVoiceUri = "";
let ttsRate = 1;
let activeUtterance = null;
let ttsSyncMode = "both";
let scriptSyncState = null;
let bodySyncState = null;
let ttsQueueTimer = null;
let activeSpeechPlan = null;
let speechSessionId = 0;
const isPointInside = (element, event) => {
  if (!element || !event) {
    return false;
  }
  const rect = element.getBoundingClientRect();
  return event.clientX >= rect.left && event.clientX <= rect.right
    && event.clientY >= rect.top && event.clientY <= rect.bottom;
};

const slideList = document.getElementById("slide-list");
const slideSelect = document.getElementById("slide-select");
const inputSection = document.getElementById("input-section");
const inputTitle = document.getElementById("input-title");
const inputHeadline = document.getElementById("input-headline");
const inputBody = document.getElementById("input-body");
const inputNotes = document.getElementById("input-notes");
const styleTitleSizeInput = document.getElementById("style-title-size");
const styleHeadlineSizeInput = document.getElementById("style-headline-size");
const styleBodySizeInput = document.getElementById("style-body-size");
const styleTitleColorInput = document.getElementById("style-title-color");
const styleHeadlineColorInput = document.getElementById("style-headline-color");
const styleBodyColorInput = document.getElementById("style-body-color");
const styleAccentColorInput = document.getElementById("style-accent-color");
const styleResetBtn = document.getElementById("style-reset");
const slideEffectSelect = document.getElementById("slide-effect-select");
const slideTextEffectSelect = document.getElementById("slide-text-effect-select");
const slideBgEffectSelect = document.getElementById("slide-bg-effect-select");
const slideMoodEffectSelect = document.getElementById("slide-mood-effect-select");
const titleTextEffectSelect = document.getElementById("title-text-effect-select");
const headlineTextEffectSelect = document.getElementById("headline-text-effect-select");
const bodyTextEffectSelect = document.getElementById("body-text-effect-select");
const effectResetBtn = document.getElementById("effect-reset");
const attachmentInput = document.getElementById("attachment-input");
const attachmentList = document.getElementById("attachment-list");
const previewSection = document.getElementById("preview-section");
const previewTitle = document.getElementById("preview-title");
const previewHeadline = document.getElementById("preview-headline");
const previewBody = document.getElementById("preview-body");
const previewNotes = document.getElementById("preview-notes");
const previewAssets = document.getElementById("preview-assets");
const previewArea = document.querySelector(".preview");
const slideCard = document.getElementById("slide-card");
const pageFlashEls = document.querySelectorAll(".page-flash");
const zoomRange = document.getElementById("zoom-range");
const pageContainer = document.getElementById("page-container");

const leftPanel = document.getElementById("left-panel");
const rightPanel = document.getElementById("right-panel");

const addBtn = document.getElementById("slide-add");
const duplicateBtn = document.getElementById("slide-duplicate");
const deleteBtn = document.getElementById("slide-delete");
const undoBtn = document.getElementById("undo-btn");
const redoBtn = document.getElementById("redo-btn");
const prevBtn = document.getElementById("nav-prev");
const nextBtn = document.getElementById("nav-next");
const presentBtn = document.getElementById("start-present");
const exportBtn = document.getElementById("export-json");
const exportPptxBtn = document.getElementById("export-pptx");
const exportGoogleBtn = document.getElementById("export-google");
const importInput = document.getElementById("import-json");
const clearLocalBtn = document.getElementById("clear-local");
const saveStatus = document.getElementById("save-status");

const swapPanelsBtn = document.getElementById("swap-panels");
const toggleLeftPanelBtn = document.getElementById("toggle-left-panel");
const toggleRightPanelBtn = document.getElementById("toggle-right-panel");

const aiRequestInput = document.getElementById("ai-request");
const aiCountInput = document.getElementById("ai-count");
const aiPromptOutput = document.getElementById("ai-prompt");
const copyPromptBtn = document.getElementById("copy-prompt");
const openAiBtn = document.getElementById("open-ai");
const aiResultInput = document.getElementById("ai-result");
const applyAiBtn = document.getElementById("apply-ai");
const aiStatus = document.getElementById("ai-status");

const themeSelect = document.getElementById("theme-select");
const layoutSelect = document.getElementById("layout-select");
const effectSelect = document.getElementById("effect-select");
const textEffectSelect = document.getElementById("text-effect-select");
const bgEffectSelect = document.getElementById("bg-effect-select");
const moodEffectSelect = document.getElementById("mood-effect-select");
const slideThemeSelect = document.getElementById("slide-theme-select");
const sizeButtons = document.querySelectorAll(".size-option");

const presentationEl = document.getElementById("presentation");
const presentPrevBtn = document.getElementById("present-prev");
const presentNextBtn = document.getElementById("present-next");
const presentExitBtn = document.getElementById("present-exit");
const presentAutoplayToggle = document.getElementById("present-autoplay-toggle");
const presentTtsToggle = document.getElementById("present-tts-toggle");
const presentStage = document.getElementById("present-stage");
const presentCount = document.getElementById("present-count");
const presentSection = document.getElementById("present-section");
const presentTitle = document.getElementById("present-title");
const presentHeadline = document.getElementById("present-headline");
const presentBody = document.getElementById("present-body");
const presentNotes = document.getElementById("present-notes");
const presentAssets = document.getElementById("present-assets");
const presentCard = document.getElementById("present-card");
const scriptDisplay = document.getElementById("script-display");
const autoplayToggle = document.getElementById("autoplay-toggle");
const autoplayIntervalInput = document.getElementById("autoplay-interval");
const ttsToggle = document.getElementById("tts-toggle");
const ttsVoiceSelect = document.getElementById("tts-voice");
const ttsRateInput = document.getElementById("tts-rate");
const ttsSyncSelect = document.getElementById("tts-sync-mode");
const scriptLayer = document.querySelector(".script-layer");
const scriptHighlight = document.getElementById("script-highlight");

const clampIndex = (index) => Math.min(Math.max(index, 0), slides.length - 1);
const speechSupported = "speechSynthesis" in window && typeof SpeechSynthesisUtterance !== "undefined";
if (!speechSupported) {
  ttsEnabled = false;
}
let availableVoices = [];

const guessAttachmentKind = (name, type) => {
  const normalizedName = String(name || "").toLowerCase();
  const normalizedType = String(type || "").toLowerCase();
  if (normalizedType.startsWith("image/")) {
    return "image";
  }
  if (normalizedType.startsWith("video/")) {
    return "video";
  }
  if (/\.(xls|xlsx|xlsm|csv|tsv|ods)$/.test(normalizedName)) {
    return "sheet";
  }
  if (normalizedType.includes("spreadsheet") || normalizedType.includes("excel")) {
    return "sheet";
  }
  return "file";
};

const formatBytes = (bytes) => {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return "0 KB";
  }
  const units = ["B", "KB", "MB", "GB"];
  let value = bytes;
  let unitIndex = 0;
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`;
};

const EFFECTS = new Set([
  "none",
  "slide",
  "magic",
  "fade",
  "push-up",
  "push-left",
  "wipe",
  "zoom",
  "cube",
  "door",
  "gallery",
  "flash",
  "pageflip",
  "flip",
  "sweep"
]);

const TEXT_EFFECTS = new Set([
  "none",
  "appeal",
  "fade",
  "swipe",
  "bounce",
  "spin",
  "typing",
  "zoom",
  "lift",
  "color",
  "underline"
]);

const FIELD_TEXT_EFFECTS = new Set([...TEXT_EFFECTS, "tts"]);

const BG_EFFECTS = new Set([
  "none",
  "parallax",
  "particles",
  "gradient",
  "kenburns",
  "noise",
  "blur",
  "scanline",
  "wave",
  "geometry",
  "vignette"
]);

const MOOD_EFFECTS = new Set([
  "none",
  "shake",
  "glitch",
  "sepia",
  "mono-invert",
  "spotlight",
  "cinema",
  "slow",
  "neon",
  "confetti",
  "lensflare",
  "pixel"
]);

const SLIDE_THEMES = new Set(["light", "dark"]);
const TTS_SYNC_MODES = new Set(["none", "highlight", "sentence", "both"]);

const buildScriptText = ({ title, headline, body }) => {
  const parts = [title, headline, body]
    .map((value) => (value == null ? "" : String(value).trim()))
    .filter(Boolean);
  return parts.join("\n");
};

const normalizeLineBreaks = (text) => String(text || "").replace(/\r\n/g, "\n");

const mergeRanges = (ranges) => {
  if (!Array.isArray(ranges) || ranges.length === 0) {
    return [];
  }
  const sorted = ranges
    .map(([start, end]) => [Math.max(start, 0), Math.max(end, 0)])
    .filter(([start, end]) => end > start)
    .sort((a, b) => a[0] - b[0]);
  const merged = [];
  sorted.forEach(([start, end]) => {
    const last = merged[merged.length - 1];
    if (!last || start > last[1]) {
      merged.push([start, end]);
    } else {
      last[1] = Math.max(last[1], end);
    }
  });
  return merged;
};

const parseScriptMarkup = (rawText) => {
  const input = normalizeLineBreaks(rawText);
  const tokens = [];
  let emphasis = false;
  let buffer = "";
  let bufferEmphasis = emphasis;

  const flush = () => {
    if (!buffer) {
      return;
    }
    tokens.push({ type: "text", text: buffer, emphasis: bufferEmphasis });
    buffer = "";
  };

  let index = 0;
  while (index < input.length) {
    const char = input[index];
    if (char === "\\" && input[index + 1] === "*") {
      buffer += "*";
      index += 2;
      continue;
    }
    if (char === "*") {
      flush();
      emphasis = !emphasis;
      bufferEmphasis = emphasis;
      index += 1;
      continue;
    }
    if (char === "[") {
      const slice = input.slice(index);
      const match = slice.match(/^\[pause\s*[:=]\s*([0-9]*\.?[0-9]+)\s*\]/i);
      if (match) {
        flush();
        const duration = Number(match[1]);
        if (Number.isFinite(duration) && duration > 0) {
          tokens.push({ type: "pause", duration: Math.min(Math.max(duration, 0.1), 10) });
        }
        index += match[0].length;
        continue;
      }
    }
    buffer += char;
    index += 1;
  }
  flush();

  let text = "";
  const ranges = [];
  tokens.forEach((token) => {
    if (token.type !== "text") {
      return;
    }
    const start = text.length;
    text += token.text;
    if (token.emphasis) {
      ranges.push([start, text.length]);
    }
  });
  return {
    tokens,
    text,
    emphasisRanges: mergeRanges(ranges)
  };
};

const buildSpeechPlan = (rawText) => {
  const parsed = parseScriptMarkup(rawText);
  const chunks = [];
  let buffer = "";
  let bufferStart = 0;
  let offset = 0;

  parsed.tokens.forEach((token) => {
    if (token.type === "text") {
      if (!buffer) {
        bufferStart = offset;
      }
      buffer += token.text;
      offset += token.text.length;
      return;
    }
    if (token.type === "pause") {
      if (buffer) {
        chunks.push({ type: "text", text: buffer, start: bufferStart });
        buffer = "";
      }
      chunks.push({ type: "pause", duration: token.duration });
    }
  });

  if (buffer) {
    chunks.push({ type: "text", text: buffer, start: bufferStart });
  }

  return {
    text: parsed.text,
    emphasisRanges: parsed.emphasisRanges,
    chunks
  };
};

const sentenceSegmenter = typeof Intl !== "undefined" && Intl.Segmenter
  ? new Intl.Segmenter("ja", { granularity: "sentence" })
  : null;
const wordSegmenter = typeof Intl !== "undefined" && Intl.Segmenter
  ? new Intl.Segmenter("ja", { granularity: "word" })
  : null;

const normalizeOptionalNumber = (value) => {
  const num = Number(value);
  return Number.isFinite(num) && num > 0 ? num : null;
};

const normalizeOptionalColor = (value) => {
  if (typeof value !== "string") {
    return "";
  }
  const trimmed = value.trim();
  return trimmed ? trimmed : "";
};

const resolveOverride = (value, set) => (set.has(value) ? value : "");
const resolveEffectValue = (override, set, fallback) => (set.has(override) ? override : fallback);
const resolveFieldEffectValue = (override) => (FIELD_TEXT_EFFECTS.has(override) ? override : "");

const HISTORY_LIMIT = 50;
const historyStack = [];
const futureStack = [];
let isRestoringHistory = false;

const cloneSlides = (items) => items.map((slide) => ({
  ...slide,
  attachments: Array.isArray(slide.attachments)
    ? slide.attachments.map((attachment) => ({ ...attachment }))
    : []
}));

const snapshotState = () => ({
  slides: cloneSlides(slides),
  currentIndex
});

const collectAttachmentUrls = (items) => {
  const urls = new Set();
  items.forEach((slide) => {
    const attachments = slide?.attachments || [];
    attachments.forEach((attachment) => {
      if (attachment?.url && attachment.url.startsWith("blob:")) {
        urls.add(attachment.url);
      }
    });
  });
  return urls;
};

const collectAllAttachmentUrls = () => {
  const all = new Set();
  collectAttachmentUrls(slides).forEach((url) => all.add(url));
  historyStack.forEach((snapshot) => {
    collectAttachmentUrls(snapshot.slides).forEach((url) => all.add(url));
  });
  futureStack.forEach((snapshot) => {
    collectAttachmentUrls(snapshot.slides).forEach((url) => all.add(url));
  });
  return all;
};

const revokeUnusedUrls = (urls) => {
  if (!urls || !urls.size) {
    return;
  }
  const all = collectAllAttachmentUrls();
  urls.forEach((url) => {
    if (!all.has(url)) {
      URL.revokeObjectURL(url);
    }
  });
};

const updateHistoryUi = () => {
  if (undoBtn) {
    undoBtn.disabled = historyStack.length === 0;
  }
  if (redoBtn) {
    redoBtn.disabled = futureStack.length === 0;
  }
};

const pushHistory = () => {
  if (isRestoringHistory) {
    return;
  }
  historyStack.push(snapshotState());
  futureStack.length = 0;
  if (historyStack.length > HISTORY_LIMIT) {
    const removed = historyStack.shift();
    if (removed) {
      revokeUnusedUrls(collectAttachmentUrls(removed.slides));
    }
  }
  updateHistoryUi();
};

const restoreSnapshot = (snapshot) => {
  if (!snapshot) {
    return;
  }
  isRestoringHistory = true;
  slides = cloneSlides(snapshot.slides);
  currentIndex = clampIndex(snapshot.currentIndex);
  isRestoringHistory = false;
  setCurrent(currentIndex);
  updateHistoryUi();
};

const undo = () => {
  if (!historyStack.length) {
    return;
  }
  const currentSnapshot = snapshotState();
  const previous = historyStack.pop();
  futureStack.push(currentSnapshot);
  restoreSnapshot(previous);
};

const redo = () => {
  if (!futureStack.length) {
    return;
  }
  const currentSnapshot = snapshotState();
  const nextSnapshot = futureStack.pop();
  historyStack.push(currentSnapshot);
  restoreSnapshot(nextSnapshot);
};

const normalizeSlides = (items) => items.map((slide, index) => {
  const safeSlide = slide && typeof slide === "object" ? slide : {};
  const body = Array.isArray(safeSlide.body) ? safeSlide.body.join("\n") : safeSlide.body;
  const script = Array.isArray(safeSlide.script) ? safeSlide.script.join("\n") : safeSlide.script;
  const notes = Array.isArray(safeSlide.notes) ? safeSlide.notes.join("\n") : safeSlide.notes;
  const resolvedBody = body || "";
  const resolvedScript = script || buildScriptText({
    title: safeSlide.title || "",
    headline: safeSlide.headline || "",
    body: resolvedBody
  });
  const titleSize = normalizeOptionalNumber(safeSlide.titleSize);
  const headlineSize = normalizeOptionalNumber(safeSlide.headlineSize);
  const bodySize = normalizeOptionalNumber(safeSlide.bodySize);
  const baseTextColor = normalizeOptionalColor(safeSlide.textColor);
  const accentColor = normalizeOptionalColor(safeSlide.accentColor);
  const titleColor = normalizeOptionalColor(safeSlide.titleColor) || baseTextColor;
  const headlineColor = normalizeOptionalColor(safeSlide.headlineColor) || accentColor;
  const bodyColor = normalizeOptionalColor(safeSlide.bodyColor) || baseTextColor;
  const effect = resolveOverride(safeSlide.effect, EFFECTS);
  const textEffect = resolveOverride(safeSlide.textEffect, TEXT_EFFECTS);
  const titleEffect = resolveOverride(safeSlide.titleEffect, FIELD_TEXT_EFFECTS);
  const headlineEffect = resolveOverride(safeSlide.headlineEffect, FIELD_TEXT_EFFECTS);
  const bodyEffect = resolveOverride(safeSlide.bodyEffect, FIELD_TEXT_EFFECTS);
  const bgEffect = resolveOverride(safeSlide.bgEffect, BG_EFFECTS);
  const moodEffect = resolveOverride(safeSlide.moodEffect, MOOD_EFFECTS);
  const attachments = Array.isArray(safeSlide.attachments)
    ? safeSlide.attachments.map((item, attachmentIndex) => {
        const safeItem = item && typeof item === "object" ? item : {};
        const url = safeItem.url || safeItem.dataUrl || "";
        const name = safeItem.name || `attachment-${attachmentIndex + 1}`;
        const type = safeItem.type || "";
        const kind = safeItem.kind || guessAttachmentKind(name, type);
        return {
          id: safeItem.id || `${Date.now()}-${attachmentIndex}`,
          name,
          type,
          kind,
          size: Number(safeItem.size) || 0,
          url
        };
      })
    : [];
  return {
    id: safeSlide.id || index + 1,
    section: safeSlide.section || "",
    title: safeSlide.title || "",
    headline: safeSlide.headline || "",
    body: resolvedBody,
    script: resolvedScript,
    notes: notes || "",
    titleSize,
    headlineSize,
    bodySize,
    titleColor,
    headlineColor,
    bodyColor,
    accentColor,
    effect,
    textEffect,
    titleEffect,
    headlineEffect,
    bodyEffect,
    bgEffect,
    moodEffect,
    attachments
  };
});

const PAGE_SIZES = {
  wide: { width: "1280px", ratio: "16 / 9" },
  standard: { width: "1024px", ratio: "4 / 3" },
  a4: { width: "210mm", ratio: "210 / 297" },
  web: { width: "min(1200px, 92vw)", ratio: "16 / 9" }
};

const setPanelCollapsed = (panelEl, buttonEl, collapsed) => {
  if (!panelEl || !buttonEl) {
    return;
  }
  panelEl.classList.toggle("is-collapsed", collapsed);
  buttonEl.textContent = collapsed ? "展開" : "最小化";
  buttonEl.setAttribute("aria-pressed", collapsed ? "true" : "false");
};

const setSaveStatus = (message, isError = false) => {
  if (!saveStatus) {
    return;
  }
  const nextMessage = message || "";
  const nextState = isError ? "error" : "";
  const currentState = saveStatus.dataset.state || "";
  if (saveStatus.textContent === nextMessage && currentState === nextState) {
    return;
  }
  saveStatus.textContent = nextMessage;
  if (nextState) {
    saveStatus.dataset.state = nextState;
  } else {
    delete saveStatus.dataset.state;
  }
};

const isQuotaExceededError = (error) => {
  if (!error) {
    return false;
  }
  return error.name === "QuotaExceededError"
    || error.name === "NS_ERROR_DOM_QUOTA_REACHED"
    || error.code === 22;
};

const saveState = () => {
  const slidesForSave = slides.map(({ attachments, ...rest }) => ({ ...rest }));
  const payload = {
    slides: slidesForSave,
    currentIndex,
    pageSize: currentPageSize,
    effect: currentEffect,
    textEffect: currentTextEffect,
    bgEffect: currentBgEffect,
    moodEffect: currentMoodEffect,
    slideTheme: currentSlideTheme,
    theme: document.body.dataset.theme,
    layout: document.body.dataset.layout,
    panels: document.body.dataset.panels,
    ttsEnabled,
    ttsRate,
    ttsVoiceUri,
    ttsSyncMode,
    autoplayInterval: Number(autoplayIntervalInput?.value) || 6,
    zoom: Number(zoomRange?.value) || 1,
    aiRequest: aiRequestInput?.value || "",
    aiCount: Number(aiCountInput?.value) || 8,
    collapsed: {
      left: leftPanel ? leftPanel.classList.contains("is-collapsed") : false,
      right: rightPanel ? rightPanel.classList.contains("is-collapsed") : false
    }
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    if (saveStatus?.dataset.state === "error") {
      setSaveStatus("");
    }
  } catch (error) {
    const message = isQuotaExceededError(error)
      ? "ローカル保存に失敗しました（容量不足の可能性）。不要データを削除するか、JSON書き出しで保存してください。"
      : "ローカル保存に失敗しました。ブラウザ設定で保存が無効な可能性があります。JSON書き出しで保存してください。";
    setSaveStatus(message, true);
  }
};

const createAttachmentFromFile = (file) => {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const kind = guessAttachmentKind(file.name, file.type);
  const url = URL.createObjectURL(file);
  return {
    id,
    name: file.name,
    type: file.type,
    kind,
    size: file.size,
    url
  };
};

const revokeAttachmentUrl = (attachment) => {
  if (attachment && typeof attachment.url === "string" && attachment.url.startsWith("blob:")) {
    URL.revokeObjectURL(attachment.url);
  }
};

const revokeAttachments = (items) => {
  items.forEach((attachment) => revokeAttachmentUrl(attachment));
};

const updateWebSizeFit = () => {
  if (currentPageSize !== "web" || !previewArea) {
    return;
  }
  const styles = getComputedStyle(previewArea);
  const paddingX = parseFloat(styles.paddingLeft) + parseFloat(styles.paddingRight);
  const available = previewArea.clientWidth - paddingX;
  const width = Math.max(320, Math.floor(available));
  document.documentElement.style.setProperty("--page-w", `${width}px`);
  document.documentElement.style.setProperty("--page-ratio", "16 / 9");
};

const applySlideEffects = (slide) => {
  const effect = resolveEffectValue(slide?.effect, EFFECTS, currentEffect);
  const textEffect = resolveEffectValue(slide?.textEffect, TEXT_EFFECTS, currentTextEffect);
  const bgEffect = resolveEffectValue(slide?.bgEffect, BG_EFFECTS, currentBgEffect);
  const moodEffect = resolveEffectValue(slide?.moodEffect, MOOD_EFFECTS, currentMoodEffect);
  document.body.dataset.effect = effect;
  document.body.dataset.textEffect = textEffect;
  document.body.dataset.bgEffect = bgEffect;
  document.body.dataset.mood = moodEffect;
};

const triggerSlideAnimation = () => {
  const cards = [slideCard, presentCard].filter(Boolean);
  if (!cards.length) {
    return;
  }
  cards.forEach((card) => {
    card.classList.remove("is-animating", "text-animating");
    void card.offsetWidth;
    if (currentEffect !== "none" && currentEffect !== "flash") {
      card.classList.add("is-animating");
    }
    if (currentTextEffect !== "none") {
      card.classList.add("text-animating");
    }
  });
  pageFlashEls.forEach((flashEl) => {
    flashEl.classList.remove("is-animating");
    void flashEl.offsetWidth;
    if (currentEffect === "flash") {
      flashEl.classList.add("is-animating");
    }
  });
};

const setEffect = (effect, persist = true) => {
  const next = EFFECTS.has(effect) ? effect : "fade";
  currentEffect = next;
  if (effectSelect) {
    effectSelect.value = next;
  }
  applySlideEffects(slides[currentIndex]);
  triggerSlideAnimation();
  if (persist) {
    saveState();
  }
};

const setTextEffect = (effect, persist = true) => {
  const next = TEXT_EFFECTS.has(effect) ? effect : "fade";
  currentTextEffect = next;
  if (textEffectSelect) {
    textEffectSelect.value = next;
  }
  applySlideEffects(slides[currentIndex]);
  triggerSlideAnimation();
  if (persist) {
    saveState();
  }
};

const setBgEffect = (effect, persist = true) => {
  const next = BG_EFFECTS.has(effect) ? effect : "none";
  currentBgEffect = next;
  if (bgEffectSelect) {
    bgEffectSelect.value = next;
  }
  applySlideEffects(slides[currentIndex]);
  if (persist) {
    saveState();
  }
};

const setMoodEffect = (effect, persist = true) => {
  const next = MOOD_EFFECTS.has(effect) ? effect : "none";
  currentMoodEffect = next;
  if (moodEffectSelect) {
    moodEffectSelect.value = next;
  }
  applySlideEffects(slides[currentIndex]);
  if (persist) {
    saveState();
  }
};

const setSlideTheme = (theme, persist = true) => {
  const next = SLIDE_THEMES.has(theme) ? theme : "light";
  currentSlideTheme = next;
  document.body.dataset.slideTheme = next;
  if (slideThemeSelect) {
    slideThemeSelect.value = next;
  }
  if (persist) {
    saveState();
  }
};

const colorToHex = (value, fallback) => {
  if (!value) {
    return fallback;
  }
  const trimmed = value.trim();
  if (trimmed.startsWith("#")) {
    const raw = trimmed.slice(1);
    if (raw.length === 3) {
      return raw.split("").map((c) => `${c}${c}`).join("").toUpperCase();
    }
    return raw.slice(0, 6).toUpperCase();
  }
  const rgb = trimmed.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/i);
  if (rgb) {
    return [rgb[1], rgb[2], rgb[3]]
      .map((part) => Number(part).toString(16).padStart(2, "0"))
      .join("")
      .toUpperCase();
  }
  return fallback;
};

const getPptxLayout = () => {
  if (currentPageSize === "standard") {
    return { id: "LAYOUT_4x3", w: 10, h: 7.5 };
  }
  if (currentPageSize === "a4") {
    return { id: "A4_PORTRAIT", w: 8.27, h: 11.69, custom: true };
  }
  return { id: "LAYOUT_WIDE", w: 13.333, h: 7.5 };
};

const exportPptx = async (openGoogle = false) => {
  if (typeof window.PptxGenJS === "undefined") {
    alert("PPTX書き出し用ライブラリが読み込めません。ネット接続を確認してください。");
    return;
  }
  const pptx = new window.PptxGenJS();
  const layout = getPptxLayout();
  if (layout.custom) {
    pptx.defineLayout({ name: layout.id, width: layout.w, height: layout.h });
  }
  pptx.layout = layout.id;
  pptx.author = "爆速スライドメーカー";
  pptx.subject = "Slides";

  const styles = getComputedStyle(document.documentElement);
  const theme = {
    bg: colorToHex(styles.getPropertyValue("--slide-bg"), "FFFFFF"),
    text: colorToHex(styles.getPropertyValue("--slide-text"), "1B1B1B"),
    muted: colorToHex(styles.getPropertyValue("--slide-muted"), "5D6B7A"),
    accent: colorToHex(styles.getPropertyValue("--slide-accent"), "2C7BE5")
  };

  const align = document.body.dataset.layout === "center" ? "center" : "left";
  const scale = Math.min(layout.w / 13.333, layout.h / 7.5);
  const margin = layout.w * 0.07;
  const contentW = layout.w - margin * 2;
  const fontSans = "Noto Sans JP";
  const fontSerif = "Noto Serif JP";

  slides.forEach((slideData) => {
    const slide = pptx.addSlide();
    slide.background = { color: theme.bg };

    let y = layout.h * 0.08;
    slide.addText(slideData.section || "", {
      x: margin,
      y,
      w: contentW,
      h: 0.3 * scale,
      fontSize: 12 * scale,
      color: theme.muted,
      fontFace: fontSans,
      align,
      bold: false
    });

    y += 0.45 * scale;
    slide.addText(slideData.title || "", {
      x: margin,
      y,
      w: contentW,
      h: 0.8 * scale,
      fontSize: 34 * scale,
      color: theme.text,
      fontFace: fontSerif,
      align,
      bold: false
    });

    y += 0.9 * scale;
    slide.addText(slideData.headline || "", {
      x: margin,
      y,
      w: contentW,
      h: 0.5 * scale,
      fontSize: 22 * scale,
      color: theme.accent,
      fontFace: fontSans,
      align
    });

    y += 0.7 * scale;
    const bodyLines = (slideData.body || "")
      .split(/\n+/)
      .map((line) => line.trim())
      .filter(Boolean);
    slide.addText(bodyLines.join("\n"), {
      x: margin,
      y,
      w: contentW,
      h: layout.h * 0.45,
      fontSize: 18 * scale,
      color: theme.text,
      fontFace: fontSans,
      align
    });

    const attachmentNote = Array.isArray(slideData.attachments) && slideData.attachments.length
      ? `添付: ${slideData.attachments.map((item) => item.name).join(", ")}`
      : "";
    const notesText = [slideData.notes || "", attachmentNote].filter(Boolean).join("\n");
    if (notesText) {
      slide.addText(notesText, {
        x: margin,
        y: layout.h - 0.8 - (0.3 * scale),
        w: contentW,
        h: 0.6,
        fontSize: 12 * scale,
        color: theme.muted,
        fontFace: fontSans,
        align
      });
    }
  });

  await pptx.writeFile({ fileName: "slides.pptx" });

  if (openGoogle) {
    window.open("https://slides.google.com", "_blank", "noopener");
  }
};

const setPageSize = (sizeKey, persist = true) => {
  const config = PAGE_SIZES[sizeKey] || PAGE_SIZES.a4;
  currentPageSize = PAGE_SIZES[sizeKey] ? sizeKey : "a4";
  if (currentPageSize === "web") {
    requestAnimationFrame(updateWebSizeFit);
  } else {
    document.documentElement.style.setProperty("--page-w", config.width);
    document.documentElement.style.setProperty("--page-ratio", config.ratio);
  }
  document.body.dataset.pageSize = currentPageSize;
  sizeButtons.forEach((btn) => {
    const active = btn.dataset.size === currentPageSize;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", active ? "true" : "false");
  });
  if (persist) {
    saveState();
  }
};

const loadState = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      slides = [...defaultSlides];
      currentIndex = 0;
      setPageSize(currentPageSize, false);
      setEffect(currentEffect, false);
      setTextEffect(currentTextEffect, false);
      setBgEffect(currentBgEffect, false);
      setMoodEffect(currentMoodEffect, false);
      setSlideTheme(currentSlideTheme, false);
      if (ttsSyncSelect) {
        ttsSyncSelect.value = TTS_SYNC_MODES.has(ttsSyncMode) ? ttsSyncMode : "both";
      }
      return;
    }
    const data = JSON.parse(raw);
    slides = Array.isArray(data.slides) && data.slides.length
      ? normalizeSlides(data.slides)
      : [...defaultSlides];
    currentIndex = clampIndex(data.currentIndex || 0);
    currentPageSize = typeof data.pageSize === "string" ? data.pageSize : currentPageSize;
    currentEffect = typeof data.effect === "string" ? data.effect : currentEffect;
    currentTextEffect = typeof data.textEffect === "string" ? data.textEffect : currentTextEffect;
    currentBgEffect = typeof data.bgEffect === "string" ? data.bgEffect : currentBgEffect;
    currentMoodEffect = typeof data.moodEffect === "string" ? data.moodEffect : currentMoodEffect;
    currentSlideTheme = typeof data.slideTheme === "string" ? data.slideTheme : currentSlideTheme;
    if (typeof data.ttsEnabled === "boolean") {
      ttsEnabled = data.ttsEnabled;
    }
    if (typeof data.ttsRate === "number") {
      ttsRate = normalizeTtsRate(data.ttsRate);
    }
    if (typeof data.ttsVoiceUri === "string") {
      ttsVoiceUri = data.ttsVoiceUri;
    }
    if (typeof data.ttsSyncMode === "string") {
      ttsSyncMode = data.ttsSyncMode;
    }
    if (!TTS_SYNC_MODES.has(ttsSyncMode)) {
      ttsSyncMode = "both";
    }
    if (typeof data.autoplayInterval === "number" && autoplayIntervalInput) {
      const interval = Math.min(Math.max(data.autoplayInterval, 2), 60);
      autoplayIntervalInput.value = String(interval);
    }
    if (typeof data.zoom === "number" && zoomRange) {
      const zoom = Math.min(Math.max(data.zoom, 0.6), 1.4);
      zoomRange.value = String(zoom);
      pageContainer.style.setProperty("--zoom", String(zoom));
    }
    if (typeof data.aiRequest === "string" && aiRequestInput) {
      aiRequestInput.value = data.aiRequest;
    }
    if (typeof data.aiCount === "number" && aiCountInput) {
      aiCountInput.value = String(Math.min(Math.max(data.aiCount, 1), 30));
    }
    if (data.theme) {
      document.body.dataset.theme = data.theme;
      themeSelect.value = data.theme;
    }
    if (data.layout) {
      document.body.dataset.layout = data.layout;
      layoutSelect.value = data.layout;
    }
    if (data.panels) {
      document.body.dataset.panels = data.panels;
    }
    if (data.collapsed) {
      setPanelCollapsed(leftPanel, toggleLeftPanelBtn, Boolean(data.collapsed.left));
      setPanelCollapsed(rightPanel, toggleRightPanelBtn, Boolean(data.collapsed.right));
    }
    setPageSize(currentPageSize, false);
    setEffect(currentEffect, false);
    setTextEffect(currentTextEffect, false);
    setBgEffect(currentBgEffect, false);
    setMoodEffect(currentMoodEffect, false);
    setSlideTheme(currentSlideTheme, false);
    if (ttsSyncSelect) {
      ttsSyncSelect.value = TTS_SYNC_MODES.has(ttsSyncMode) ? ttsSyncMode : "both";
    }
    if (!speechSupported) {
      ttsEnabled = false;
    }
  } catch (error) {
    slides = [...defaultSlides];
    currentIndex = 0;
    setPageSize(currentPageSize, false);
    setEffect(currentEffect, false);
    setTextEffect(currentTextEffect, false);
    setBgEffect(currentBgEffect, false);
    setMoodEffect(currentMoodEffect, false);
    setSlideTheme(currentSlideTheme, false);
    if (ttsSyncSelect) {
      ttsSyncSelect.value = TTS_SYNC_MODES.has(ttsSyncMode) ? ttsSyncMode : "both";
    }
    if (!speechSupported) {
      ttsEnabled = false;
    }
  }
};

const renderList = () => {
  slideList.innerHTML = "";
  slideSelect.innerHTML = "";
  slides.forEach((slide, index) => {
    const item = document.createElement("div");
    item.className = `list-item${index === currentIndex ? " active" : ""}`;
    const titleSpan = document.createElement("span");
    titleSpan.textContent = slide.title || "無題";
    const indexSpan = document.createElement("span");
    indexSpan.textContent = String(index + 1).padStart(2, "0");
    item.appendChild(titleSpan);
    item.appendChild(indexSpan);
    item.addEventListener("click", () => setCurrent(index));
    slideList.appendChild(item);

    const option = document.createElement("option");
    option.value = String(index);
    option.textContent = `${String(index + 1).padStart(2, "0")} ${slide.title || "無題"}`;
    slideSelect.appendChild(option);
  });
  slideSelect.value = String(currentIndex);
};

const toInputColorValue = (value, fallback) => {
  const normalizedFallback = String(fallback || "").replace("#", "") || "000000";
  return `#${colorToHex(value, normalizedFallback)}`;
};

const getDefaultSlideColor = (varName, fallback) => {
  const computed = getComputedStyle(document.body).getPropertyValue(varName) || fallback;
  return toInputColorValue(computed, fallback);
};

const getDefaultElementColor = (element, fallback) => {
  if (!element) {
    return toInputColorValue(fallback, fallback);
  }
  const computed = getComputedStyle(element).color || fallback;
  return toInputColorValue(computed, fallback);
};

const getDefaultFontSize = (element, fallback) => {
  if (!element) {
    return fallback;
  }
  const size = parseFloat(getComputedStyle(element).fontSize);
  return Number.isFinite(size) ? Math.round(size) : fallback;
};

const applySlideStyles = (slide) => {
  const applySize = (element, value) => {
    if (!element) {
      return;
    }
    if (Number.isFinite(value)) {
      element.style.fontSize = `${value}px`;
    } else {
      element.style.removeProperty("font-size");
    }
  };
  const titleSize = normalizeOptionalNumber(slide?.titleSize);
  const headlineSize = normalizeOptionalNumber(slide?.headlineSize);
  const bodySize = normalizeOptionalNumber(slide?.bodySize);
  applySize(previewTitle, titleSize);
  applySize(previewHeadline, headlineSize);
  applySize(previewBody, bodySize);
  applySize(presentTitle, titleSize);
  applySize(presentHeadline, headlineSize);
  applySize(presentBody, bodySize);

  const applyColor = (element, value) => {
    if (!element) {
      return;
    }
    if (value) {
      element.style.color = value;
    } else {
      element.style.removeProperty("color");
    }
  };
  applyColor(previewTitle, slide?.titleColor);
  applyColor(previewHeadline, slide?.headlineColor);
  applyColor(previewBody, slide?.bodyColor);
  applyColor(presentTitle, slide?.titleColor);
  applyColor(presentHeadline, slide?.headlineColor);
  applyColor(presentBody, slide?.bodyColor);

  [slideCard, presentCard].filter(Boolean).forEach((card) => {
    const accent = slide?.accentColor || slide?.headlineColor || "";
    if (accent) {
      card.style.setProperty("--slide-accent", accent);
    } else {
      card.style.removeProperty("--slide-accent");
    }
  });
};

const TEXT_EFFECT_STYLE_MAP = {
  none: { anim: "none", ease: "ease" },
  appeal: { anim: "textPop", ease: "cubic-bezier(0.2, 0.9, 0.2, 1.2)" },
  fade: { anim: "textFadeIn", ease: "ease" },
  swipe: { anim: "textSwipe", ease: "ease" },
  bounce: { anim: "textBounce", ease: "ease-out" },
  spin: { anim: "textSpin", ease: "ease-out" },
  typing: { anim: "textTyping", ease: "steps(24, end)" },
  zoom: { anim: "textZoomIn", ease: "ease-out" },
  lift: { anim: "textLift", ease: "ease-out" },
  color: { anim: "textColorShift", ease: "ease" },
  underline: { anim: "textFadeIn", ease: "ease", underline: true }
};

const estimateSpeechDuration = (text) => {
  const cleaned = String(text || "").replace(/\s+/g, "");
  const length = cleaned.length;
  if (!length) {
    return 0.6;
  }
  const rate = normalizeTtsRate(ttsRate);
  const charsPerSec = 10 * rate;
  return Math.max(1, length / charsPerSec);
};

const buildTtsEffectStyle = (text) => {
  const length = String(text || "").replace(/\s+/g, "").length;
  const steps = Math.min(Math.max(length, 12), 120);
  return {
    anim: "textTyping",
    ease: `steps(${steps}, end)`,
    duration: `${estimateSpeechDuration(text).toFixed(2)}s`
  };
};

const applyTextEffectOverride = (element, override, text) => {
  if (!element) {
    return { underline: false };
  }
  element.style.removeProperty("--field-anim");
  element.style.removeProperty("--field-ease");
  element.style.removeProperty("--field-duration");

  if (!override) {
    return { underline: false };
  }

  if (override === "tts") {
    const style = buildTtsEffectStyle(text);
    element.style.setProperty("--field-anim", style.anim);
    element.style.setProperty("--field-ease", style.ease);
    element.style.setProperty("--field-duration", style.duration);
    return { underline: false };
  }

  const style = TEXT_EFFECT_STYLE_MAP[override] || TEXT_EFFECT_STYLE_MAP.fade;
  element.style.setProperty("--field-anim", style.anim);
  element.style.setProperty("--field-ease", style.ease);
  return { underline: Boolean(style.underline) };
};

const applyFieldTextOverrides = (slide) => {
  const titleOverride = resolveFieldEffectValue(slide?.titleEffect);
  const headlineOverride = resolveFieldEffectValue(slide?.headlineEffect);
  const bodyOverride = resolveFieldEffectValue(slide?.bodyEffect);

  const titleResult = applyTextEffectOverride(previewTitle, titleOverride, slide?.title);
  applyTextEffectOverride(previewHeadline, headlineOverride, slide?.headline);
  applyTextEffectOverride(previewBody, bodyOverride, slide?.body);

  const presentTitleResult = applyTextEffectOverride(presentTitle, titleOverride, slide?.title);
  applyTextEffectOverride(presentHeadline, headlineOverride, slide?.headline);
  applyTextEffectOverride(presentBody, bodyOverride, slide?.body);

  [slideCard, presentCard].filter(Boolean).forEach((card) => {
    const underline = card === slideCard ? titleResult.underline : presentTitleResult.underline;
    if (underline) {
      card.dataset.titleUnderline = "true";
    } else {
      delete card.dataset.titleUnderline;
    }
  });
};

const renderStyleInputs = () => {
  const slide = slides[currentIndex];
  if (styleTitleSizeInput) {
    const fallback = getDefaultFontSize(previewTitle, 28);
    styleTitleSizeInput.value = String(slide.titleSize ?? fallback);
  }
  if (styleHeadlineSizeInput) {
    const fallback = getDefaultFontSize(previewHeadline, 20);
    styleHeadlineSizeInput.value = String(slide.headlineSize ?? fallback);
  }
  if (styleBodySizeInput) {
    const fallback = getDefaultFontSize(previewBody, 16);
    styleBodySizeInput.value = String(slide.bodySize ?? fallback);
  }
  if (styleTitleColorInput) {
    const defaultColor = getDefaultElementColor(previewTitle, "#1b1b1b");
    const color = slide.titleColor ? toInputColorValue(slide.titleColor, defaultColor) : defaultColor;
    styleTitleColorInput.value = color;
  }
  if (styleHeadlineColorInput) {
    const defaultColor = getDefaultElementColor(previewHeadline, "#2c7be5");
    const color = slide.headlineColor ? toInputColorValue(slide.headlineColor, defaultColor) : defaultColor;
    styleHeadlineColorInput.value = color;
  }
  if (styleBodyColorInput) {
    const defaultColor = getDefaultElementColor(previewBody, "#1b1b1b");
    const color = slide.bodyColor ? toInputColorValue(slide.bodyColor, defaultColor) : defaultColor;
    styleBodyColorInput.value = color;
  }
  if (styleAccentColorInput) {
    const defaultColor = getDefaultSlideColor("--slide-accent", "#2c7be5");
    const accentValue = slide.accentColor || slide.headlineColor;
    const color = accentValue ? toInputColorValue(accentValue, defaultColor) : defaultColor;
    styleAccentColorInput.value = color;
  }
};

const renderEffectInputs = () => {
  const slide = slides[currentIndex];
  if (slideEffectSelect) {
    slideEffectSelect.value = slide.effect && EFFECTS.has(slide.effect) ? slide.effect : "inherit";
  }
  if (slideTextEffectSelect) {
    slideTextEffectSelect.value = slide.textEffect && TEXT_EFFECTS.has(slide.textEffect)
      ? slide.textEffect
      : "inherit";
  }
  if (slideBgEffectSelect) {
    slideBgEffectSelect.value = slide.bgEffect && BG_EFFECTS.has(slide.bgEffect) ? slide.bgEffect : "inherit";
  }
  if (slideMoodEffectSelect) {
    slideMoodEffectSelect.value = slide.moodEffect && MOOD_EFFECTS.has(slide.moodEffect)
      ? slide.moodEffect
      : "inherit";
  }
  if (titleTextEffectSelect) {
    titleTextEffectSelect.value = slide.titleEffect && FIELD_TEXT_EFFECTS.has(slide.titleEffect)
      ? slide.titleEffect
      : "inherit";
  }
  if (headlineTextEffectSelect) {
    headlineTextEffectSelect.value = slide.headlineEffect && FIELD_TEXT_EFFECTS.has(slide.headlineEffect)
      ? slide.headlineEffect
      : "inherit";
  }
  if (bodyTextEffectSelect) {
    bodyTextEffectSelect.value = slide.bodyEffect && FIELD_TEXT_EFFECTS.has(slide.bodyEffect)
      ? slide.bodyEffect
      : "inherit";
  }
};

const renderScriptDisplay = () => {
  if (!scriptDisplay) {
    return;
  }
  const slide = slides[currentIndex];
  const nextValue = (slide?.script ?? slide?.body ?? "").toString();
  if (document.activeElement === scriptDisplay && scriptDisplay.value === nextValue) {
    return;
  }
  scriptDisplay.value = nextValue;
};

const renderBodyParagraphs = (container, rawBody, emptyText) => {
  if (!container) {
    return;
  }
  const bodyLines = String(rawBody || "")
    .split(/\n+/)
    .map((line) => line.trim())
    .filter(Boolean);
  container.innerHTML = "";
  if (!bodyLines.length) {
    const fallback = document.createElement("p");
    fallback.textContent = emptyText;
    container.appendChild(fallback);
    return;
  }
  bodyLines.forEach((line) => {
    const p = document.createElement("p");
    p.textContent = line;
    container.appendChild(p);
  });
};

const renderPreview = () => {
  const slide = slides[currentIndex];
  previewSection.textContent = slide.section || "セクション";
  previewTitle.textContent = slide.title || "タイトルを入力";
  previewHeadline.textContent = slide.headline || "";
  renderBodyParagraphs(previewBody, slide.body, "本文を入力してください。");

  if (slide.notes && slide.notes.trim()) {
    previewNotes.textContent = slide.notes;
    previewNotes.style.display = "block";
  } else {
    previewNotes.textContent = "";
    previewNotes.style.display = "none";
  }

  if (previewAssets) {
    const attachments = slide.attachments || [];
    previewAssets.innerHTML = "";
    previewAssets.classList.toggle("is-visible", attachments.length > 0);
    attachments.forEach((attachment) => {
      const chip = document.createElement("div");
      chip.className = "asset-chip";
      if (attachment.kind === "image" && attachment.url) {
        const img = document.createElement("img");
        img.src = attachment.url;
        img.alt = attachment.name;
        chip.appendChild(img);
      }
      const label = document.createElement("span");
      label.textContent = attachment.name;
      chip.appendChild(label);
      previewAssets.appendChild(chip);
    });
  }
  renderScriptDisplay();
};

const renderPresentation = () => {
  if (!presentationEl) {
    return;
  }
  const slide = slides[currentIndex];
  if (presentSection) {
    presentSection.textContent = slide.section || "セクション";
  }
  if (presentTitle) {
    presentTitle.textContent = slide.title || "タイトルを入力";
  }
  if (presentHeadline) {
    presentHeadline.textContent = slide.headline || "";
  }
  if (presentBody) {
    renderBodyParagraphs(presentBody, slide.body, "本文を入力してください。");
  }
  if (presentNotes) {
    if (slide.notes && slide.notes.trim()) {
      presentNotes.textContent = slide.notes;
      presentNotes.style.display = "block";
    } else {
      presentNotes.textContent = "";
      presentNotes.style.display = "none";
    }
  }
  if (presentAssets) {
    const attachments = slide.attachments || [];
    presentAssets.innerHTML = "";
    presentAssets.classList.toggle("is-visible", attachments.length > 0);
    attachments.forEach((attachment) => {
      const chip = document.createElement("div");
      chip.className = "asset-chip";
      if (attachment.kind === "image" && attachment.url) {
        const img = document.createElement("img");
        img.src = attachment.url;
        img.alt = attachment.name;
        chip.appendChild(img);
      }
      const label = document.createElement("span");
      label.textContent = attachment.name;
      chip.appendChild(label);
      presentAssets.appendChild(chip);
    });
  }
  if (presentCount) {
    presentCount.textContent = `${String(currentIndex + 1).padStart(2, "0")} / ${String(slides.length).padStart(2, "0")}`;
  }
};

const openPresentation = () => {
  if (!presentationEl) {
    return;
  }
  isPresenting = true;
  presentationEl.classList.add("is-active");
  presentationEl.setAttribute("aria-hidden", "false");
  renderPresentation();
  updateAutoPlayUi();
  updateTtsUi();
  triggerSlideAnimation();
  if (presentationEl.requestFullscreen) {
    presentationEl.requestFullscreen().catch(() => {});
  }
};

const closePresentation = () => {
  if (!presentationEl) {
    return;
  }
  isPresenting = false;
  presentationEl.classList.remove("is-active");
  presentationEl.setAttribute("aria-hidden", "true");
  stopAutoPlay();
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
};

const handlePresentationKey = (event) => {
  if (!isPresenting) {
    return;
  }
  const key = event.key;
  if (["ArrowRight", "ArrowDown", "PageDown", " "].includes(key)) {
    event.preventDefault();
    setCurrent(currentIndex + 1);
  } else if (["ArrowLeft", "ArrowUp", "PageUp"].includes(key)) {
    event.preventDefault();
    setCurrent(currentIndex - 1);
  } else if (key === "Home") {
    event.preventDefault();
    setCurrent(0);
  } else if (key === "End") {
    event.preventDefault();
    setCurrent(slides.length - 1);
  } else if (key === "Escape") {
    event.preventDefault();
    closePresentation();
  }
};

const normalizeTtsRate = (value) => {
  const num = Number(value);
  if (!Number.isFinite(num)) {
    return 1;
  }
  return Math.min(Math.max(num, 0.5), 2);
};

const updateTtsRateUi = () => {
  if (!ttsRateInput) {
    return;
  }
  ttsRateInput.value = String(normalizeTtsRate(ttsRate));
};

const populateTtsVoices = () => {
  if (!ttsVoiceSelect || !speechSupported) {
    return;
  }
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) {
    return;
  }
  availableVoices = voices.slice();
  const sorted = [...voices].sort((a, b) => {
    const aJa = String(a.lang || "").toLowerCase().startsWith("ja");
    const bJa = String(b.lang || "").toLowerCase().startsWith("ja");
    if (aJa !== bJa) {
      return aJa ? -1 : 1;
    }
    return a.name.localeCompare(b.name);
  });
  ttsVoiceSelect.innerHTML = "";
  sorted.forEach((voice) => {
    const option = document.createElement("option");
    option.value = voice.voiceURI;
    option.textContent = `${voice.name} (${voice.lang || "unknown"})`;
    ttsVoiceSelect.appendChild(option);
  });
  if (!ttsVoiceUri || !sorted.some((voice) => voice.voiceURI === ttsVoiceUri)) {
    const preferred = sorted.find((voice) => String(voice.lang || "").toLowerCase().startsWith("ja"))
      || sorted[0];
    ttsVoiceUri = preferred?.voiceURI || "";
  }
  ttsVoiceSelect.value = ttsVoiceUri;
};

const getSelectedVoice = () => {
  if (!availableVoices.length) {
    return null;
  }
  return availableVoices.find((voice) => voice.voiceURI === ttsVoiceUri)
    || availableVoices.find((voice) => String(voice.lang || "").toLowerCase().startsWith("ja"))
    || availableVoices[0];
};

const getAutoplayIntervalMs = () => {
  const value = Number(autoplayIntervalInput?.value);
  if (!Number.isFinite(value)) {
    return 6000;
  }
  const clamped = Math.min(Math.max(value, 2), 60);
  return clamped * 1000;
};

const getScriptText = (slide) => {
  const text = slide?.script ?? slide?.body ?? "";
  return text.toString();
};

const splitSentences = (text) => {
  const value = String(text || "");
  if (!value) {
    return [];
  }
  if (sentenceSegmenter) {
    const segments = Array.from(sentenceSegmenter.segment(value), (segment) => ({
      text: segment.segment,
      start: segment.index,
      end: segment.index + segment.segment.length
    }));
    return segments.length ? segments : [{ text: value, start: 0, end: value.length }];
  }
  const results = [];
  const regex = /[^\n。！？!?]+[。！？!?]?|\n+/g;
  let match;
  while ((match = regex.exec(value)) !== null) {
    results.push({
      text: match[0],
      start: match.index,
      end: match.index + match[0].length
    });
  }
  return results.length ? results : [{ text: value, start: 0, end: value.length }];
};

const segmentWords = (text) => {
  const value = String(text || "");
  if (!value) {
    return [];
  }
  if (wordSegmenter) {
    return Array.from(wordSegmenter.segment(value), (segment) => ({
      text: segment.segment,
      start: segment.index,
      end: segment.index + segment.segment.length,
      isWord: Boolean(segment.isWordLike)
    }));
  }
  const tokens = [];
  let index = 0;
  for (const char of value) {
    tokens.push({
      text: char,
      start: index,
      end: index + char.length,
      isWord: !/\s/.test(char)
    });
    index += char.length;
  }
  return tokens;
};

const buildScriptHighlight = (text, emphasisRanges = []) => {
  const fragment = document.createDocumentFragment();
  const sentences = [];
  const words = [];
  const sentenceSegments = splitSentences(text);
  const ranges = mergeRanges(emphasisRanges);
  sentenceSegments.forEach((segment, sentenceIndex) => {
    const sentenceEl = document.createElement("span");
    sentenceEl.className = "sentence";
    const tokens = segmentWords(segment.text);
    tokens.forEach((token) => {
      if (token.isWord) {
        const wordEl = document.createElement("span");
        wordEl.className = "word";
        wordEl.textContent = token.text;
        const start = segment.start + token.start;
        const end = segment.start + token.end;
        if (ranges.length) {
          const isEmphasis = ranges.some(([rangeStart, rangeEnd]) => rangeStart < end && rangeEnd > start);
          if (isEmphasis) {
            wordEl.classList.add("is-emphasis");
          }
        }
        words.push({ start, end, el: wordEl, sentenceIndex });
        sentenceEl.appendChild(wordEl);
      } else {
        sentenceEl.appendChild(document.createTextNode(token.text));
      }
    });
    fragment.appendChild(sentenceEl);
    sentences.push({
      start: segment.start,
      end: segment.end,
      el: sentenceEl
    });
  });
  return { fragment, sentences, words };
};

const clearScriptSync = () => {
  if (scriptSyncState?.stop) {
    scriptSyncState.stop();
  }
  scriptSyncState = null;
  if (scriptHighlight) {
    scriptHighlight.innerHTML = "";
    scriptHighlight.scrollTop = 0;
  }
  if (scriptLayer) {
    scriptLayer.classList.remove("is-reading");
  }
};

const clearBodySync = () => {
  if (bodySyncState?.stop) {
    bodySyncState.stop();
  }
  bodySyncState = null;
};

const startScriptSync = (text, options = {}) => {
  if (!scriptLayer || !scriptHighlight) {
    return null;
  }
  const mode = ttsSyncMode || "none";
  if (mode === "none") {
    return null;
  }
  const value = String(text || "");
  if (!value.trim()) {
    return null;
  }
  const { emphasisRanges = [], onUpdate } = options;
  const { fragment, sentences, words } = buildScriptHighlight(value, emphasisRanges);
  scriptHighlight.innerHTML = "";
  scriptHighlight.appendChild(fragment);
  scriptHighlight.scrollTop = scriptDisplay?.scrollTop || 0;
  scriptLayer.classList.add("is-reading");

  const highlightEnabled = mode === "highlight" || mode === "both";
  const sentenceEnabled = mode === "sentence" || mode === "both";
  if (!sentenceEnabled) {
    sentences.forEach((sentence) => sentence.el.classList.add("is-visible"));
  }

  const state = {
    words,
    sentences,
    highlightEnabled,
    sentenceEnabled,
    currentWordIndex: -1,
    currentSentenceIndex: -1,
    fallbackTimer: null,
    boundarySeen: false,
    textLength: value.length
  };

  const syncSentence = (index) => {
    if (!sentenceEnabled || index === state.currentSentenceIndex) {
      return;
    }
    sentences.forEach((sentence, idx) => {
      sentence.el.classList.toggle("is-visible", idx <= index);
    });
    state.currentSentenceIndex = index;
  };

  const syncWord = (index) => {
    if (!highlightEnabled || index === state.currentWordIndex) {
      return;
    }
    if (state.currentWordIndex >= 0) {
      const prev = words[state.currentWordIndex];
      if (prev?.el) {
        prev.el.classList.remove("is-current");
      }
    }
    const next = words[index];
    if (next?.el) {
      next.el.classList.add("is-current");
      next.el.scrollIntoView({ block: "center", inline: "nearest" });
      if (scriptDisplay && scriptLayer.classList.contains("is-reading")) {
        scriptDisplay.scrollTop = scriptHighlight.scrollTop;
      }
    }
    state.currentWordIndex = index;
  };

  const findSentenceIndex = (charIndex) => {
    if (!sentences.length) {
      return -1;
    }
    let idx = Math.min(Math.max(state.currentSentenceIndex, 0), sentences.length - 1);
    if (idx === -1) {
      idx = 0;
    }
    while (idx < sentences.length - 1 && charIndex >= sentences[idx].end) {
      idx += 1;
    }
    while (idx > 0 && charIndex < sentences[idx].start) {
      idx -= 1;
    }
    return idx;
  };

  const findWordIndex = (charIndex) => {
    if (!words.length) {
      return -1;
    }
    let idx = Math.min(Math.max(state.currentWordIndex, 0), words.length - 1);
    if (idx === -1) {
      idx = 0;
    }
    while (idx < words.length - 1 && charIndex >= words[idx].end) {
      idx += 1;
    }
    while (idx > 0 && charIndex < words[idx].start) {
      idx -= 1;
    }
    return idx;
  };

  const updateByCharIndex = (charIndex) => {
    const safeIndex = Math.min(Math.max(charIndex, 0), Math.max(state.textLength - 1, 0));
    if (sentenceEnabled && sentences.length) {
      const nextSentence = findSentenceIndex(safeIndex);
      if (nextSentence >= 0) {
        syncSentence(nextSentence);
      }
    }
    if (highlightEnabled && words.length) {
      const nextWord = findWordIndex(safeIndex);
      if (nextWord >= 0) {
        syncWord(nextWord);
      }
    }
    if (typeof onUpdate === "function") {
      onUpdate(safeIndex);
    }
  };

  if (sentenceEnabled && sentences.length) {
    syncSentence(0);
  }

  const fallbackDuration = estimateSpeechDuration(value) * 1000;
  if (fallbackDuration > 0) {
    const startAt = performance.now();
    state.fallbackTimer = setInterval(() => {
      if (state.boundarySeen) {
        return;
      }
      const elapsed = performance.now() - startAt;
      const progress = Math.min(Math.max(elapsed / fallbackDuration, 0), 1);
      const charIndex = Math.floor(state.textLength * progress);
      updateByCharIndex(charIndex);
      if (progress >= 1) {
        clearInterval(state.fallbackTimer);
        state.fallbackTimer = null;
      }
    }, 120);
  }

  const handleBoundary = (event) => {
    if (!event || typeof event.charIndex !== "number") {
      return;
    }
    if (!state.boundarySeen) {
      state.boundarySeen = true;
      if (state.fallbackTimer) {
        clearInterval(state.fallbackTimer);
        state.fallbackTimer = null;
      }
    }
    updateByCharIndex(event.charIndex);
  };

  const stop = () => {
    if (state.fallbackTimer) {
      clearInterval(state.fallbackTimer);
      state.fallbackTimer = null;
    }
  };

  return { handleBoundary, updateByCharIndex, stop };
};

const findSubTextOffset = (fullText, partText) => {
  const full = normalizeLineBreaks(fullText);
  const part = normalizeLineBreaks(partText);
  if (!part) {
    return { offset: -1, text: "" };
  }
  let offset = full.indexOf(part);
  if (offset >= 0) {
    return { offset, text: part };
  }
  const trimmed = part.trim();
  if (!trimmed) {
    return { offset: -1, text: "" };
  }
  offset = full.indexOf(trimmed);
  if (offset >= 0) {
    return { offset, text: trimmed };
  }
  return { offset: -1, text: "" };
};

const buildInlineHighlight = (text) => {
  const fragment = document.createDocumentFragment();
  const sentences = [];
  const words = [];
  const lines = normalizeLineBreaks(text).split("\n");
  let offset = 0;

  lines.forEach((line, lineIndex) => {
    const lineEl = document.createElement("p");
    if (!line) {
      lineEl.appendChild(document.createElement("br"));
    } else {
      const sentenceSegments = splitSentences(line);
      if (!sentenceSegments.length) {
        lineEl.textContent = line;
      } else {
        sentenceSegments.forEach((segment, sentenceIndex) => {
          const sentenceEl = document.createElement("span");
          sentenceEl.className = "tts-sentence";
          const tokens = segmentWords(segment.text);
          tokens.forEach((token) => {
            if (token.isWord) {
              const wordEl = document.createElement("span");
              wordEl.className = "tts-word";
              wordEl.textContent = token.text;
              const start = offset + segment.start + token.start;
              const end = offset + segment.start + token.end;
              words.push({ start, end, el: wordEl, sentenceIndex });
              sentenceEl.appendChild(wordEl);
            } else {
              sentenceEl.appendChild(document.createTextNode(token.text));
            }
          });
          lineEl.appendChild(sentenceEl);
          sentences.push({
            start: offset + segment.start,
            end: offset + segment.end,
            el: sentenceEl
          });
        });
      }
    }
    fragment.appendChild(lineEl);
    offset += line.length;
    if (lineIndex < lines.length - 1) {
      offset += 1;
    }
  });

  return { fragment, sentences, words, length: normalizeLineBreaks(text).length };
};

const createInlineSyncState = (container, text, options) => {
  if (!container) {
    return null;
  }
  const { highlightEnabled, sentenceEnabled } = options;
  const originalHtml = container.innerHTML;
  const { fragment, sentences, words, length } = buildInlineHighlight(text);
  if (!length) {
    return null;
  }
  container.innerHTML = "";
  container.appendChild(fragment);
  container.classList.add("tts-sync");

  if (!sentenceEnabled) {
    sentences.forEach((sentence) => sentence.el.classList.add("is-visible"));
  }

  const state = {
    words,
    sentences,
    currentWordIndex: -1,
    currentSentenceIndex: -1,
    textLength: length
  };

  const syncSentence = (index) => {
    if (!sentenceEnabled || index === state.currentSentenceIndex) {
      return;
    }
    sentences.forEach((sentence, idx) => {
      sentence.el.classList.toggle("is-visible", idx <= index);
    });
    state.currentSentenceIndex = index;
  };

  const syncWord = (index) => {
    if (!highlightEnabled || index === state.currentWordIndex) {
      return;
    }
    if (state.currentWordIndex >= 0) {
      const prev = words[state.currentWordIndex];
      if (prev?.el) {
        prev.el.classList.remove("is-current");
      }
    }
    const next = words[index];
    if (next?.el) {
      next.el.classList.add("is-current");
    }
    state.currentWordIndex = index;
  };

  const findSentenceIndex = (charIndex) => {
    if (!sentences.length) {
      return -1;
    }
    let idx = Math.min(Math.max(state.currentSentenceIndex, 0), sentences.length - 1);
    if (idx === -1) {
      idx = 0;
    }
    while (idx < sentences.length - 1 && charIndex >= sentences[idx].end) {
      idx += 1;
    }
    while (idx > 0 && charIndex < sentences[idx].start) {
      idx -= 1;
    }
    return idx;
  };

  const findWordIndex = (charIndex) => {
    if (!words.length) {
      return -1;
    }
    let idx = Math.min(Math.max(state.currentWordIndex, 0), words.length - 1);
    if (idx === -1) {
      idx = 0;
    }
    while (idx < words.length - 1 && charIndex >= words[idx].end) {
      idx += 1;
    }
    while (idx > 0 && charIndex < words[idx].start) {
      idx -= 1;
    }
    return idx;
  };

  const updateByCharIndex = (charIndex) => {
    const safeIndex = Math.min(Math.max(charIndex, 0), Math.max(state.textLength - 1, 0));
    if (sentenceEnabled && sentences.length) {
      const nextSentence = findSentenceIndex(safeIndex);
      if (nextSentence >= 0) {
        syncSentence(nextSentence);
      }
    }
    if (highlightEnabled && words.length) {
      const nextWord = findWordIndex(safeIndex);
      if (nextWord >= 0) {
        syncWord(nextWord);
      }
    }
  };

  if (sentenceEnabled && sentences.length) {
    syncSentence(0);
  }

  const stop = () => {
    if (!container.classList.contains("tts-sync")) {
      return;
    }
    container.classList.remove("tts-sync");
    container.innerHTML = originalHtml;
  };

  return { updateByCharIndex, stop };
};

const startBodySync = (utteranceText, slide) => {
  const mode = ttsSyncMode || "none";
  if (mode === "none") {
    return null;
  }
  if (!previewBody && !presentBody) {
    return null;
  }
  const bodyTextRaw = normalizeLineBreaks(slide?.body ?? "");
  if (!bodyTextRaw.trim()) {
    return null;
  }
  const mapping = findSubTextOffset(utteranceText, bodyTextRaw);
  if (mapping.offset < 0) {
    return null;
  }
  const highlightEnabled = mode === "highlight" || mode === "both";
  const sentenceEnabled = mode === "sentence" || mode === "both";
  const previewState = createInlineSyncState(previewBody, mapping.text, { highlightEnabled, sentenceEnabled });
  const presentState = createInlineSyncState(presentBody, mapping.text, { highlightEnabled, sentenceEnabled });
  const length = mapping.text.length;

  return {
    updateByCharIndex: (charIndex) => {
      const relative = charIndex - mapping.offset;
      if (relative < 0 || relative > length) {
        return;
      }
      previewState?.updateByCharIndex(relative);
      presentState?.updateByCharIndex(relative);
    },
    stop: () => {
      previewState?.stop();
      presentState?.stop();
    }
  };
};

const clearAutoPlayTimer = () => {
  if (autoPlayTimer) {
    clearTimeout(autoPlayTimer);
    autoPlayTimer = null;
  }
};

const stopSpeech = () => {
  if (!speechSupported) {
    return;
  }
  window.speechSynthesis.cancel();
  activeUtterance = null;
  if (ttsQueueTimer) {
    clearTimeout(ttsQueueTimer);
    ttsQueueTimer = null;
  }
  speechSessionId += 1;
  activeSpeechPlan = null;
  clearScriptSync();
  clearBodySync();
};

const speakScript = (text, onDone) => {
  if (!speechSupported) {
    return false;
  }
  const plan = buildSpeechPlan(text);
  const spokenText = plan.text;
  if (!spokenText.trim()) {
    return false;
  }
  stopSpeech();
  const sessionId = speechSessionId + 1;
  speechSessionId = sessionId;
  activeSpeechPlan = plan;
  bodySyncState = startBodySync(spokenText, slides[currentIndex]);
  scriptSyncState = startScriptSync(spokenText, {
    emphasisRanges: plan.emphasisRanges,
    onUpdate: (charIndex) => {
      bodySyncState?.updateByCharIndex?.(charIndex);
    }
  });

  let chunkIndex = 0;
  const proceed = () => {
    if (speechSessionId !== sessionId) {
      return;
    }
    if (chunkIndex >= plan.chunks.length) {
      clearScriptSync();
      clearBodySync();
      activeSpeechPlan = null;
      if (typeof onDone === "function") {
        onDone();
      }
      return;
    }
    const chunk = plan.chunks[chunkIndex];
    chunkIndex += 1;
    if (chunk.type === "pause") {
      ttsQueueTimer = setTimeout(() => {
        ttsQueueTimer = null;
        proceed();
      }, chunk.duration * 1000);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(chunk.text);
    const selectedVoice = getSelectedVoice();
    if (selectedVoice) {
      utterance.voice = selectedVoice;
      utterance.lang = selectedVoice.lang || "ja-JP";
    } else {
      utterance.lang = "ja-JP";
    }
    utterance.rate = normalizeTtsRate(ttsRate);
    utterance.pitch = 1;
    utterance.onboundary = (event) => {
      if (speechSessionId !== sessionId || typeof event.charIndex !== "number") {
        return;
      }
      const globalIndex = chunk.start + event.charIndex;
      if (scriptSyncState?.handleBoundary) {
        scriptSyncState.handleBoundary({ charIndex: globalIndex });
      }
    };
    utterance.onend = () => {
      if (speechSessionId !== sessionId) {
        return;
      }
      proceed();
    };
    utterance.onerror = () => {
      if (speechSessionId !== sessionId) {
        return;
      }
      proceed();
    };
    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  };

  proceed();
  return true;
};

const updateAutoPlayUi = () => {
  const label = isAutoPlaying ? "自動再生停止" : "自動再生";
  const pressed = isAutoPlaying ? "true" : "false";
  if (autoplayToggle) {
    autoplayToggle.textContent = label;
    autoplayToggle.setAttribute("aria-pressed", pressed);
  }
  if (presentAutoplayToggle) {
    presentAutoplayToggle.textContent = label;
    presentAutoplayToggle.setAttribute("aria-pressed", pressed);
  }
};

const updateTtsUi = () => {
  if (!speechSupported) {
    if (ttsToggle) {
      ttsToggle.textContent = "読み上げ不可";
      ttsToggle.setAttribute("aria-pressed", "false");
      ttsToggle.disabled = true;
    }
    if (presentTtsToggle) {
      presentTtsToggle.textContent = "読み上げ不可";
      presentTtsToggle.setAttribute("aria-pressed", "false");
      presentTtsToggle.disabled = true;
    }
    if (ttsVoiceSelect) {
      ttsVoiceSelect.disabled = true;
    }
    if (ttsRateInput) {
      ttsRateInput.disabled = true;
      updateTtsRateUi();
    }
    if (ttsSyncSelect) {
      ttsSyncSelect.disabled = true;
      ttsSyncSelect.value = TTS_SYNC_MODES.has(ttsSyncMode) ? ttsSyncMode : "both";
    }
    return;
  }
  const label = ttsEnabled ? "読み上げON" : "読み上げOFF";
  const pressed = ttsEnabled ? "true" : "false";
  if (ttsToggle) {
    ttsToggle.textContent = label;
    ttsToggle.setAttribute("aria-pressed", pressed);
    ttsToggle.disabled = false;
  }
  if (presentTtsToggle) {
    presentTtsToggle.textContent = label;
    presentTtsToggle.setAttribute("aria-pressed", pressed);
    presentTtsToggle.disabled = false;
  }
  if (ttsVoiceSelect) {
    ttsVoiceSelect.disabled = false;
    if (!ttsVoiceSelect.options.length) {
      populateTtsVoices();
    }
  }
  if (ttsRateInput) {
    ttsRateInput.disabled = false;
    updateTtsRateUi();
  }
  if (ttsSyncSelect) {
    ttsSyncSelect.disabled = false;
    ttsSyncSelect.value = TTS_SYNC_MODES.has(ttsSyncMode) ? ttsSyncMode : "both";
  }
};

const scheduleAutoPlay = () => {
  if (!isAutoPlaying) {
    return;
  }
  clearAutoPlayTimer();
  stopSpeech();
  const proceed = () => {
    if (!isAutoPlaying) {
      return;
    }
    const nextIndex = currentIndex + 1;
    if (nextIndex >= slides.length) {
      stopAutoPlay();
      return;
    }
    setCurrent(nextIndex);
  };
  const scriptText = getScriptText(slides[currentIndex]);
  if (ttsEnabled && speechSupported && scriptText.trim()) {
    const started = speakScript(scriptText, proceed);
    if (!started) {
      autoPlayTimer = setTimeout(proceed, getAutoplayIntervalMs());
    }
  } else {
    autoPlayTimer = setTimeout(proceed, getAutoplayIntervalMs());
  }
};

const startAutoPlay = () => {
  if (isAutoPlaying) {
    return;
  }
  isAutoPlaying = true;
  updateAutoPlayUi();
  scheduleAutoPlay();
};

const stopAutoPlay = () => {
  if (!isAutoPlaying) {
    updateAutoPlayUi();
    return;
  }
  isAutoPlaying = false;
  clearAutoPlayTimer();
  stopSpeech();
  updateAutoPlayUi();
};

const toggleAutoPlay = () => {
  if (isAutoPlaying) {
    stopAutoPlay();
  } else {
    startAutoPlay();
  }
};

const toggleTts = () => {
  if (!speechSupported) {
    return;
  }
  ttsEnabled = !ttsEnabled;
  updateTtsUi();
  if (isAutoPlaying) {
    scheduleAutoPlay();
  }
  saveState();
};

const renderAttachments = () => {
  if (!attachmentList) {
    return;
  }
  const slide = slides[currentIndex];
  const attachments = slide.attachments || [];
  attachmentList.innerHTML = "";
  attachments.forEach((attachment, index) => {
    const item = document.createElement("div");
    item.className = "attachment-item";

    const thumb = document.createElement("div");
    thumb.className = "attachment-thumb";
    if (attachment.kind === "image" && attachment.url) {
      const img = document.createElement("img");
      img.src = attachment.url;
      img.alt = attachment.name;
      thumb.appendChild(img);
    } else if (attachment.kind === "video") {
      const label = document.createElement("span");
      label.textContent = "video";
      thumb.appendChild(label);
    } else if (attachment.kind === "sheet") {
      const label = document.createElement("span");
      label.textContent = "sheet";
      thumb.appendChild(label);
    } else {
      const label = document.createElement("span");
      label.textContent = "file";
      thumb.appendChild(label);
    }

    const meta = document.createElement("div");
    meta.className = "attachment-meta";
    const name = document.createElement("div");
    name.className = "attachment-name";
    name.textContent = attachment.name;
    const info = document.createElement("div");
    info.className = "attachment-info";
    info.textContent = `${attachment.kind.toUpperCase()} ・ ${formatBytes(attachment.size)}`;
    meta.appendChild(name);
    meta.appendChild(info);

    const actions = document.createElement("div");
    actions.className = "attachment-actions";
    if (attachment.url) {
      const openBtn = document.createElement("button");
      openBtn.type = "button";
      openBtn.textContent = "開く";
      openBtn.addEventListener("click", () => {
        window.open(attachment.url, "_blank", "noopener");
      });
      actions.appendChild(openBtn);
    }
    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.textContent = "削除";
    removeBtn.addEventListener("click", () => {
      pushHistory();
      const next = [...attachments];
      const removed = next.splice(index, 1)[0];
      slides[currentIndex] = { ...slide, attachments: next };
      renderAttachments();
      renderPreview();
      renderPresentation();
      saveState();
      revokeUnusedUrls(collectAttachmentUrls([removed]));
    });
    actions.appendChild(removeBtn);

    item.appendChild(thumb);
    item.appendChild(meta);
    item.appendChild(actions);
    attachmentList.appendChild(item);
  });
};

const renderInputs = () => {
  const slide = slides[currentIndex];
  inputSection.value = slide.section || "";
  inputTitle.value = slide.title || "";
  inputHeadline.value = slide.headline || "";
  inputBody.value = slide.body || "";
  inputNotes.value = slide.notes || "";
};

const setCurrent = (index) => {
  currentIndex = clampIndex(index);
  renderInputs();
  renderAttachments();
  renderPreview();
  renderPresentation();
  applySlideStyles(slides[currentIndex]);
  applySlideEffects(slides[currentIndex]);
  applyFieldTextOverrides(slides[currentIndex]);
  renderStyleInputs();
  renderEffectInputs();
  triggerSlideAnimation();
  renderList();
  saveState();
  if (isAutoPlaying) {
    scheduleAutoPlay();
  }
};

const updateSlide = (patch) => {
  pushHistory();
  slides[currentIndex] = { ...slides[currentIndex], ...patch };
  renderPreview();
  renderPresentation();
  applySlideStyles(slides[currentIndex]);
  applySlideEffects(slides[currentIndex]);
  applyFieldTextOverrides(slides[currentIndex]);
  renderStyleInputs();
  renderEffectInputs();
  renderList();
  saveState();
};

const addSlide = () => {
  pushHistory();
  const nextId = slides.length ? Math.max(...slides.map((s) => s.id || 0)) + 1 : 1;
  const newSlide = {
    id: nextId,
    section: "",
    title: "",
    headline: "",
    body: "",
    script: buildScriptText({ title: "", headline: "", body: "" }),
    notes: "",
    titleSize: null,
    headlineSize: null,
    bodySize: null,
    titleColor: "",
    headlineColor: "",
    bodyColor: "",
    accentColor: "",
    effect: "",
    textEffect: "",
    titleEffect: "",
    headlineEffect: "",
    bodyEffect: "",
    bgEffect: "",
    moodEffect: ""
  };
  slides.splice(currentIndex + 1, 0, newSlide);
  setCurrent(currentIndex + 1);
};

const duplicateSlide = () => {
  pushHistory();
  const base = slides[currentIndex];
  const nextId = slides.length ? Math.max(...slides.map((s) => s.id || 0)) + 1 : 1;
  const copy = { ...base, id: nextId, title: `${base.title || "無題"} (コピー)` };
  slides.splice(currentIndex + 1, 0, copy);
  setCurrent(currentIndex + 1);
};

const deleteSlide = () => {
  pushHistory();
  if (slides.length === 1) {
    slides = [{ ...defaultSlides[0], id: 1 }];
    setCurrent(0);
    return;
  }
  const removed = slides[currentIndex];
  slides.splice(currentIndex, 1);
  setCurrent(clampIndex(currentIndex));
  if (removed && Array.isArray(removed.attachments)) {
    revokeUnusedUrls(collectAttachmentUrls([removed]));
  }
};

const exportJson = () => {
  const slidesForExport = slides.map(({ attachments, ...rest }) => ({ ...rest }));
  const payload = JSON.stringify({ slides: slidesForExport }, null, 2);
  const blob = new Blob([payload], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "slides.json";
  link.click();
  URL.revokeObjectURL(url);
};

const importJson = (file) => {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const data = JSON.parse(reader.result);
      const imported = Array.isArray(data) ? data : data.slides;
      if (!Array.isArray(imported) || imported.length === 0) {
        throw new Error("invalid");
      }
      pushHistory();
      const previousSlides = slides;
      slides = normalizeSlides(imported);
      setCurrent(0);
      revokeUnusedUrls(collectAttachmentUrls(previousSlides));
    } catch (error) {
      alert("JSONの形式が正しくありません。");
    }
  };
  reader.readAsText(file);
};

const stripCodeFence = (text) => {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced ? fenced[1].trim() : trimmed;
};

const extractJsonPayload = (text) => {
  const cleaned = stripCodeFence(text);
  const firstBrace = cleaned.indexOf("{");
  const firstBracket = cleaned.indexOf("[");
  if (firstBrace === -1 && firstBracket === -1) {
    return cleaned.trim();
  }
  const start = firstBracket !== -1 && (firstBrace === -1 || firstBracket < firstBrace)
    ? firstBracket
    : firstBrace;
  const lastBrace = cleaned.lastIndexOf("}");
  const lastBracket = cleaned.lastIndexOf("]");
  const end = Math.max(lastBrace, lastBracket);
  return end === -1 ? cleaned.trim() : cleaned.slice(start, end + 1).trim();
};

const setAiStatus = (message, isError = false) => {
  if (!aiStatus) {
    return;
  }
  aiStatus.textContent = message;
  aiStatus.dataset.state = isError ? "error" : "ok";
};

const getAiCount = () => {
  const value = Number(aiCountInput?.value);
  return Number.isFinite(value) && value > 0 ? value : 8;
};

const buildPrompt = () => {
  const request = aiRequestInput?.value.trim() || "（ここにテーマ・目的・対象を入力）";
  const count = getAiCount();
  return [
    "あなたはスライド構成アシスタントです。",
    "次の要件でスライド案を作り、JSONのみを出力してください。",
    "・出力形式: 配列、または {\"slides\": [...]} のどちらでも可",
    "・各スライド: {\"section\":\"\",\"title\":\"\",\"headline\":\"\",\"body\":\"\",\"notes\":\"\"}",
    "・body/notesは改行で箇条書き風に",
    "・1枚目は導入、最後はまとめ/次アクション",
    `・スライド枚数: ${count} 枚`,
    "",
    "テーマ/目的/対象:",
    request
  ].join("\n");
};

const updateAiPrompt = () => {
  if (!aiPromptOutput) {
    return;
  }
  aiPromptOutput.value = buildPrompt();
};

const applyAiResult = () => {
  if (!aiResultInput) {
    return;
  }
  const raw = aiResultInput.value.trim();
  if (!raw) {
    setAiStatus("AI出力を貼り付けてください。", true);
    return;
  }
  try {
    const payload = extractJsonPayload(raw);
    const data = JSON.parse(payload);
    const imported = Array.isArray(data) ? data : data.slides;
    if (!Array.isArray(imported) || imported.length === 0) {
      throw new Error("invalid");
    }
    pushHistory();
    const previousSlides = slides;
    slides = normalizeSlides(imported);
    setCurrent(0);
    setAiStatus(`スライド${slides.length}枚を生成しました。`);
    revokeUnusedUrls(collectAttachmentUrls(previousSlides));
  } catch (error) {
    setAiStatus("JSONの解析に失敗しました。", true);
  }
};

inputSection.addEventListener("input", () => updateSlide({ section: inputSection.value }));
inputTitle.addEventListener("input", () => updateSlide({ title: inputTitle.value }));
inputHeadline.addEventListener("input", () => updateSlide({ headline: inputHeadline.value }));
inputBody.addEventListener("input", () => updateSlide({ body: inputBody.value }));
inputNotes.addEventListener("input", () => updateSlide({ notes: inputNotes.value }));
if (scriptDisplay) {
  scriptDisplay.addEventListener("input", () => updateSlide({ script: scriptDisplay.value }));
  scriptDisplay.addEventListener("scroll", () => {
    if (scriptHighlight && scriptLayer && scriptLayer.classList.contains("is-reading")) {
      scriptHighlight.scrollTop = scriptDisplay.scrollTop;
    }
  });
}
if (styleTitleSizeInput) {
  styleTitleSizeInput.addEventListener("input", () => {
    const value = styleTitleSizeInput.value;
    updateSlide({ titleSize: normalizeOptionalNumber(value) });
  });
}
if (styleHeadlineSizeInput) {
  styleHeadlineSizeInput.addEventListener("input", () => {
    const value = styleHeadlineSizeInput.value;
    updateSlide({ headlineSize: normalizeOptionalNumber(value) });
  });
}
if (styleBodySizeInput) {
  styleBodySizeInput.addEventListener("input", () => {
    const value = styleBodySizeInput.value;
    updateSlide({ bodySize: normalizeOptionalNumber(value) });
  });
}
if (styleTitleColorInput) {
  styleTitleColorInput.addEventListener("input", () => updateSlide({ titleColor: styleTitleColorInput.value }));
}
if (styleHeadlineColorInput) {
  styleHeadlineColorInput.addEventListener("input", () => updateSlide({ headlineColor: styleHeadlineColorInput.value }));
}
if (styleBodyColorInput) {
  styleBodyColorInput.addEventListener("input", () => updateSlide({ bodyColor: styleBodyColorInput.value }));
}
if (styleAccentColorInput) {
  styleAccentColorInput.addEventListener("input", () => updateSlide({ accentColor: styleAccentColorInput.value }));
}
if (styleResetBtn) {
  styleResetBtn.addEventListener("click", () => {
    updateSlide({
      titleSize: null,
      headlineSize: null,
      bodySize: null,
      titleColor: "",
      headlineColor: "",
      bodyColor: "",
      accentColor: ""
    });
  });
}
if (slideEffectSelect) {
  slideEffectSelect.addEventListener("change", () => {
    const value = slideEffectSelect.value;
    updateSlide({ effect: value === "inherit" ? "" : value });
  });
}
if (slideTextEffectSelect) {
  slideTextEffectSelect.addEventListener("change", () => {
    const value = slideTextEffectSelect.value;
    updateSlide({ textEffect: value === "inherit" ? "" : value });
  });
}
if (slideBgEffectSelect) {
  slideBgEffectSelect.addEventListener("change", () => {
    const value = slideBgEffectSelect.value;
    updateSlide({ bgEffect: value === "inherit" ? "" : value });
  });
}
if (slideMoodEffectSelect) {
  slideMoodEffectSelect.addEventListener("change", () => {
    const value = slideMoodEffectSelect.value;
    updateSlide({ moodEffect: value === "inherit" ? "" : value });
  });
}
if (titleTextEffectSelect) {
  titleTextEffectSelect.addEventListener("change", () => {
    const value = titleTextEffectSelect.value;
    updateSlide({ titleEffect: value === "inherit" ? "" : value });
  });
}
if (headlineTextEffectSelect) {
  headlineTextEffectSelect.addEventListener("change", () => {
    const value = headlineTextEffectSelect.value;
    updateSlide({ headlineEffect: value === "inherit" ? "" : value });
  });
}
if (bodyTextEffectSelect) {
  bodyTextEffectSelect.addEventListener("change", () => {
    const value = bodyTextEffectSelect.value;
    updateSlide({ bodyEffect: value === "inherit" ? "" : value });
  });
}
if (effectResetBtn) {
  effectResetBtn.addEventListener("click", () => {
    updateSlide({
      effect: "",
      textEffect: "",
      bgEffect: "",
      moodEffect: "",
      titleEffect: "",
      headlineEffect: "",
      bodyEffect: ""
    });
  });
}

slideSelect.addEventListener("change", () => setCurrent(Number(slideSelect.value)));
addBtn.addEventListener("click", addSlide);
duplicateBtn.addEventListener("click", duplicateSlide);
deleteBtn.addEventListener("click", deleteSlide);
prevBtn.addEventListener("click", () => setCurrent(currentIndex - 1));
nextBtn.addEventListener("click", () => setCurrent(currentIndex + 1));
if (undoBtn) {
  undoBtn.addEventListener("click", undo);
}
if (redoBtn) {
  redoBtn.addEventListener("click", redo);
}

if (autoplayToggle) {
  autoplayToggle.addEventListener("click", () => {
    toggleAutoPlay();
  });
}
if (presentAutoplayToggle) {
  presentAutoplayToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleAutoPlay();
  });
}

if (autoplayIntervalInput) {
  autoplayIntervalInput.addEventListener("input", () => {
    if (!isAutoPlaying) {
      saveState();
    } else {
      if (!(ttsEnabled && speechSupported && window.speechSynthesis.speaking)) {
        scheduleAutoPlay();
      }
      saveState();
    }
  });
}

if (ttsToggle) {
  ttsToggle.addEventListener("click", () => {
    toggleTts();
  });
}
if (presentTtsToggle) {
  presentTtsToggle.addEventListener("click", (event) => {
    event.stopPropagation();
    toggleTts();
  });
}

if (ttsVoiceSelect) {
  ttsVoiceSelect.addEventListener("change", () => {
    ttsVoiceUri = ttsVoiceSelect.value;
    saveState();
    if (isAutoPlaying && ttsEnabled) {
      scheduleAutoPlay();
    }
  });
}

if (ttsRateInput) {
  ttsRateInput.addEventListener("input", () => {
    const value = Number(ttsRateInput.value);
    if (!Number.isFinite(value)) {
      return;
    }
    ttsRate = normalizeTtsRate(value);
    applyFieldTextOverrides(slides[currentIndex]);
    saveState();
    if (isAutoPlaying && ttsEnabled) {
      scheduleAutoPlay();
    }
  });
  ttsRateInput.addEventListener("change", () => {
    ttsRate = normalizeTtsRate(ttsRateInput.value);
    ttsRateInput.value = String(ttsRate);
    applyFieldTextOverrides(slides[currentIndex]);
    saveState();
  });
}
if (ttsSyncSelect) {
  ttsSyncSelect.addEventListener("change", () => {
    const value = ttsSyncSelect.value;
    ttsSyncMode = TTS_SYNC_MODES.has(value) ? value : "both";
    saveState();
    if (speechSupported && (activeSpeechPlan || window.speechSynthesis.speaking)) {
      clearScriptSync();
      clearBodySync();
      if (ttsSyncMode !== "none") {
        const activeText = activeSpeechPlan?.text || activeUtterance?.text || "";
        if (activeText) {
          bodySyncState = startBodySync(activeText, slides[currentIndex]);
          scriptSyncState = startScriptSync(activeText, {
            emphasisRanges: activeSpeechPlan?.emphasisRanges || [],
            onUpdate: (charIndex) => {
              bodySyncState?.updateByCharIndex?.(charIndex);
            }
          });
        }
      }
    }
  });
}

zoomRange.addEventListener("input", () => {
  pageContainer.style.setProperty("--zoom", zoomRange.value);
  saveState();
});

exportBtn.addEventListener("click", exportJson);
importInput.addEventListener("change", (event) => {
  const file = event.target.files?.[0];
  if (file) {
    importJson(file);
    event.target.value = "";
  }
});

if (swapPanelsBtn) {
  swapPanelsBtn.addEventListener("click", () => {
    const current = document.body.dataset.panels || "normal";
    document.body.dataset.panels = current === "swapped" ? "normal" : "swapped";
    saveState();
    requestAnimationFrame(updateWebSizeFit);
  });
}

if (toggleLeftPanelBtn) {
  toggleLeftPanelBtn.addEventListener("click", () => {
    const next = !(leftPanel && leftPanel.classList.contains("is-collapsed"));
    setPanelCollapsed(leftPanel, toggleLeftPanelBtn, next);
    saveState();
    requestAnimationFrame(updateWebSizeFit);
  });
}

if (toggleRightPanelBtn) {
  toggleRightPanelBtn.addEventListener("click", () => {
    const next = !(rightPanel && rightPanel.classList.contains("is-collapsed"));
    setPanelCollapsed(rightPanel, toggleRightPanelBtn, next);
    saveState();
    requestAnimationFrame(updateWebSizeFit);
  });
}

if (aiRequestInput) {
  aiRequestInput.addEventListener("input", () => {
    updateAiPrompt();
    setAiStatus("");
    saveState();
  });
}

if (aiCountInput) {
  aiCountInput.addEventListener("input", () => {
    updateAiPrompt();
    saveState();
  });
}

if (copyPromptBtn) {
  copyPromptBtn.addEventListener("click", async () => {
    const text = buildPrompt();
    if (aiPromptOutput) {
      aiPromptOutput.value = text;
    }
    try {
      await navigator.clipboard.writeText(text);
      setAiStatus("プロンプトをコピーしました。");
    } catch (error) {
      if (aiPromptOutput) {
        aiPromptOutput.focus();
        aiPromptOutput.select();
      }
      setAiStatus("コピーに失敗しました。手動でコピーしてください。", true);
    }
  });
}

if (openAiBtn) {
  openAiBtn.addEventListener("click", () => {
    const url = openAiBtn.dataset.url;
    if (!url) {
      setAiStatus("生成AIのURLが設定されていません。", true);
      return;
    }
    window.open(url, "_blank", "noopener");
  });
}

if (applyAiBtn) {
  applyAiBtn.addEventListener("click", applyAiResult);
}

sizeButtons.forEach((btn) => {
  btn.addEventListener("click", () => setPageSize(btn.dataset.size));
});

if (effectSelect) {
  effectSelect.addEventListener("change", () => setEffect(effectSelect.value));
}

if (textEffectSelect) {
  textEffectSelect.addEventListener("change", () => setTextEffect(textEffectSelect.value));
}

if (bgEffectSelect) {
  bgEffectSelect.addEventListener("change", () => setBgEffect(bgEffectSelect.value));
}

if (moodEffectSelect) {
  moodEffectSelect.addEventListener("change", () => setMoodEffect(moodEffectSelect.value));
}

if (slideThemeSelect) {
  slideThemeSelect.addEventListener("change", () => setSlideTheme(slideThemeSelect.value));
}

if (exportPptxBtn) {
  exportPptxBtn.addEventListener("click", () => {
    exportPptx(false);
  });
}

if (exportGoogleBtn) {
  exportGoogleBtn.addEventListener("click", () => {
    window.open("https://slides.google.com", "_blank", "noopener");
    exportPptx(false);
  });
}

if (presentBtn) {
  presentBtn.addEventListener("click", openPresentation);
}

if (presentPrevBtn) {
  presentPrevBtn.addEventListener("click", () => setCurrent(currentIndex - 1));
}

if (presentNextBtn) {
  presentNextBtn.addEventListener("click", () => setCurrent(currentIndex + 1));
}

if (presentExitBtn) {
  presentExitBtn.addEventListener("click", closePresentation);
}

if (presentStage) {
  presentStage.addEventListener("click", () => setCurrent(currentIndex + 1));
}

if (presentationEl) {
  presentationEl.addEventListener("click", (event) => {
    if (!isPresenting) {
      return;
    }
    if (event?.target?.closest?.("#present-autoplay-toggle")
      || event?.target?.closest?.("#present-tts-toggle")) {
      return;
    }
    if (isPointInside(presentAutoplayToggle, event)) {
      event.preventDefault();
      event.stopPropagation();
      toggleAutoPlay();
      return;
    }
    if (isPointInside(presentTtsToggle, event)) {
      event.preventDefault();
      event.stopPropagation();
      toggleTts();
    }
  });
}

if (attachmentInput) {
  attachmentInput.addEventListener("change", (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) {
      return;
    }
    pushHistory();
    const slide = slides[currentIndex];
    const attachments = files.map((file) => createAttachmentFromFile(file));
    const next = [...(slide.attachments || []), ...attachments];
    slides[currentIndex] = { ...slide, attachments: next };
    renderAttachments();
    renderPreview();
    renderPresentation();
    saveState();
    event.target.value = "";
  });
}

themeSelect.addEventListener("change", () => {
  document.body.dataset.theme = themeSelect.value;
  saveState();
});

layoutSelect.addEventListener("change", () => {
  document.body.dataset.layout = layoutSelect.value;
  saveState();
});

[
  slideCard,
  presentCard
].filter(Boolean).forEach((card) => {
  card.addEventListener("animationend", () => {
    card.classList.remove("is-animating");
  });
});

pageFlashEls.forEach((flashEl) => {
  flashEl.addEventListener("animationend", () => {
    flashEl.classList.remove("is-animating");
  });
});

window.addEventListener("resize", updateWebSizeFit);
document.addEventListener("keydown", handlePresentationKey);

clearLocalBtn.addEventListener("click", () => {
  const urlsToRevoke = collectAllAttachmentUrls();
  localStorage.removeItem(STORAGE_KEY);
  stopAutoPlay();
  slides.forEach((slide) => {
    if (slide && Array.isArray(slide.attachments)) {
      revokeAttachments(slide.attachments);
    }
  });
  slides = [...defaultSlides];
  historyStack.length = 0;
  futureStack.length = 0;
  setCurrent(0);
  updateHistoryUi();
  revokeUnusedUrls(urlsToRevoke);
});

loadState();
setCurrent(currentIndex);
updateAiPrompt();
updateAutoPlayUi();
if (speechSupported) {
  populateTtsVoices();
  window.speechSynthesis.addEventListener("voiceschanged", populateTtsVoices);
}
updateTtsUi();
updateHistoryUi();
setPanelCollapsed(leftPanel, toggleLeftPanelBtn, leftPanel ? leftPanel.classList.contains("is-collapsed") : false);
setPanelCollapsed(rightPanel, toggleRightPanelBtn, rightPanel ? rightPanel.classList.contains("is-collapsed") : false);
