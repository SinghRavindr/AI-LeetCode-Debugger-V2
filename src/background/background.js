
// Listen for extension installation or updates
chrome.runtime.onInstalled.addListener((details) => {
  console.log("[AI Debugger] Extension event:", details.reason);
});

// Listen for incoming messages
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {

    console.log("[AI Debugger] Message received:", message);

    // Handle a test communication request
    if (message.type === "PING") {

      sendResponse({
        success: true,
        type: "PONG",
        message: "Background service worker is working!"
      });

    }
  }
);
