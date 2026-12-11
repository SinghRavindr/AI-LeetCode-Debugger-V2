
import { getProblemContext } from "./contextExtractor.js";
import { getEditorData } from "./editorExtractor.js";
import { getExecutionResult } from "./resultExtractor.js";

// Retrieve complete debugging context
export async function getCompleteContext() {

  const currentURL = window.location.href;

  // Extract problem information
  const problemContext = getProblemContext();

  if (!problemContext) {
    return null;
  }

  // Extract source code and language
  const editorData = await getEditorData();

  // Prevent mixing context from different pages
  if (window.location.href !== currentURL) {
    return null;
  }

  // Extract execution results
  const testResult = getExecutionResult();

  // Combine all extracted information
  return {
    ...problemContext,

    code: editorData.code,
    language: editorData.language,

    testResult: testResult,

    extractedAt: new Date().toISOString()
  };
}
