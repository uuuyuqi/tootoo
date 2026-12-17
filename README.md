**English** | [简体中文](README.zh-CN.md)

<div align="center">

<img src="docs/assets/tootoo-icon.png" alt="TooToo icon" width="112" />

# TooToo — macOS Menu Bar Token Usage Monitor & Bunny Pet for AI Coding Tools

**Local-only, zero-dependency macOS menu bar monitor for AI coding token usage, cost, quota, TPS, and TTFT — plus a desktop pet.**

TooToo tracks token usage, cost, quota, output speed (TPS), and time to first token (TTFT) from the AI coding tools already on your Mac. It is a local-only, zero-dependency menu bar app and desktop pet for Claude Code, Codex CLI, OpenCode, Gemini CLI, Antigravity, Qwen Code, Kimi Code, Grok CLI, Grok Build, and Grok Bot, plus Copilot CLI, Devin CLI, Cline / Roo, Qoder CLI, Factory Droid, Hermes, Oh My Pi, Pi, MiMoCode, and MiniMax Code — **20 tools**. The 19 catalog tools are read from local logs. Grok Build shows sessions and messages and leaves token totals at zero, because that store has no token counts. Grok Bot shows local messages and weekly quota. Session logs stay on the machine.

[![macOS 13+](https://img.shields.io/badge/macOS-13%2B%20(Apple%20Silicon%20%26%20Intel)-181715?style=flat-square&logo=apple&logoColor=white)](https://github.com/uuuyuqi/tootoo/releases)
[![Release](https://img.shields.io/github/v/release/uuuyuqi/tootoo?style=flat-square&color=E54826)](https://github.com/uuuyuqi/tootoo/releases)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20(Python%20Stdlib%20%2B%20Swift)-0E8A78?style=flat-square)](#architecture)
[![AI Tools](https://img.shields.io/badge/AI%20Tools-20%20Supported-2563EB?style=flat-square)](#supported-tools)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-D97706?style=flat-square)](LICENSE)

```bash
brew install --cask uuuyuqi/tap/tootoo
```

[Highlights](#highlights) · [Install](#install) · [Supported tools](#supported-tools) · [Desktop pet](#desktop-pet) · [CLI](#cli) · [Privacy](#privacy) · [FAQ](#faq) · [Changelog](CHANGELOG.md)

</div>

---

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/preview-desktop-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/preview-desktop-light.png" />
    <img src="docs/assets/preview-desktop-light.png" alt="TooToo desktop dashboard in light mode, with a dark-mode variant" width="100%" />
  </picture>
  <p><sub>Instrument-style dashboard. The preview follows GitHub light or dark mode. The same view is available in the macOS menu bar popover and in the full window.</sub></p>
</div>

---

<a id="highlights"></a>

## Highlights

| | |
| :--- | :--- |
| **Local read-only scan** | Incremental reads of local session logs and SQLite. No API proxy, no hooks, and no usage upload. |
| **Usage, speed, and cost** | Token totals, cache hit rate, output speed (TPS), time to first token (TTFT P50 and P95), estimated cost, a 24-hour rhythm, and a workspace ranking. |
| **Live quota** | Official windows for Antigravity, Codex CLI, and other tools that expose them. Other tools can use a local custom cycle cap, with a thin quota bar on the macOS menu bar. |
| **Four-layer price book** | Local overrides, then fees already recorded in native logs, then OpenRouter and LiteLLM catalogs (2000+ models), then an offline fallback table. |
| **Menu bar bunny** | Nine evolution stages from today's real token total (soft bunny through creator bunny), plus a hidden 50B form. The menu bar icon follows the stage. |
| **Plain mode** | Settings → Plain mode hides the home, gacha, arcade, and carrot coins, and leaves the statistics and light effects. |

---

## Interface

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/assets/preview-popover.png" alt="TooToo macOS menu bar popover" width="100%" />
      <br/><sub><b>macOS menu bar popover</b><br/>Left click opens it. Right click edits the menu bar text and the quota bar.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/assets/preview-home.png" alt="TooToo home, a multi-room panorama" width="100%" />
      <br/><sub><b>TooToo home (39 panoramas)</b><br/>The camera follows across rooms, with local weather, day and night, and a large decoration set.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/assets/preview-gacha.png" alt="TooToo compute gacha machine" width="100%" />
      <br/><sub><b>Compute gacha</b><br/>Coding earns carrot coins for a 2D physics capsule machine and limited collectibles.</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>TooToo arcade (bug blaster and token rain)</b></summary>
<br/>
<div align="center">
  <img src="docs/assets/preview-arcade.png" alt="TooToo arcade: bug blaster and token rain" width="560" />
  <p><sub>Today's tokens become ammunition, output speed becomes fire rate, and cache hit rate becomes a free-shot chance. Fight four bosses, waves, and a rage form, or catch frozen bananas, pomegranates, and rain bursts in token rain.</sub></p>
</div>
</details>

---

### Keep the Mac awake

The coffee cup in the bottom bar prevents idle sleep and still allows the display to sleep. Choose "display stays on" in Settings or the menu bar right-click menu when the screen should stay lit. Durations are unlimited, 1, 2, 4, or 8 hours, and the timer turns itself off. Quitting or restarting TooToo stops the assertion. The last mode and duration are remembered. Plain mode includes this control. Browser mode does not.

This blocks idle sleep only. Closing the lid, choosing Sleep, or a low battery can still sleep the Mac, and a dark display is not woken. Prefer a timed duration on long plugged-in jobs.

<a id="install"></a>

## Install

### Homebrew (recommended)

Universal build for **Apple Silicon (M1–M4)** and **Intel**. Requires macOS 13 (Ventura) or later.

```bash
brew install --cask uuuyuqi/tap/tootoo
```

After install:

- Open **TooToo.app** from `/Applications`. The bunny stays in the menu bar.
- The `tootoo` command is installed. `tootoo --cli` prints a terminal summary.
- Upgrade later with:

```bash
brew upgrade --cask tootoo
```

### GitHub Release

1. Download `TooToo-v0.2.90-macos-universal.zip` from [**Releases**](https://github.com/uuuyuqi/tootoo/releases).
2. Unzip and move `TooToo.app` to `/Applications`.
3. The zip is ad-hoc signed and not notarized. On a first install or a manual replace, macOS can still say the developer cannot be verified.

### Build from source

Requires macOS 13+, Python 3, and the Xcode command line tools (`xcode-select --install`).

```bash
git clone https://github.com/uuuyuqi/tootoo.git
cd tootoo
bash macos/build_app.sh
open /Applications/TooToo.app
```

---

<a id="supported-tools"></a>

## 20 supported local AI coding tools

Names and order of the first 19 match `TOOL_META` in `scanner.py` and `TOOL_LABELS` in `ui/index.html`. **Grok Bot** is the 20th supported tool: `grokbot.py` and the menu bar filter in `ui/index.html`. It is not a `TOOL_META` key. TooToo discovers sessions that already exist on the Mac.

| Tool | Tool | Tool | Tool |
| :--- | :--- | :--- | :--- |
| **Antigravity (agy)** | **Codex CLI** | **Oh My Pi** | **Pi** |
| **Devin CLI** | **Qoder CLI** | **Copilot CLI** | **Factory Droid** |
| **OpenCode** | **Grok CLI** | **Grok Build** | **Claude Code** |
| **Gemini CLI** | **Hermes** | **Qwen Code** | **Kimi Code** |
| **MiMoCode** | **MiniMax Code** | **Cline / Roo** | **Grok Bot** |

Grok CLI reads official quota from its local billing log. When Grok CLI and Grok Bot share one weekly pool, the automatic top quota shows the newer reading once.

Grok Build reads sessions and message activity from `~/.grok/agent-host-daemon`. When that store has no token counts, TooToo shows sessions and messages and does not invent usage. Its filter is separate from Grok CLI and Grok Bot.

Grok Bot reads the local weekly quota cache and message metadata. It skips credentials and message bodies, and it stays out of token totals, cost, and model rankings. The Grok Bot chip appears when the selected range has Grok Bot messages. An expired cache shows as waiting for refresh.

Qoder CLI shows credits spent in the selected range from local logs under `~/.qoder/projects`. A signed-in official CLI that supports quota queries combines plan, add-on, and org balances into one remaining-credit line. TooToo does not ask for a key. Older builds, a signed-out CLI, or a failed query keep the local stats and do not estimate a balance. Set `TOOTOO_QODER_QUOTA=off` to skip the background balance read.

MiniMax Code reads local usage and recorded decode timing from `~/.minimax/v2/sqlite/runtime-state.sqlite` by default. `MINIMAX_DATA_DIR` selects another data directory. It does not read session text and does not turn local usage into a plan balance. When the official npm MiniMax CLI (`mmx`) is installed and signed in, TooToo can run its non-interactive quota command for the 5-hour and weekly remainders without a key typed into TooToo. With no `mmx` login, only local usage is shown. TooToo does not read mcode or mmx credentials. `mmx` keeps its own account. Set `TOOTOO_MMX_QUOTA=off` to disable that lookup. A key saved by an older TooToo build is no longer used.

---

<a id="desktop-pet"></a>

## Desktop pet (optional, one switch to hide)

Token spend becomes a light, no-cash progression loop:

- **Nine stages plus a 50B hidden form.** The day evolves on real tokens. Higher stages add hover interactions, a charged wave, a rift slash, orbital satellites, and a star-pluck honor at 5B.
- **Home: 39 interactive multi-room worlds.** From the roadside up through a handmade duplex, a glass greenhouse, a city loft, a waterfront house, a wonder hall, a space capsule, a domain shrine, and a cosmic palace. Local weather and day/night stay in sync. Furniture can be rented weekly or monthly and bought out.
- **Gacha and arcade.** Every 10M tokens, or the daily check-in, grants carrot coins for the physics gacha, today's-token bug blaster (waves, rage form, four bosses), or token rain.
- **Plain mode.** Settings → Plain mode hides the pet, games, and coins and leaves the telemetry dashboard.

### Arcade tickets

Bug blaster and token rain share tickets. One run spends one ticket. The first arcade visit each day grants 3 tickets. Extra tickets cost 5 carrot coins, up to 5 purchases a day. Each ticket lasts 7 days from grant or purchase. The one that expires first is spent first.

In bug blaster, rage is manual and lasts 3 seconds. The shield blocks one hit. A run can use at most two bag items. Refills and cache refunds are capped. Stage names appear after unlock.

### Gacha and interactive stages

| Source | Empty | N | R | SR | SSR |
| --- | ---: | ---: | ---: | ---: | ---: |
| Compute gacha (1 carrot coin) | 30% | 50% | 15% | 4.5% | 0.5% |
| Arcade (each collected mystery chest) | none | 78.75% | 18% | 3% | 0.25% |

- Moon-tide observatory, aurora crown, ink-dragon seal, prism clock, and lantern city are five SSR interactive stages. The chance of any one of them is 0.10% in gacha and 0.05% in a chest. A single stage is 0.02% and 0.01%. Interaction changes the stage show only. Damage, score, and drops stay the same.
- Older backgrounds keep their individual rates. Owned backgrounds and the current pick stay. Golden star dome is a classic SR stage. The 2-hour and 1-day weather cards are 0.5% and 0.1% from either source.
- A stage you have unlocked but not reached today is dimmed in the catalog. You can still view it, play its motion, and equip its accessory. It does not lock again.

<a id="quota-sources"></a>

### Quota sources

- Codex keeps a valid quota already present in the local log. When you have used Codex recently and the log has no usable quota, the macOS app starts Codex from the standard Homebrew location and reads the quota of the current Codex CLI account in the background. Windows from different sources are not merged.
- Codex and AGY auto-read when their conditions are met. Settings shows the source and does not repeat the quota list. An AGY-off choice saved by an older build is kept. An admin can set `TOOTOO_AGY_CLI=off` or `TOOTOO_CODEX_QUOTA_AUTO=off` on the app process to disable the new background reads.

## Updates (macOS)

Since v0.2.4, check in Settings → Software Update or the menu bar right-click menu. Plain mode still signals a new version. A release build can download, verify, and restart. Settings and saves stay. Debug builds and browser-only mode can open the release page. If the install location cannot be replaced, download the zip yourself.

v0.2.3 and earlier have no in-app updater. Upgrade those with Homebrew or a Release download. The in-app updater does not rewrite Homebrew's install record. Use `brew upgrade --cask tootoo` when Homebrew should stay in charge.

Full version notes, newest first: [CHANGELOG.md](CHANGELOG.md).

### Local debug (macOS)

`bash macos/run_debug.sh` launches an isolated `TooToo-Debug.app` next to a Homebrew release. `NO_INSTALL=1 bash macos/run_debug.sh` runs from `dist/` and does not copy into Applications. The debug build defaults to `~/.tootoo-debug`. The release build keeps `~/.tootoo`. A non-empty `TOOTOO_HOME` selects another directory. Both builds still read the same AI tool logs.

<a id="cli"></a>

## CLI and browser mode

```bash
# Local web console (default http://127.0.0.1:7891)
tootoo

# Terminal summary for today or the last 7 days
tootoo --cli --range today
tootoo --cli --range week --tool codex

# Raw JSON for your own script, Raycast, or SketchyBar
tootoo --json --range today

# Refresh the remote model price catalogs
tootoo --refresh-pricing
```

`--tool` accepts `all` or a tool id from the table above (`antigravity`, `codex`, `omp`, `pi`, `devin`, `qoder`, `copilot`, `droid`, `opencode`, `grok`, `grokbuild`, `claude`, `gemini`, `hermes`, `qwencode`, `kimicode`, `mimocode`, `mcode`, `cline`). Grok Bot is selected in the app when that range has messages.

---

<a id="privacy"></a>

## Privacy and performance

- **Local read-only.** TooToo scans AI tool log directories on this Mac. Source trees are left unread, and usage telemetry stays on the machine. The optional network calls are public model prices (OpenRouter / LiteLLM) and local weather (`wttr.in`).
- **Low overhead.** Incremental caches (`~/.tootoo/scan_cache_v6.json` and a separate Codex history archive) plus a paused front end and closed SSE connection while the popover is hidden. Idle background use stays near **0.0% CPU**.
- **Custom prices.** `~/.tootoo/pricing_overrides.json` can set per-model input, output, and cache rates. They apply on the next read.

---

<a id="faq"></a>

## FAQ

### How does this compare with ccusage or CodexBar?

TooToo is the macOS menu bar and desktop-dashboard alternative for the usage question those tools answer. `ccusage` prints Claude Code usage in the terminal. TooToo reads local logs into a menu bar popover for the **20 tools** in the table above, including Claude Code, Codex CLI, and Grok Bot, and `tootoo --cli` still prints a terminal summary.

### Does token usage or chat text leave the Mac?

Usage and conversations stay on the machine. The scan is local and read-only, with no telemetry upload. Optional outbound requests are public model prices from OpenRouter and LiteLLM, and local weather from `wttr.in`.

### Which macOS versions are supported?

macOS 13 (Ventura) and later, on Apple Silicon and Intel. Homebrew and the Release zip are universal builds.

### Do I need an API key?

Local usage needs no key. Official quotas for Codex, Antigravity, Qoder, and MiniMax reuse a CLI that is already signed in. TooToo does not ask you to paste that credential. See [Quota sources](#quota-sources).

<a id="architecture"></a>

## Architecture

Twenty supported tools: 19 keys in `TOOL_META`, plus Grok Bot.

```text
tootoo/
├── scanner.py             # Incremental local log / SQLite scan for the 19 TOOL_META tools, including Grok Build
├── grokbot.py             # Grok Bot local messages and weekly quota (the 20th tool; no token meter)
├── pricing.py             # Four-layer cost estimate and OpenRouter / LiteLLM sync
├── server.py              # Zero-dependency Python 3 local HTTP + SSE server and CLI
├── tootoo                 # CLI launcher (symlink-friendly)
├── ui/
│   ├── index.html         # Dual-theme dashboard, tool labels, and the Grok Bot chip
│   ├── tootoo_catalog.js  # Homes, decor, outfits, seasons, and the economy registry
│   ├── tootoo_art_*.js    # Vector art for 39 scenes and the decor set
│   ├── tootoo_world_engine.js  # Multi-room camera, pathing, and scene devices
│   └── bunny_lines.json   # Bunny lines
└── macos/
    ├── main.swift         # Native Swift menu bar app and WKWebView popover
    ├── gen_icon.swift     # Vector app icon
    └── build_app.sh       # Universal (arm64 + x86_64) packager; debug code stripped by default
```

## License

[Apache License 2.0](LICENSE) © 2026 [uuuyuqi](https://github.com/uuuyuqi)
