
// Retrieve source code and programming language
export async function getEditorData() {
  try {

    // Request editor data from the background worker
    const response = await chrome.runtime.sendMessage({
      type: "GET_EDITOR_CODE"
    });

    // Handle unsuccessful extraction
    if (!response?.success) {
      return {
        code: null,
        language: null
      };
    }

    // Return extracted editor data
    return {
      code: response.code,
      language: response.language
    };

  } catch (error) {

    console.error(
      "[AI Debugger] Editor extraction failed:",
      error
    );

    return {
      code: null,
      language: null
    };
  }
}
