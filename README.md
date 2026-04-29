<p align="center">
  <img src="icons/logo.svg" alt="Quiet Web logo" width="128" height="128" />
</p>

<h1 align="center">Quiet Web</h1>

<p align="center">
  <em>Block images, video, audio, and embeds to reclaim your attention. Return to the text-first internet.</em>
</p>

<p align="center">
  <a href="https://addons.mozilla.org/firefox/addon/quiet-web/">Get it on Firefox Add-ons</a>
  ·
  <a href="LICENSE">MIT License</a>
</p>

---

## What it blocks

Four independent toggles, all on by default:

- **Images** — every image request
- **Video** — `<video>` elements (Twitter clips, Reddit videos, news embeds, HLS streams)
- **Standalone audio** — `<audio>` elements (podcasts, SoundCloud players)
- **Embeds** — iframes from YouTube, Vimeo, Twitch, Dailymotion, TikTok, Streamable

A master toggle disables all blocking instantly. A per-site allowlist exempts domains you visit on purpose.

Where media used to be, you'll see a small `[image blocked]` / `[video blocked]` / `[embed blocked]` placeholder. Click **Allow** in the popup and placeholders restore live to their original media — no page reload needed.

## Where it works well, where it doesn't

**Works well:** ambient media on sites you scroll past — Reddit, Twitter/X, news sites, blogs, forums.

**Limitation: youtube.com.** Visiting YouTube directly with blocking on will partially fail because YouTube re-creates its player aggressively and our content script intentionally doesn't fight that loop. Allowlist YouTube if you want to use it; otherwise don't visit it.

## Architecture

Two-layer blocking from a single state object in `chrome.storage.local`:

```js
{ enabled, block: { images, video, audio, embeds }, allowlist }
```

**Network layer (`declarativeNetRequest`)** — dynamic rules rebuilt on every state change. Blocks images, blocks `media` when both video+audio are off, blocks embed iframes from known providers. Allow rules use `initiatorDomains` so allowlisting `reddit.com` correctly unblocks `i.redd.it`.

**DOM layer (content script)** — replaces `<video>`, `<audio>`, embed iframes, and (via `error` event) `<img>` with placeholder divs. The original element is detached but kept alive on the placeholder; for video/audio, `src` and `<source>` are saved before clearing. On Allow, the originals are re-attached and `src` re-fetches via the new allow rule. A `MutationObserver` filtered to `video, audio, iframe` catches dynamically-added players.

## Files

- `manifest.json` — MV3 manifest, Firefox-targeted
- `background.js` — state, dynamic DNR rules, message handlers, badge
- `content.js` — DOM replacement + restoration + MutationObserver
- `popup.html` / `popup.css` / `popup.js` — toolbar UI
- `icons/` — extension icons (SVG)

## Run from source

```bash
git clone https://github.com/breeznik/quiet-web.git
cd quiet-web
```

Then in Firefox:

1. Open `about:debugging#/runtime/this-firefox`
2. **Load Temporary Add-on…** → select `manifest.json`
3. Grant host permissions: puzzle icon → Quiet Web → **Always Allow on All Sites**

After edits, click **Reload** in `about:debugging`.

No build step — the extension is plain JS/CSS/HTML.

## Privacy

No data collection. Settings live only in `chrome.storage.local`. No analytics, no telemetry, no remote calls.

## License

[MIT](LICENSE)
