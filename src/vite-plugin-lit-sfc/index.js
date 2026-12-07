import { transformWithEsbuild } from "vite";
import { compileComponent } from "./compile-component.js";

/** @returns {import("vite").Plugin} */
export default function litSfc() {
	return {
		name: "lit-sfc",
		enforce: "pre",
		async transform(source, id) {
			const filename = id.split("?")[0];
			if (!filename.endsWith(".lit")) {
				return;
			}

			let code;
			try {
				code = compileComponent(source, filename);
			} catch (error) {
				this.error(error.message);
			}
			return transformWithEsbuild(code, filename, {
				loader: "ts",
				tsconfigRaw: {
					compilerOptions: {
						experimentalDecorators: true,
						useDefineForClassFields: false,
					},
				},
			});
		},
	};
}
