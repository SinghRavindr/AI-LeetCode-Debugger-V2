
import {
  initializeSecureStorage
} from "../services/storageService.js";

import {
  generateAIResponse,
  testGroqConnection
} from "../services/groqService.js";

const LAYOUT_STORAGE_KEY = "debuggerWindowLayout";


// Prevent simultaneous API requests
let apiRequestInProgress = false;


// Initialize storage security
const storageReady = initializeSecureStorage()

  .then(() => true)

  .catch(error => {

    console.error(
      "[AI Debugger] Storage initialization failed:",
      error
    );

    return false;

  });


// Extension installation
chrome.runtime.onInstalled.addListener(() => {

  console.log("[AI Debugger] Extension installed.");

});


// Verify LeetCode content script sender
function isLeetCodeSender(sender) {

  return (
    sender.id === chrome.runtime.id &&
    Number.isInteger(sender.tab?.id) &&
    sender.url?.startsWith(
      "https://leetcode.com/problems/"
    )
  );

}


// Verify trusted extension page sender
function isTrustedExtensionSender(sender) {

  return (
    sender.id === chrome.runtime.id &&
    sender.url?.startsWith(
      chrome.runtime.getURL("")
    )
  );

}


// Extract source code from Monaco Editor
async function extractEditorData(tabId) {

  const results = await chrome.scripting.executeScript({

    target: { tabId },

    world: "MAIN",

    func: () => {

      const monaco = window.monaco;

      if (!monaco?.editor) {
        return null;
      }

      const editors =
        monaco.editor.getEditors?.() || [];

      const activeEditor = editors.find(editor => {

        const element = editor.getDomNode();

        if (!element) {
          return false;
        }

        const bounds = element.getBoundingClientRect();

        return bounds.width > 0 && bounds.height > 0;

      });

      const model =
        activeEditor?.getModel() ||
        monaco.editor.getModels()[0];

      if (!model) {
        return null;
      }

      return {

        code: model.getValue(),

        language: model.getLanguageId()

      };

    }

  });

  return results[0]?.result ?? null;

}


// Retrieve saved debugger layout
async function getWindowLayout() {

  if (!(await storageReady)) {

    throw new Error("Storage is unavailable.");

  }

  const result = await chrome.storage.local.get(
    LAYOUT_STORAGE_KEY
  );

  return result[LAYOUT_STORAGE_KEY] || null;

}


// Save debugger window layout
async function saveWindowLayout(layout) {

  if (!(await storageReady)) {

    throw new Error("Storage is unavailable.");

  }

  if (
    !layout ||
    !["x", "y", "width", "height"].every(
      key => Number.isFinite(layout[key])
    ) ||
    layout.width <= 0 ||
    layout.height <= 0
  ) {

    throw new Error("Invalid window layout.");

  }

  await chrome.storage.local.set({

    [LAYOUT_STORAGE_KEY]: {

      x: layout.x,

      y: layout.y,

      width: layout.width,

      height: layout.height

    }

  });

}


// Validate AI request data
function validateAIRequest(payload) {

  if (
    !payload ||
    typeof payload !== "object"
  ) {

    throw new Error("Invalid AI request.");

  }

  const allowedModes = [

    "debug",

    "hint",

    "explain",

    "optimize"

  ];

  if (!allowedModes.includes(payload.mode)) {

    throw new Error("Invalid assistance mode.");

  }

  if (
    typeof payload.userMessage !== "string" ||
    !payload.userMessage.trim() ||
    payload.userMessage.length > 4000
  ) {

    throw new Error("Invalid user message.");

  }

  if (
    !payload.context ||
    typeof payload.context !== "object" ||
    Array.isArray(payload.context)
  ) {

    throw new Error("Problem context is unavailable.");

  }

  if (
    payload.history !== undefined &&
    !Array.isArray(payload.history)
  ) {

    throw new Error("Invalid conversation history.");

  }

  if (JSON.stringify(payload).length > 250000) {

    throw new Error("AI request is too large.");

  }

}


// Execute only one Groq request at a time
async function executeAPIRequest(task) {

  if (apiRequestInProgress) {

    throw new Error(
      "Another AI request is in progress. Please try again after it finishes."
    );

  }

  apiRequestInProgress = true;

  try {

    if (!(await storageReady)) {

      throw new Error(
        "API key storage is unavailable."
      );

    }

    return await task();

  } finally {

    apiRequestInProgress = false;

  }

}


// Generate AI debugging assistance
async function handleAIRequest(payload) {

  validateAIRequest(payload);

  return await executeAPIRequest(async () => {

    const result = await generateAIResponse({

      mode: payload.mode,

      context: payload.context,

      userMessage: payload.userMessage,

      history: payload.history || []

    });

    return {

      success: true,

      text: result.text,

      model: result.model,

      usage: result.usage

    };

  });

}


// Test Groq API connectivity
async function handleConnectionTest() {

  return await executeAPIRequest(async () => {

    return await testGroqConnection();

  });

}


// Handle messages from extension components
chrome.runtime.onMessage.addListener(
  (message, sender, sendResponse) => {

    if (!message || typeof message.type !== "string") {
      return;
    }

    // Verify extension ownership
    if (sender.id !== chrome.runtime.id) {

      sendResponse({

        success: false,

        message: "Unauthorized request."

      });

      return;

    }


    // Background connection check
    if (message.type === "PING") {

      sendResponse({

        success: true,

        type: "PONG",

        message:
          "Background service worker is working!"

      });

      return;

    }


    // Test Groq connection from extension settings
    if (message.type === "TEST_API_CONNECTION") {

      if (!isTrustedExtensionSender(sender)) {

        sendResponse({

          success: false,

          message: "Unauthorized connection test."

        });

        return;

      }

      handleConnectionTest()

        .then(result => {

          sendResponse(result);

        })

        .catch(error => {

          sendResponse({

            success: false,

            message: error.message

          });

        });

      return true;

    }


    // Messages permitted from LeetCode content scripts
    const supportedTypes = [

      "GET_EDITOR_CODE",

      "GET_WINDOW_LAYOUT",

      "SAVE_WINDOW_LAYOUT",

      "GENERATE_AI_RESPONSE"

    ];

    if (!supportedTypes.includes(message.type)) {
      return;
    }

    if (!isLeetCodeSender(sender)) {

      sendResponse({

        success: false,

        message: "Unauthorized request."

      });

      return;

    }


    // Extract editor code
    if (message.type === "GET_EDITOR_CODE") {

      extractEditorData(sender.tab.id)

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


    // Retrieve saved layout
    if (message.type === "GET_WINDOW_LAYOUT") {

      getWindowLayout()

        .then(layout => {

          sendResponse({

            success: true,

            layout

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


    // Save window layout
    if (message.type === "SAVE_WINDOW_LAYOUT") {

      saveWindowLayout(message.layout)

        .then(() => {

          sendResponse({

            success: true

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


    // Generate AI assistance through Groq
    if (message.type === "GENERATE_AI_RESPONSE") {

      handleAIRequest(message.payload)

        .then(result => {

          sendResponse(result);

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
