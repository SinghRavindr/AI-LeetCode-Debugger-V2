
import { useState, useEffect, useRef } from "react";

import {
  LoaderCircle,
  AlertCircle,
  Grip
} from "lucide-react";

import ChatHeader from "./ChatHeader.jsx";
import ProblemContext from "./ProblemContext.jsx";
import DebugModes from "./DebugModes.jsx";
import ChatMessages from "./ChatMessages.jsx";
import ChatInput from "./ChatInput.jsx";

const MIN_WIDTH = 320;
const MIN_HEIGHT = 300;
const HEADER_HEIGHT = 64;

// Keep the window inside the viewport
function clampLayout(layout, minimized = false) {

  const width = Math.min(
    Math.max(MIN_WIDTH, layout.width),
    window.innerWidth
  );

  const height = Math.min(
    Math.max(MIN_HEIGHT, layout.height),
    window.innerHeight
  );

  const visibleHeight = minimized
    ? Math.min(HEADER_HEIGHT, window.innerHeight)
    : height;

  return {
    width,
    height,

    x: Math.max(
      0,
      Math.min(layout.x, window.innerWidth - width)
    ),

    y: Math.max(
      0,
      Math.min(layout.y, window.innerHeight - visibleHeight)
    )
  };
}

// Default window layout
function getDefaultLayout() {

  return clampLayout({
    x: window.innerWidth - 444,
    y: window.innerHeight - 604,
    width: 420,
    height: 580
  });
}

