# Screenshot Guide

AMO requires at least 1 screenshot, accepts up to 5. Recommended size: **1280×800** (or any 16:10 aspect at minimum 1280px wide).

The strongest listing shows the extension in action on real, recognizable sites. Take these in order — the first 3 are the must-haves.

## Setup before screenshotting

1. Reload Quiet Web in `about:debugging` so the latest version is running
2. Make sure all 4 type toggles are ON (default)
3. Use a clean Firefox window (no other tabs visible in screenshots) at 1280×800 or larger
4. Use light mode in Firefox (matches the linen aesthetic of the popup)

On Windows, **Snipping Tool** (Win+Shift+S) is the easiest way to capture a region.

## The 5 screenshots, ranked

### 1. Wikipedia article — "the calm reading mode" (most important)

The single best screenshot. Shows Quiet Web's core promise in one image.

- Open `https://en.wikipedia.org/wiki/Internet`
- Scroll until you see the article body with several `[image blocked]` placeholders mixed with paragraphs
- Capture the visible content area (not the whole browser chrome)
- Filename: `01-wikipedia.png`

### 2. The popup, expanded

Shows what controls users get.

- Click the Quiet Web toolbar icon to open the popup
- Make sure all toggles are ON, with one site already in the allowlist (e.g. add `figma.com` first so the list isn't empty)
- Capture the popup with its surroundings (not just the popup alone — show the toolbar context)
- Filename: `02-popup.png`

### 3. Reddit feed with video blocked

Shows it works on the social platforms people actually struggle with.

- Open `https://reddit.com` (any subreddit with video posts, e.g. `r/videos` or `r/aww`)
- Find a post where the placeholder `[video blocked]` is visible in the feed
- Capture the feed area
- Filename: `03-reddit.png`

### 4. (Optional) Twitter/X with media blocked

- Open `https://x.com` or `https://twitter.com`
- Scroll your timeline until video/image placeholders appear
- Capture
- Filename: `04-twitter.png`

### 5. (Optional) News site with embedded YouTube blocked

- Open a news article that embeds a YouTube video (e.g. major outlet covering a recent story)
- Show `[embed blocked]` where the YouTube embed would be
- Capture
- Filename: `05-news.png`

## After capturing

Save them all in `screenshots/` (gitignored — they're for upload, not source).

If a screenshot is wider than ~1920px or has window chrome you don't want, crop it to focus on the content. AMO accepts JPG and PNG; PNG keeps the placeholder text crisper.

## Listing icon (separate from screenshots)

AMO also accepts a listing icon (the square thumbnail next to the extension name). Use `icons/icon-128.png` once you've run `npm run build:icons`.
