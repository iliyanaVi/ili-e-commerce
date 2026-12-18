import viteConfig from "./vite.config";

export default {
  ...viteConfig,
  test: {
    setupFiles: ["./src/test/setup.ts"],
  },
};
