import { propertyPath, resolvePath } from "./template-bindings.js";

function readLoop(value) {
	const match = /^(?:\(([^()]*)\)|([^\s(),]+))\s+(?:in|of)\s+(\S+)$/u.exec(value.trim());
	const aliases = (match?.[1] ?? match?.[2] ?? "").split(",").map((alias) => alias.trim());
	if (!match || !propertyPath.test(match[3]) || aliases.length > 2 ||
		aliases.some((alias) => !propertyPath.test(alias) || alias.includes(".")) ||
		new Set(aliases).size !== aliases.length) {
		throw new Error('Expected v-for="item in items" or v-for="(item, index) in items".');
	}
	return { aliases, source: match[3] };
}

export function compileLoop(value, scope, parameterPrefix) {
	const { aliases, source: path } = readLoop(value);
	const source = resolvePath(path, scope);
	const bodyScope = new Map(scope);
	const parameters = aliases.map((alias, index) => {
		const parameter = parameterPrefix + "_" + index;
		bodyScope.set(alias, parameter);
		return parameter;
	});

	return {
		scope: bodyScope,
		wrap(body) {
			return "Array.from(" + source + " ?? [], (" + parameters.join(", ") + ") => " + body + ")";
		},
	};
}
