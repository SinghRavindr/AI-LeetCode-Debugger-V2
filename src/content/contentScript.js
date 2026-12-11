
import { isProblemPage } from "./contextExtractor.js";
import { getCompleteContext } from "./contextManager.js";

(() => {

  const BUTTON_ID = "ai-debugger-button";

  let previousURL = window.location.href;

  // Remove the debugger button
  function removeDebuggerButton() {
    const button = document.getElementById(BUTTON_ID);

    if (button) {
      button.remove();
    }
  }

  // Create the floating debugger button
  function createDebuggerButton() {

    // Prevent duplicate buttons
    if (document.getElementById(BUTTON_ID)) {
      return;
    }

    const button = document.createElement("button");

    button.id = BUTTON_ID;
    button.textContent = "AI Debugger";

    // Style the floating button
    Object.assign(button.style, {
      position: "fixed",
      bottom: "24px",
      right: "24px",
      backgroundColor: "#2563eb",
      color: "#ffffff",
      padding: "12px 20px",
      border: "none",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "600",
      cursor: "pointer",
      zIndex: "99999",
      boxShadow: "0 4px 12px rgba(0, 0, 0, 0.2)"
    });

    // Handle debugger button clicks
    button.addEventListener("click", async () => {

      const currentURL = window.location.href;

      try {

        // Prevent repeated extraction requests
        button.disabled = true;
        button.textContent = "Extracting...";

        // Retrieve complete debugging context
        const context = await getCompleteContext();

        if (window.location.href !== currentURL) {
          return;
        }

        if (!context) {
          alert("No LeetCode problem context available.");
          return;
        }

        // Display extracted information
        console.log("[AI Debugger] Complete context:", context);
        console.log("[AI Debugger] Source code:", context.code);
        console.log("[AI Debugger] Language:", context.language);
        console.log("[AI Debugger] Execution result:", context.testResult);

        // Test background communication
        const response = await chrome.runtime.sendMessage({
          type: "PING"
        });

        if (window.location.href !== currentURL) {
          return;
        }

        // Display extraction summary
        alert(
          `Problem: ${context.title}\n` +
          `Difficulty: ${context.difficulty || "Unknown"}\n` +
          `Slug: ${context.slug}\n` +
          `Description extracted: ${context.description ? "Yes" : "No"}\n` +
          `Constraints found: ${context.constraints.length}\n` +
          `Examples found: ${context.examples.length}\n` +
          `Language: ${context.language || "Unknown"}\n` +
          `Code extracted: ${context.code !== null ? "Yes" : "No"}\n` +
          `Code length: ${context.code?.length || 0} characters\n` +
          `Verdict: ${context.testResult?.verdict || "Not available"}\n` +
          `Input extracted: ${context.testResult?.input ? "Yes" : "No"}\n` +
          `Actual output extracted: ${context.testResult?.actualOutput ? "Yes" : "No"}\n` +
          `Expected output extracted: ${context.testResult?.expectedOutput ? "Yes" : "No"}\n\n` +
          response.message
        );

      } catch (error) {

        console.error("[AI Debugger] Error:", error);

        if (error.message?.includes("Extension context invalidated")) {
          alert("Extension updated. Please refresh the webpage.");
        } else {
          alert("Failed to retrieve debugging context.");
        }

      } finally {

        // Restore button state
        button.disabled = false;
        button.textContent = "AI Debugger";

      }
    });

    document.body.appendChild(button);
  }

  // Update debugger visibility
  function updateDebugger() {

    if (isProblemPage()) {
      createDebuggerButton();
    } else {
      removeDebuggerButton();
    }
  }

  // Monitor navigation between pages
  function monitorNavigation() {

    setInterval(() => {

      const currentURL = window.location.href;

      if (currentURL !== previousURL) {

        console.log("[AI Debugger] Navigation detected:", currentURL);

        previousURL = currentURL;
      }

      updateDebugger();

    }, 1000);
  }

  // Initialise the content script
  function init() {

    console.log("[AI Debugger] Content script loaded");

    updateDebugger();
    monitorNavigation();
  }

  init();

})();