function ChatWindow({

  onClose,
  onMinimize,
  onRefresh,

  minimized,
  loading,
  error,
  context,

  selectedMode,
  onModeAction,

  messages,
  sending,
  onSend,
  onClear,
  tokenUsage

}) {

  const [layout, setLayout] = useState(getDefaultLayout);

  const layoutRef = useRef(layout);
  const interaction = useRef(null);
  const windowRef = useRef(null);
  const scrollRef = useRef(null);

  // Update window layout
  function updateLayout(nextLayout) {

    const boundedLayout = clampLayout(
      nextLayout,
      minimized
    );

    layoutRef.current = boundedLayout;
    setLayout(boundedLayout);
  }

  // Save window layout through the background worker
  function saveLayout() {

    chrome.runtime.sendMessage({

      type: "SAVE_WINDOW_LAYOUT",
      layout: layoutRef.current

    })

      .then(response => {

        if (!response?.success) {

          throw new Error(
            response?.message || "Unable to save layout."
          );

        }

      })

      .catch(error => {

        console.warn(
          "[AI Debugger] Layout save failed:",
          error
        );

      });
  }

  // Restore saved window layout through the background worker
  useEffect(() => {

    let active = true;

    chrome.runtime.sendMessage({
      type: "GET_WINDOW_LAYOUT"
    })

      .then(response => {

        if (!response?.success) {

          throw new Error(
            response?.message || "Unable to retrieve layout."
          );

        }

        const saved = response.layout;

        if (
          active &&
          !interaction.current &&
          saved &&
          ["x", "y", "width", "height"].every(
            key => Number.isFinite(saved[key])
          )
        ) {

          const restored = clampLayout(saved);

          layoutRef.current = restored;
          setLayout(restored);

        }

      })

      .catch(error => {

        console.warn(
          "[AI Debugger] Layout restore failed:",
          error
        );

      });

    return () => {
      active = false;
    };

  }, []);

  // Handle viewport resizing
  useEffect(() => {

    function handleResize() {

      const bounded = clampLayout(
        layoutRef.current,
        minimized
      );

      layoutRef.current = bounded;
      setLayout(bounded);
    }

    handleResize();

    window.addEventListener("resize", handleResize);

    return () => {

      window.removeEventListener(
        "resize",
        handleResize
      );

    };

  }, [minimized]);

  // Scroll to the latest conversation message
  useEffect(() => {

    if (!scrollRef.current) {
      return;
    }

    if (messages.length > 0 || sending) {

      scrollRef.current.scrollTop =
        scrollRef.current.scrollHeight;

    } else {

      scrollRef.current.scrollTop = 0;

    }

  }, [messages, sending, minimized]);

  // Start dragging or resizing
  function startInteraction(event, type) {

    if (event.button !== 0) {
      return;
    }

    if (event.target.closest("button")) {
      return;
    }

    if (interaction.current) {
      return;
    }

    event.preventDefault();

    windowRef.current.setPointerCapture(
      event.pointerId
    );

    interaction.current = {

      type,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      initialLayout: { ...layoutRef.current }

    };
  }

  // Start dragging
  function handleDragStart(event) {

    startInteraction(event, "drag");

  }

  // Start resizing
  function handleResizeStart(event) {

    startInteraction(event, "resize");

  }

  // Update window position and dimensions
  function handlePointerMove(event) {

    const current = interaction.current;

    if (
      !current ||
      current.pointerId !== event.pointerId
    ) {
      return;
    }

    const deltaX = event.clientX - current.startX;
    const deltaY = event.clientY - current.startY;

    const initial = current.initialLayout;

    if (current.type === "drag") {

      updateLayout({

        ...initial,

        x: initial.x + deltaX,
        y: initial.y + deltaY

      });

    } else {

      const availableWidth =
        window.innerWidth - initial.x;

      const availableHeight =
        window.innerHeight - initial.y;

      updateLayout({

        ...initial,

        width: Math.min(

          availableWidth,

          Math.max(
            MIN_WIDTH,
            initial.width + deltaX
          )

        ),

        height: Math.min(

          availableHeight,

          Math.max(
            MIN_HEIGHT,
            initial.height + deltaY
          )

        )

      });

    }
  }

  // Finish dragging or resizing
  function handlePointerEnd(event) {

    if (
      !interaction.current ||
      interaction.current.pointerId !== event.pointerId
    ) {
      return;
    }

    interaction.current = null;

    if (
      windowRef.current.hasPointerCapture(event.pointerId)
    ) {

      windowRef.current.releasePointerCapture(
        event.pointerId
      );

    }

    saveLayout();
  }

  return (

    <section

      ref={windowRef}

      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      onLostPointerCapture={handlePointerEnd}

      style={{

        left: layout.x,
        top: layout.y,
        width: layout.width,

        height: minimized
          ? Math.min(HEADER_HEIGHT, window.innerHeight)
          : layout.height

      }}

      className="
        debugger-window
        fixed z-[99999]
        flex flex-col overflow-hidden
        rounded-2xl border border-slate-700
        bg-slate-900 shadow-2xl
      "

    >

      {/* Window header */}
      <ChatHeader

        onClose={onClose}
        onMinimize={onMinimize}
        onRefresh={onRefresh}
        onDragStart={handleDragStart}

        minimized={minimized}
        loading={loading || sending}

      />

      {!minimized && (

        <>

          {/* Scrollable main content */}
          <div

            ref={scrollRef}

            className="
              debugger-scroll-area
              min-h-0 min-w-0 flex-1
              overflow-x-hidden overflow-y-auto
              overscroll-contain p-3
            "

          >

            {/* Problem context */}
            {context && !error && (

              <ProblemContext context={context} />

            )}

            {/* Context loading state */}
            {loading ? (

              <div className="flex flex-col items-center justify-center p-5">

                <LoaderCircle

                  size={30}
                  className="mb-3 animate-spin text-indigo-400"

                />

                <p className="text-sm text-slate-300">

                  Extracting problem context...

                </p>

              </div>

            ) : error ? (

              <div className="flex flex-col items-center justify-center p-5 text-center">

                <AlertCircle

                  size={30}
                  className="mb-3 text-red-400"

                />

                <p className="text-sm text-red-400">

                  {error}

                </p>

                <button

                  type="button"

                  onClick={onRefresh}

                  className="
                    mt-4 rounded-lg bg-indigo-600
                    px-4 py-2 text-white
                    hover:bg-indigo-700
                  "

                >

                  Try Again

                </button>

              </div>

            ) : (

              <DebugModes

                selectedMode={selectedMode}
                onModeAction={onModeAction}
                disabled={loading || !!error || !context}
                sending={sending}

              />

            )}

            {/* Conversation messages */}
            <ChatMessages

              messages={messages}
              sending={sending}
              onClear={onClear}

            />

          </div>

          {/* Fixed message input area */}
          <footer className="debugger-footer shrink-0 border-t border-slate-700 bg-slate-800 p-3">

            <ChatInput

              onSend={onSend}
              sending={sending}
              disabled={loading || !!error || !context}

            />

            
            <div className="mt-2 pr-4">

              <div className="flex flex-wrap items-center justify-between gap-1">

                <div className="flex items-center gap-1.5">

                  <span className="h-1.5 w-1.5 rounded-full bg-indigo-400" />

                  <span className="text-[10px] text-slate-400">

                    GPT-OSS 120B · Groq

                  </span>

                </div>

                <span

                  className="text-[10px] text-slate-500"

                  title={`Input tokens: ${
                    tokenUsage?.inputTokens || 0
                  } | Completion tokens: ${
                    tokenUsage?.outputTokens || 0
                  }`}

                >

                  {(tokenUsage?.totalTokens || 0).toLocaleString()} tokens

                </span>

              </div>

              <div className="mt-1 text-center text-[10px] text-slate-500">

                {tokenUsage?.requests || 0} successful AI requests

              </div>

            </div>


          </footer>

          {/* Resize handle */}
          <div

            onPointerDown={handleResizeStart}

            title="Drag to resize"

            className="
              absolute bottom-0 right-0
              touch-none select-none
              cursor-nwse-resize
              rounded-tl-md bg-slate-800 p-1
              text-slate-400 hover:text-white
            "

          >

            <Grip size={18} />

          </div>

        </>

      )}

    </section>

  );
}

export default ChatWindow;
