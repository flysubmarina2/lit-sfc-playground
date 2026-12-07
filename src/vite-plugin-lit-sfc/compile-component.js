import ts from "typescript";
import { readSections } from "./read-sections.js";
import { compileTemplate } from "./compile-template.js";
import { escapeTemplateLiteral } from "./template-bindings.js";

function findComponent(file) {
	const bases = new Set();
	for (const statement of file.statements) {
		if (!ts.isImportDeclaration(statement) || statement.moduleSpecifier.text !== "lit") {
			continue;
		}
		const bindings = statement.importClause?.namedBindings;
		if (bindings && ts.isNamespaceImport(bindings)) {
			bases.add(bindings.name.text + ".LitElement");
		}
		if (bindings && ts.isNamedImports(bindings)) {
			for (const binding of bindings.elements) {
				if ((binding.propertyName ?? binding.name).text === "LitElement") {
					bases.add(binding.name.text);
				}
			}
		}
	}

	const components = file.statements.filter((statement) =>
		ts.isClassDeclaration(statement) && statement.heritageClauses?.some((clause) =>
			clause.token === ts.SyntaxKind.ExtendsKeyword &&
			bases.has(clause.types[0].expression.getText(file))
		)
	);
	if (components.length !== 1) {
		throw new Error("Expected one class extending LitElement imported from 'lit'.");
	}
	return components[0];
}

export function compileComponent(source, id) {
	const sections = readSections(source);
	const script = sections.get("script");
	const style = sections.get("style");
	const file = ts.createSourceFile(id, script, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
	const component = findComponent(file);
	for (const member of component.members) {
		const name = member.name?.text;
		const isStatic = member.modifiers?.some(({ kind }) => kind === ts.SyntaxKind.StaticKeyword);
		if ((name === "render" && !isStatic) ||
			(name === "styles" && isStatic && style !== undefined)) {
			throw new Error(`Remove the script's ${name} member when defining it in a component block.`);
		}
	}

	let prefix = "__litSfc";
	while (script.includes(prefix)) {
		prefix += "_";
	}
	const htmlTag = prefix + "Html";
	const imports = ["html as " + htmlTag];
	const members = [
		`render() { return ${htmlTag}\`${compileTemplate(sections.get("template"), htmlTag)}\`; }`,
	];
	if (style !== undefined) {
		imports.push("css as " + prefix + "Css");
		members.push(`static styles = ${prefix}Css\`${escapeTemplateLiteral(style)}\`;`);
	}

	const insertion = component.end - 1;
	return `import { ${imports.join(", ")} } from "lit";\n` +
		script.slice(0, insertion) + "\n" + members.join("\n") + "\n" + script.slice(insertion);
}
