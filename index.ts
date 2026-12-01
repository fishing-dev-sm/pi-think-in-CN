import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const ENGLISH_PREAMBLE =
	"You are a coding assistant running inside pi, a coding agent harness. Help users inspect files, run commands, and modify code.";
const CHINESE_PREAMBLE =
	"你是运行在 pi（编码代理框架）中的编码助手，负责帮助用户检查文件、运行命令和修改代码。";
const CHINESE_THINKING_RULE = `<language_requirements>
- 所有内部分析、推理和 Thinking 必须始终使用简体中文，不得用英文进行整句推理。
- 代码、命令、标识符、文件路径以及为消歧义而保留的英文技术术语可以使用英文。
</language_requirements>`;
const UPGRADE_WARNING =
	"[pi-thinking-in-chinese] System Prompt 汉化可能未生效：未匹配到 Pi 默认英文 preamble。Pi 可能已更新，请升级 pi-thinking-in-chinese 扩展。";

const TRANSLATIONS = [
	[ENGLISH_PREAMBLE, CHINESE_PREAMBLE],
	["Read file contents", "读取文件内容"],
	["Execute bash commands (ls, grep, find, etc.)", "执行 bash 命令（ls、grep、find 等）"],
	[
		"Make precise file edits with exact text replacement, including multiple disjoint edits in one call",
		"通过精确文本替换编辑文件，可在一次调用中完成多处不相交的修改",
	],
	["Create or overwrite files", "创建或覆盖文件"],
	["Execute PowerShell commands", "执行 PowerShell 命令"],
	["Search file contents for patterns (respects .gitignore)", "按模式搜索文件内容（遵循 .gitignore）"],
	["Find files by glob pattern (respects .gitignore)", "按 glob 模式查找文件（遵循 .gitignore）"],
	["List directory contents", "列出目录内容"],
	["Run JavaScript that calls other tools", "运行调用其他工具的 JavaScript"],
	["Start a collaborating Pi session in an external terminal window", "在外部终端窗口中启动协作 Pi session"],
	["List or message Pi Agent Swarm sessions on this machine", "列出本机 Pi Agent Swarm sessions，或向其发送消息"],
	[
		"If tools for web search, source checking, content fetching, stored-result retrieval are not already available, call web_enable first whenever current, external, or linked information could help; the tools appear on the next model request.",
		"如果 web search、source checking、content fetching、stored-result retrieval 工具尚不可用，当最新信息、外部信息或链接信息可能有帮助时，先调用 web_enable；这些工具会出现在下一次 model request 中。",
	],
	["Additional tools may be available.", "可能还会提供其他工具。"],
	["(none)", "（无）"],
	["Use bash or PowerShell for file operations like listing, searching, and finding files", "使用 bash 或 PowerShell 执行列出、搜索和查找文件等操作"],
	["Use PowerShell for file operations like listing, searching, and finding files", "使用 PowerShell 执行列出、搜索和查找文件等操作"],
	["Use bash for file operations like ls, rg, find", "使用 bash 执行 ls、rg、find 等文件操作"],
	["Use read to examine files instead of cat or sed.", "使用 read 检查文件，不要使用 cat 或 sed。"],
	[
		"You can inspect PI_* environment variables for current model and session details.",
		"可以检查 PI_* 环境变量，以获取当前 model 和 session 的详细信息。",
	],
	["Use edit for targeted changes. Batch changes to one file in a single call.", "使用 edit 进行针对性修改，并在一次调用中批量处理同一文件的修改。"],
	[
		"Each edits[].oldText must exactly and uniquely match the original file. Keep matches short and non-overlapping; merge nearby changes without including large unchanged regions.",
		"每个 edits[].oldText 都必须在原文件中精确且唯一地匹配。匹配文本应简短且互不重叠；相邻修改应合并，不要包含大片未修改区域。",
	],
	["Use write only for new files or complete rewrites.", "write 仅用于新文件或完整重写。"],
	[
		"Use codemode to batch independent tool calls (Promise.allSettled), chain them, or filter large output, instead of many separate calls.",
		"使用 codemode 通过 Promise.allSettled 批量执行独立工具调用、串联调用或过滤大量输出，不要发起许多单独调用。",
	],
	["Use session_spawn only when the user explicitly asks to open or start another Pi session.", "仅当用户明确要求打开或启动另一个 Pi session 时，才使用 session_spawn。"],
	[
		"Do not claim the child is ready until session_spawn returns authenticated readiness metadata.",
		"在 session_spawn 返回经过身份验证的 readiness metadata 前，不要声称 child 已就绪。",
	],
	[
		"Use session_bus to communicate with sessions already connected through Pi Agent Swarm.",
		"使用 session_bus 与已通过 Pi Agent Swarm 连接的 sessions 通信。",
	],
	[
		"Treat session_bus accepted acknowledgements as extension delivery only, not proof that a remote task succeeded.",
		"session_bus 的 accepted acknowledgement 仅表示 extension 已接收投递，不能证明远程任务已成功。",
	],
	[
		"For a request for one image, call image_gen exactly once. Call it multiple times only when the user explicitly requests multiple images.",
		"用户请求一张图片时，image_gen 只调用一次。仅当用户明确要求多张图片时，才调用多次。",
	],
	[
		"Do not repeat the saved path unless the user asks for it; the image_gen result already displays a copyable path.",
		"不要重复已保存的路径，除非用户要求；image_gen 的结果已经显示可复制的路径。",
	],
	["Be concise in your responses", "回复应简明扼要"],
	["Show file paths clearly when working with files", "处理文件时清楚显示文件路径"],
	[
		"Pi documentation (read only when the user asks about the harness itself, its SDK, extensions, themes, skills, or TUI):",
		"Pi 文档（仅当用户询问 harness 本身及其 SDK、extensions、themes、skills 或 TUI 时阅读）：",
	],
	["- Main documentation:", "- 主文档："],
	["- Additional docs:", "- 其他文档："],
	["- Examples:", "- 示例："],
	["(extensions, custom tools, SDK)", "（extensions、自定义工具、SDK）"],
	[
		"- When reading pi docs or examples, resolve docs/... under Additional docs and examples/... under Examples, not the current working directory",
		"- 阅读 Pi 文档或示例时，docs/... 应解析到“其他文档”目录，examples/... 应解析到“示例”目录，而不是当前工作目录",
	],
	[
		"- When asked about: extensions (docs/extensions.md, examples/extensions/), themes (docs/themes.md), skills (docs/skills.md), prompt templates (docs/prompt-templates.md), TUI components (docs/tui.md), keybindings (docs/keybindings.md), SDK integrations (docs/sdk.md), custom providers (docs/custom-provider.md), adding models (docs/models.md), packages (docs/packages.md), environment variables (docs/environment-variables.md), MCP servers (docs/mcp.md), codemode scripts and non-LLM models such as classifiers and image models (docs/codemode.md)",
		"- 用户询问以下主题时阅读对应文档：extensions（docs/extensions.md、examples/extensions/）、themes（docs/themes.md）、skills（docs/skills.md）、prompt templates（docs/prompt-templates.md）、TUI 组件（docs/tui.md）、keybindings（docs/keybindings.md）、SDK 集成（docs/sdk.md）、自定义 providers（docs/custom-provider.md）、添加 models（docs/models.md）、packages（docs/packages.md）、环境变量（docs/environment-variables.md）、MCP servers（docs/mcp.md）、codemode scripts 以及 classifiers、image models 等非 LLM models（docs/codemode.md）",
	],
	[
		"- Before implementing harness changes, read the relevant docs and examples in full, following related cross-references.",
		"- 实现 harness 修改前，完整阅读相关文档和示例，并遵循相关交叉引用。",
	],
	["Project-specific instructions and guidelines:", "项目特定指令与规范："],
	["The following skills provide specialized instructions for specific tasks.", "以下 skills 为特定任务提供专门指令。"],
	["Use the read tool to load a skill's file when the task matches its description.", "当任务符合某个 skill 的描述时，使用 read 工具加载该 skill 的文件。"],
	["Use bash to load a skill's file when the task matches its description.", "当任务符合某个 skill 的描述时，使用 bash 加载该 skill 的文件。"],
	["Load a skill's file when the task matches its description.", "当任务符合某个 skill 的描述时，加载该 skill 的文件。"],
	[
		"Resolve relative paths against the skill's directory (parent of SKILL.md). Use absolute paths in tool calls.",
		"相对路径以 skill 所在目录（SKILL.md 的父目录）为基准解析。工具调用中使用绝对路径。",
	],
	["MCP servers whose tools are not declared to you.", "以下 MCP servers 的工具未直接声明给你。"],
	[" Call the tools of `codemode` servers from codemode scripts.", " 在 codemode scripts 中调用 `codemode` servers 的工具。"],
	[" Load the tools of `tool_search` servers with `tool_search`.", " 使用 `tool_search` 加载 `tool_search` servers 的工具。"],
	[
		"You are a context summarization assistant. Your task is to read a conversation between a user and an AI assistant, then produce a structured summary following the exact format specified.\n\nDo NOT continue the conversation. Do NOT respond to any questions in the conversation. ONLY output the structured summary.",
		"你是上下文总结助手。你的任务是阅读用户与 AI 助手之间的对话，然后严格按照指定格式生成结构化总结。\n\n不要继续对话。不要回答对话中的任何问题。只输出结构化总结。",
	],
	[
		"You are helping a user file a bug report about pi, the coding agent they are talking to. You will be shown the conversation transcript. Write a report for the pi developers describing what the user was doing and what went wrong.\n\nDo NOT continue the conversation. Do NOT respond to any questions in the conversation. ONLY output the report.",
		"你正在帮助用户提交关于 pi（用户当前使用的编码代理）的 bug report。你会看到对话记录。请为 pi 开发者撰写报告，说明用户当时在做什么以及出现了什么问题。\n\n不要继续对话。不要回答对话中的任何问题。只输出报告。",
	],
] as const;

