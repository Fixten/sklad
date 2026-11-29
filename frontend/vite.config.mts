import { defineConfig, loadEnv } from "vite";
import react, { reactCompilerPreset } from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import babel from "@rolldown/plugin-babel";
import { visualizer } from "rollup-plugin-visualizer";

const envRelativePath = "../";

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.join(process.cwd(), envRelativePath), "");

  process.env.VITE_BACKEND_PORT = env.BACKEND_PORT;
  return {
    plugins: [
      react(),
      tailwindcss(),
      babel({ presets: [reactCompilerPreset()] }),
      process.env.ANALYZE === "true" &&
        visualizer({
          filename: "dist/bundle-stats.html",
          open: false,
          gzipSize: true,
        }),
    ],
    envDir: envRelativePath,
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
        "@ui": path.resolve(import.meta.dirname, "./src/components/ui"),
        "@base": path.resolve(import.meta.dirname, "./src/components/ui/base"),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: "react",
                test: /[\\/]node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: "query",
                test: /[\\/]node_modules[\\/]@tanstack[\\/]react-query[\\/]/,
                priority: 20,
              },
              {
                name: "ui-vendor",
                test: /[\\/]node_modules[\\/](@base-ui|cmdk|lucide-react|class-variance-authority)[\\/]/,
                priority: 10,
                entriesAware: true,
                entriesAwareMergeThreshold: 30 * 1024,
              },
            ],
          },
        },
      },
    },
  };
});
