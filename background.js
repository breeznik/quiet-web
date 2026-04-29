const STATE_KEYS = ["enabled", "block", "allowlist"];
const RULE_BLOCK_BASE = 1;
const RULE_ALLOW_BASE = 1000;

const VIDEO_EMBED_DOMAINS = [
  "youtube.com",
  "youtube-nocookie.com",
  "vimeo.com",
  "player.vimeo.com",
  "twitch.tv",
  "player.twitch.tv",
  "dailymotion.com",
  "tiktok.com",
  "streamable.com"
];

async function getState() {
  const res = await chrome.storage.local.get(STATE_KEYS);
  return {
    enabled: res.enabled !== false,
    block: {
      images: res.block?.images !== false,
      video: res.block?.video !== false,
      audio: res.block?.audio !== false,
      embeds: res.block?.embeds !== false
    },
    allowlist: Array.isArray(res.allowlist) ? res.allowlist : []
  };
}

async function setState(partial) {
  const current = await getState();
  const next = { ...current, ...partial };
  await applyRules(next);
  await chrome.storage.local.set(next);
  await updateBadge(next);
  return next;
}

function buildRules(state) {
  const rules = [];
  if (!state.enabled) return rules;

  let id = RULE_BLOCK_BASE;

  if (state.block.images) {
    rules.push({
      id: id++,
      priority: 1,
      action: { type: "block" },
      condition: { resourceTypes: ["image"] }
    });
  }

  if (state.block.video && state.block.audio) {
    rules.push({
      id: id++,
      priority: 1,
      action: { type: "block" },
      condition: { resourceTypes: ["media"] }
    });
  }

  if (state.block.embeds) {
    rules.push({
      id: id++,
      priority: 1,
      action: { type: "block" },
      condition: {
        resourceTypes: ["sub_frame"],
        requestDomains: VIDEO_EMBED_DOMAINS
      }
    });
  }

  let allowId = RULE_ALLOW_BASE;
  state.allowlist.forEach((domain) => {
    rules.push({
      id: allowId++,
      priority: 100,
      action: { type: "allow" },
      condition: {
        initiatorDomains: [domain],
        resourceTypes: ["image", "media", "sub_frame"]
      }
    });
  });

  return rules;
}

async function applyRules(state) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  await chrome.declarativeNetRequest.updateDynamicRules({
    removeRuleIds: existing.map((r) => r.id),
    addRules: buildRules(state)
  });
}

async function updateBadge(state) {
  try {
    await chrome.action.setBadgeText({ text: state.enabled ? "" : "OFF" });
    await chrome.action.setBadgeBackgroundColor({ color: "#888" });
  } catch (_) {}
}

async function bootstrap() {
  const state = await getState();
  await applyRules(state);
  await updateBadge(state);
}

chrome.runtime.onInstalled.addListener(bootstrap);
chrome.runtime.onStartup.addListener(bootstrap);

chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
  (async () => {
    switch (msg.type) {
      case "getState":
        sendResponse(await getState());
        return;
      case "setEnabled":
        sendResponse(await setState({ enabled: !!msg.value }));
        return;
      case "setBlock": {
        const cur = await getState();
        const block = { ...cur.block, [msg.key]: !!msg.value };
        sendResponse(await setState({ block }));
        return;
      }
      case "addDomain": {
        const cur = await getState();
        if (msg.domain && !cur.allowlist.includes(msg.domain)) {
          sendResponse(await setState({ allowlist: [...cur.allowlist, msg.domain] }));
        } else {
          sendResponse(cur);
        }
        return;
      }
      case "removeDomain": {
        const cur = await getState();
        sendResponse(
          await setState({ allowlist: cur.allowlist.filter((d) => d !== msg.domain) })
        );
        return;
      }
      default:
        sendResponse({ error: "unknown message" });
    }
  })();
  return true;
});
