import { propertyPath, resolvePath } from "./template-bindings.js";

export function compileCondition(value, scope) {
	const condition = value.trim();
	const negated = condition.startsWith("!");
	const path = negated ? condition.slice(1).trim() : condition;
	if (/^(true|false)$/.test(path)) {
		return negated ? "!" + path : path;
	}
	if (!propertyPath.test(path)) {
		throw new Error('Expected a property path or boolean in v-if, such as v-if="visible".');
	}
	return (negated ? "!" : "") + resolvePath(path, scope);
}
