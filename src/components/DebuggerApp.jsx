
import {
  useState,
  useRef,
  useEffect
} from "react";

import { Bot } from "lucide-react";

import ChatWindow from "./ChatWindow.jsx";

import { DEBUG_MODES } from "../constants/debugModes.js";

import { getCompleteContext } from "../content/contextManager.js";


// Create a structured conversation message
function createMessage(role, content, mode, metadata = {}) {

  return {

    id: crypto.randomUUID(),

    role,

    content,

    mode,

    createdAt: new Date().toISOString(),

    ...metadata

  };

}


function DebuggerApp() {

  // Window states
  const [isOpen, setIsOpen] = useState(false);

  const [minimized, setMinimized] = useState(false);


  // Problem context states
  const [loading, setLoading] = useState(false);

  const [context, setContext] = useState(null);

  const [error, setError] = useState(null);


  // Conversation states
  const [selectedMode, setSelectedMode] =
    useState("debug");

  const [messages, setMessages] = useState([]);

  const [sending, setSending] = useState(false);


  // Token usage information
  const [tokenUsage, setTokenUsage] = useState({

    inputTokens: 0,

    outputTokens: 0,

    totalTokens: 0,

    requests: 0

  });


  // Request tracking
  const requestId = useRef(0);

  const chatRequestId = useRef(0);

  const requestInProgress = useRef(false);

  const mounted = useRef(true);


  // Track component lifecycle
  useEffect(() => {

    mounted.current = true;

    return () => {

      mounted.current = false;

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

      if (
        !mounted.current ||
        currentRequest !== requestId.current
      ) {

        return;

      }

      if (!data) {

        throw new Error(
          "No problem context available."
        );

      }

      setContext(data);

    } catch (error) {

      if (
        !mounted.current ||
        currentRequest !== requestId.current
      ) {

        return;

      }

      console.error(
        "[AI Debugger] Context extraction failed:",
        error
      );

      setContext(null);

      setError(
        error.message ||
        "Failed to extract problem context."
      );

    } finally {

      if (
        mounted.current &&
        currentRequest === requestId.current
      ) {

        setLoading(false);

      }

    }

  }


  // Open debugger window
  function openChat() {

    setIsOpen(true);

    setMinimized(false);

    if (!requestInProgress.current) {

      refreshContext();

    }

  }


  // Close debugger window
  function closeChat() {

    requestId.current++;

    setIsOpen(false);

    setMinimized(false);

    setLoading(false);

  }


  // Toggle minimized state
  function toggleMinimize() {

    setMinimized(previous => !previous);

  }


  // Update cumulative token usage
  function updateTokenUsage(usage) {

    setTokenUsage(previous => ({

      inputTokens:

        previous.inputTokens +
        (usage?.inputTokens || 0),

      outputTokens:

        previous.outputTokens +
        (usage?.outputTokens || 0),

      totalTokens:

        previous.totalTokens +
        (usage?.totalTokens || 0),

      requests:

        previous.requests + 1

    }));

  }


  // Send a real AI assistance request
  async function handleSend(
    content,
    mode = selectedMode
  ) {

    const text = content.trim();

    if (
      !text ||
      loading ||
      requestInProgress.current
    ) {

      return;

    }


    // Prevent duplicate requests
    requestInProgress.current = true;

    const currentRequest = ++chatRequestId.current;


    // Prepare previous conversation messages
    const history = messages

      .filter(message => !message.isError)

      .slice(-4)

      .map(message => ({

        role: message.role,

        content: message.content

      }));


    setSelectedMode(mode);

    setSending(true);

    setError(null);


    // Add the user's current message
    setMessages(previous => [

      ...previous,

      createMessage(
        "user",
        text,
        mode
      )

    ]);


    try {

      // Retrieve fresh LeetCode context
      const latestContext =
        await getCompleteContext();


      if (
        !mounted.current ||
        currentRequest !== chatRequestId.current
      ) {

        return;

      }


      if (!latestContext) {

        throw new Error(
          "Unable to retrieve the current problem context."
        );

      }


      setContext(latestContext);


      // Send request to the background worker
      const response =
        await chrome.runtime.sendMessage({

          type: "GENERATE_AI_RESPONSE",

          payload: {

            mode,

            context: latestContext,

            userMessage: text,

            history

          }

        });


      if (!mounted.current) {

        return;

      }


      if (!response?.success) {

        throw new Error(

          response?.message ||

          "Unable to generate an AI response."

        );

      }


      // Track successful API request usage
      updateTokenUsage(response.usage);


      // Ignore responses from cleared conversations
      if (currentRequest !== chatRequestId.current) {

        return;

      }


      if (
        typeof response.text !== "string" ||
        !response.text.trim()
      ) {

        throw new Error(
          "The AI returned an empty response."
        );

      }


      // Add real AI response to the conversation
      setMessages(previous => [

        ...previous,

        createMessage(

          "assistant",

          response.text,

          mode,

          {

            model: response.model,

            usage: response.usage

          }

        )

      ]);

    } catch (error) {

      if (
        !mounted.current ||
        currentRequest !== chatRequestId.current
      ) {

        return;

      }


      console.error(
        "[AI Debugger] AI request failed:",
        error
      );


      // Display request errors inside the conversation
      setMessages(previous => [

        ...previous,

        createMessage(

          "assistant",

          `**Request failed:** ${
            error.message ||
            "Unable to generate an AI response."
          }`,

          mode,

          {

            isError: true

          }

        )

      ]);

    } finally {

      requestInProgress.current = false;

      if (mounted.current) {

        setSending(false);

      }

    }

  }


  // Execute a quick assistance action
  function handleModeAction(mode) {

    const action = DEBUG_MODES.find(

      item => item.id === mode

    );


    if (!action) {

      return;

    }


    handleSend(
      action.prompt,
      action.id
    );

  }


  // Clear the current conversation
  function clearConversation() {

    chatRequestId.current++;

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

          tokenUsage={tokenUsage}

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
