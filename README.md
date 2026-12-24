# bloom — Brand Guidelines

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](LICENSE)

一本可以上手翻的品牌小册子：暖灰桌面上放着一本白色封面、盲压印 `bloom` 签名的手册。拖动页角，纸张沿着折角卷起，翻面、落下，在下面的纸页和桌面上投下柔和阴影。翻开后依次是环衬、目录和 01–07 七个章节——04 the signature 是整块黑色跨页，打开时整张桌面也会沉入暗色——最后合上黑色封底，再快速扇页回到白色封面。

<p align="center">
  <a href="examples/media/demo.mp4"><img src="examples/media/demo.gif" width="720" alt="bloom 品牌手册：拖动页角翻开封面，翻过七个跨页，合上黑色封底并快速扇回封面"></a>
</p>

<p align="center">
  <a href="examples/media/demo.mp4"><strong>▶ 完整演示（MP4）</strong></a> · 15 秒 · 960 × 720 · 15 fps · <a href="examples/media/preview.png">关键帧</a>
</p>

![封面](examples/media/cover.jpg)

## 交互

- **拖动页角**：在右侧页外半部分按住向左拖，或在左侧页向右拖。拖动时页码进度跟随手指/指针的横向位移，页角方向会决定折角的起点（上角或下角）；松手时超过约 28% 继续翻完，否则落回原处。
- **点击**：点右页向后翻，点左页向前翻。
- **滚轮 / 键盘**：`↓` / `→` / `Space` / `PageDown` 向后，`↑` / `←` / `PageUp` 向前。
- **悬停**：指针靠近当前页的外侧角，纸角会先轻轻掀起。
- **自动演示**：页面加载后自动播放一轮约 15 秒的演示，顺序和节奏对应参考视频：封面 → 目录 → 01/02 → 03 → 04 黑色跨页 → 05/06 → 07 → 黑色封底 → 快速扇回封面。任何输入都会立刻接管，右下角 **replay demo** 可以随时重播。
- `?spread=0..7` 直接打开某个跨页，`?demo=0` 关闭自动演示，`?pages` 查看全部 14 面纹理样张。

## 七个章节

| 跨页 | 内容 | 左页 | 右页 |
| --- | --- | --- | --- |
| 0 | 封面 | — | 白色盲压印封面 |
| 1 | 环衬与目录 | 满版压印 pattern 环衬 | 目录列表与 `contents` |
| 2 | 01 与 02 | 01 the idea：宣言、水印、四行原则表 | 02 the monogram：比例与留白、四行规格表 |
| 3 | 03 logo usage | 三张用色示范卡（纸、夜、米灰） | 八个「错误用法」格子 |
| 4 | 04 the signature | 黑色左页：标题与说明 | 黑色右页：四条规则 + 竖排白色大签名 |
| 5 | 05 与 06 | 05 the numerals：罗马数字与 M/X/I 对照 | 06 colour palette：八色表 + 色块网格 |
| 6 | 07 typography | 07 typography：巨型 `Aa`、字符集 | 07 typography：字号层级与字符集 |
| 7 | 封底 | 黑色封底，居中标志与小签名 | — |

![01 与 02](examples/media/spread-idea.jpg)

## 翻页是怎么做出来的

- **页面**：14 面内容全部由 [`src/pages.js`](src/pages.js) 生成 SVG，再用内嵌为 data URL 的 Fraunces、Cutive Mono、Mr Dafoe 栅格化成 1080 × 1440 纹理。压印、纸纹、书脊阴影、页脚描边罗马数字都在这一步完成。
- **纸张**：每张纸是一块 44 × 30 的网格，沿书脊做圆柱卷曲。进度 `t` 决定整页绕书脊的旋转和弯曲；`lead` 让抓取的页角先走一步，形成对角折角；`PEEL = 0.5` 时只有外侧一部分先卷起，像真的捏住一个角。
- **双面**：同一个网格用双面材质，`gl_FrontFacing` 决定采样正面还是背面纹理，背面 UV 横向镜像，翻过去之后右下角仍是右下角。
- **光影**：一盏来自左上方的暖白平行光 + 环境光，VSM 软阴影负责页与页、页与桌面之间的投影；桌面另有一层很淡的接触阴影。黑色跨页完全打开时，背景从 `#E2DDD6` 过渡到 `#6F6659`。
- **装订**：7 张纸的厚度是 7 × 0.024 个世界单位，底下的纸垛用带页边细线的方块补足厚度；合上正面时书脊在中央偏左，合上背面时整本书平移半个页宽，保持画面居中。
- **自动演示**：`runDemo` 用真实时间调度七次翻页和一次错峰 115 ms 的扇页；`?film` 模式用同一套参数解析地算出任意时刻的姿态，演示视频就是逐帧渲染这份时间线得到的，不依赖录屏。

![黑色签名跨页](examples/media/spread-signature.jpg)

## 文件

```
index.html            入口：canvas、加载与提示 UI
src/main.js           场景、相机、灯光、拖拽/点击/滚轮/键盘、自动演示与 film 模式
src/book.js           7 张纸的几何、卷曲变形、双面材质、动画与纸垛
src/pages.js          14 面 SVG 版式与压印/纸张滤镜
src/fonts-data.js     三套字体的 base64 内嵌（由 assets/fonts/*.woff2 生成）
src/styles.css        页面外框、加载态、提示与响应式
assets/fonts/         三套字体的 woff2（latin 子集）
vendor/               Three.js r175（three.module.min.js + three.core.min.js）
examples/media/      截图、演示视频与 GIF
STYLE.md              品牌与翻页风格规范
```

## 本地预览

没有构建步骤，没有运行时依赖，直接用任意静态服务器打开仓库根目录：

```bash
python3 -m http.server 8080
```

打开 `http://localhost:8080/`。在线版本发布在 GitHub Pages：<https://4fuu.github.io/style-ref-page-flip/>。

> 无头或软件渲染环境（SwiftShader / llvmpipe）会自动把像素比降到 1、阴影贴图降到 1024，交互仍然可用但帧率取决于机器；真实 GPU 上默认使用 2× 像素比和 2048 阴影贴图。`prefers-reduced-motion` 下跳过自动演示。

## 无障碍

- 翻页可用键盘完成：方向键、`Space`、`PageUp` / `PageDown`；右下角重播是原生 `button`。
- Canvas 带 `aria-label`；加载文案使用 `aria-live="polite"`。
- `prefers-reduced-motion: reduce` 下不自动播放演示；交互仍响应手动翻页。

## 许可

bloom — Brand Guidelines 使用 [MIT + NO CLAUDE License (MITNC-1.0)](LICENSE)，SPDX 标识 `LicenseRef-MITNC-1.0`。这是带第 2 节 NO CLAUDE 排除条款的修改版 MIT 许可，不是标准 MIT 许可。Three.js 与字体（Fraunces、Cutive Mono、Mr Dafoe）保留各自的原始许可；bloom 是虚构品牌，手册文案与版式均为本仓库原创。
