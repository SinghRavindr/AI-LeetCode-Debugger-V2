
import {
  useState,
  useRef,
  useEffect
} from "react";

import { Bot } from "lucide-react";

import ChatWindow from "./ChatWindow.jsx";
import { DEBUG_MODES } from "../constants/debugModes.js";
import { getCompleteContext } from "../content/contextManager.js";

// Temporary responses for frontend testing
function createMockResponse(mode, context) {

  const title = context?.title || "Current problem";
  const language = context?.language || "Unknown";
  const verdict = context?.testResult?.verdict || "Not available";

  const responses = {

    debug: [
      "## Debugging preview",
      `**Problem:** ${title}`,
      `**Language:** ${language}`,
      `**Verdict:** ${verdict}`,
      "",
      "- Check your return conditions.",
      "- Verify array boundaries.",
      "- Compare actual and expected outputs.",
      "",
      "### Execution details",
      "",
      `- Actual output: ${context?.testResult?.actualOutput || "Unavailable"}`,
      `- Expected output: ${context?.testResult?.expectedOutput || "Unavailable"}`
    ].join("\n"),

    hint: [
      "## Hint preview",
      `**Problem:** ${title}`,
      "",
      "1. Identify what the problem requires.",
      "2. Consider the simplest possible approach.",
      "3. Think about useful data structures.",
      "",
      "**Try solving it before requesting the complete solution.**"
    ].join("\n"),

    explain: [
      "## Explanation preview",
      `**Problem:** ${title}`,
      `**Language:** ${language}`,
      "",
      "A complete explanation will cover:",
      "",
      "- Algorithm and approach",
      "- Execution flow",
      "- Time complexity",
      "- Space complexity"
    ].join("\n"),

    optimize: [
      "## Optimisation preview",
      `**Problem:** ${title}`,
      "",
      "Consider whether repeated operations can be avoided.",
      "",
      "| Approach | Example complexity |",
      "| --- | --- |",
      "| Nested loops | O(n²) |",
      "| Single traversal | O(n) |",
      "",
      "These complexities are illustrative."
    ].join("\n")

  };

  return (
    (responses[mode] || responses.debug) +
    "\n\n> Mock response only. Real AI analysis will be connected on Day 4."
  );
}

// Create a structured chat message
function createMessage(role, content, mode) {

  return {
    id: crypto.randomUUID(),
    role,
    content,
    mode,
    createdAt: new Date().toISOString()
  };
}

