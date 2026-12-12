
import { Bot, Trash2, LoaderCircle } from "lucide-react";

import ChatMessage from "./ChatMessage.jsx";

function ChatMessages({
  messages,
  sending,
  onClear
}) {

  return (
    <div className="mt-4">

      {/* Conversation header */}
      <div className="mb-3 flex items-center justify-between gap-2">

        <h3 className="text-xs font-medium uppercase tracking-wide text-slate-400">
          Conversation
        </h3>

        {messages.length > 0 && (

          <button
            type="button"
            onClick={onClear}
            title="Clear conversation"
            className="
              flex items-center gap-1
              rounded-md px-2 py-1
              text-xs text-slate-400
              hover:bg-red-500/10
              hover:text-red-400
            "
          >

            <Trash2 size={14} />

            Clear

          </button>

        )}

      </div>

      {/* Empty conversation */}
      {messages.length === 0 && !sending && (

        <div className="flex flex-col items-center justify-center p-5 text-center">

          <div className="mb-3 rounded-full bg-indigo-500/10 p-3">

            <Bot size={28} className="text-indigo-400" />

          </div>

          <h2 className="text-sm font-semibold text-white">
            Ready to assist
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-slate-400">

            Select an assistance mode and ask a question
            about your solution.

          </p>

        </div>

      )}

      {/* Conversation messages */}
      <div className="space-y-4">

        {messages.map(message => (

          <ChatMessage
            key={message.id}
            message={message}
          />

        ))}

        {/* Response loading indicator */}
        {sending && (

          <div className="flex items-center gap-2 rounded-xl bg-slate-800 p-3 text-sm text-slate-400">

            <LoaderCircle
              size={18}
              className="animate-spin text-indigo-400"
            />

            Generating response...

          </div>

        )}

      </div>

    </div>
  );
}

export default ChatMessages;
