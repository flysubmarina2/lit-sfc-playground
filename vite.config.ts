import { defineConfig } from "vite";
import litSfc from "./src/vite-plugin-lit-sfc/index.js";

export default defineConfig({
	plugins: [litSfc()],
});