function DebuggerApp() {

  const [isOpen, setIsOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);

  const [loading, setLoading] = useState(false);
  const [context, setContext] = useState(null);
  const [error, setError] = useState(null);

  const [selectedMode, setSelectedMode] = useState("debug");

  const [messages, setMessages] = useState([]);
  const [sending, setSending] = useState(false);

  const requestId = useRef(0);
  const chatRequestId = useRef(0);

  const responseTimer = useRef(null);
  const requestInProgress = useRef(false);

  // Clean up pending requests on unmount
  useEffect(() => {

    return () => {

      clearTimeout(responseTimer.current);

      // eslint-disable-next-line react-hooks/exhaustive-deps
      requestId.current++;

      // eslint-disable-next-line react-hooks/exhaustive-deps
      chatRequestId.current++;

      requestInProgress.current = false;

    };

  }, []);

  // Retrieve latest problem context
  async function refreshContext() {

    if (requestInProgress.current) {
      return;
    }

    const currentRequest = ++requestId.current;

    setLoading(true);
    setError(null);

    try {

      const data = await getCompleteContext();

      if (currentRequest !== requestId.current) {
        return;
      }

      if (!data) {
        throw new Error("No problem context available.");
      }

      setContext(data);

      console.log("[AI Debugger] Complete context:", data);

    } catch (error) {

      if (currentRequest !== requestId.current) {
        return;
      }

      console.error("[AI Debugger] Error:", error);

      setContext(null);
      setError(error.message || "Failed to extract context.");

    } finally {

      if (currentRequest === requestId.current) {
        setLoading(false);
      }
    }
  }

  // Open chat window
  function openChat() {

    setIsOpen(true);
    setMinimized(false);

    refreshContext();
  }

  // Cancel the current response
  function cancelPendingResponse() {

    chatRequestId.current++;

    clearTimeout(responseTimer.current);

    responseTimer.current = null;
    requestInProgress.current = false;

    setSending(false);
  }

  // Close chat window
  function closeChat() {

    requestId.current++;

    cancelPendingResponse();

    setIsOpen(false);
    setMinimized(false);
    setLoading(false);
  }

  // Toggle minimized state
  function toggleMinimize() {

    setMinimized(previous => !previous);

  }

  // Send a manual or automatic message
  async function handleSend(content, mode = selectedMode) {

    const text = content.trim();

    if (
      !text ||
      loading ||
      requestInProgress.current
    ) {
      return;
    }

    // Prevent simultaneous requests
    requestInProgress.current = true;

    const currentRequest = ++chatRequestId.current;

    setSelectedMode(mode);
    setSending(true);
    setError(null);

    // Add the user's message
    setMessages(previous => [
      ...previous,
      createMessage("user", text, mode)
    ]);

    try {

      // Always retrieve fresh debugging context
      const latestContext = await getCompleteContext();

      if (currentRequest !== chatRequestId.current) {
        return;
      }

      if (!latestContext) {

        throw new Error(
          "Unable to retrieve the current problem context."
        );

      }

      setContext(latestContext);

      console.log(
        "[AI Debugger] Latest context:",
        latestContext
      );

      console.log(
        "[AI Debugger] Assistance request:",
        { mode, message: text }
      );

      // Simulate AI response generation
      responseTimer.current = setTimeout(() => {

        if (currentRequest !== chatRequestId.current) {
          return;
        }

        const response = createMockResponse(
          mode,
          latestContext
        );

        setMessages(previous => [
          ...previous,
          createMessage("assistant", response, mode)
        ]);

        responseTimer.current = null;
        requestInProgress.current = false;

        setSending(false);

      }, 800);

    } catch (error) {

      if (currentRequest !== chatRequestId.current) {
        return;
      }

      console.error("[AI Debugger] Request failed:", error);

      setMessages(previous => [
        ...previous,
        createMessage(
          "assistant",
          `**Request failed:** ${error.message || "Unable to process the request."}`,
          mode
        )
      ]);

      responseTimer.current = null;
      requestInProgress.current = false;

      setSending(false);
    }
  }

  // Execute a one-click assistance action
  function handleModeAction(mode) {

    const action = DEBUG_MODES.find(
      item => item.id === mode
    );

    if (!action) {
      return;
    }

    handleSend(action.prompt, action.id);
  }

  // Clear conversation
  function clearConversation() {

    cancelPendingResponse();

    setMessages([]);
  }

  return (
    <>

      {isOpen ? (

        <ChatWindow

          onClose={closeChat}
          onMinimize={toggleMinimize}
          onRefresh={refreshContext}

          minimized={minimized}
          loading={loading}
          context={context}
          error={error}

          selectedMode={selectedMode}
          onModeAction={handleModeAction}

          messages={messages}
          sending={sending}
          onSend={handleSend}
          onClear={clearConversation}

        />

      ) : (

        <button
          id="ai-debugger-button"
          type="button"
          onClick={openChat}
          className="
            fixed bottom-6 right-6 z-[99999]
            flex items-center gap-2
            rounded-xl bg-indigo-600
            px-5 py-3
            text-sm font-semibold text-white
            shadow-lg transition-colors
            hover:bg-indigo-700
          "
        >

          <Bot size={20} />

          AI Debugger

        </button>

      )}

    </>
  );
}

export default DebuggerApp;
