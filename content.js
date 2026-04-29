const EMBED_SRC_FRAGMENTS = [
  "youtube.com/embed",
  "youtube-nocookie.com/embed",
  "player.vimeo.com",
  "player.twitch.tv",
  "dailymotion.com/embed",
  "tiktok.com/embed",
  "streamable.com"
];
const EMBED_SELECTOR = EMBED_SRC_FRAGMENTS.map((f) => `iframe[src*="${f}"]`).join(", ");

const STYLE_ID = "quiet-web-style";
const PRE_HIDE_ID = "quiet-web-prehide";
const PLACEHOLDER_CLASS = "quiet-web-placeholder";
const IS_YOUTUBE = /(?:^|\.)youtube(?:-nocookie)?\.com$/.test(location.hostname);

let state = null;
let allowedHere = false;
let observer = null;

const PLACEHOLDER_CSS = `
.${PLACEHOLDER_CLASS} {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  background: rgba(232, 228, 220, 0.45);
  color: rgba(120, 120, 120, 0.85);
  font: italic 11px/1.3 -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  border: 1px dashed rgba(184, 181, 174, 0.55);
  border-radius: 4px;
  box-sizing: border-box;
  padding: 3px 8px;
  min-width: 40px;
  min-height: 16px;
  text-align: center;
  vertical-align: middle;
  user-select: none;
  margin: 0;
}
.${PLACEHOLDER_CLASS}.qw-video,
.${PLACEHOLDER_CLASS}.qw-audio,
.${PLACEHOLDER_CLASS}.qw-embed {
  display: flex;
  min-height: 60px;
  width: 100%;
}
`;

const PRE_HIDE_CSS = `video, audio, ${EMBED_SELECTOR} { display: none !important; }`;

function preHide() {
  if (document.getElementById(PRE_HIDE_ID)) return;
  const style = document.createElement("style");
  style.id = PRE_HIDE_ID;
  style.textContent = PRE_HIDE_CSS;
  (document.head || document.documentElement).appendChild(style);
}

function removePreHide() {
  document.getElementById(PRE_HIDE_ID)?.remove();
}

async function loadState() {
  const res = await chrome.storage.local.get(["enabled", "block", "allowlist"]);
  state = {
    enabled: res.enabled !== false,
    block: {
      images: res.block?.images !== false,
      video: res.block?.video !== false,
      audio: res.block?.audio !== false,
      embeds: res.block?.embeds !== false
    },
    allowlist: Array.isArray(res.allowlist) ? res.allowlist : []
  };
  const host = location.hostname;
  allowedHere = state.allowlist.some((d) => host === d || host.endsWith("." + d));
}

function injectStyle() {
  if (document.getElementById(STYLE_ID)) return;
  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = PLACEHOLDER_CSS;
  (document.head || document.documentElement).appendChild(style);
}

function makePlaceholder(label, sourceEl) {
  const div = document.createElement("div");
  div.className = `${PLACEHOLDER_CLASS} qw-${label}`;
  div.textContent = `[${label} blocked]`;
  if (sourceEl) {
    const w =
      sourceEl.offsetWidth ||
      parseInt(sourceEl.getAttribute?.("width") || "0", 10) ||
      0;
    const h =
      sourceEl.offsetHeight ||
      parseInt(sourceEl.getAttribute?.("height") || "0", 10) ||
      0;
    if (w > 0) div.style.width = w + "px";
    if (h > 0) div.style.height = h + "px";
  }
  return div;
}

function isBlockingActive() {
  return !!(state && state.enabled && !allowedHere && !IS_YOUTUBE);
}

function shouldBlock(type) {
  if (!isBlockingActive()) return false;
  const key = type === "embed" ? "embeds" : type;
  return !!state.block[key];
}

function getPlaceholderType(ph) {
  for (const cls of ph.classList) {
    if (cls.startsWith("qw-")) return cls.slice(3);
  }
  return null;
}

