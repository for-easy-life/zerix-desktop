---
kind: upgrade-guide
description: "profile 清单键、插件引擎键、热重载插件名与桌面应用标识改用 Zerix 产品名；dsh 键的清单与 engines.dsh 范围不再被读取。"
---

# profile 清单、插件引擎与应用标识中的 `zerix` 取代 `dsh`

[English](guide.md) | 中文

## 变更

产品自有标识改用产品名。profile 清单键 `package.json.dsh` 现为 `package.json.zerix`，承载同样的 `manifestVersion`、`bundle`、`profile` 与 `client` 声明。插件引擎要求 `engines.dsh` 现为 `engines.zerix`，范围语义不变：包自身范围单独决定结果，缺少它才回退到 peer 范围，`workspace:` 值视为不兼容。market index 版本声明 `engines.zerix`。热重载插件由 `@deepseek-ai/dsh-hmr` 更名为 `@deepseek-ai/zerix-hmr`。桌面应用标识现为 `com.zerix.desktop`，派生标识为 `com.zerix.desktop.dev.<hash>`、`com.zerix.desktop.qualification.q<id>` 与 `com.zerix.desktop.installertest.n<id>`。

声明 `dsh` 或 `engines.dsh` 的 profile、组合包与插件，加载 `@deepseek-ai/dsh-hmr` 的组合配置，以及读取旧标识的桌面发布或更新资格验证脚本都受影响。旧键下的清单会被视为未声明任何内容，其 bundle 与 client 模块不再加载。内部 Link 后端投影目录由 `.dsh-module-fallback` 更名为 `.zerix-module-fallback`，profile 加载仍会像此前一样清除它。

## 迁移

1. 在每个 profile、组合包与 client 的 `package.json` 中，把键 `dsh` 更名为 `zerix`：`"zerix": { "profile": { "bundles": [...] } }`、`"zerix": { "bundle": { "patch": "./cordis.patch.yml" } }`、`"zerix": { "client": { ... } }`。
2. 在插件清单与 market index 条目中把 `engines.dsh` 更名为 `engines.zerix`，范围保持不变。
3. 在 `cordis.yml` 条目、profile patch 与包依赖中把 `@deepseek-ai/dsh-hmr` 替换为 `@deepseek-ai/zerix-hmr`。
4. 在桌面打包与更新资格验证配置中设置 `DSH_DESKTOP_APP_ID=com.zerix.desktop`，并按 [.env.macos.example](../../../../apps/desktop/.env.macos.example) 从中派生开发与资格验证标识。
5. 验证：`dsh --profile <name>` 能加载 profile；`engines.zerix` 范围不包含运行版本的插件被拒绝且拒绝信息列出 `engines.zerix`；编辑 profile patch 会通过 `@deepseek-ai/zerix-hmr` 重载；桌面打包检查报告 `com.zerix.desktop`。
