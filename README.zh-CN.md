[English](README.md) | **简体中文**

<div align="center">

<img src="docs/assets/tootoo-icon.png" alt="TooToo" width="112" />

# TooToo — macOS 菜单栏 AI 编程 Token 用量监控与小兔桌宠

**AI 编程 Token 用量监控 · macOS 菜单栏 · local-only · zero-dependency · desktop pet**

在 macOS 菜单栏里追踪 AI 编程的 token usage、cost（费用）、quota（额度）、TPS（输出速度）与 TTFT（首字延迟）。纯本地只读、零外部依赖，再养一只会进化的菜单栏小兔。<br/>
覆盖 Claude Code、Codex CLI、OpenCode、Gemini CLI、Antigravity、Qwen Code、Kimi Code、Grok CLI、Grok Build、Grok Bot，以及 Copilot CLI、Devin CLI、Cline / Roo、Qoder CLI、Factory Droid、Hermes、Oh My Pi、Pi、MiMoCode、MiniMax Code，共 **20** 款。19 款目录工具从本机日志读取用量；Grok Build 展示会话与消息，这份本地存储没有 Token 计数，因此用量保持为零；Grok Bot 展示本机消息与周额度。日志留在本机。

[![macOS 13+](https://img.shields.io/badge/macOS-13%2B%20(Apple%20Silicon%20%26%20Intel)-181715?style=flat-square&logo=apple&logoColor=white)](https://github.com/uuuyuqi/tootoo/releases)
[![Release](https://img.shields.io/github/v/release/uuuyuqi/tootoo?style=flat-square&color=E54826)](https://github.com/uuuyuqi/tootoo/releases)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-0%20(Python%20Stdlib%20%2B%20Swift)-0E8A78?style=flat-square)](#架构说明)
[![AI Tools](https://img.shields.io/badge/AI%20Tools-20%20Supported-2563EB?style=flat-square)](#supported-tools)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache%202.0-D97706?style=flat-square)](LICENSE)

```bash
brew install --cask uuuyuqi/tap/tootoo
```

[✨ 核心亮点](#核心亮点) · [📦 安装方式](#安装方式) · [🛠️ 支持工具](#supported-tools) · [🏠 写代码养兔兔](#写代码养兔兔可选可一键关闭) · [⌨️ CLI 用法](#cli-与浏览器模式) · [🔒 隐私与性能](#隐私与性能承诺) · [❓ 常见问题](#常见问题) · [📝 更新记录](CHANGELOG.md)

</div>

---

<div align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/assets/preview-desktop-dark.png" />
    <source media="(prefers-color-scheme: light)" srcset="docs/assets/preview-desktop-light.png" />
    <img src="docs/assets/preview-desktop-light.png" alt="TooToo 桌面仪表盘（自动适配浅色/深色模式）" width="100%" />
  </picture>
  <p><sub>精密仪器风双主题控制台（上方预览自动随 GitHub 浅色 / 深色模式切换）· 顶部菜单栏原生弹窗与大屏窗口同步支持</sub></p>
</div>

---

## 核心亮点

| 维度 | 亮点说明 |
| :--- | :--- |
| **🎯 零侵入纯本地只读** | 直接增量扫描本地会话日志与 SQLite，**无需配置 API 代理、无需安装 Hook、零数据上传**。 |
| **⚡ 性能与费用全视角** | 一屏看清 **Token 总量 / 缓存命中率 / 输出速度 (TPS) / 首字延迟 (TTFT P50 & P95) / 估算费用 / 24h 节律 / 工作区排行**。 |
| **📊 实时额度与微缩进度条** | 自动读取 Antigravity、Codex CLI 等实时窗口额度，其余工具支持**本地自定义周期上限**，并可在 macOS 顶部菜单栏底部常驻微缩进度条。 |
| **💰 4 层动态价目引擎** | 本地自定义覆盖 → 原生日志费用校准 → OpenRouter + LiteLLM 2000+ 模型自动同步 → 离线兜底价目表。 |
| **🐰 原生菜单栏进化小兔** | 随今日消耗 Token 自动九阶进化（软萌兔 → 认真兔 → 暴击兔 → 创世飞升兔 + 50B 隐藏形态），顶部菜单栏图标实时同步。 |
| **🧘 内置「简洁模式」** | 喜欢纯粹的数据仪表盘？在右下角 **设置 → 简洁模式** 一键隐藏小家、扭蛋、大冒险与萝卜币，仅保留全部实用统计与轻互动特效。 |

---

## 界面一览

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/assets/preview-popover.png" alt="macOS 菜单栏弹窗" width="100%" />
      <br/><sub><b>macOS 菜单栏弹窗</b><br/>左键即开，右键自定义菜单栏文字与底部额度条</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/assets/preview-home.png" alt="TooToo 小家多房间全景" width="100%" />
      <br/><sub><b>TooToo 小家（39 套全景宅邸）</b><br/>跨房间镜头跟随、实时本地天气昼夜、百余款装潢穿搭</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/assets/preview-gacha.png" alt="算力扭蛋机" width="100%" />
      <br/><sub><b>算力扭蛋 & 算力炼金</b><br/>写代码换免费萝卜币，2D 物理碰撞胶囊机与限定藏品</sub>
    </td>
  </tr>
</table>

<details>
<summary><b>🎮 展开查看：TooToo 大冒险（弹药打 Bug & 接 Token 雨）</b></summary>
<br/>
<div align="center">
  <img src="docs/assets/preview-arcade.png" alt="TooToo 大冒险" width="560" />
  <p><sub>今日消耗的 Token 自动装填为弹药、输出速度化为射速、缓存命中率化为免弹几率，对抗 4 大机制 Boss、敌潮来袭与狂暴形态，或在接 Token 雨中收集冰冻蕉、爆汁石榴与雨水浪潮！</sub></p>
</div>
</details>

---

### 保持电脑唤醒（macOS）

TooToo 底栏的咖啡杯一键开启防休眠，默认允许屏幕息屏。需要屏幕持续点亮时，可在设置或菜单栏右键菜单里选「屏幕常亮」。可选择不限时、1、2、4 或 8 小时；到期自动关闭。退出或重启 TooToo 后不会继续保持唤醒，但上次选的模式与时长会保留。简洁模式同样可用，浏览器模式不显示此功能。

这只防止空闲休眠，不会阻止合盖、手动休眠或低电量导致的休眠，也不会唤醒已熄灭的屏幕。接电运行长任务时仍建议选定时长。

## 安装方式

### 方式一：Homebrew 一键安装（推荐）

支持 **Apple Silicon (M1–M4)** 与 **Intel Mac**（Universal 通用包），需要 macOS 13 (Ventura) 及以上版本：

```bash
brew install --cask uuuyuqi/tap/tootoo
```

安装完成后：
- 在 `/Applications` 中打开 **TooToo.app**，小兔立即常驻顶部菜单栏；
- 同时自动安装命令行工具 `tootoo`（可直接运行 `tootoo --cli` 查看终端统计）；
- 日后一键更新：

```bash
brew upgrade --cask tootoo
```

### 方式二：下载 GitHub Release 安装包

1. 前往 [**Releases**](https://github.com/uuuyuqi/tootoo/releases) 下载最新版 `TooToo-v0.2.92-macos-universal.zip`。
2. 解压后将 `TooToo.app` 拖入 `/Applications`。
3. 此安装包使用 ad-hoc 签名，未经过 Apple 公证。首次安装或手动替换时，macOS 仍可能提示无法验证开发者。

### 方式三：从源码编译

需要 macOS 13+、Python 3 与 Xcode 命令行工具（`xcode-select --install`）：

```bash
git clone https://github.com/uuuyuqi/tootoo.git
cd tootoo
bash macos/build_app.sh
open /Applications/TooToo.app
```

---

<a id="supported-tools"></a>

## 支持 20 款本地 AI 编程工具

前 19 个名称与顺序与 `scanner.py` 的 `TOOL_META`、`ui/index.html` 的 `TOOL_LABELS` 一致。**Grok Bot** 是第 20 款：由 `grokbot.py` 与菜单栏筛选提供，不在 `TOOL_META` 里。启动后自动发现本机已有的会话记录，零配置开箱即用。

| 工具 | 工具 | 工具 | 工具 |
| :--- | :--- | :--- | :--- |
| **Antigravity (agy)** | **Codex CLI** | **Oh My Pi** | **Pi** |
| **Devin CLI** | **Qoder CLI** | **Copilot CLI** | **Factory Droid** |
| **OpenCode** | **Grok CLI** | **Grok Build** | **Claude Code** |
| **Gemini CLI** | **Hermes** | **Qwen Code** | **Kimi Code** |
| **MiMoCode** | **MiniMax Code** | **Cline / Roo** | **Grok Bot** |

Grok CLI 从本地计费日志读取官方额度。与 Grok Bot 共用周池时，顶部自动额度只显示较新的一份。

Grok Build 读取本机 `~/.grok/agent-host-daemon` 的会话与消息活动。本地没有 Token 计数时不编造用量，以消息数与会话展示，并与 Grok CLI、Grok Bot 分开筛选。

Grok Bot 从本机额度缓存和消息元数据读取周额度与会话活跃度。不读取凭证，不提取对话正文，不计入 Token、费用或模型排行。所选范围内有消息时，筛选条才出现 Grok Bot。过期额度显示待刷新。

Qoder CLI 继续从 `~/.qoder/projects` 的本地日志展示所选时段的已耗积分。支持额度查询且已登录的官方 CLI 会把套餐、加购和组织余额合成一行剩余积分，无需填写 Key；旧版、未登录或查询不可用时只显示本地统计，不推算余额。可设置 `TOOTOO_QODER_QUOTA=off` 禁用后台余额读取。

MiniMax Code 默认只读 `~/.minimax/v2/sqlite/runtime-state.sqlite` 的本地用量和已记录的解码计时，支持 `MINIMAX_DATA_DIR` 指定数据目录；不读会话正文，不把本地用量换算成套餐余量。已有官方 npm 版 MiniMax CLI（`mmx`）且已登录时，TooToo 可用非交互额度命令读取 5 小时及周余量，无需在 TooToo 输入 Key；未安装或未登录时只显示本机用量。TooToo 不读取 mcode 或 mmx 的凭据；mmx 自行管理其账号。管理员可设置 `TOOTOO_MMX_QUOTA=off` 关闭代查。此前手动保存的 Key 不再使用。

---

## 写代码养兔兔（可选，可一键关闭）

写代码烧 Token 本身就是一件很有成就感的事——TooToo 把你每天的算力消耗变成了轻量、零氪金的养成反馈：

- **九阶进化 + 50B EX 隐藏形态**：每天按真实 Token 用量进化，高阶自带悬停交互、蓄力元气波、裂空斩、星轨卫星与满 5B 摘星荣誉。
- **TooToo 小家（39 套可互动多房间世界）**：从马路边起步，一路解锁手作双区小屋、山野玻璃花房、城市 LOFT、临水别墅、奇观殿堂、星际太空舱、次元神域直至宇宙皇宫；支持实时天气/昼夜同步、家具装潢与周租/月租抵扣买断。
- **算力扭蛋 & 大冒险**：每消耗 10M Token 或每日签到可领免费萝卜币，玩物理扭蛋机、用今日算力弹药打 Bug（含敌潮来袭 / 狂暴形态 / 4 大机制 Boss）或接 Token 雨。
- **随时回归极简**：点击面板右下角 ⚙ **设置 → 开启「简洁模式」**，立即隐藏全部养成与游戏入口，回归纯粹的高精度遥测仪表盘。

---

### 大冒险券

弹药打 Bug 和接 Token 雨共用票券，每开一局消耗一张。每天首次进入大冒险自动领 3 张；额外可用 5 萝卜币买一张，每天最多买 5 张。每张从领取或购买起有效 7 天，优先消耗先到期的券。

弹药打 Bug 中，狂暴满怒后须手动开启、只持续 3 秒；一次性护盾抵挡一次伤害。每局最多使用两件背包道具，补弹和缓存返弹都有上限。舞台背景名称在解锁后显示。

### 扭蛋与互动舞台

| 来源 | 空包 | N | R | SR | SSR |
| --- | ---: | ---: | ---: | ---: | ---: |
| 算力扭蛋（每抽 1 萝卜币） | 30% | 50% | 15% | 4.5% | 0.5% |
| 大冒险（每个已拾取的神秘宝箱） | 无 | 78.75% | 18% | 3% | 0.25% |

- 月潮观测站、极光王冠、墨龙天印、棱镜时轮、万灯天城是五款新的 SSR 互动舞台。抽中任一款的概率合计为扭蛋 0.10%、宝箱 0.05%；单款分别为 0.02%、0.01%。互动只改变舞台演出，不增加伤害、分数或掉落。
- 老背景单款掉率保持不变，已有背景、当前选择照常保留；黄金星穹殿归入经典 SR 舞台。2 小时和 1 天天气卡分别为 0.5% 和 0.1%（两种来源相同）。
- 图鉴中曾解锁、但今天还没到的等级会置灰，仍能查看、触发动效和选用饰品，不会重新上锁。

### 额度来源

- Codex 优先保留本地日志已有的有效额度。近期使用过且日志没有可用额度时，macOS 应用才会从标准 Homebrew 位置启动 Codex，后台只向当前 Codex CLI 账号读取额度，不合并不同来源的窗口。
- Codex 和 AGY 都默认按条件自动读取；设置仅显示来源，不重复显示额度列表。旧版明确保存的 AGY 关闭状态会保留。管理员可为应用进程设置 `TOOTOO_AGY_CLI=off` 或 `TOOTOO_CODEX_QUOTA_AUTO=off`，禁用新的后台读取。

## 更新记录

版本历史已移到 [CHANGELOG.md](CHANGELOG.md)（v0.2.92 至 v0.2.5，新的在前）。应用内更新方式见下一节。

### 软件更新（macOS）

从 v0.2.4 起，可在「设置 → 软件更新」或菜单栏右键菜单检查；简洁模式仍会提示新版本。正式版可确认后下载、校验并重启更新，设置和存档不会被改动。调试版和纯浏览器只能查看和打开发布页；安装位置不允许替换时也请手动下载。

v0.2.3 及更早版本没有应用内更新入口，请先通过 Homebrew 或 Release 下载升级。应用内更新不修改 Homebrew 的安装记录；希望由 Homebrew 统一管理时，继续使用 `brew upgrade --cask tootoo`。

### 本地开发调试（macOS）

执行 `bash macos/run_debug.sh` 启动隔离的 `TooToo-Debug.app`，可以与 Homebrew 正式版同时运行。用 `NO_INSTALL=1 bash macos/run_debug.sh` 从 `dist/` 运行，不安装到「应用程序」。调试版默认使用 `~/.tootoo-debug`，正式版仍使用 `~/.tootoo`；可按需设置非空的 `TOOTOO_HOME` 为其他独立目录。两个版本仍读取同一套 AI 工具原始日志。

## CLI 与浏览器模式

不想用菜单栏 App？也可以直接在终端或任意浏览器使用：

```bash
# 启动本地 Web 控制台（默认 http://127.0.0.1:7891）
tootoo

# 终端快速查看今日 / 近 7 天统计
tootoo --cli --range today
tootoo --cli --range week --tool codex

# 输出原始 JSON（方便接入自定义脚本 / Raycast / SketchyBar）
tootoo --json --range today

# 手动同步最新远程模型价目表
tootoo --refresh-pricing
```

---

## 隐私与性能承诺

- **100% 本地只读**：仅扫描本机 AI 工具日志目录，绝不读取你的源代码内容、绝不上报任何遥测数据；唯一可选外网请求为拉取开源模型公开价目表（OpenRouter / LiteLLM）与本地天气（`wttr.in`）。
- **极致低耗**：增量缓存（`~/.tootoo/scan_cache_v6.json` 与独立 Codex 历史归档缓存）+ 弹窗收起后自动暂停前端动画与断开 SSE 连接，后台常驻近 **0.0% CPU** 占用。
- **自定义模型单价**：可在 `~/.tootoo/pricing_overrides.json` 按模型自定义输入/输出/缓存单价，实时生效。

---

<a id="常见问题"></a>

## 常见问题

### 它和 ccusage、CodexBar 相比，适合放在菜单栏里看吗？

适合。`ccusage` 在终端里看 Claude Code 用量；TooToo 是 macOS 菜单栏和桌面仪表盘，把本机日志收成弹窗，覆盖上表 **20** 款工具（含 Claude Code、Codex CLI 与 Grok Bot）。需要终端摘要时用 `tootoo --cli`。

### 用量或对话会上传吗？

用量和对话留在本机。扫描只读本地日志，没有遥测上传。可选的外网请求只有公开模型价目（OpenRouter / LiteLLM）和本地天气（`wttr.in`）。

### 支持哪些 macOS 版本？

macOS 13（Ventura）及以上，Apple Silicon 与 Intel 都用同一个 Universal 安装包。Homebrew 与 Release zip 都是这个包。

### 需要 API Key 吗？

本地用量不需要 Key。Codex、Antigravity、Qoder、MiniMax 的官方额度复用你已经登录的 CLI，TooToo 不要求粘贴凭据。见上方 [额度来源](#额度来源)。

## 架构说明

共 20 款：`TOOL_META` 里 19 个键，再加上 Grok Bot。

```text
tootoo/
├── scanner.py             # TOOL_META 中 19 款工具的本地日志 / SQLite 增量扫描（含 Grok Build）
├── grokbot.py             # Grok Bot 本机消息与周额度（第 20 款，不计 Token）
├── pricing.py             # 4 层动态费用估算与 OpenRouter / LiteLLM 同步
├── server.py              # 零依赖 Python 3 本地 HTTP + SSE 服务与 CLI
├── tootoo                 # CLI 启动脚本（支持软链调用）
├── ui/
│   ├── index.html         # 精密仪器风双主题控制台、工具名与 Grok Bot 筛选
│   ├── tootoo_catalog.js  # 房型 / 装潢 / 穿搭 / 节日与经济系统注册表
│   ├── tootoo_art_*.js    # 39 套场景与百余件装潢穿搭矢量美术
│   ├── tootoo_world_engine.js  # 多房间镜头跟随、寻路与场景机关引擎
│   └── bunny_lines.json   # 小兔互动语料库
└── macos/
    ├── main.swift         # 原生 Swift 菜单栏常驻 App + WKWebView Popover
    ├── gen_icon.swift     # 矢量生成 App 图标
    └── build_app.sh       # Universal (arm64 + x86_64) 打包脚本（默认裁剪调试代码）
```

## License

[Apache License 2.0](LICENSE) © 2026 [uuuyuqi](https://github.com/uuuyuqi)
