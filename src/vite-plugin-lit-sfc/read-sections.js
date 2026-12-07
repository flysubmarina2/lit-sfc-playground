import { parseFragment } from "parse5";

export function readSections(source) {
	const sections = new Map();
	const fragment = parseFragment(source, { sourceCodeLocationInfo: true });

	for (const node of fragment.childNodes) {
		if (node.nodeName === "#comment" ||
			(node.nodeName === "#text" && !node.value.trim())) {
			continue;
		}

		const tag = node.tagName;
		if (!["template", "script", "style"].includes(tag)) {
			throw new Error("Expected a top-level <template>, <script>, or <style> block.");
		}
		if (sections.has(tag)) {
			throw new Error(`Duplicate <${tag}> block.`);
		}

		const { startTag, endTag } = node.sourceCodeLocation;
		if (!endTag) {
			throw new Error(`Missing closing </${tag}> tag.`);
		}
		sections.set(tag, source.slice(startTag.endOffset, endTag.startOffset));
	}

	for (const tag of ["template", "script"]) {
		if (!sections.has(tag)) {
			throw new Error(`Missing <${tag}> block.`);
		}
	}
	return sections;
}
