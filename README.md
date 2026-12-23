<div align="center">

🌐 **简体中文** | [English](README.en.md)

</div>

# dsh-thinking-language

一个 DeepSeek Harness 插件，用于切换智能体**思考过程（推理 / 链式思考）的语言**。
支持中文（简/繁）、英文、俄语、法语、德语、西班牙语、阿拉伯语、葡萄牙语、日语，
也可选择「跟随系统（自动）」——让思考语言跟随系统语言。

## Fork 说明

本仓库是 [qingmomo233/dsh-thinking-language](https://github.com/qingmomo233/dsh-thinking-language) 的 Fork，由 [chenfuxu920](https://github.com/chenfuxu920) 维护，面向 **DSH 0.3.x**。上游原有功能、设计和 MIT 许可均保留；本 Fork 的主要改动如下：

| 修改 | 说明 |
| --- | --- |
| DSH 0.3 兼容 | 适配 DSH 0.3.0-rc.4：`engines.dsh` 改为 `^0.3.0-rc.4`，清单升级为 `manifestVersion: 1`，客户端改用 `@deepseek-ai/dsh-client-ui-primitives/client` 并支持 React 19。 |
| 设置页首次加载修复 | 忽略 `configForms` 的 `loading` 快照，接受 revision 0 的 `ready` 快照，并实时读取 `describe()` 镜像，避免误显示「跟随系统」或丢失已保存的选择。 |
| 样式生命周期 | 设置页样式改由 `apply` 的 `ctx.effect` 创建和清理，停用或重载时随插件移除。 |
| 依赖与清单 | `@deepseek-ai/schemastery` 升级到 `^3.20.1`，`@deepseek-ai/cordis` 升级到 `^4.2.1`；仓库地址改为本 Fork。 |
| 离线分发 | 新增 `pnpm run pack:offline`，生成包含运行依赖的自包含 `.tgz`，用于离网安装。 |
| 自动发布 | 新增 GitHub Actions：自动测试、打包，推送 `v*` 标签时创建 GitHub Release，并在配置 `NPM_TOKEN` 后自动发布到 npm。 |

> **兼容范围**：2.1.0 起只支持 DSH 0.3.x（当前验证版本 0.3.0-rc.4）；DSH 0.2.x 请继续使用 2.0.1。

## 功能

- **独立设置页** — 设置 → **思考语言** 是一个独立页面，页内只有一行：左侧标题与说明，
  右侧一个选择列表（选择 pill + 下拉菜单），与内置「语言」「权限预设」行同款。
- **原生下拉框与主题** — 下拉弹层直接使用 Harness 的 `Menu` 原语（与内置「语言」行
  同一个组件），选中态、键盘操作、弹层配色以及浅色 / 深色主题切换都由 shell 提供；
  pill 则复用内置行的 `--dsw-alias-*` token，不需要插件自己维护颜色。
- **系统提示词注入** — 选择语言后，插件会向系统提示词注入一条指令，要求模型用该语言
  书写内部推理过程。选择「跟随系统（自动）」时，插件按下面的顺序确定语言：
  设置 → 通用 → 语言里**明确选过**的界面语言 → 操作系统区域（宿主 `Intl` 与
  `LC_ALL` / `LC_MESSAGES` / `LANG` / `LANGUAGE` 环境变量）→ 英文。
  指令在每次组装提示词时求值，因此对**新建会话**生效；已有会话继续使用其已组装的提示词。

设置存储于标准用户设置文档的 `thinking-language` 命名空间，重启后仍保留。

> 注意：该设置只影响模型的内部思考/链式思考，**不会改变**给用户的最终回答语言。

## 支持的语言

`auto`（跟随系统） · `zh-CN` 简体中文 · `zh-TW` 繁體中文 · `en` English ·
`ru` Русский · `fr` Français · `de` Deutsch · `es` Español · `ar` العربية ·
`pt` Português · `ja` 日本語

「自动」按语言标签逐级匹配：精确 id → 地区变体 → 语言代码。因此 `en-US` → 英文、
`ja` → 日语、`de-AT` → 德语；中文按**字体/地区**判定：`zh`、`zh-Hans`、`zh-CN` → 简体，
`zh-Hant`、`zh-TW`、`zh-HK`、`zh-MO` → 繁体。标签后的扩展子标签（如
`zh-CN-u-nu-hanidec`）与 POSIX 修饰（`de_DE.UTF-8@euro`）会被忽略；`C` / `POSIX`
视为「未指定」。无法识别的语言才回退到英文（与界面语言插件的兜底一致）。

## 安装

插件要装进**你实际在用的那个 Harness 主目录**（用 `DSH_HOME` / `DSH_PROFILE` 确认）。

**命令行（从 GitHub 安装，推荐）：**

```bash
dsh plugin --profile web add github:chenfuxu920/dsh-thinking-language
```

**从 npm 安装（工作流发布后可用）：**

```bash
dsh plugin --profile web add dsh-thinking-language@2.1.0
```

也可装本地源码目录：`dsh plugin --profile web add <插件目录>`（pnpm 在配置目录下解析，
请给出插件目录本身）。

**桌面版：** 打开左侧 **插件 → 添加插件**，输入 npm 包名、GitHub 地址或本地绝对路径；
安装完成后点击 **立即启用**，或打开「思考语言」的启用开关。
桌面版主目录由应用自己管理，`dsh --profile …` 会被拒绝
（`profile "desktop" is managed exclusively by the Electron application`）。

DSH 0.3 通常会在安装后通过 HMR 自动加载；如果设置里还没出现「思考语言」，先刷新页面，
仍看不到再完全退出并重启桌面版。

> **不显示时先看日志里有没有 `skipping profile bundle`：**
> 包名残留旧名（v1.1 起由 `dsh-plugin-thinking-language` 改为 `dsh-thinking-language`）
> 会被整包跳过，先 `dsh plugin --profile web remove dsh-plugin-thinking-language` 再装；
> `engines.dsh` 与当前运行的 DSH 版本不匹配同样会被跳过，日志会写
> `is incompatible with dsh …`。2.1.0 要求 DSH `^0.3.0-rc.4`；仍在使用
> DSH 0.2.x 的用户请继续使用 2.0.1。

### 离线安装

GitHub Actions 在每次构建时生成自包含离线包，并在推送 `v*` 标签后将它附加到 GitHub Release。
离线包内已包含 `@deepseek-ai/schemastery` 等生产依赖，不需要在离网电脑上访问 npm。
也可以从 Actions 运行摘要的 Artifacts 下载每次构建的 `dsh-thinking-language-offline`（保留 14 天）。

**桌面版（离网电脑）：**

1. 把 tgz 拷贝到离网电脑，例如 `C:\Users\Public\dsh-thinking-language-2.1.0.tgz`。
2. 打开 **插件 → 添加插件**，输入该 tgz 的**绝对路径**并安装，然后点击 **立即启用**。
3. 打开 **设置 → 思考语言**。

**命令行 / Web profile：**

```powershell
dsh plugin --profile web add --offline "C:\Users\Public\dsh-thinking-language-2.1.0.tgz"
dsh --profile web
```

在联网开发机上重新生成离线包：

```bash
pnpm install --frozen-lockfile
pnpm run pack:offline
# 输出：dist/dsh-thinking-language-<version>.tgz
```

离网电脑的 DSH 也必须是 0.3.x；2.1.0 的 `engines.dsh` 会拒绝 0.2.x。桌面版请使用「添加插件」，
不要使用 `dsh plugin --profile desktop`。

### 关于设置暴露补丁（仅极旧版本需要）

DSH 0.2.6 起，服务端会向浏览器暴露**全部**已注册的设置命名空间；0.2.9 起
`dsh-host-apiproxy` 已被移除。因此当前版本**无需任何补丁**。

只有在 DSH ≤ 0.2.3（`dsh-host-apiproxy@0.1.0-rc.5`）这类仍使用硬编码白名单
`WEB_SETTINGS_NAMESPACES` 的旧版本上，才需要把 `thinking-language` 加入白名单，
否则设置页能显示但无法保存（浏览器收到 `settings-not-exposed`）。脚本会先**检测**白名单是否存在：

这些旧版本已不在 2.1.0 的支持范围内，脚本仅为仍维护旧分支的开发者保留。

```bash
node scripts/patch-apiproxy.mjs          # 预演：只检测并报告，不修改任何文件
node scripts/patch-apiproxy.mjs --write  # 确认需要后再写入（会先备份 .dsh-thinking-language.bak）
```

## 自动打包与发布

工作流文件为 [`.github/workflows/release.yml`](.github/workflows/release.yml)，使用 Node.js 24 和 pnpm 12，
并运行与本地一致的 `pnpm test`。

| 触发方式 | 自动执行 |
| --- | --- |
| push 到 `main`、pull request、手动 `workflow_dispatch` | 运行 `pnpm test`，执行 `pnpm run pack:offline` 生成自包含 tgz，并上传 Actions artifact `dsh-thinking-language-offline`（保留 14 天）。 |
| 推送 `v*` 标签 | 在上一行基础上，校验标签与 `package.json` 的 `version` 一致（例如 `v2.1.0` ↔ `2.1.0`），创建或更新 GitHub Release，并上传离线 tgz 附件。 |
| 同一次 `v*` 标签构建，且仓库配置了 `NPM_TOKEN` secret | 执行 `npm publish --provenance --access public` 发布到 npm；未配置该 secret 时会记录一条 notice 并跳过 npm 发布，不影响 GitHub Release。 |

发布新版本：

```bash
# 修改 package.json 的 version（或执行 npm version patch）并提交
git tag v2.1.0
git push origin v2.1.0
```

标签必须与 `package.json` 的版本一致，否则 Release job 会失败。离线打包脚本为
`scripts/pack-offline.mjs`，只在临时目录中安装生产依赖并捆绑，产物写在 `dist/` 中，不会污染工作区的
`node_modules`。

### 配置 npm 自动发布

1. 在 npm 上确认 `dsh-thinking-language` 包名可用，并准备一个有发布权限的 npm access token
   （granular access token，需要时允许绕过 2FA）。
2. 打开 GitHub 仓库的 **Settings → Secrets and variables → Actions → New repository secret**，
   创建名为 `NPM_TOKEN` 的 secret，值填入 npm token。
3. 推送版本标签后，工作流会执行 `npm publish --provenance --access public`。工作流已申请
   `id-token: write` 权限用于 provenance；如果未配置 `NPM_TOKEN`，该步骤自动跳过。

> 如果 npm 包名已被占用，请先修改 `package.json` 的 `name` 和 README 中的安装命令。发布前还应确认
> `repository`、`homepage` 指向本 Fork，避免 npm 元数据指向上游仓库。

## 使用方法

1. 打开**设置**（齿轮图标）→ 左侧导航中的**思考语言**（也可在「插件」页打开该插件的配置）。
2. 在该页选择语言（选择「跟随系统（自动）」即使用系统界面语言）。
3. 开启**新会话**——其思考过程将使用所选语言书写。

## 兼容性

2.1.0 起面向 **DSH 0.3.0-rc.4** 及 0.3.x，通过 `package.json` 的
`engines.dsh`（`^0.3.0-rc.4`）声明；清单使用 `dsh.manifestVersion: 1`。客户端按
0.3 的规范提供：通过 `@deepseek-ai/dsh-client-ui-primitives/client` 使用 shell 原语，
在 `dsh.client.inject` 声明 primitives 等客户端依赖，并运行在 React 19 上。设置页样式由
`apply` 的 effect 持有，停用或重载时会随之移除。DSH 0.2.x 用户请继续使用 2.0.1。

插件图标通过 `exports["./icon"]` 暴露，插件管理器的标题/说明来自 `exports` 出来的
`locale/{en,zh}.json`，因此**未启用**该插件时也能正确显示。

插件在以下方向做过兼容性处理，缺少某个服务或依赖时**降级**而不是整体失效：

| 场景 | 行为 |
| --- | --- |
| Harness 没有 `systemPrompt` | 设置命名空间仍可用 |
| Harness 不支持该设置通道（没有 `settings` 服务 / 拒绝注册） | 记录一次警告，提示词功能照常 |
| Harness 无设置通道（`configForms` / `settingsScope`） | 跳过设置页并在启动后记录一次警告 |
| Harness 未提供 `locale` 服务 | 设置页使用内置文案（`lang.auto` 等）而非崩溃 |
| `describe()` 不可用或 schema 结构不同 | 选择列表回退到内置语言表 |
| 设置文档被手工改坏（非对象、非字符串） | 视为 `auto`，不抛错，也不覆盖用户数据 |
| 系统语言标签无法识别 | 回退英文（与界面语言插件兜底一致） |
| 系统界面语言未显式设置过 | 读取操作系统区域，不再一律回退英文 |

宿主端与浏览器端共享同一份语言目录：设置页的候选项由**宿主注册的 schema** 推导
（每个枚举值附带 `简体中文` 形式的母语名标签，与原来的显示一致），浏览器端只保留一份
兜底副本，`smoke-test.mjs` 会在两者不一致时失败。

## 实现结构

| 部分 | 文件 | 作用 |
| --- | --- | --- |
| 纯逻辑核心 | `lib/languages.js` | 语言目录、系统语言标签匹配、指令与提醒文案（无 cordis / 无浏览器依赖，可直接单测） |
| 服务端入口 | `lib/index.js` | 注册 `thinking-language` 设置命名空间与 `app:thinking-language` 系统提示词小节（顺序 85） |
| 浏览器端 | `lib/client.js` | 向 `settings.section` 槽注册独立的「思考语言」设置页；通过客户端设置作用域读写同一命名空间 |
| 插件元数据 | `locale/en.json`、`locale/zh.json` | 插件管理器的标题与说明（未启用插件时也会读取） |
| 插件图标 | `dshlatking.png` | 351×351 方图，经 `exports["./icon"]` 暴露 |
| Bundle 补丁 | `cordis.patch.yml` | 把插件行插入组合后的配置树 |
| 离线打包 | `scripts/pack-offline.mjs` | 在临时目录中捆绑生产依赖，生成离网可安装的 tgz 到 `dist/` |
| 自动发布 | `.github/workflows/release.yml` | 自动测试、打包，标签触发 GitHub Release 与可选 npm 发布 |
| 测试 | `smoke-test.mjs` | 宿主注册、语言匹配矩阵、读写句柄兼容、浏览器 bundle 漂移与降级路径、UI 文案锁定 |

```bash
pnpm install   # 安装测试依赖（@deepseek-ai/cordis、@deepseek-ai/schemastery）
npm test       # smoke-test.mjs + cordis-check.mjs
pnpm run pack:offline   # 生成离线自包含安装包 dist/dsh-thinking-language-<version>.tgz
```

两端共享 `thinking-language` 命名空间，任一处修改都会同步到另一处。
