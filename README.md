# pi-thinking-in-chinese

一个全局 Pi Coding Agent 扩展：汉化 Pi 内置 System Prompt，并要求模型使用简体中文进行内部分析、推理和 Thinking。

完整实测报告：[`docs/e2e-report-2026-11-08.md`](docs/e2e-report-2026-11-08.md)。

## 覆盖范围

扩展处理以下内置 System Prompt：

- 主对话的 preamble、工具说明、规则、文档指引和动态 section 包装文字。
- skills 和 MCP servers 等内置动态 section 的固定说明文字。
- 上下文总结 System Prompt。
- Bug Report 总结 System Prompt。
- OpenAI Chat Completions、OpenAI Responses、Anthropic 和 Gemini 常见 payload 结构中的 system 消息。

代码、命令、标识符、文件路径、XML 标签以及用于消歧义的英文技术术语保留英文。项目 `AGENTS.md`、skill 描述、MCP server 描述和自定义 System Prompt 的正文属于外部内容，不做机器翻译；其中的固定包装文字会汉化。

扩展使用两层处理：

1. `before_agent_start`：汉化 Pi 会话中的 System Prompt。
2. `before_provider_request`：再次处理最终 provider payload 中的所有 system 消息，覆盖主对话及辅助请求。处理是幂等的，不会重复追加大段规则。

如果 Pi 更新后修改了默认英文 preamble，扩展会通过标准错误和 Pi 警告通知提醒升级。每个会话最多报警一次。

## 安装

将全局扩展入口链接到本仓库：

```sh
ln -s ~/code/pi-thinking-in-chinese/index.ts ~/.pi/agent/extensions/chinese-preamble.ts
```

新会话自动生效。已打开的会话执行 `/reload`。

`pi update` 不会覆盖此仓库或符号链接。

## 运行真实 E2E

```sh
~/code/pi-thinking-in-chinese/e2e/run.sh /tmp/pi-thinking-chinese-e2e
```

该命令使用真实 `kimi-coding/k3.1-pro-highspeed` 和 high reasoning，保留默认工具，隔离外部 skills、MCP、上下文文件及 prompt templates。`e2e/payload-audit.ts` 在 provider 请求边界保存完整 payload；`e2e/audit-system-prompt.mjs` 提取全部 system 消息并扫描英文完整句子。

产物包括完整 `payload.json`、纯 System Prompt `system.txt`、审计结果 `audit.json`、模型事件 `events.jsonl` 和提取后的 `reasoning.jsonl`。仅检查 Pi session 中记录的 System Prompt 不足以证明 provider 收到了相同内容。

2026-11-08 最终实测产物位于 `/tmp/pi-thinking-chinese-repeatable`：

- 完整 System Prompt：2226 个字符，1 条 system 消息。
- `englishSentences: []`，`englishLines: []`；保留的英文仅为技术标识和消歧义术语。
- Kimi reasoning：`用户只让我回复“完成”。直接照做。`
- 最终回复：`完成`。
- payload 中另有 12 个含英文句子的工具描述；它们属于独立的 tools schema，不属于 System Prompt。

## 已知限制

扩展只能向模型发送语言要求，不能保证供应商始终返回中文 reasoning。外部 `AGENTS.md`、skill 描述、MCP server 描述和自定义 prompt 正文仍可能包含英文完整句子；工具参数的 JSON schema 描述也不在本扩展的 System Prompt 汉化范围内。
