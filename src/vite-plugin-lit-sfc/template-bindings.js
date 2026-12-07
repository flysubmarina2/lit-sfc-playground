export const propertyPath = /^[$_\p{ID_Start}][$\p{ID_Continue}]*(?:\.[$_\p{ID_Start}][$\p{ID_Continue}]*)*$/u;

export function escapeTemplateLiteral(text) {
	return text.replace(/\\|`|\$\{/g, (match) => "\\" + match);
}

export function resolvePath(path, scope) {
	const [root, ...properties] = path.split(".");
	return [scope.get(root) ?? "this." + root, ...properties].join(".");
}

export function compileInterpolations(template, scope) {
	let compiled = "";
	let offset = 0;
	for (const match of template.matchAll(/\{\{([\s\S]*?)\}\}/g)) {
		const path = match[1].trim();
		if (!propertyPath.test(path)) {
			throw new Error(`Expected a property path in {{ ${path} }}.`);
		}

		compiled += escapeTemplateLiteral(template.slice(offset, match.index));
		compiled += "${" + resolvePath(path, scope) + "}";
		offset = match.index + match[0].length;
	}
	return compiled + escapeTemplateLiteral(template.slice(offset));
}
