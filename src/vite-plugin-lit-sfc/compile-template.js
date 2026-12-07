import { parseFragment } from "parse5";
import { compileCondition } from "./compile-v-if.js";
import { compileLoop } from "./compile-v-for.js";
import { compileInterpolations } from "./template-bindings.js";

export function compileTemplate(template, htmlTag) {
	const fragment = parseFragment(template, { sourceCodeLocationInfo: true });

	let loopCount = 0;

	function compileRange(start, end, nodes, scope) {
		let compiled = "";
		let offset = start;

		function visit(node) {
			const children = node.content?.childNodes ?? node.childNodes ?? [];
			const location = node.sourceCodeLocation;
			const directives = node.attrs?.filter(({ name }) => name === "v-if" || name === "v-for");
			if (!directives?.length || !location) {
				children.forEach(visit);
				return;
			}

			const condition = directives.find(({ name }) => name === "v-if");
			const loop = directives.find(({ name }) => name === "v-for");
			const compiledLoop = loop ? compileLoop(loop.value, scope, htmlTag + "Loop" + loopCount++) : null;
			const bodyScope = compiledLoop?.scope ?? scope;

			const contentEnd = location.endTag?.startOffset ?? location.endOffset;
			const content = compileRange(location.startTag.endOffset, contentEnd, children, bodyScope);
			let body = content;

			// A <template> with a directive groups children without rendering a wrapper.
			if (node.tagName !== "template") {
				let tagOffset = location.startOffset;
				let openingTag = "";
				for (const { name } of directives) {
					const attribute = location.attrs[name];
					openingTag += template.slice(tagOffset, attribute.startOffset);
					tagOffset = attribute.endOffset;
				}
				openingTag += template.slice(tagOffset, location.startTag.endOffset);
				body = compileInterpolations(openingTag, bodyScope) + content +
					compileInterpolations(template.slice(contentEnd, location.endOffset), bodyScope);
			}

			let expression = htmlTag + "`" + body + "`";
			if (compiledLoop) {
				expression = compiledLoop.wrap(expression);
			}
			// Like Vue, v-if on the same element runs before the loop.
			if (condition) {
				expression = compileCondition(condition.value, scope) + " ? " + expression + " : null";
			}

			compiled += compileInterpolations(template.slice(offset, location.startOffset), scope);
			compiled += "${" + expression + "}";
			offset = location.endOffset;
		}

		nodes.forEach(visit);
		return compiled + compileInterpolations(template.slice(offset, end), scope);
	}

	return compileRange(0, template.length, fragment.childNodes, new Map());
}
