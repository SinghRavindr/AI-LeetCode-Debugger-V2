
(() => {
  // Check whether the current page is a LeetCode problem page
  function isProblemPage() {
    return /^\/problems\/[^/]+/.test(window.location.pathname);
  }

  // Extract the problem title from the URL
  function getProblemTitle() {
    const slug = window.location.pathname.split("/")[2];

    return slug
      .split("-")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  }

  // Create a temporary floating debugger button
  function createDebuggerButton() {
    // Prevent duplicate buttons
    if (document.getElementById("ai-debugger-button")) {
      return;
    }

    const button = document.createElement("button");

    button.id = "ai-debugger-button";
    button.textContent = "AI Debugger";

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

    // Handle button clicks
    
// Handle debugger button clicks
button.addEventListener("click", async () => {

  try {

    // Send a test message to the background service worker
    const response = await chrome.runtime.sendMessage({
      type: "PING"
    });

    console.log("[AI Debugger] Background response:", response);

    // Display the problem title and background response
    alert(
      `Current Problem: ${getProblemTitle()}\n\n${response.message}`
    );

  } catch (error) {

    console.error("[AI Debugger] Communication failed:", error);

    alert("Failed to communicate with the background service worker.");

  }
});


    // Insert the button into the webpage
    document.body.appendChild(button);
  }

  // Initialise the extension
  function init() {
    if (!isProblemPage()) {
      return;
    }

    console.log("[AI Debugger] Content script loaded");
    console.log("[AI Debugger] Problem:", getProblemTitle());

    createDebuggerButton();
  }

  init();
})();

