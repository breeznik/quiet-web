const $ = (id) => document.getElementById(id);

function send(msg) {
  return new Promise((resolve) => chrome.runtime.sendMessage(msg, resolve));
}

async function getCurrentDomain() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  const tab = tabs[0];
  if (!tab || !tab.url) return "";
  try {
    const u = new URL(tab.url);
    if (!/^https?:$/.test(u.protocol)) return "";
    return u.hostname;
  } catch {
    return "";
  }
}

function setToggle(btn, on) {
  btn.classList.toggle("on", !!on);
  btn.setAttribute("aria-pressed", on ? "true" : "false");
}

async function render() {
  const state = await send({ type: "getState" });
  const domain = await getCurrentDomain();

  setToggle($("enabled-toggle"), state.enabled);

  document.querySelectorAll(".toggle.small").forEach((btn) => {
    const key = btn.dataset.key;
    setToggle(btn, state.block[key]);
    btn.disabled = !state.enabled;
  });

  $("block-types").classList.toggle("disabled", !state.enabled);

  $("current-domain").textContent = domain || "No site";

  const allowed = !!domain && state.allowlist.includes(domain);
  if (!state.enabled) {
    $("site-status").textContent = "Blocking is off";
  } else if (!domain) {
    $("site-status").textContent = "Open a webpage";
  } else if (allowed) {
    $("site-status").textContent = "Media allowed here";
  } else {
    $("site-status").textContent = "Media blocked";
  }

  const allowBtn = $("allow-toggle");
  allowBtn.textContent = allowed ? "Block" : "Allow";
  allowBtn.classList.toggle("active", allowed);
  allowBtn.disabled = !domain || !state.enabled;

  const ul = $("allowlist");
  ul.innerHTML = "";
  if (state.allowlist.length === 0) {
    const li = document.createElement("li");
    li.className = "empty";
    li.textContent = "No sites allowed";
    ul.appendChild(li);
  } else {
    state.allowlist.forEach((d) => {
      const li = document.createElement("li");
      const span = document.createElement("span");
      span.textContent = d;
      const rm = document.createElement("button");
      rm.className = "remove";
      rm.dataset.domain = d;
      rm.textContent = "×";
      rm.setAttribute("aria-label", `Remove ${d}`);
      li.appendChild(span);
      li.appendChild(rm);
      ul.appendChild(li);
    });
  }
}

$("enabled-toggle").addEventListener("click", async () => {
  const state = await send({ type: "getState" });
  await send({ type: "setEnabled", value: !state.enabled });
  render();
});

document.querySelectorAll(".toggle.small").forEach((btn) => {
  btn.addEventListener("click", async () => {
    if (btn.disabled) return;
    const state = await send({ type: "getState" });
    const key = btn.dataset.key;
    await send({ type: "setBlock", key, value: !state.block[key] });
    render();
  });
});

$("allow-toggle").addEventListener("click", async () => {
  const domain = await getCurrentDomain();
  if (!domain) return;
  const state = await send({ type: "getState" });
  const allowed = state.allowlist.includes(domain);
  await send({ type: allowed ? "removeDomain" : "addDomain", domain });
  render();
});

$("allowlist").addEventListener("click", async (e) => {
  if (e.target.classList.contains("remove")) {
    await send({ type: "removeDomain", domain: e.target.dataset.domain });
    render();
  }
});

render();