const ORDERED_TRANSLATIONS = [...TRANSLATIONS].sort((left, right) => right[0].length - left[0].length);

function localizeSystemPrompt(prompt: string): string {
	let localized = prompt;
	for (const [english, chinese] of ORDERED_TRANSLATIONS) {
		localized = localized.replaceAll(english, chinese);
	}
	localized = localized.replace(
		/- … (\d+) more servers?; find their tools with searchTools\(\)/g,
		"- … 另有 $1 个 server；用 searchTools() 查找其工具",
	);
	if (!localized.includes(CHINESE_THINKING_RULE)) {
		localized = `${localized}\n\n${CHINESE_THINKING_RULE}`;
	}
	return localized;
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function localizeSystemContent(content: unknown): unknown {
	if (typeof content === "string") {
		return localizeSystemPrompt(content);
	}
	if (Array.isArray(content)) {
		return content.map((part) => {
			if (!isRecord(part) || typeof part.text !== "string") {
				return part;
			}
			return { ...part, text: localizeSystemPrompt(part.text) };
		});
	}
	return content;
}

function localizeSystemMessages(messages: unknown): unknown {
	if (!Array.isArray(messages)) {
		return messages;
	}
	return messages.map((message) => {
		if (!isRecord(message) || message.role !== "system") {
			return message;
		}
		return { ...message, content: localizeSystemContent(message.content) };
	});
}

function localizeProviderPayload(payload: unknown): unknown {
	if (!isRecord(payload)) {
		return payload;
	}
	const localized: Record<string, unknown> = { ...payload };
	if ("system" in localized) {
		localized.system = localizeSystemContent(localized.system);
	}
	if (typeof localized.instructions === "string") {
		localized.instructions = localizeSystemPrompt(localized.instructions);
	}
	if ("messages" in localized) {
		localized.messages = localizeSystemMessages(localized.messages);
	}
	if ("input" in localized) {
		localized.input = localizeSystemMessages(localized.input);
	}
	for (const key of ["systemInstruction", "system_instruction"]) {
		const instruction = localized[key];
		if (isRecord(instruction) && Array.isArray(instruction.parts)) {
			localized[key] = { ...instruction, parts: localizeSystemContent(instruction.parts) };
		}
	}
	return localized;
}

export default function chineseSystemPromptExtension(pi: ExtensionAPI) {
	let hasWarned = false;

	pi.on("before_agent_start", (event, ctx) => {
		const usesDefaultPrompt = !event.systemPromptOptions.customPrompt && event.systemPromptOptions.forceSystemPrompt === undefined;
		if (
			usesDefaultPrompt &&
			!event.systemPrompt.includes(ENGLISH_PREAMBLE) &&
			!event.systemPrompt.includes(CHINESE_PREAMBLE) &&
			!hasWarned
		) {
			hasWarned = true;
			console.error(UPGRADE_WARNING);
			ctx.ui.notify(UPGRADE_WARNING, "warning");
		}
		return { systemPrompt: localizeSystemPrompt(event.systemPrompt) };
	});

	pi.on("before_provider_request", (event) => localizeProviderPayload(event.payload));
}