function replaceMediaEl(el) {
  const label = el.tagName === "VIDEO" ? "video" : "audio";
  const placeholder = makePlaceholder(label, el);
  placeholder._qwOriginal = el;
  try {
    el._qwSrc = el.src || el.currentSrc || "";
    el._qwSources = Array.from(el.querySelectorAll("source")).map((s) => ({
      src: s.src,
      type: s.type
    }));
    el.pause?.();
    el.muted = true;
    el.removeAttribute("src");
    el.querySelectorAll("source").forEach((s) => s.remove());
    el.load?.();
    el.replaceWith(placeholder);
  } catch (_) {}
}

function replaceEmbed(el) {
  const placeholder = makePlaceholder("embed", el);
  placeholder._qwOriginal = el;
  try {
    el._qwSrc = el.src || "";
    el.removeAttribute("src");
    el.replaceWith(placeholder);
  } catch (_) {}
}

function replaceImage(el) {
  const placeholder = makePlaceholder("image", el);
  placeholder._qwOriginal = el;
  try {
    el.replaceWith(placeholder);
  } catch (_) {}
}

function restorePlaceholder(ph) {
  const el = ph._qwOriginal;
  if (!el) {
    ph.remove();
    return;
  }
  try {
    if (el.tagName === "VIDEO" || el.tagName === "AUDIO") {
      if (el._qwSrc) {
        el.src = el._qwSrc;
        delete el._qwSrc;
      }
      if (Array.isArray(el._qwSources)) {
        el._qwSources.forEach((s) => {
          const source = document.createElement("source");
          if (s.src) source.src = s.src;
          if (s.type) source.type = s.type;
          el.appendChild(source);
        });
        delete el._qwSources;
      }
      el.muted = false;
      ph.replaceWith(el);
      el.load?.();
    } else if (el.tagName === "IFRAME") {
      if (el._qwSrc) {
        el.src = el._qwSrc;
        delete el._qwSrc;
      }
      ph.replaceWith(el);
    } else if (el.tagName === "IMG") {
      ph.replaceWith(el);
      const src = el.src;
      if (src) {
        el.removeAttribute("src");
        el.src = src;
      }
    } else {
      ph.replaceWith(el);
    }
  } catch (_) {
    ph.remove();
  }
}

function processWithin(root) {
  if (!isBlockingActive()) return;

  if (state.block.video) {
    if (root.matches?.("video")) replaceMediaEl(root);
    root.querySelectorAll?.("video").forEach(replaceMediaEl);
  }
  if (state.block.audio) {
    if (root.matches?.("audio")) replaceMediaEl(root);
    root.querySelectorAll?.("audio").forEach(replaceMediaEl);
  }
  if (state.block.embeds) {
    if (root.matches?.(EMBED_SELECTOR)) replaceEmbed(root);
    root.querySelectorAll?.(EMBED_SELECTOR).forEach(replaceEmbed);
  }
}

function restoreNoLongerBlocked() {
  document.querySelectorAll("." + PLACEHOLDER_CLASS).forEach((ph) => {
    const type = getPlaceholderType(ph);
    if (!type) return;
    if (!shouldBlock(type)) {
      restorePlaceholder(ph);
    }
  });
}

function startObserver() {
  if (observer) {
    observer.disconnect();
    observer = null;
  }
  if (!isBlockingActive()) return;
  if (!state.block.video && !state.block.audio && !state.block.embeds) return;

  observer = new MutationObserver((muts) => {
    for (const m of muts) {
      for (const n of m.addedNodes) {
        if (n.nodeType !== 1) continue;
        if (
          n.matches?.("video, audio, iframe") ||
          n.querySelector?.("video, audio, iframe")
        ) {
          processWithin(n);
        }
      }
    }
  });
  observer.observe(document.documentElement, { childList: true, subtree: true });
}

window.addEventListener(
  "error",
  (e) => {
    const t = e.target;
    if (!t || t.tagName !== "IMG") return;
    if (!shouldBlock("image")) return;
    if (t.classList.contains(PLACEHOLDER_CLASS)) return;
    replaceImage(t);
  },
  true
);

preHide();

async function refresh() {
  await loadState();
  injectStyle();
  restoreNoLongerBlocked();
  if (isBlockingActive()) {
    processWithin(document.documentElement);
  }
  removePreHide();
  startObserver();
}

chrome.storage.onChanged.addListener(refresh);
refresh();
