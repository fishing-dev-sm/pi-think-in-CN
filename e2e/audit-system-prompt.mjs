import { readFileSync, writeFileSync } from "node:fs";

const payload = JSON.parse(readFileSync(process.argv[2], "utf8"));
const messages = Array.isArray(payload.messages) ? payload.messages : [];
const systemText = messages
	.filter((message) => message.role === "system")
	.map((message) => typeof message.content === "string" ? message.content : JSON.stringify(message.content))
	.join("\n\n");
const outputPath = process.argv[3];
writeFileSync(outputPath, systemText);

const englishSentences = systemText.match(/\b[A-Z][A-Za-z]*(?:\s+[A-Za-z][A-Za-z'-]*){2,}[.!?]/g) ?? [];
const englishLines = systemText.split("\n").filter((line) => {
	if (/[\u3400-\u9fff]/.test(line) || /^\s*<\/?[\w-]+/.test(line)) return false;
	const words = line.match(/[A-Za-z]{2,}/g) ?? [];
	return words.length >= 6 && !line.includes("://") && !line.startsWith("- Main");
});
const tools = Array.isArray(payload.tools) ? payload.tools : [];
const toolDescriptionsWithEnglishSentences = tools.filter((tool) => {
	const description = tool.function?.description ?? tool.description ?? "";
	return /\b[A-Z][A-Za-z]*(?:\s+[A-Za-z][A-Za-z'-]*){2,}[.!?]/.test(description);
}).length;

console.log(JSON.stringify({
	systemCharacters: systemText.length,
	systemMessages: messages.filter((message) => message.role === "system").length,
	englishSentences,
	englishLines,
	toolCount: tools.length,
	toolDescriptionsWithEnglishSentences,
}, null, 2));
