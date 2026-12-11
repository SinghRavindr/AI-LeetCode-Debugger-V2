
// Listen for extension installation or updates
chrome.runtime.onInstalled.addListener((details) => {
  console.log("[AI Debugger] Extension event:", details.reason);
});

// Extract source code and language from LeetCode
async function extractEditorData(tabId) {
  const results = await chrome.scripting.executeScript({
    target: { tabId },
    world: "MAIN",

    func: () => {
      const monaco = window.monaco;

      if (!monaco?.editor) {
        return null;
      }

      // Retrieve available Monaco editors
      const editors = monaco.editor.getEditors?.() || [];

      // Find the visible editor
      const activeEditor = editors.find(editor => {
        const element = editor.getDomNode();

        return element &&
          element.getBoundingClientRect().width > 0 &&
          element.getBoundingClientRect().height > 0;
      });

      // Retrieve the editor model
      const model =
        activeEditor?.getModel() ||
        monaco.editor.getModels()[0];

      // Return source code and programming language
      return model
        ? {
            code: model.getValue(),
            language: model.getLanguageId()
          }
        : null;
    }
  });

  return results[0]?.result ?? null;
}

// Listen for incoming messages
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {

    // Test background communication
    if (message.type === "PING") {
      sendResponse({
        success: true,
        type: "PONG",
        message: "Background service worker is working!"
      });

      return;
    }

    // Handle editor data extraction
    if (message.type === "GET_EDITOR_CODE") {

      const tabId = sender.tab?.id;

      // Validate the source of the request
      if (
        tabId === undefined ||
        !sender.url?.startsWith(
          "https://leetcode.com/problems/"
        )
      ) {
        sendResponse({
          success: false,
          message: "Invalid LeetCode tab."
        });

        return;
      }

      // Extract code and language
      extractEditorData(tabId)
        .then(data => {
          sendResponse({
            success: data !== null,
            code: data?.code ?? null,
            language: data?.language ?? null
          });
        })
        .catch(error => {
          sendResponse({
            success: false,
            message: error.message
          });
        });

      return true;
    }
  }
);
