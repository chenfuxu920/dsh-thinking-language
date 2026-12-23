<div align="center">

[**简体中文**](README.md) | 🌐 English

</div>

# dsh-thinking-language

A DeepSeek Harness plugin that lets you switch the language of the agent's
**thinking/reasoning process** (chain-of-thought). Supports Chinese (Simplified
and Traditional), English, Russian, French, German, Spanish, Arabic, Portuguese
and Japanese, or "auto" to follow the system locale.

## Fork notice

This repository is a fork of [qingmomo233/dsh-thinking-language](https://github.com/qingmomo233/dsh-thinking-language), maintained by [chenfuxu920](https://github.com/chenfuxu920) and targeting **DSH 0.3.x**. The original features, design, and MIT license are preserved. The main changes in this fork are:

| Change | Details |
| --- | --- |
| DSH 0.3 compatibility | Adapted to DSH 0.3.0-rc.4: `engines.dsh` is now `^0.3.0-rc.4`, the manifest uses `manifestVersion: 1`, and the client uses `@deepseek-ai/dsh-client-ui-primitives/client` on React 19. |
| Initial settings load fix | Ignores the `configForms` `loading` snapshot, accepts the first `ready` snapshot at revision 0, and reads the live `describe()` mirror, so a saved choice is not hidden behind "auto". |
| Style lifecycle | The settings stylesheet is created and removed by an `apply` effect instead of being installed as a module-factory side effect. |
| Dependencies and metadata | `@deepseek-ai/schemastery` is `^3.20.1`, `@deepseek-ai/cordis` is `^4.2.1`, and the repository/homepage metadata points to this fork. |
| Offline distribution | `pnpm run pack:offline` builds a self-contained `.tgz` with runtime dependencies bundled for air-gapped machines. |
| Automated releases | GitHub Actions runs tests and packages every change, publishes a GitHub Release on `v*` tags, and publishes to npm when `NPM_TOKEN` is configured. |

> **Compatibility:** Starting with 2.1.0, only DSH 0.3.x is supported (verified with 0.3.0-rc.4); stay on 2.0.1 for DSH 0.2.x.

## What it does

- **A settings page of its own** — Settings → **Thinking language** is a page
  with a single row: the title and its hint on the left, one selector pill
  (dropdown menu) on the right — the same shape as the built-in Language /
  Permission rows.
- **Native dropdown and theming** — the popup is the shell's own `Menu`
  primitive (the same component the built-in Language row opens), so the
  selected state, keyboard handling, popup colours and the light/dark theme all
  come from the shell; the pill reuses the built-in row's `--dsw-alias-*`
  tokens and owns no colour of its own.
- **Prompt injection** — when a language is selected the plugin injects a
  system-prompt instruction telling the model to write its internal reasoning
  in that language. With *Follow the system (auto)* the plugin resolves the
  language in this order: the UI language **explicitly chosen** in
  Settings → General → Language, then the operating-system locale (host `Intl`
  plus the `LC_ALL` / `LC_MESSAGES` / `LANG` / `LANGUAGE` environment
  variables), then English. The instruction is evaluated per prompt assembly,
  so it applies to every **new session**. Existing sessions keep the prompt
  they already composed.

The setting is stored in the standard user-settings document under the
`thinking-language` namespace, so it survives restarts.

> The final answer to the user is **not** affected: the setting only targets
> the model's internal thinking/chain-of-thought.

## Supported languages

`auto` (follow the system) · `zh-CN` 简体中文 · `zh-TW` 繁體中文 · `en` English ·
`ru` Русский · `fr` Français · `de` Deutsch · `es` Español · `ar` العربية ·
`pt` Português · `ja` 日本語

*Auto* matches the language tag hierarchically: exact id, then region
variant, then language code. So `en-US` → English, `ja` → Japanese, `de-AT` →
German, and Chinese is decided by **script/region**: `zh`, `zh-Hans`, `zh-CN`
mean Simplified while `zh-Hant`, `zh-TW`, `zh-HK`, `zh-MO` mean Traditional.
Extension subtags (`zh-CN-u-nu-hanidec`) and POSIX modifiers
(`de_DE.UTF-8@euro`) are ignored, and `C` / `POSIX` count as "unset". Only an
unrecognised locale falls back to English (matching the shell locale plugin's
own fallback).

## Install

Install into **the Harness home you actually run** — check `DSH_HOME` /
`DSH_PROFILE`, since the desktop app and the CLI do not share one by default
(adjust the profile name too if you use e.g. `desktop`):

**From GitHub (recommended):**

```bash
dsh plugin --profile web add github:chenfuxu920/dsh-thinking-language
```

**From npm (available after the release workflow publishes):**

```bash
dsh plugin --profile web add dsh-thinking-language@2.1.0
```

**Or from a local source checkout** (replace `<plugin-dir>` with your own local
path; pnpm resolves it inside the profile directory, so point it at the plugin
directory itself):

```bash
dsh plugin --profile web add <plugin-dir>
```

DSH 0.3 normally loads the installed bundle through HMR. If **Thinking language**
does not appear under Settings, refresh the page first; if it is still missing,
fully quit and relaunch the desktop app.

The desktop app **owns** its home: `dsh --profile …` against it is refused with
`profile "desktop" is managed exclusively by the Electron application`, so
use **Plugins → Add plugin** in the app instead. It accepts an npm package
name, a GitHub address, or an absolute local path; after installation choose
**Enable now** (or turn on the **Thinking language** enable switch).

> **If it installs but does not show, look for `skipping profile bundle` in the
> log.** A leftover entry under the old package name (renamed from
> `dsh-plugin-thinking-language` to `dsh-thinking-language` in v1.1) is skipped —
> `dsh plugin --profile web remove dsh-plugin-thinking-language` first. An
> `engines.dsh` mismatch against the running dsh version is skipped too; the log
> says `is incompatible with dsh …`. Version 2.1.0 requires DSH `^0.3.0-rc.4`;
> users still on DSH 0.2.x should stay on 2.0.1.

### Offline installation

GitHub Actions builds a self-contained offline tarball for every run and
attaches it to the GitHub Release created for a `v*` tag. It bundles
`@deepseek-ai/schemastery` and the other production dependencies, so the
air-gapped machine does not need npm access. The tarball from each build is
also available as the `dsh-thinking-language-offline` Actions artifact
(retained for 14 days).

**Desktop (air-gapped machine):**

1. Copy the tarball to the offline machine, for example
   `C:\Users\Public\dsh-thinking-language-2.1.0.tgz`.
2. Open **Plugins → Add plugin**, enter the **absolute path** to the tarball,
   install it, and choose **Enable now**.
3. Open **Settings → Thinking language**.

**CLI / Web profile:**

```powershell
dsh plugin --profile web add --offline "C:\Users\Public\dsh-thinking-language-2.1.0.tgz"
dsh --profile web
```

Rebuild the offline tarball on a connected development machine:

```bash
pnpm install --frozen-lockfile
pnpm run pack:offline
# dist/dsh-thinking-language-<version>.tgz
```

The offline machine must also run DSH 0.3.x; the `engines.dsh` requirement in
2.1.0 rejects DSH 0.2.x. Use **Add plugin** on Desktop rather than
`dsh plugin --profile desktop`.

### About the settings-exposure patch (very old harnesses only)

Since DSH 0.2.6 the host exposes **every** registered settings namespace to the
browser, and DSH 0.2.9 removed `dsh-host-apiproxy` entirely. Current builds
therefore need **no patch at all**.

Only DSH ≤ 0.2.3 (the `dsh-host-apiproxy@0.1.0-rc.5` generation) still keeps a
hard-coded `WEB_SETTINGS_NAMESPACES` allowlist; there a plugin-owned namespace
registers host-side but the browser gets `settings-not-exposed`, so the row
renders but never persists. The script detects the allowlist before touching
anything:

Those old releases are outside 2.1.0's supported range; the script is kept only
for developers still maintaining older branches.

```bash
node scripts/patch-apiproxy.mjs          # dry run: detect and report only
node scripts/patch-apiproxy.mjs --write  # apply (writes a .dsh-thinking-language.bak backup first)
```

## Automated packaging and releases

The workflow is [`.github/workflows/release.yml`](.github/workflows/release.yml).
It uses Node.js 24 and pnpm 12 and runs the same `pnpm test` suite as local
development.

| Trigger | What runs automatically |
| --- | --- |
| Push to `main`, a pull request, or manual `workflow_dispatch` | Runs `pnpm test`, builds the self-contained tarball with `pnpm run pack:offline`, and uploads the Actions artifact `dsh-thinking-language-offline` (retained for 14 days). |
| Push a `v*` tag | Everything above, plus a check that the tag matches the `package.json` `version` (`v2.1.0` ↔ `2.1.0`), then creates or updates a GitHub Release and attaches the offline tarball. |
| The same `v*` tag build when the `NPM_TOKEN` repository secret is configured | Runs `npm publish --provenance --access public`. Without the secret, a notice is logged and npm publishing is skipped; the GitHub Release still runs. |

To publish a new version:

```bash
# update "version" in package.json (or run npm version patch) and commit it
git tag v2.1.0
git push origin v2.1.0
```

The tag must equal `v` + the `package.json` version or the release job fails.
The offline packer is `scripts/pack-offline.mjs`; it installs production
dependencies and bundles them in a temporary directory, then writes the
result to `dist/` without modifying the workspace `node_modules`.

### Configure automatic npm publishing

1. Confirm that the `dsh-thinking-language` package name is available on npm
   and prepare an npm access token with publish permission (a granular access
   token, with 2FA bypass enabled if required).
2. In the GitHub repository, open **Settings → Secrets and variables → Actions
   → New repository secret**, create `NPM_TOKEN`, and paste the npm token.
3. Pushing a version tag makes the workflow run
   `npm publish --provenance --access public`. The workflow requests
   `id-token: write` for provenance; without `NPM_TOKEN`, the publish step is
   skipped automatically.

> If the npm name is already taken, change `name` in `package.json` and the
> install commands in the README first. Keep `repository` and `homepage` on
> this fork so npm metadata does not point at the upstream repository.

## Usage

1. Open **Settings** (gear icon) → **Thinking language** in the left nav (the
   same settings page is also available from the plugin's page under **Plugins**).
2. Pick a language on that page (or choose *Follow the system (auto)* to use
   the system UI locale).
3. Start a **new session** — its thinking process is written in the selected
   language.

## Compatibility

Since 2.1.0 the plugin targets **DSH 0.3.0-rc.4** and the rest of the 0.3.x
line, declared through `package.json`'s `engines.dsh` (`^0.3.0-rc.4`). The
manifest uses `dsh.manifestVersion: 1`. Client resources follow the 0.3
contract: the bundle uses `@deepseek-ai/dsh-client-ui-primitives/client`,
declares primitives and the other client packages in `dsh.client.inject`, and
runs on React 19. The page stylesheet is owned by an `apply` effect and is
removed when the plugin is disabled or reloaded. Users on DSH 0.2.x should stay
on 2.0.1.

The icon is exposed through `exports["./icon"]`, and the plugin-manager
title/description come from the exported `locale/{en,zh}.json`, so both render
even while the plugin is **disabled**.

The plugin degrades instead of failing when a service or dependency is absent:

| Situation | Behaviour |
| --- | --- |
| Harness without `systemPrompt` | the settings namespace keeps working |
| Harness without this settings channel (no `settings` service / registration refused) | one warning, the prompt surfaces keep working |
| Harness without a settings transport (`configForms` / `settingsScope`) | the page is skipped and reported once after boot |
| Harness without the `locale` service | the page uses its built-in copy instead of crashing |
| `describe()` unavailable or a different schema shape | the picker falls back to the bundled catalog |
| Hand-edited/corrupt settings section | treated as `auto`; nothing is thrown and user data is never rewritten |
| Unrecognised system language tag | falls back to English (matching the shell locale plugin) |
| No UI language was ever chosen explicitly | the OS locale is detected instead of defaulting to English |

Both halves share one catalog: the picker's entries are derived from the
**host-registered settings schema** (each enum value carries its endonym, e.g.
`简体中文` — exactly what the picker showed before), the browser keeps only a
fallback copy, and `smoke-test.mjs` fails when the two drift apart.

## How it works

| Part | File | Role |
| --- | --- | --- |
| Pure core | `lib/languages.js` | catalog, system-locale tag matching, instruction/reminder copy (no cordis, no browser globals — directly unit-testable) |
| Host entry | `lib/index.js` | registers the `thinking-language` settings namespace and the `app:thinking-language` system-prompt section (order 85) |
| Browser bundle | `lib/client.js` | registers a dedicated **Thinking language** page into the `settings.section` slot and reads/writes the same namespace through the client settings scope |
| Plugin metadata | `locale/en.json`, `locale/zh.json` | plugin-manager title and description (read even while the plugin is disabled) |
| Plugin icon | `dshlatking.png` | 351×351 square, exposed through `exports["./icon"]` |
| Bundle patch | `cordis.patch.yml` | inserts the plugin row into the composed profile tree |
| Offline packer | `scripts/pack-offline.mjs` | bundles production dependencies in a temporary directory and writes an air-gap-ready tgz to `dist/` |
| Automated release | `.github/workflows/release.yml` | runs tests and packaging, then publishes a GitHub Release and optionally npm on tags |
| Tests | `smoke-test.mjs` | host registration, locale matrix, settings-handle shapes, browser-bundle drift and degradation paths, frozen UI copy |

```bash
pnpm install   # installs the test dependencies (@deepseek-ai/cordis, @deepseek-ai/schemastery)
npm test       # smoke-test.mjs + cordis-check.mjs
pnpm run pack:offline   # builds dist/dsh-thinking-language-<version>.tgz for offline use
```
