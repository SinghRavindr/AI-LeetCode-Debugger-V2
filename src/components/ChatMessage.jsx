
import { useState, isValidElement } from "react";
import { Bot, User, Copy, Check } from "lucide-react";

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";

// Formatted code block
function CodeBlock({ language, code }) {

  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);

  async function copyCode() {

    try {

      await navigator.clipboard.writeText(code);

      setCopied(true);
      setCopyError(false);

      setTimeout(() => {
        setCopied(false);
      }, 1500);

    } catch (error) {

      console.error("[AI Debugger] Copy failed:", error);
      setCopyError(true);

    }
  }

  return (

    <div className="debugger-code-block my-3 min-w-0 overflow-hidden rounded-lg border border-slate-700">

      {/* Code block header */}
      <div className="flex items-center justify-between bg-slate-800 px-3 py-2">

        <span className="message-label text-slate-400">
          {language || "Code"}
        </span>

        <button
          type="button"
          onClick={copyCode}
          className="message-label flex items-center gap-1 text-slate-400 hover:text-white"
        >

          {copied ? <Check size={14} /> : <Copy size={14} />}

          {copied ? "Copied" : copyError ? "Retry copy" : "Copy"}

        </button>

      </div>

      <SyntaxHighlighter
        language={language || "text"}
        style={vscDarkPlus}
        customStyle={{
          margin: 0,
          padding: "var(--message-padding)",
          fontSize: "var(--code-font)",
          background: "#020617"
        }}
        wrapLongLines={true}
      >

        {code}

      </SyntaxHighlighter>

    </div>

  );
}

// Convert Markdown code blocks into custom components
function MarkdownCodeBlock({ children }) {

  if (isValidElement(children)) {

    const className = children.props.className || "";

    const match = className.match(/language-([\w+-]+)/);

    const language = match?.[1] || "text";

    const code = String(
      children.props.children || ""
    ).replace(/\n$/, "");

    return (
      <CodeBlock
        language={language}
        code={code}
      />
    );
  }

  return (
    <pre className="overflow-auto rounded-lg bg-slate-950 p-3">
      {children}
    </pre>
  );
}

// Individual chat message
function ChatMessage({ message }) {

  const isUser = message.role === "user";

  return (

    <div
      className={`debugger-message message-row flex min-w-0 items-start gap-2 ${
        isUser ? "flex-row-reverse" : ""
      }`}
    >

      {/* Message avatar */}
      <div
        className={`message-avatar shrink-0 rounded-lg ${
          isUser
            ? "bg-indigo-600"
            : "bg-indigo-500/10"
        }`}
      >

        {isUser ? (

          <User className="text-white" />

        ) : (

          <Bot className="text-indigo-400" />

        )}

      </div>

      {/* Responsive message bubble */}
      <div
        className={`message-bubble rounded-xl ${
          isUser
            ? "user-bubble bg-indigo-600 text-white"
            : "assistant-bubble border border-slate-700 bg-slate-800 text-slate-200"
        }`}
      >

        <p className="message-label mb-2 font-medium opacity-70">

          {isUser ? "You" : "AI Debugger"}

        </p>

        {isUser ? (

          <p className="whitespace-pre-wrap break-words">

            {message.content}

          </p>

        ) : (

          <div className="message-markdown min-w-0 break-words">

            <ReactMarkdown
              remarkPlugins={[remarkGfm]}
              skipHtml={true}
              components={{

                pre: MarkdownCodeBlock,

                code: ({ children, className }) => (

                  <code
                    className={`rounded bg-slate-950 px-1 py-0.5 text-indigo-300 ${
                      className || ""
                    }`}
                  >

                    {children}

                  </code>

                ),

                h1: ({ children }) => (

                  <h1 className="my-3 font-bold text-white">

                    {children}

                  </h1>

                ),

                h2: ({ children }) => (

                  <h2 className="my-3 font-semibold text-white">

                    {children}

                  </h2>

                ),

                h3: ({ children }) => (

                  <h3 className="my-2 font-semibold text-white">

                    {children}

                  </h3>

                ),

                p: ({ children }) => (

                  <p className="my-2">{children}</p>

                ),

                ul: ({ children }) => (

                  <ul className="my-2 list-disc space-y-1 pl-5">

                    {children}

                  </ul>

                ),

                ol: ({ children }) => (

                  <ol className="my-2 list-decimal space-y-1 pl-5">

                    {children}

                  </ol>

                ),

                strong: ({ children }) => (

                  <strong className="font-semibold text-white">

                    {children}

                  </strong>

                ),

                blockquote: ({ children }) => (

                  <blockquote className="my-2 border-l-2 border-indigo-400 pl-3 text-slate-400">

                    {children}

                  </blockquote>

                ),

                table: ({ children }) => (

                  <div className="my-3 overflow-x-auto">

                    <table className="w-full border-collapse">

                      {children}

                    </table>

                  </div>

                ),

                th: ({ children }) => (

                  <th className="border border-slate-600 bg-slate-900 p-2 text-left">

                    {children}

                  </th>

                ),

                td: ({ children }) => (

                  <td className="border border-slate-700 p-2">

                    {children}

                  </td>

                ),

                a: ({ children, href }) => (

                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-indigo-400 underline"
                  >

                    {children}

                  </a>

                ),

                img: ({ alt }) => (

                  <span>{alt || "[Image]"}</span>

                )

              }}
            >

              {message.content}

            </ReactMarkdown>

          </div>

        )}

      </div>

    </div>

  );
}

export default ChatMessage;
