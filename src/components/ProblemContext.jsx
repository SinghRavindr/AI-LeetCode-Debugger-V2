
import { useState } from "react";

import {
  Code2,
  CheckCircle2,
  AlertCircle,
  ChevronDown,
  ChevronUp
} from "lucide-react";

// Convert Monaco language identifiers into readable names
const LANGUAGE_NAMES = {
  cpp: "C++",
  c: "C",
  python: "Python",
  java: "Java",
  javascript: "JavaScript",
  typescript: "TypeScript",
  csharp: "C#",
  go: "Go",
  rust: "Rust",
  ruby: "Ruby",
  swift: "Swift",
  kotlin: "Kotlin",
  php: "PHP"
};

function ProblemContext({ context }) {

  const [expanded, setExpanded] = useState(false);

  if (!context) {
    return null;
  }

  const language =
    LANGUAGE_NAMES[context.language] ||
    context.language ||
    "Unknown";

  const codeDetected =
    typeof context.code === "string" &&
    context.code.trim().length > 0;

  const result = context.testResult;

  const verdict = result?.verdict || "Not available";

  // Difficulty colours
  const difficultyColors = {
    Easy: "text-emerald-400",
    Medium: "text-yellow-400",
    Hard: "text-red-400"
  };

  const difficultyColor =
    difficultyColors[context.difficulty] ||
    "text-slate-400";

  // Execution verdict colour
  const verdictColor =
    verdict === "Accepted"
      ? "text-emerald-400"
      : verdict === "Not available"
        ? "text-slate-400"
        : "text-red-400";

  return (

    <div className="rounded-xl border border-slate-700 bg-slate-800 p-3">

      {/* Problem title and difficulty */}
      <div className="flex items-center justify-between gap-2">

        <h3 className="truncate text-sm font-semibold text-white">
          {context.title}
        </h3>

        <span
          className={`shrink-0 text-xs font-medium ${difficultyColor}`}
        >
          {context.difficulty || "Unknown"}
        </span>

      </div>

      {/* Language and code detection */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">

        <div className="flex items-center gap-2 text-xs text-slate-300">

          <Code2 size={16} />

          {language}

        </div>

        {codeDetected ? (

          <div className="flex items-center gap-1 text-xs text-emerald-400">

            <CheckCircle2 size={14} />

            Code detected

          </div>

        ) : (

          <div className="flex items-center gap-1 text-xs text-red-400">

            <AlertCircle size={14} />

            Code unavailable

          </div>

        )}

      </div>

      {/* Execution verdict */}
      <div className="mt-3 flex items-center justify-between gap-2">

        <span className="text-xs text-slate-400">
          Execution result
        </span>

        <span
          className={`text-xs font-medium ${verdictColor}`}
        >
          {verdict}
        </span>

      </div>

      {/* Expand or collapse context details */}
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(previous => !previous)}
        className="
          mt-3 flex w-full cursor-pointer
          items-center justify-between
          border-t border-slate-700 pt-3
          text-xs text-indigo-400
          hover:text-indigo-300
        "
      >

        {expanded
          ? "Hide context details"
          : "View context details"}

        {expanded ? (
          <ChevronUp size={16} />
        ) : (
          <ChevronDown size={16} />
        )}

      </button>

      {/* Additional context information */}
      {expanded && (

        <div className="mt-3 space-y-3 text-xs">

          <div className="flex justify-between gap-2">

            <span className="text-slate-400">
              Description
            </span>

            <span className="text-slate-200">
              {context.description
                ? "Extracted"
                : "Unavailable"}
            </span>

          </div>

          <div className="flex justify-between gap-2">

            <span className="text-slate-400">
              Examples
            </span>

            <span className="text-slate-200">
              {context.examples?.length || 0}
            </span>

          </div>

          <div className="flex justify-between gap-2">

            <span className="text-slate-400">
              Constraints
            </span>

            <span className="text-slate-200">
              {context.constraints?.length || 0}
            </span>

          </div>

          <div className="flex justify-between gap-2">

            <span className="text-slate-400">
              Source code
            </span>

            <span className="text-slate-200">
              {context.code?.length || 0} characters
            </span>

          </div>

          {/* Execution result details */}
          {result && (

            <div className="space-y-3 border-t border-slate-700 pt-3">

              {result.input && (

                <div>

                  <p className="mb-1 text-slate-400">
                    Test case input
                  </p>

                  <pre className="max-h-32 overflow-auto whitespace-pre-wrap break-words rounded-md bg-slate-900 p-2 text-slate-300">
                    {result.input}
                  </pre>

                </div>

              )}

              {result.actualOutput && (

                <div>

                  <p className="mb-1 text-slate-400">
                    Actual output
                  </p>

                  <pre
                    className={`max-h-24 overflow-auto whitespace-pre-wrap break-words rounded-md p-2 ${
                      verdict === "Accepted"
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {result.actualOutput}
                  </pre>

                </div>

              )}

              {result.expectedOutput && (

                <div>

                  <p className="mb-1 text-slate-400">
                    Expected output
                  </p>

                  <pre className="max-h-24 overflow-auto whitespace-pre-wrap break-words rounded-md bg-emerald-500/10 p-2 text-emerald-400">
                    {result.expectedOutput}
                  </pre>

                </div>

              )}

              {result.error && (

                <div>

                  <p className="mb-1 text-slate-400">
                    Error details
                  </p>

                  <pre className="max-h-40 overflow-auto whitespace-pre-wrap break-words rounded-md bg-red-500/10 p-2 text-red-400">
                    {result.error}
                  </pre>

                </div>

              )}

            </div>

          )}

          <p className="text-slate-500">
            Refresh context after editing or running your code.
          </p>

        </div>

      )}

    </div>

  );
}

export default ProblemContext;
