
import { createElement } from "react";
import { createRoot } from "react-dom/client";

import DebuggerApp from "../components/DebuggerApp.jsx";
import { isProblemPage, getProblemSlug } from "./contextExtractor.js";

// Import compiled Tailwind CSS as a string
import debuggerStyles from "../styles/debugger.css?inline";

(() => {

  const ROOT_ID = "ai-debugger-root";

  let root = null;
  let host = null;
  let previousURL = window.location.href;
  let previousSlug = getProblemSlug();

  // Mount the React application inside Shadow DOM
  function mountDebugger() {

    if (host?.isConnected && root) {
      return;
    }

    // Clean up any previous React application
    unmountDebugger();

    // Create the shadow host
    host = document.createElement("div");
    host.id = ROOT_ID;

    document.body.appendChild(host);

    // Create the Shadow DOM
    const shadowRoot = host.attachShadow({
      mode: "open"
    });

    // Create and apply the isolated stylesheet
    const stylesheet = new CSSStyleSheet();

    stylesheet.replaceSync(debuggerStyles);

    shadowRoot.adoptedStyleSheets = [stylesheet];

    // Create the React container
    const container = document.createElement("div");
    container.id = "debugger-app";

    shadowRoot.appendChild(container);

    // Mount React inside the Shadow DOM
    root = createRoot(container);

    root.render(createElement(DebuggerApp));

  }

  // Remove the React application
  function unmountDebugger() {

    if (root) {
      root.unmount();
      root = null;
    }

    if (host) {
      host.remove();
      host = null;
    }
  }

  // Control debugger visibility
  function updateDebugger() {

    if (isProblemPage()) {
      mountDebugger();
    } else {
      unmountDebugger();
    }
  }

  // Monitor navigation
  function monitorNavigation() {

    const interval = setInterval(() => {

      // Stop the script if the extension is reloaded
      if (!chrome.runtime?.id) {
        clearInterval(interval);
        unmountDebugger();
        return;
      }

      const currentURL = window.location.href;
      const currentSlug = getProblemSlug();

      if (currentURL !== previousURL) {
        previousURL = currentURL;
      }

      // Reset React only when the actual problem changes
      if (currentSlug !== previousSlug) {

        previousSlug = currentSlug;

        unmountDebugger();
      }

      updateDebugger();

    }, 1000);
  }

  // Initialise the extension
  function init() {

    updateDebugger();
    monitorNavigation();
  }

  init();

})();
