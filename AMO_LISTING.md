# AMO Listing Copy

Copy/paste these into the addons.mozilla.org submission form.

---

## Name

```
Quiet Web
```

## Summary (max 250 chars)

```
Block images, videos, and embedded media to reclaim your attention and return to a text-first internet. Granular toggles, per-site allowlist, no tracking.
```

## Description (markdown supported)

```
**Reclaim your attention. Return to the text-first internet.**

Quiet Web is a minimal, opinionated content blocker for people trying to break the grip of media-saturated browsing. It strips out the images, videos, and embedded players that hijack your focus when you're scrolling — leaving the text intact and the page calm.

## What it blocks

- **Images** — every image request is blocked at the network layer. Where an image would have been, you'll see a small `[image blocked]` chip.
- **Video** — `<video>` elements are paused, muted, and replaced with a `[video blocked]` placeholder. Catches inline clips on Twitter, Reddit, news sites.
- **Standalone audio** — `<audio>` elements (podcasts, SoundCloud players) get the same treatment.
- **Embeds** — iframes from YouTube, Vimeo, Twitch, Dailymotion, TikTok, and Streamable are stripped out before they load.

Each type has its own toggle. Turn off what you don't want to block.

## Per-site control

For sites you visit on purpose — your photographer's portfolio, Figma, your bank's chart — add them to the allowlist with one click. Media loads normally there, blocked everywhere else.

## What it's good for

The point of this tool isn't to make the web unusable. It's to unhook attention from *ambient* media — the videos and images you encounter while scrolling Reddit, Twitter, news sites. For sites you go to with intent, allowlist them. For everywhere else, the page becomes quiet.

## What it isn't

- It's not a YouTube blocker. Visiting youtube.com directly with blocking on will partially fail because YouTube re-creates its player aggressively. Allowlist YouTube if you want to use it. If you don't, simply don't visit it.
- It's not an ad blocker. There are excellent dedicated tools for that. This blocks media of all kinds, ads or not.

## Privacy

Quiet Web does not collect, transmit, or store any personal data. Your settings and allowlist live only in your browser's local storage. No analytics, no telemetry, no remote calls.

## Open source

The full source is available — readable, auditable, simple. No build step, no minification.
```

## Categories

- Privacy & Security
- Web Development (secondary, optional)

## Tags

```
attention, focus, productivity, minimalism, text-only, distraction-free, media-blocker, image-blocker, video-blocker, mindful-browsing
```

## License

```
MIT
```

(Or whichever license you prefer. MIT is standard for small WebExtensions.)

## Support email

```
reliablesoft.agent@gmail.com
```

## Privacy policy

If AMO requires a privacy policy URL, the simplest path is a GitHub Gist with this text:

```
Quiet Web does not collect, transmit, or store any personal data. All settings (the master toggle, type toggles, and allowlist) live only in your browser's local storage via the WebExtensions storage API. No analytics, no telemetry, no remote requests. The extension does not communicate with any server.
```

## Source code submission

AMO does NOT require source code submission for Quiet Web because:

- No build step (plain JS/CSS/HTML)
- No minification
- No bundler

If they ask: "All source files in the submitted package are unmodified human-readable JavaScript, CSS, and HTML. No build tooling, transpilation, or minification is used."
