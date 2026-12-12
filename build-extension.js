
import { build } from "vite";
import react from "@vitejs/plugin-react";

// Build the React-based content script
await build({

  configFile: false,
  publicDir: false,

  plugins: [react()],

  define: {
    "process.env.NODE_ENV": JSON.stringify("production")
  },

  build: {

    outDir: "dist",
    emptyOutDir: false,

    lib: {
      entry: "src/content/contentScript.js",
      name: "AILeetCodeDebugger",
      formats: ["iife"],
      fileName: () => "contentScript.js"
    }
  }
});

// Build the background service worker
await build({

  configFile: false,
  publicDir: false,

  build: {

    outDir: "dist",
    emptyOutDir: false,

    lib: {
      entry: "src/background/background.js",
      formats: ["es"],
      fileName: () => "background.js"
    }
  }
});

console.log("[AI Debugger] Extension build completed!");
