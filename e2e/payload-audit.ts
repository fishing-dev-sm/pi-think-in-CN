import { writeFileSync } from "node:fs";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

export default function payloadAuditExtension(pi: ExtensionAPI) {
	pi.on("before_provider_request", (event) => {
		const outputPath = process.env.PI_SYSTEM_PROMPT_AUDIT_PATH;
		if (outputPath) {
			writeFileSync(outputPath, JSON.stringify(event.payload, null, 2));
		}
		return event.payload;
	});
}
