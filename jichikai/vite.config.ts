import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import dts from "vite-plugin-dts";
import { resolve } from "path";

export default defineConfig({
  plugins: [
    react(),
    dts({
      include: ["src"],
      insertTypesEntry: true,
    }),
    {
      name: "inject-use-client",
      generateBundle(_, bundle) {
        for (const chunk of Object.values(bundle)) {
          // client の部品は本体（jichikai）だけ。core は純関数なので付けない（news と同じ）。
          if (chunk.type === "chunk" && chunk.isEntry && chunk.name === "jichikai") {
            chunk.code = '"use client";\n' + chunk.code;
          }
        }
      },
    },
  ],
  build: {
    lib: {
      entry: {
        jichikai: resolve(__dirname, "src/index.ts"),
        core: resolve(__dirname, "src/core/index.ts"),
      },
      name: "Jichikai",
      fileName: (format, entryName) => `${entryName}.${format === "es" ? "js" : "cjs"}`,
    },
    rollupOptions: {
      external: ["react", "react-dom", "tailwindcss"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
          tailwindcss: "tailwindcss",
        },
      },
    },
  },
});
