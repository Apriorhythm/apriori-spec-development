<p align="center">
  Languages:
  <a href="./README.md">English</a> ·
  <a href="./README_cn.md">中文</a>
</p>

# 规格驱动开发实战手册

## What is this & how to use it

**apriori** 是一套面向 AI 编程的规格驱动工作流,外加一个零依赖 CLI(`apriori-cli`),让你的规格**可执行**:没有绑定测试的 scenario 会被报出来,测试没真跑过、或有可归属的失败,`verify` 就不给绿——没有测试支撑的 scenario 由一条命令报出来,而不是靠肉眼看 diff。绿表示什么、不表示什么,见[下文](#它检查什么要求什么还没证明什么)。你驱动 AI agent 走一个状态机——精化规格、由*另一个*模型对抗评审、实现、归档——在真正要紧的人工闸口停下。

人类从下面的 Quickstart 开始;AI agent 读自包含的 [RUNBOOK.md](./RUNBOOK.md)(runbook 只有英文一版),不需要本手册。apriori **用你书写的语言干活**(想固定语言就 `apriori init --language 中文`)。

<p align="center">
  <img src="docs/demo.gif" alt="apriori CLI 循环:verify 报 GAPS(红),绑定到场景的测试让它变 GREEN,gate PASS,archive 归档" width="820">
  <br><sub><b>规格 → 红 → 绿 → gate → 归档。</b> 图中测试真跑过并通过之前,<code>verify</code> 一直是红的——没有测试运行支撑的一句“搞定了”由命令抓出来,而不是靠肉眼看 diff。<br><i>(CLI 输出按设计恒为英文,中英文档共用此图。录制于 4.x 版 CLI:6.0.0 的 gate 行有变化,循环本身没变。)</i></sub>
</p>

## 它检查什么、要求什么、还没证明什么

三种强度不同的说法——读一次 `verify` 的绿、一次评审通过、一个已归档的变更时,请分开看。

- **工具机械检查的。** 都是机械检查,各由各的命令完成。`verify` 要求有测试真跑过的证据,且没有可归属的失败(唯一例外:作用域内没有 scenario 的变更,例如纯删除,可以在没有执行任何测试的情况下为绿),并报出没有绑定测试的 scenario——绑定缺口只是诊断信息,本身不拦绿。`gate` 把一个变更的机械检查汇总成一个退出码;PASS 不是人的决定。`archive` 拒绝预检不过的变更,带 `--write` 时把变更的增量合并进规格库。`apriori note` 用 CLI 的时钟给过程记录盖时间戳。一条命令成功,只表示它自己的检查通过——不表示 scenario 写对了、每条 scenario 都已实现,或测试证明了它们。
- **工作流要求的。** runbook 要求 agent 遵守的规则,没有命令能确认它们被执行得好不好:没有测试执行到的运行时行为要真跑一次,并记录观察到的结果;来源没有授权丢失时,已存结构中这次变更不编辑的部分保持内容和含义不变,否则明确拒绝编辑或设为只读;评审建议会改变来源写明的结果时,回到来源核对,冲突交业主裁定;交付前做一次独立评审。规则有要求,不等于结果有保证。**通过评审并已归档的变更仍可能有遗留缺陷**——在维护者自己的使用中,归档之后的评审、走查和 QA 就发现过。
- **还没证明的。** 目前没有证据表明 apriori 让整体正确率更高,也没有证据表明同一模型用它比不用它更正确或更省,或独立评审能可靠发现各类实现错误。已做的几次同题对照规模都小,没有显示交付正确性上的稳定差别。已观察到的事实见 [CHANGELOG.md](./CHANGELOG.md) 中 6.1.0 的证据说明。

## Quickstart

apriori 天生就是**让 AI agent 来驱动**的——你说话,它跑循环,你在闸口点头。**路线 A** 是你实际会怎么用;**路线 B** 把同一个循环手敲一遍,让你看清(并信任)agent 替你下的每一条命令。需要 Node ≥ 22 和 POSIX shell。

### 路线 A —— 你实际会怎么用它(Claude Code)

<p align="center">
  <img src="docs/onboard-goal-demo-cn.gif" alt="Claude Code 全流程:装 apriori、apriori init 选 Claude Code、/apriori 造一个命令行加法器、/goal 自动跑完整条 apriori 流水线并归档,最后运行生成的工具" width="880">
  <br><sub>真实录制(等待已剪;录制于 4.x 版 CLI,6.0.0 流程相同):<code>npm i</code> → <code>apriori init</code>(选 Claude Code)→ <code>/apriori</code> 提一个小需求 → <code>/goal</code> 自动跑完 规格→评审→实现→verify→gate→归档,只在唯一的人工闸口停下等你点头,最后你亲手运行它造出来的工具。你只需说要什么、点一次头。</sub>
</p>

先装一次(`npm i -g apriori-cli`),然后在你的项目里点名要接的 AI 工具:

```text
apriori init --tools claude
```

(已知工具是 `claude, codex, cursor, copilot, opencode, windsurf`——裸跑 `apriori init` 时,提示信息会列出全部,并附上它在你项目里检测到的那些。)

它会预览要写哪些文件,问 `Proceed? (Y/n)`,然后搭好 `apriori/`,并给 Claude Code 写好指针:一份 `CLAUDE.md` 规则,以及 `/apriori` 与 `/apriori-discuss` 两个斜杠命令。现在启动 Claude Code(`claude`),用大白话驱动它:

`/apriori` 按意图分流:

- **先讨论** → 无参调用,或说 `/apriori 只讨论 foo,不开始开发`。尚未指明要推进哪个变更的自由文本也进入讨论。讨论中提到已有变更**不授予开发权限**;讨论期间未经保存或开发授权,不写持久文件。
- **开始干活** → 只有明确指明要推进的变更、且未限制为讨论时才开始或继续,例如 `/apriori 实施 add-reopen`。agent 读 runbook,在后台跑 `apriori new` / `verify` / `gate` / `archive`,拉一个*不同的*模型做对抗评审,并**在每个人工闸口停下来**汇报、等你点头。

两个表面,同一套协议——CLI 执行检查,对话入口委托 agent:

| 在终端输入 | 在 AI 对话框输入 |
|---|---|
| `apriori status --change foo` | `/apriori-discuss foo` —— 先讨论,未经批准不写任何持久文件 |
| `apriori gate --change foo` | `/apriori 实施 foo` —— 推进这个变更 |
| CLI 执行具体检查或状态操作 | 入口委托 agent 按协议工作 |

你只做两件事:**说出你要什么,在闸口点头**——你从不手写规格文件或状态文件。

**客户端支持。** `init --tools <工具>` 会给每个工具写各自的指针,但**目录里有文件不等于该端支持** —— 只有**实际验过**发现、调用与参数传入的入口才算支持:

| 客户端 | 入口路径 | 状态 |
|---|---|---|
| Claude Code | `.claude/commands/apriori.md`、`apriori-discuss.md` | 6 线上已实测(Claude Code 2.1.278、claude-opus-5) |
| Codex CLI | `.codex/prompts/apriori.md`、`apriori-discuss.md` | **尚未支持** —— 入口已安装,但尚未以 Codex CLI 实际驱动过 |
| OpenCode | `.opencode/command/…` | **尚未支持** —— 单数 `command/` 路径未实测 |
| Windsurf | `.windsurf/workflows/…` | **尚未支持** —— 未实测 |
| Cursor · GitHub Copilot | 只有规则层,无命令入口 | **尚未支持** —— 本机驱动不了 |

在逐一验过之前,不为该客户端宣称可用。

### 路线 B —— 看看引擎(手敲一遍这个循环)

路线 A 的 agent 跑的正是下面这些命令。自己手敲一遍——十分钟,从空目录到规格绑定的绿——是信任 agent 所作所为的最快方式,而且它是确定性路径,每个输出都可核对。

```shell
npm i -g apriori-cli
mkdir hello-apriori && cd hello-apriori
apriori init --tools claude --test-cmd "node --test --test-reporter=tap" --yes
apriori doctor --no-run
```

这里的 `init` 加了 `--yes` 跳过确认提问(方便脚本和 CI);`doctor` 确认接缝健康(预期 `DOCTOR: HEALTHY`,退出码 0)。

```shell
apriori new hello
cat > apriori/changes/hello/flow-state.md <<'EOF'
change: hello
phase: review

## Open

gates:
  - 2026-01-01T00:00 note: quickstart demo
EOF
mkdir -p apriori/changes/hello/specs/hello
cat > apriori/changes/hello/specs/hello/spec.md <<'EOF'
## ADDED Requirements

### Requirement: greeting
The module SHALL greet by name.

#### Scenario: HL-01 greets by name
- WHEN greet('World') is called
- THEN it returns 'Hello, World'
EOF
apriori verify --change hello
```

每个变更带一个小状态文件(`flow-state.md`——它的 `phase:` 行就是变更的身份;通常由 agent 替你维护)和它的增量规格。`verify --change` 对**投影**规格库(本变更合并后规格库的样子)做绑定。一条 scenario、没有跑过测试 → `RESULT: GAPS`,退出码 1。fail-closed 正是要点。现在把它变绿:

```shell
mkdir -p test
cat > hello.js <<'EOF'
module.exports = { greet: (name) => `Hello, ${name}` };
EOF
cat > test/hello.test.js <<'EOF'
const { test } = require('node:test');
const assert = require('node:assert');
const { greet } = require('../hello');
test('HL-01 greets by name', () => assert.strictEqual(greet('World'), 'Hello, World'));
EOF
apriori verify --change hello
```

测试名携带 scenario ID,`verify` 就能据此绑定——这样命名是为了方便,不是强制要求。预期 `RESULT: GREEN — spec is the test suite`,退出码 0。

```shell
mkdir -p apriori/changes/hello/review
cat > apriori/changes/hello/review/step5-review-v1.md <<'EOF'
# step5 review, round 1

VERDICT: no major issues
EOF
cat > apriori/changes/hello/review/step5-review-v1-raw.txt <<'EOF'
<!-- provenance: provider=example model=example session=example date=2026-01-01 -->
the reviewer's own output, landed verbatim
EOF
apriori gate --change hello --json
apriori archive --change hello --write
apriori verify --specs apriori/specs
apriori check
```

那两个评审文件是任何变更都不能省的那一样东西:**唯一一次独立评审**——没有它,`gate` 与 `archive` 都会拒绝这个变更(唯一的出口是 owner 的 `archive --unreviewed` 收尾,而它会如实声明评审缺席)。这里是手写的,因为这是演示;真实变更里 `.md` 承载评审方的 verdict,`-raw.*` 逐字承载它的原始输出,而且来自**另一个**模型(runbook R2)。注意这个 bundle 里**没有**什么:没有需求文档、没有提案、没有设计文档、没有 gap 报告、没有任务清单——6.0 都不要它们。`gate` 把机械检查合成一个退出码(它的 PASS 绝不替代人做的决定)。`archive --change` 把增量并入 living 规格库 `apriori/specs/` 并归档变更——它**会拒绝一个还没做完的变更**,这正是上面的 flow-state 已经写 `phase: review`(交付所在的那个阶段)的原因;然后它声明三个状态并冻结这个 bundle。普通 `verify` 现在证明合并后的库,`check` 是 CI 守卫。这正是路线 A 替你自动跑的循环:**核对现实 → 规格 → 红 → 绿 → 评审 → gate → 归档**。

## Where everything else lives

| 文档 | 内容 |
|---|---|
| [docs/concepts_cn.md](./docs/concepts_cn.md) | 为什么这么设计:核心概念、AI 工具箱、四阶段工作流、mini-kv 实例、提示词库 |
| [docs/legacy_cn.md](./docs/legacy_cn.md) | 存量代码库:知识库循环、doctor 先行的接入法 |
| [docs/ci_cn.md](./docs/ci_cn.md) | 可直接粘贴的 CI 片段:`check` / `verify` / `gate`,退出码表 |
| [docs/cli_cn.md](./docs/cli_cn.md) | 全部十个子命令:精确用法行、旗标、退出码、配置参考 |
| [docs/troubleshooting_cn.md](./docs/troubleshooting_cn.md) | 每类 doctor 发现与经典陷阱,各配修法 |
| [RUNBOOK.md](./RUNBOOK.md) | 面向 agent 的可执行协议,只有英文一版(两者不一致时以它为准) |

### Command Cheat Sheet

| `apriori` 命令 | 何时 | 用途 |
|---|---|---|
| `apriori init` | 每项目一次 | 搭建 `apriori/` + 各工具指针 |
| `apriori doctor` | 接入时/任何时候 | 体检项目与 apriori 的接缝;每个发现指名修复命令 |
| `apriori new <name>` | 变更启动 | 搭建 `apriori/changes/<name>/` + flow-state 骨架 |
| `apriori status` | 任何时候 | 每个变更走到哪了:阶段、现实核对、证据、下一步(`--json`;`--escalation` 以 3 退出) |
| `apriori verify` | Build & Test 退出闸口 | 确认测试确实跑过,且没有可归属的真实失败;scenario-ID 绑定缺口只作诊断,不是 gate;`--change <name>` = 投影的、变更进行中的形式 |
| `apriori stamp <store-file>` | 写增量规格时 | 打印 CAS 基线章——库分叉后 verify/archive 会拒绝 |
| `apriori gate --change <name>` | Build & Test / Review、CI | 机械检查合成一个退出码(PASS ≠ 人做的决定);`--review-ready` 是临时的准入视图 |
| `apriori archive` | Review & Deliver | 把增量规格并入 living 规格库;`--change <name>` = 整变更、失败原子(直到提交点为止);`--unreviewed` = owner 对已交付但评审未收敛的变更的收尾,并如实声明 |
| `apriori check` | CI / pre-commit | 结构一致性(scenario ID 可绑定) |
| `apriori update` | CLI 升级后 | 刷新 runbook 副本 + 命令指针(绝不动你的文件——唯一的例外明说:早于 `managed.json` 的 CLI 写下的 `apriori/runbook.md` 会被认领并覆盖一次,此后像任何受管文件一样受保护;规则文件里工具写的旧指针段落会原地升级,文件其余部分不动) |

## Acknowledgments

本工作流建立在其上的产物接口——增量规格(`ADDED` / `MODIFIED` / `REMOVED`)、带稳定 ID 的 Requirement/Scenario 块、archive 合并语义、多工具 `init` 脚手架模式——直接受 **[OpenSpec](https://github.com/Fission-AI/OpenSpec/)** 启发,本项目早期的版本线曾直接使用它;自 3.x 起 CLI 把该接口原生重实现为零依赖的 `apriori` CLI,不再依赖它——但接口的形状来自 OpenSpec,此谢郑重致上。
