
import { useState } from "react";
import { Send, LoaderCircle } from "lucide-react";

function ChatInput({ onSend, disabled, sending }) {

  const [message, setMessage] = useState("");

  // Send the current message
  function submitMessage() {

    const text = message.trim();

    if (!text || disabled || sending) {
      return;
    }

    onSend(text);

    setMessage("");
  }

  // Handle form submission
  function handleSubmit(event) {

    event.preventDefault();

    submitMessage();
  }

  // Handle keyboard shortcuts
  function handleKeyDown(event) {

    event.stopPropagation();

    if (event.nativeEvent.isComposing) {
      return;
    }

    if (event.key === "Enter" && !event.shiftKey) {

      event.preventDefault();

      submitMessage();
    }
  }

  return (

    <form
      onSubmit={handleSubmit}
      className="debugger-composer flex items-end gap-2"
    >

      <textarea

        value={message}

        onChange={event => setMessage(event.target.value)}

        onKeyDown={handleKeyDown}

        onKeyUp={event => event.stopPropagation()}

        placeholder="Ask about your solution..."

        aria-label="Chat message"

        rows={2}

        maxLength={4000}

        disabled={disabled || sending}

        className="
          debugger-textarea
          min-w-0 flex-1 resize-none
          rounded-xl border border-slate-600
          bg-slate-900 text-white
          outline-none
          placeholder:text-slate-500
          focus:border-indigo-400
          disabled:opacity-50
        "

      />

      <button

        type="submit"

        title="Send message"

        aria-label="Send message"

        disabled={
          !message.trim() || disabled || sending
        }

        className="
          debugger-send-button
          shrink-0 rounded-xl bg-indigo-600
          text-white transition-colors
          hover:bg-indigo-700
          disabled:cursor-not-allowed
          disabled:opacity-40
        "

      >

        {sending ? (

          <LoaderCircle className="animate-spin" />

        ) : (

          <Send />

        )}

      </button>

    </form>

  );
}

export default ChatInput;
