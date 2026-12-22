# AGENTS.md · TooToo 协作规则

## 顶部像素头图必须与小家同步

- `ui/tootoo_catalog.js` 中的每一套小家（`HOUSES`，当前 39 套，T1–T10）都必须在
  `ui/tootoo_banner_scenes.js` 中有对应的顶部像素头图场景，并且同时提供**白天（浅色）**与**夜间（深色）**两套非空 SVG。
- **每当向 `ui/tootoo_catalog.js` 新增小家时，必须同步在 `ui/tootoo_banner_scenes.js` 中补上该小家的昼夜顶部像素头图**，
  场景要体现该小家自身的建筑轮廓、屋顶/材质、窗光与周边环境，不能只是给已有场景换色。
- 头图保持 230×54 像素网格（显示 460×108）、`shape-rendering="crispEdges"`；左侧 x=0..76 的上半部保持干净天空，
  确保 TooToo 标题与等级条在浅色/深色模式下都清晰可读。
- 地面 / 水面 / 道路 / 雪地等底部地形必须从 x=0 连续延伸到 x=230（含左侧的车道虚线、水波纹），
  不能在 x=76 处断开；夜间星点、极光也要稀疏地铺到左侧。浮空 / 太空小家用横贯全宽的云朵或星空衔接。
- 桌面宽屏下场景 SVG 只占右侧 460px，左侧空白由 `.mountain-banner` 背景按场景左边缘的天空色与底部地形色补齐。
- `moganshan_cabin`（莫干山原木屋）保留原始「山间一日」木屋场景。
- 该规则由 `tests/banner_scenes_ui.test.cjs` 强制校验：目录中的小家缺少场景、昼夜场景为空、或不同小家场景完全相同都会导致测试失败。
- 头图在页面加载、磁盘同步（`syncCarrotFromDisk`）以及切换/保存小家（`saveActiveHomeState`）时，
  根据 `getActiveHomeState().house` 重新渲染。

## 界面约定

- 默认版：显示顶部像素风景头图与兔兔养成玩法（兔兔、等级、经验条、小家入口）。
- 简洁版（`body.minimal-mode`）：隐藏顶部像素风景与兔兔养成玩法，仅保留紧凑的 TooToo 品牌栏，下方布局与默认版一致。
- 弹窗两列工具卡中，奇数张末尾的卡片（如 Grok Bot）不得拉通两列。
- 「总览」Tab 的工具卡下方默认展示「模型排行」；Tab 固定为 总览 / 项目 / 节律 / 实时调用。

## 测试

- Python：`python3 -m unittest discover -s tests`
- Node：`node --test tests/*.test.cjs`
